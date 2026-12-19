#!/usr/bin/env python3
"""Encode PPM frames to optimized WebP and build visual verification sheets."""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageOps


def measure_frame0_bounds(img_rgb: np.ndarray):
    """Measure dark ink centroid, bounding box, and left-margin clearance in ink frame 000."""
    paper = np.array([250.0, 249.0, 246.0])
    diff = np.linalg.norm(img_rgb.astype(np.float32) - paper, axis=2)
    mask = diff > 24.0
    h, w = mask.shape
    ys, xs = np.nonzero(mask)
    if len(xs) == 0:
        return None
    left_40 = 100.0 * mask[:, :int(w * 0.40)].mean()
    left_44 = 100.0 * mask[:, :int(w * 0.44)].mean()
    # Measure horizontal extent of the dark solid shadow core on the center row (y=50%)
    row = diff[h // 2, :]
    # Solid shadow core pixels are near #111315 (diff > 350 from #FAF9F6)
    return {
        "x_min_pct": round(100.0 * float(xs.min()) / w, 2),
        "x_max_pct": round(100.0 * float(xs.max()) / w, 2),
        "y_min_pct": round(100.0 * float(ys.min()) / h, 2),
        "y_max_pct": round(100.0 * float(ys.max()) / h, 2),
        "cx_pct": round(100.0 * float(xs.mean()) / w, 2),
        "cy_pct": round(100.0 * float(ys.mean()) / h, 2),
        "w_pct_of_w": round(100.0 * float(xs.max() - xs.min()) / w, 2),
        "h_pct_of_h": round(100.0 * float(ys.max() - ys.min()) / h, 2),
        "left_40_ink_pct": round(float(left_40), 4),
        "left_44_ink_pct": round(float(left_44), 4),
        "total_ink_pct": round(100.0 * float(mask.mean()), 2),
        "shadow_core_pct": round(100.0 * float((diff > 350.0).mean()), 2),
    }


def measure_frame59_line(img_rgb: np.ndarray):
    paper = np.array([250.0, 249.0, 246.0])
    diff = np.linalg.norm(img_rgb.astype(np.float32) - paper, axis=2)
    mask = diff > 24.0
    h, w = mask.shape
    ys, xs = np.nonzero(mask)
    if len(xs) == 0:
        return None
    return {
        "x_min_pct": round(100.0 * float(xs.min()) / w, 2),
        "x_max_pct": round(100.0 * float(xs.max()) / w, 2),
        "y_min_px": int(ys.min()),
        "y_max_px": int(ys.max()),
        "height_px": int(ys.max() - ys.min() + 1),
        "cy_pct": round(100.0 * float(ys.mean()) / h, 2),
        "total_ink_pct": round(100.0 * float(mask.mean()), 3),
    }


def build_contact_sheet(paths, labels, out_path: Path, cols=4, tile_w=480, invert=False, bg=(232, 230, 224)):
    if not paths:
        return
    im0 = Image.open(paths[0])
    tw = tile_w
    th = int(round(tile_w * im0.height / im0.width))
    rows = (len(paths) + cols - 1) // cols
    pad = 12
    lbl_h = 24
    sheet = Image.new("RGB", (cols * tw + (cols + 1) * pad, rows * (th + lbl_h) + (rows + 1) * pad), bg)
    draw = ImageDraw.Draw(sheet)
    text_color = (230, 232, 236) if invert else (25, 28, 32)
    for i, (p, label) in enumerate(zip(paths, labels)):
        im = Image.open(p).convert("RGB")
        if invert:
            im = ImageOps.invert(im)
        im_r = im.resize((tw, th), Image.Resampling.LANCZOS)
        r = i // cols
        c = i % cols
        x0 = pad + c * (tw + pad)
        y0 = pad + r * (th + lbl_h + pad)
        sheet.paste(im_r, (x0, y0))
        draw.rectangle([x0, y0, x0 + tw - 1, y0 + th - 1], outline=(70, 74, 82) if invert else (210, 212, 218))
        draw.text((x0 + 6, y0 + th + 5), label, fill=text_color)
    sheet.save(out_path)


def build_frame0_guide(img_path: Path, out_path: Path):
    im = Image.open(img_path).convert("RGB")
    draw = ImageDraw.Draw(im)
    w, h = im.size
    x44 = int(round(w * 0.44))
    x65 = int(round(w * 0.65))
    y50 = h // 2
    # Vertical guide at x=44% (name area boundary) and focal crosshair at (65%, 50%)
    for y in range(0, h, 14):
        draw.line([(x44, y), (x44, min(y + 7, h - 1))], fill=(20, 86, 209), width=2)
    draw.line([(x65 - 12, y50), (x65 + 12, y50)], fill=(20, 86, 209), width=1)
    draw.line([(x65, y50 - 12), (x65, y50 + 12)], fill=(20, 86, 209), width=1)
    draw.text((x44 + 8, 16), "x = 44% boundary", fill=(20, 86, 209))
    im.save(out_path)


def encode_sequence(src_dir: Path, dst_dir: Path, quality: int, method: int = 6):
    dst_dir.mkdir(parents=True, exist_ok=True)
    for old in dst_dir.glob("*.webp"):
        old.unlink()
    ppm_files = sorted(src_dir.glob("*.ppm"))
    sizes = []
    out_paths = []
    for p in ppm_files:
        im = Image.open(p).convert("RGB")
        out_p = dst_dir / (p.stem + ".webp")
        im.save(out_p, "WEBP", quality=quality, method=method)
        sizes.append(out_p.stat().st_size)
        out_paths.append(out_p)
    return out_paths, sizes


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default="/tmp/bh_render")
    ap.add_argument("--dst", default="public/descent")
    ap.add_argument("--ink-quality", type=int, default=82)
    ap.add_argument("--real-quality", type=int, default=78)
    ap.add_argument("--sheets", default="/tmp/bh_sheets")
    args = ap.parse_args()

    src = Path(args.src)
    dst = Path(args.dst)
    sheets = Path(args.sheets)
    sheets.mkdir(parents=True, exist_ok=True)

    ink_paths, ink_sizes = encode_sequence(src / "ink", dst / "ink", args.ink_quality)
    real_paths, real_sizes = encode_sequence(src / "real", dst / "real", args.real_quality)

    def summarize(name, paths, sizes):
        if not paths:
            print(f"{name}: NO FRAMES")
            return
        total = sum(sizes)
        print(f"{name}: {len(paths)} frames | total={total/1024/1024:.2f} MB | "
              f"avg={np.mean(sizes)/1024:.1f} KB | min={min(sizes)/1024:.1f} KB | max={max(sizes)/1024:.1f} KB")
        im0 = Image.open(paths[0])
        print(f"  dims={im0.width}x{im0.height} (aspect={im0.width/im0.height:.4f})")

    summarize("ink", ink_paths, ink_sizes)
    summarize("real", real_paths, real_sizes)

    full_idxs = [0, 6, 12, 18, 24, 30, 35, 39, 43, 48, 54, 59]
    key_idxs = [0, 23, 30, 36, 37, 42, 54, 59]

    if ink_paths:
        arr0 = np.array(Image.open(ink_paths[0]).convert("RGB"))
        b0 = measure_frame0_bounds(arr0)
        print(f"  ink 000 bounds: {b0}")
        arr59 = np.array(Image.open(ink_paths[-1]).convert("RGB"))
        b59 = measure_frame59_line(arr59)
        print(f"  ink 059 line:   {b59}")

        sel = [ink_paths[i] for i in full_idxs if i < len(ink_paths)]
        lbls = [f"{ink_paths[i].stem} ({ink_sizes[i]/1024:.0f} KB)" for i in full_idxs if i < len(ink_paths)]
        build_contact_sheet(sel, lbls, sheets / "ink_light_sheet.png", cols=4, tile_w=480, invert=False, bg=(232, 230, 224))
        build_contact_sheet(sel, lbls, sheets / "ink_dark_sheet.png", cols=4, tile_w=480, invert=True, bg=(14, 16, 18))

        ksel = [ink_paths[i] for i in key_idxs if i < len(ink_paths)]
        klbls = [f"ink {ink_paths[i].stem} ({ink_sizes[i]/1024:.0f} KB)" for i in key_idxs if i < len(ink_paths)]
        build_contact_sheet(ksel, klbls, sheets / "ink_key_sheet.png", cols=4, tile_w=480, invert=False, bg=(232, 230, 224))

        build_frame0_guide(ink_paths[0], sheets / "ink_000_guide.png")

        for k in [0, 23, 36, 42, 54, len(ink_paths) - 1]:
            if 0 <= k < len(ink_paths):
                Image.open(ink_paths[k]).convert("RGB").save(sheets / f"ink_{ink_paths[k].stem}.png")

    if real_paths:
        sel = [real_paths[i] for i in full_idxs if i < len(real_paths)]
        lbls = [f"{real_paths[i].stem} ({real_sizes[i]/1024:.0f} KB)" for i in full_idxs if i < len(real_paths)]
        build_contact_sheet(sel, lbls, sheets / "real_sheet.png", cols=4, tile_w=480, invert=False, bg=(14, 16, 18))

        ksel = [real_paths[i] for i in key_idxs if i < len(real_paths)]
        klbls = [f"real {real_paths[i].stem} ({real_sizes[i]/1024:.0f} KB)" for i in key_idxs if i < len(real_paths)]
        build_contact_sheet(ksel, klbls, sheets / "real_key_sheet.png", cols=4, tile_w=480, invert=False, bg=(14, 16, 18))

    print(f"Sheets saved in {sheets}")


if __name__ == "__main__":
    main()
