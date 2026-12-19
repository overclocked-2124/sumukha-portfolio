# Black Hole Descent Offline Renderer

Offline C++17 / OpenMP null-geodesic renderer generating both 60-frame `1600x900` WebP sequences used by the Portfolio hero descent:

- `public/descent/ink/000.webp` – `059.webp` — light warm-paper (`#FAF9F6`) manga ink and copperplate etching treatment with a deep carbon-ink (`#111315`) shadow sphere, slim white photon rim, single crisp outer ink photon ring, foreground disk negative-space occlusion, and directional copperplate crosshatching resolving into the horizontal hairline at frame `059`.
- `public/descent/real/000.webp` – `059.webp` — physically shaded relativistic dark-space sequence sharing the exact same camera trajectory, ray samples, shadow geometry, and foreground disk occlusion, with razor-crisp screen-derivative pinpoint stars.

## Files

| File | Purpose |
| --- | --- |
| `raytrace.hpp` | Schwarzschild Painlevé–Gullstrand Hamiltonian null-geodesic integrator (RK4), exact closed-form `compute_alpha_shadow(r)`, camera trajectory (`make_camera`), and equatorial accretion disk model (`disk_emission_profile`). |
| `render_all.cpp` | Multi-threaded OpenMP renderer producing paired PPM outputs (`ink/` and `real/`) from a single shared ray-trace pass per frame. |
| `encode_and_verify.py` | Encodes PPM frames to WebP, prints frame-0 clearance and frame-59 hairline metrics, and writes contact sheets plus an `x = 44%` guide diagnostic PNG. |
| `render.sh` | Executable shortcut that compiles with C++17 into a unique `mktemp -d` directory, renders `1600x900` (60 frames), and encodes with ink quality `82` / real quality `78`. |

## Prerequisites

- `g++` with C++17 and OpenMP (`-fopenmp`)
- Python 3 with `numpy` and `Pillow` (`PIL`) with WebP support

## Exact Regeneration Steps

Run from the repository root using the shortcut script (recommended):

```bash
./scripts/black-hole/render.sh
```

`render.sh` creates a fresh per-run directory via `mktemp -d "${TMPDIR:-/tmp}/bh_render_v4.XXXXXX"` so binaries, PPMs, and contact sheets are never polluted by stale files, and prints the paths on exit.

Supported environment overrides: `WIDTH` (`1600`), `HEIGHT` (`900`), `FRAMES` (`60`), `INK_QUALITY` (`82`), `REAL_QUALITY` (`78`), `DST_DIR` (`public/descent`), `RAW_OUT`, `SHEETS_OUT`, `START_FRAME`, `END_FRAME`, and `DUMP_SAMPLE=1`.

Or run the three stages manually with a unique temp directory:

```bash
# 1. Create a fresh working directory and compile the renderer
WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/bh_render_v4.XXXXXX")"
g++ -O3 -march=native -fopenmp -std=c++17 \
  scripts/black-hole/render_all.cpp -o "${WORK_DIR}/bh_render_all"

# 2. Render both 60-frame 1600x900 PPM sequences from shared ray samples
"${WORK_DIR}/bh_render_all" --width 1600 --height 900 --frames 60 --out "${WORK_DIR}/render"

# 3. Encode optimized WebPs into public/descent/{ink,real} and build contact sheets
python3 scripts/black-hole/encode_and_verify.py \
  --src "${WORK_DIR}/render" \
  --dst public/descent \
  --sheets "${WORK_DIR}/sheets" \
  --ink-quality 82 \
  --real-quality 78
```

For subset iteration, pass `--start <n> --end <n>` after `--frames <total>` (`--frames` resets `end_frame` in `render_all.cpp`). Pass `--dump-sample` to additionally write raw `RaySample` binary dumps for frames `000`, `036`, `040`, and `059`. Because `encode_and_verify.py` removes existing `*.webp` files in `--dst/{ink,real}` before encoding, always stage partial renders to a separate `--dst` (or `DST_DIR` with `render.sh`, which refuses partial encodes into `public/descent`).

## Physics Model & Optical Approximations

- **Spacetime & units:** Non-spinning Schwarzschild metric in Cartesian Painlevé–Gullstrand (PG) coordinates with $r_s = 2GM/c^2 = 1.0$ ($M = 0.5$), photon sphere $r_{\text{ph}} = 1.5\,r_s$, critical impact parameter $b_{\text{crit}} = \frac{3\sqrt{3}}{2} r_s \approx 2.598076\,r_s$, and horizon-regular raindrop observer falling radially from rest at infinity ($\beta = r^{-1/2}$).
- **Exact shadow half-angle (`compute_alpha_shadow`):** Uses the branch-free $C^\infty$ closed-form solution derived from $r \sin\alpha = b_{\text{crit}}(1 + \cos\alpha/\sqrt{r})$ and the exact factorization $4r^3 - 27r + 27 = (2r - 3)^2(r + 3)$:
  $$\cos\alpha_{\text{shadow}}(r) = \frac{-\frac{b_{\text{crit}}^2}{\sqrt{r}} - (r - 1.5)\sqrt{r(r + 3)}}{r^2 + \frac{b_{\text{crit}}^2}{r}}$$
  This is continuous and exact across $r > 1.5$ (inward critical ray), $r = 1.5$ (photon sphere tangent), $1.0 < r < 1.5$ (outward escaping critical ray), and $0 < r \le 1.0$ (inside the event horizon with $p_T > 0$).
- **Ray classification & horizon step control:** Inside $r_0 \le 1.0001$, rays with $p_T \le 10^{-9}$ or $b \ge b_{\text{crit}}$ are classified analytically as captured (`shadow = 1`). Escaping rays near $r \to 0$ use a radius-scaled step floor (`max(1e-6, 0.0005 * r)`) and up to `1400` adaptive RK4 steps (`r0 < 0.08`) to avoid curvature overshoot or step-exhaustion misclassification.
- **Camera trajectory:** Piecewise-cubic Catmull–Rom in $\log r$ from $r = 15.6\,r_s$ (frame `000`) to $r = 0.0045\,r_s$ (frame `059`), passing the photon sphere near frames `35–36` and crossing the event horizon near frame `40`. Pitch sweeps smoothly from `180°` (looking straight at `-rhat`) toward exact `alpha_shadow(r)` starting at `u = 0.26` (`smoothstep(0.26, 0.84, u)^1.05`), eliminating any discontinuity at $r = 1.0$ and keeping the curved horizon limb and bent disk continuously framed through the plunge.
- **Accretion disk approximations:**
  - Geometrically thin, optically thick equatorial slab ($y = 0$, $r \in [3.0, 6.2]\,r_s$) with a Novikov–Thorne-inspired radial brightness ramp and smooth inner/outer falloffs.
  - Procedural periodic log-spiral value noise and Keplerian ringlets with slight phase shear across `u`.
  - Exact relativistic PG Keplerian Doppler + gravitational shift $g = [u^t (p_T + \mathbf{q}\cdot\mathbf{v}_{\text{orb}})]^{-1}$, driving beaming as $g^{1.88}$ (ink) and $g^{2.55}$ (real).
  - Up to 3 equatorial disk crossings (`hits[0..2]`) are recorded per ray. Foreground occlusion (`is_front`) separates near-side crossings in front of the shadow/photon rim from far-side and higher-order lensed arches.
  - No Kerr frame dragging, volumetric disk thickness, radiative transfer scattering, or physical nebula/galactic background is modeled.
- **Ink shader stylization (`shade_ink_frame`):**
  - Strictly `#FAF9F6` paper and `#111315` carbon ink with anti-aliased blending.
  - Frames `000–024` render captured rays as a dense velvet-black ink sphere. From `u = 0.46` onward, the solid black rim steps smoothly into wide non-moiré directional copperplate crosshatching (`7.6px`/`9.2px` scaled by `height / 720`) that tapers into clean negative-space paper rather than filling the viewport black.
  - Foreground disk crossings carve a luminous warm-paper negative-space ribbon across the shadow and photon rim, overlaid with calligraphic G-pen streamlines and subtle diagonal midtone hatching.
  - Frame `059` converges strictly to a single horizontal `#111315` hairline centered at `y = 50%` on clean `#FAF9F6` paper.
- **Real shader (`shade_real_frame`):**
  - Uses ACES-like filmic tonemapping and a warm-to-cool blackbody ramp shifting cooler toward the compressed transverse band inside the horizon.
  - Stars are rendered via screen-space derivatives of spherical cell hashes so they remain crisp 1–1.5 px pinpoints rather than blurry smeared blobs.

## Frame Contracts & Verified Output

Matches `INK_DESCENT_SEQUENCE` in `src/lib/descent.ts` (re-exported by `src/components/descent-manifest.ts`):

| Sequence | Frames | Dimensions | Total Size | Avg / Min / Max |
| --- | --- | --- | --- | --- |
| `public/descent/ink` | `60` (`000.webp`–`059.webp`) | `1600x900` | `4.86 MB` | `82.9 KB` / `2.7 KB` / `154.5 KB` |
| `public/descent/real` | `60` (`000.webp`–`059.webp`) | `1600x900` | `1.24 MB` | `21.1 KB` / `3.4 KB` / `33.8 KB` |

- **Opening frame (`000.webp`):** Center-row shadow core (`diff > 350` from `#FAF9F6` at `y = 450`) spans `x = [901, 1178]` (`cx = 64.97%`, radius `139.0 px` / `0.154` of height, `30.9%` diameter); full ink bounding box (`diff > 24`) `x = [44.25%, 83.56%]`, `y = [26.11%, 70.22%]`, centroid `(63.47%, 48.06%)`; `left_44_ink_pct = 0.0%`.
- **Closing frame (`059.webp`):** Full-width horizontal hairline (`x = [0.0%, 99.94%]`, `y = [449, 452] px`, `height = 4 px` anti-aliased, `cy = 49.94%`).

## Integration Note: Dark-Mode Ink Filter

`src/components/descent-stage.module.css` applies `filter: url(#descent-ink-dark); mix-blend-mode: lighten;` to `.root[data-color-treatment="paper-ink"]` under `.dark` so the solid `#111315` shadow core stays dark while lifting hatching and rims onto `#0E1012`. Keep any future changes to the ink paper/shadow values aligned with that SVG filter or use `public/descent/real` (`photo-dark`).
