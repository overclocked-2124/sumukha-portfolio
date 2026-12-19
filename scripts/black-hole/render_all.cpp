#include "raytrace.hpp"

#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <filesystem>
#include <string>
#include <vector>
#include <omp.h>

using namespace bh;

namespace {

// Smooth tapered periodic line primitive (0..1) with crisp anti-aliased edges
inline double ink_wave_line(double phase, double duty_half, double feather) {
    double f = phase - std::floor(phase + 0.5);
    double d = std::abs(f);
    if (duty_half <= 0.0001) return 0.0;
    return 1.0 - smoothstep(std::max(0.0, duty_half - feather), duty_half + feather, d);
}

// Smooth organic ink modulation for hand-inked G-pen nib taper along lines
inline double nib_taper(double coord_a, double coord_b, double fil) {
    double w1 = 0.5 + 0.5 * std::sin(coord_a * 3.0 + fil * 4.2);
    double w2 = 0.5 + 0.5 * std::cos(coord_b * 5.0 - coord_a * 2.0 + fil * 2.7);
    double w3 = 0.5 + 0.5 * std::sin(coord_a * 7.0 + coord_b * 4.0);
    return clamp01(0.20 + 0.50 * w1 + 0.30 * w2 * w3);
}

// Subtle cotton-paper tooth strictly inside mid-ink strokes (leaves pure paper spotless)
inline double paper_grain(int px, int py) {
    double n1 = hash2(px, py, 911);
    double n2 = hash2(px / 2, py / 2, 977);
    return 0.65 * n1 + 0.35 * n2;
}

// Screen-derivative pinpoint starfield (strictly crisp 1px-1.5px stars, zero blurry blobs!)
inline double eval_pinpoint_star(
    int x, int y, int w, int h,
    const std::vector<RaySample>& rays,
    double cell_freq, double thresh, uint32_t seed,
    double* out_temp = nullptr
) {
    size_t idx = static_cast<size_t>(y) * w + x;
    const RaySample& s = rays[idx];
    size_t idx_l = static_cast<size_t>(y) * w + std::max(0, x - 1);
    size_t idx_r = static_cast<size_t>(y) * w + std::min(w - 1, x + 1);
    size_t idx_u = static_cast<size_t>(std::max(0, y - 1)) * w + x;
    size_t idx_d = static_cast<size_t>(std::min(h - 1, y + 1)) * w + x;

    // Guard wraparound seams in longitude
    double d_lon_px = std::abs(rays[idx_r].sky_lon - rays[idx_l].sky_lon);
    double d_lat_px = std::abs(rays[idx_d].sky_lat - rays[idx_u].sky_lat);
    if (d_lon_px > 0.25 || d_lat_px > 0.25) return 0.0;

    double cl = std::max(0.18, std::cos(static_cast<double>(s.sky_lat)));
    double n_lon = std::max(8.0, std::round(2.0 * cell_freq * cl));
    double su = (s.sky_lon / TWO_PI + 0.5) * n_lon;
    double sv = (s.sky_lat / PI + 0.5) * cell_freq;
    int ix = static_cast<int>(std::floor(su));
    int iy = static_cast<int>(std::floor(sv));

    double h_st = hash2(ix, iy, seed);
    if (h_st <= thresh) return 0.0;

    double cx_s = 0.22 + 0.56 * hash2(ix + 11, iy + 23, seed + 1);
    double cy_s = 0.22 + 0.56 * hash2(ix + 37, iy + 41, seed + 2);
    double fx = su - ix - cx_s;
    double fy = sv - iy - cy_s;

    double sx_scale = std::max(d_lon_px * 0.5 * n_lon / TWO_PI, 0.004);
    double sy_scale = std::max(d_lat_px * 0.5 * cell_freq / PI, 0.004);
    double dxp = fx / sx_scale;
    double dyp = fy / sy_scale;
    double dist_p = std::sqrt(dxp * dxp + dyp * dyp);
    if (dist_p > 1.45) return 0.0;

    double mag = (h_st - thresh) / (1.0 - thresh);
    if (out_temp) *out_temp = hash2(ix + 7, iy + 91, seed + 3);
    return (1.0 - smoothstep(0.25, 1.35, dist_p)) * (0.45 + 0.55 * mag);
}

bool write_ppm(const std::string& path, int w, int h, const std::vector<uint8_t>& rgb) {
    FILE* f = std::fopen(path.c_str(), "wb");
    if (!f) return false;
    std::fprintf(f, "P6\n%d %d\n255\n", w, h);
    size_t written = std::fwrite(rgb.data(), 1, rgb.size(), f);
    std::fclose(f);
    return written == rgb.size();
}

bool write_ray_dump(const std::string& path, int w, int h, const std::vector<RaySample>& buf) {
    FILE* f = std::fopen(path.c_str(), "wb");
    if (!f) return false;
    int32_t hdr[2] = {w, h};
    std::fwrite(hdr, sizeof(int32_t), 2, f);
    size_t written = std::fwrite(buf.data(), sizeof(RaySample), buf.size(), f);
    std::fclose(f);
    return written == buf.size();
}

// -----------------------------------------------------------------------------
// SHADER 1: Expressive Manga Ink & Copperplate Scientific Etching
// Strictly warm technical paper #FAF9F6 (250,249,246) and carbon ink #111315 (17,19,21).
//
// Light-paper chiaroscuro architecture:
//   - Deep, dense, almost-black India-ink shadow sphere for captured rays.
//   - Slim, crisp warm-paper white photon rim immediately outside the shadow edge,
//     accented by a single razor-sharp outer ink photon ring (zero ghost bullseyes).
//   - Actual foreground disk occlusion: near-side disk carves a clean warm-paper
//     negative-space ribbon across the dark shadow sphere, layered with tapered
//     calligraphic G-pen streamlines and fine diagonal copperplate hatching.
//   - During the late plunge, the camera pitches smoothly upward toward the curved
//     horizon limb while directional copperplate crosshatching dissolves the deep
//     abyss downward into spotless negative-space paper — zero blank frames, zero
//     full-screen black walls — resolving cleanly to the y=50% hairline at frame 059.
// -----------------------------------------------------------------------------
void shade_ink_frame(const CameraState& cam, int w, int h,
                     const std::vector<RaySample>& rays,
                     std::vector<uint8_t>& out_rgb) {
    const double pr = 250.0, pg = 249.0, pb = 246.0; // #FAF9F6 paper
    const double ir = 17.0,  ig = 19.0,  ib = 21.0;  // #111315 carbon ink

    out_rgb.resize(static_cast<size_t>(w) * h * 3);

    const double aspect = static_cast<double>(w) / static_cast<double>(h);
    const double res_s = static_cast<double>(h) / 720.0;
    const double u = cam.u;
    const double px_per_rad_y = static_cast<double>(h) / (2.0 * cam.tan_half_vfov);

    const double left_clear_strength = 1.0 - smoothstep(0.05, 0.30, u);
    const double band_phase = smoothstep(0.68, 0.98, u);
    const double final_fade = smoothstep(0.84, 1.00, u);
    const double end_sharp = smoothstep(0.92, 1.00, u);

    // Smoothly transition interior shadow from full velvet black sphere (frames 0..24)
    // to crisp black horizon rim + clean copperplate crosshatching dissolving into paper
    // during close plunge (frames 25..58), preventing screen-filling black slabs.
    const double open_hatch = smoothstep(0.46, 0.60, u);
    const double solid_rim_px = lerp(
        900.0 * res_s,
        lerp(82.0 * res_s, 1.1 * res_s, smoothstep(0.50, 0.96, u)),
        open_hatch
    );
    const double hatch_span_px = lerp(
        220.0 * res_s,
        lerp(205.0 * res_s, 2.2 * res_s, smoothstep(0.56, 0.97, u)),
        open_hatch
    );

    const double cx_norm = 0.5 + 0.5 * cam.center_x_ndc;

    #pragma omp parallel for schedule(static)
    for (int y = 0; y < h; ++y) {
        double pyn = (y + 0.5) / static_cast<double>(h);
        for (int x = 0; x < w; ++x) {
            double pxn = (x + 0.5) / static_cast<double>(w);
            size_t idx = static_cast<size_t>(y) * w + x;
            const RaySample& s = rays[idx];

            size_t idx_l = static_cast<size_t>(y) * w + std::max(0, x - 1);
            size_t idx_r = static_cast<size_t>(y) * w + std::min(w - 1, x + 1);
            size_t idx_u = static_cast<size_t>(std::max(0, y - 1)) * w + x;
            size_t idx_d = static_cast<size_t>(std::min(h - 1, y + 1)) * w + x;

            // Signed pixel distance from exact critical shadow curve:
            // > 0 inside shadow (captured), < 0 outside shadow (escaping)
            double delta_a = static_cast<double>(s.alpha_obs) - cam.alpha_shadow;
            double px_from_shadow = delta_a * px_per_rad_y;
            double dy_center_px = (pyn - 0.5) * static_cast<double>(h);
            double eff_dist_px = lerp(px_from_shadow, dy_center_px, end_sharp);

            // Wrap-free screen direction around BH center (zero atan2 seam!)
            double dx_bh = (pxn - cx_norm) * aspect;
            double dy_bh = pyn - 0.5;
            double r_bh = std::max(std::sqrt(dx_bh * dx_bh + dy_bh * dy_bh), 1e-4);
            double ux_bh = dx_bh / r_bh;
            double uy_bh = dy_bh / r_bh;

            // True ray-traced shadow edge flag for ultra-crisp silhouette anti-aliasing
            double sh_grad = 0.0;
            if (rays[idx_l].shadow != s.shadow || rays[idx_r].shadow != s.shadow ||
                rays[idx_u].shadow != s.shadow || rays[idx_d].shadow != s.shadow) {
                sh_grad = 1.0;
            }

            // -----------------------------------------------------------------
            // 1. ACCRETION DISK — Calligraphic G-Pen Streamlines & Copperplate Hatch
            //    Separates foreground (in front of black hole) from far/lensed arches.
            // -----------------------------------------------------------------
            double ink_disk_front = 0.0;
            double ink_disk_back = 0.0;
            double fg_carve = 0.0;

            for (int k = 0; k < 3; ++k) {
                const DiskHit& dh = s.hits[k];
                if (!dh.valid) continue;

                // Strong relativistic Doppler beaming: approaching LEFT side bold & lush,
                // receding RIGHT side delicate & feathery with negative-paper breathing room.
                double g_clamped = std::max(0.16, std::min(static_cast<double>(dh.g), 3.6));
                double beam = std::pow(g_clamped, 1.88);
                double norm_b = lerp(beam, std::min(beam * 0.62, 2.3), band_phase);

                double lum = dh.emit * norm_b;
                if (k == 1) lum *= 1.24; // accentuate dramatic bent secondary arch
                if (k == 2) lum *= 1.50;

                double r_d = dh.r;
                double phi_d = dh.phi;
                double lr = std::log(r_d / R_DISK_IN);
                double fil = dh.filament;

                // Coherent Keplerian shear
                double omega = 1.0 / std::sqrt(2.0 * r_d * r_d * r_d);
                double phi_shear = phi_d - omega * (u * 2.4);

                // Calligraphic nib-taper envelopes
                double t_env = nib_taper(phi_shear, lr * 4.5, fil);
                double t_env2 = nib_taper(phi_shear * 1.9 + 1.1, lr * 7.0, fil * 0.8 + 0.3);

                // Screen-space derivative of log(r) to keep G-pen lines crisp at all zoom levels
                double d_lr = 0.0;
                int d_cnt = 0;
                if (rays[idx_l].hits[k].valid && rays[idx_r].hits[k].valid) {
                    d_lr += std::abs(std::log(rays[idx_r].hits[k].r / R_DISK_IN) -
                                     std::log(rays[idx_l].hits[k].r / R_DISK_IN));
                    ++d_cnt;
                }
                if (rays[idx_u].hits[k].valid && rays[idx_d].hits[k].valid) {
                    d_lr += std::abs(std::log(rays[idx_d].hits[k].r / R_DISK_IN) -
                                     std::log(rays[idx_u].hits[k].r / R_DISK_IN));
                    ++d_cnt;
                }
                d_lr = (d_cnt > 0) ? (d_lr / d_cnt) : 0.008;
                d_lr = std::max(d_lr, 0.0018);

                // Layer A: Bold sweeping calligraphic orbital streamlines
                double freq_a = (k == 0) ? 16.5 : ((k == 1) ? 24.0 : 34.0);
                double feat_a = std::max(0.052, std::min(d_lr * freq_a * 0.64, 0.18));
                double duty_a = clamp01((0.032 + 0.23 * std::pow(clamp01(lum * 0.90), 0.74)) * (0.32 + 0.88 * t_env));
                double gate_a = smoothstep(0.04, 0.22, lum * (0.58 + 0.72 * t_env));
                double w_a = ink_wave_line(lr * freq_a + fil * 0.65, duty_a, feat_a) * gate_a;

                // Layer B: Fine staggered secondary Keplerian hairlines
                double freq_b = (k == 0) ? 33.0 : ((k == 1) ? 48.0 : 66.0);
                double feat_b = std::max(0.062, std::min(d_lr * freq_b * 0.72, 0.21));
                double gate_b = smoothstep(0.20, 0.76, lum) * smoothstep(0.30, 0.76, t_env2);
                double duty_b = 0.02 + 0.17 * gate_b;
                double w_b = ink_wave_line(lr * freq_b + phi_shear * 0.45 + fil * 1.10, duty_b, feat_b) *
                             smoothstep(0.16, 0.52, lum);

                // Layer C: Sweeping logarithmic spiral plasma wisps
                double spiral_p = (phi_shear * 2.0 + 7.2 * lr) / TWO_PI * 6.5 + fil * 1.15;
                double w_spiral = ink_wave_line(spiral_p,
                    0.025 + 0.13 * smoothstep(0.24, 0.85, lum) * t_env2,
                    0.075) * smoothstep(0.14, 0.46, lum);

                // Layer D: Precise directional copperplate diagonal hatching in glowing midtones
                double hatch_step = 5.8 * res_s;
                double hatch_coord = (x * 0.76 + y * 0.65) / hatch_step;
                double h_stroke = ink_wave_line(hatch_coord,
                    0.065 + 0.135 * smoothstep(0.16, 0.60, lum),
                    0.095);
                double hatch_zone = smoothstep(0.09, 0.28, lum) * (1.0 - smoothstep(0.74, 1.38, lum));
                double w_hatch = h_stroke * hatch_zone * (0.28 + 0.62 * (1.0 - t_env)) * 0.60;

                // Layer E: Crisp G-pen ISCO inner boundary curve (defines hole throat!)
                double isco_curve = std::exp(-std::pow((r_d - R_DISK_IN - 0.16) / 0.10, 2.0)) *
                                    (0.62 + 0.38 * clamp01(lum * 1.15));

                // Clean negative-space highlight carved inside the hottest Doppler crest
                double crest_carve = smoothstep(1.22, 2.15, lum) *
                                     smoothstep(0.22, 0.78, 0.5 + 0.5 * std::sin(lr * 22.0 + phi_shear * 1.4));
                double carve_mul = 1.0 - 0.58 * clamp01(crest_carve);

                double outer_fade = smoothstep(0.016, 0.11, dh.emit);
                double layer_ink = 0.0;
                layer_ink = std::max(layer_ink, w_a * 0.96);
                layer_ink = std::max(layer_ink, w_b * 0.85);
                layer_ink = std::max(layer_ink, w_spiral * 0.78);
                layer_ink = std::max(layer_ink, w_hatch);
                layer_ink = std::max(layer_ink, isco_curve * 0.94);
                layer_ink *= carve_mul * outer_fade;
                layer_ink *= (0.40 + 0.60 * smoothstep(0.04, 0.26, lum));

                if (dh.is_front) {
                    // Foreground disk carves a clean luminous warm-paper negative-space ribbon
                    // right across the jet-black shadow sphere, letting its own G-pen ink lines
                    // stand out dramatically IN FRONT of the event horizon!
                    double rib_mask = smoothstep(0.012, 0.10, dh.emit);
                    fg_carve = std::max(fg_carve, rib_mask);
                    // On the bright foreground band over the black sphere, keep ink lines sharp
                    // and slightly lighter in the hottest center so negative space truly glows!
                    double fg_stroke = std::max(w_a * 0.90, std::max(w_b * 0.74, std::max(w_spiral * 0.64, w_hatch * 0.78)));
                    fg_stroke = std::max(fg_stroke, isco_curve * 0.88);
                    fg_stroke *= (1.0 - 0.62 * clamp01(crest_carve)) * outer_fade;
                    fg_stroke *= (0.36 + 0.64 * smoothstep(0.04, 0.28, lum));
                    ink_disk_front = std::max(ink_disk_front, fg_stroke);
                } else {
                    ink_disk_back = std::max(ink_disk_back, layer_ink);
                }
            }

            // -----------------------------------------------------------------
            // 2. DEEP DENSE BLACK-INK SHADOW + DIRECTIONAL COPPERPLATE HATCHING
            //    Frames 000..024: solid velvet near-black (#111315) black hole!
            //    Frames 025..058: dense black rim curving smoothly into crisp
            //    crosshatching & parallel burin lines fading into spotless paper!
            // -----------------------------------------------------------------
            double shadow_edge = smoothstep(-0.75 * res_s, 0.75 * res_s, px_from_shadow);
            if (u > 0.90) {
                // Fade broad shadow slab away cleanly as horizon resolves into y=50% hairline
                shadow_edge *= (1.0 - smoothstep(0.90, 0.99, u));
            }
            double ink_shadow = 0.0;
            if (shadow_edge > 0.001) {
                double d_in = std::max(0.0, px_from_shadow);

                // Solid dense velvet black zone right inside the horizon rim
                double solid_core = 1.0 - smoothstep(solid_rim_px * 0.52, solid_rim_px * 1.18, d_in);

                // Rich ultra-dense India ink floor inside frames 000..024 (full black hole!)
                double full_black_w = 1.0 - open_hatch;
                double ink_core = std::max(solid_core, full_black_w * 0.985);

                // Subtle directional inner-rim engraving sheen (near-black depth on lower-right limb,
                // keeping shadow unmistakably deep black rather than hollow white!)
                if (full_black_w > 0.05 && d_in > 4.0 * res_s && u < 0.45) {
                    double glint_dir = clamp01(0.5 - 0.5 * (ux_bh * 0.65 + uy_bh * 0.76));
                    double rim_glow = std::exp(-std::pow((d_in - 6.0 * res_s) / (7.0 * res_s), 2.0)) * glint_dir;
                    double fine_burin = ink_wave_line((x * 0.78 - y * 0.62) / (3.8 * res_s), 0.22, 0.14);
                    // Only a razor-whisper 12% engraving lift inside deepest solid black edge
                    ink_core -= rim_glow * (1.0 - fine_burin) * 0.10 * full_black_w;
                }

                // Clean, crisp, non-moire directional copperplate crosshatching dropping off
                // smoothly into spotless paper below the solid black rim (frames 28..58).
                // Zero polar singularity pinch, zero sine-plaid banding!
                double ink_cross = 0.0;
                if (open_hatch > 0.005) {
                    double norm_d = (d_in - solid_rim_px * 0.42) / std::max(10.0 * res_s, hatch_span_px);
                    double env_h1 = 1.0 - smoothstep(0.0, 1.0, norm_d);
                    double env_h2 = 1.0 - smoothstep(0.0, 0.56, norm_d);

                    if (env_h1 > 0.005) {
                        // Wide crisp burin-engraved diagonals (zero moire, clean needle taper!)
                        double p1 = (x * 0.79 - y * 0.61) / (7.6 * res_s);
                        double p2 = (x * 0.61 + y * 0.79) / (9.2 * res_s);

                        // Pure monotonic taper from dense dark rim to razor-thin vanishing tips
                        double duty1 = 0.015 + 0.42 * std::pow(env_h1, 1.30);
                        double duty2 = 0.010 + 0.34 * std::pow(env_h2, 1.45);

                        double h1 = ink_wave_line(p1, duty1, 0.065) * smoothstep(0.02, 0.14, env_h1);
                        double h2 = ink_wave_line(p2, duty2, 0.072) * smoothstep(0.04, 0.20, env_h2);

                        // Two delicate curved contour hairlines paralleling the shadow rim
                        double c1 = std::exp(-std::pow((d_in - solid_rim_px * 1.12 - 9.0 * res_s) / (0.85 * res_s), 2.0));
                        double c2 = std::exp(-std::pow((d_in - solid_rim_px * 1.12 - 21.0 * res_s) / (0.75 * res_s), 2.0));
                        double c_fade = (1.0 - smoothstep(0.84, 0.96, u)) * 0.68;

                        ink_cross = std::max({h1 * 0.95, h2 * 0.90, std::max(c1, c2) * c_fade});
                        ink_cross *= open_hatch;
                    }
                }

                // Compose velvet black rim over directional copperplate crosshatching
                double total_sh = std::max(ink_core, ink_cross);
                // Ultra-crisp deep carbon value (96%–100% ink density in solid core)
                ink_shadow = shadow_edge * clamp01(total_sh);
            }

            // -----------------------------------------------------------------
            // 3. SLIM WHITE PHOTON RIM + SINGLE RAZOR OUTER INK PHOTON RING
            //    (Zero ghost target circles! Cleanly occluded by foreground disk!)
            // -----------------------------------------------------------------
            double white_rim = 0.0;
            double ink_photon = 0.0;
            if (u < 0.95) {
                double rim_fade = 1.0 - smoothstep(0.84, 0.95, u);
                // Razor-slim warm-paper gap hugging right outside the jet-black shadow edge
                double gap_center = -1.9 * res_s;
                double gap_w = lerp(1.55, 1.15, final_fade) * res_s;
                white_rim = std::exp(-std::pow((px_from_shadow - gap_center) / std::max(0.7, gap_w), 2.0)) * rim_fade;
                // Keep white gap clean even when back-disk passes directly behind the photon rim
                white_rim = clamp01(white_rim * 1.12);

                // Single razor-sharp n=1 outer ink photon hairline (wrap-free subtle weight!)
                double ring_taper = 0.78 + 0.22 * (ux_bh * ux_bh - uy_bh * uy_bh);
                double ring_center = -4.2 * res_s;
                double ring_w = lerp(0.92, 0.62, final_fade) * res_s;
                double ring1 = std::exp(-std::pow((px_from_shadow - ring_center) / std::max(0.45, ring_w), 2.0)) *
                               ring_taper * rim_fade;
                ink_photon = ring1 * 0.90;

                // Ensure crisp real ray-traced boundary line right along shadow edge
                if (sh_grad > 0.5 && u < 0.90) {
                    ink_shadow = std::max(ink_shadow, 0.96);
                }
            }

            // -----------------------------------------------------------------
            // 4. COMPRESSED TRANSVERSE BAND (Late plunge -> y=50% hairline at f=59)
            // -----------------------------------------------------------------
            double ink_band = 0.0;
            if (u > 0.74) {
                double bw_in = smoothstep(0.74, 0.90, u);
                double half_thick = lerp(14.0, 0.68, smoothstep(0.76, 1.00, u)) * res_s;
                double ad = std::abs(eff_dist_px);

                double knot = lerp(0.84 + 0.16 * std::cos((pxn - 0.5) * TWO_PI * 1.5 - 0.45), 1.0, end_sharp);
                double band_core = std::exp(-std::pow(ad / std::max(0.55 * res_s, half_thick * 0.34), 2.0));

                // Fine parallel hairline echoes tightening smoothly down into the single rule
                double wing_env = std::exp(-ad / std::max(0.85 * res_s, half_thick * 1.15)) *
                                  (1.0 - smoothstep(0.93, 1.00, u));
                double wing_lines = ink_wave_line(eff_dist_px * (0.48 / res_s), 0.11, 0.16);
                double horiz_env = lerp(
                    smoothstep(0.0, 0.04, pxn) * (1.0 - smoothstep(0.96, 1.0, pxn)),
                    1.0,
                    end_sharp
                );
                ink_band = std::max(band_core * 0.98, wing_lines * wing_env * 0.48) * bw_in * knot * horiz_env;
            }

            // -----------------------------------------------------------------
            // 5. COMPOSITE WITH EXACT PHYSICAL OCCLUSION
            //    Back-to-front:
            //      (a) Far-side bent accretion disk + outer ink photon ring
            //      (b) Slim white photon rim separating shadow from back disk
            //      (c) Deep dense black-ink shadow (with plunge crosshatching)
            //      (d) Foreground accretion disk: negative-space warm paper ribbon
            //          carved cleanly across shadow/rim + crisp G-pen ink lines!
            //      (e) Late transverse horizon line convergence
            // -----------------------------------------------------------------
            double ink = std::max(ink_disk_back, ink_photon);
            // Carve slim crisp white photon rim between far disk and black shadow
            ink *= (1.0 - white_rim * 0.94);
            // Layer jet-black shadow strictly in front of far disk & back photon arc
            ink = std::max(ink, ink_shadow);

            // Physical foreground disk occlusion: carve clean luminous paper ribbon
            // across shadow & rim, then lay expressive calligraphic disk strokes on top!
            if (fg_carve > 0.001) {
                ink = ink * (1.0 - fg_carve * 0.97);
                ink = std::max(ink, ink_disk_front);
            }

            // Smooth convergence band onto y=50% hairline
            ink = std::max(ink, ink_band);
            if (u > 0.85) {
                double strip_allow = std::exp(-std::pow(eff_dist_px / lerp(95.0 * res_s, 1.8 * res_s, end_sharp), 2.0));
                double off_axis_keep = lerp(1.0, strip_allow, smoothstep(0.86, 0.99, u));
                ink = std::max(ink * off_axis_keep, ink_band);
            }

            // Frame 0 hero contract: spotless warm paper left of x=44% name area!
            if (left_clear_strength > 0.001) {
                double left_mask = smoothstep(0.41, 0.45, pxn);
                ink *= lerp(1.0, left_mask, left_clear_strength);
            }

            // Whisper of cotton-paper tooth inside mid-ink strokes only (never on pure paper or pure black)
            if (ink > 0.08 && ink < 0.88 && u < 0.96) {
                double g = paper_grain(x, y);
                ink = clamp01(ink * (0.94 + 0.12 * g));
            }

            // Crisp fountain-pen contrast curve preserving clean anti-aliased hairlines
            ink = clamp01(ink);
            double crisp = ink * ink * (3.0 - 2.0 * ink);
            ink = lerp(ink, crisp, 0.36);

            size_t o = idx * 3;
            out_rgb[o + 0] = static_cast<uint8_t>(std::lround(clamp01(lerp(pr, ir, ink) / 255.0) * 255.0));
            out_rgb[o + 1] = static_cast<uint8_t>(std::lround(clamp01(lerp(pg, ig, ink) / 255.0) * 255.0));
            out_rgb[o + 2] = static_cast<uint8_t>(std::lround(clamp01(lerp(pb, ib, ink) / 255.0) * 255.0));
        }
    }
}

// -----------------------------------------------------------------------------
// SHADER 2: Physically Shaded Relativistic Realism (EXACT Same Geometry & Rays!)
// Deep void, foreground disk occlusion, Doppler-beamed warm amber/incandescent
// accretion disk, razor-crisp pinpoint stars (zero blurry splats), smooth
// convergence to cool-white horizon hairline at frame 059.
// -----------------------------------------------------------------------------
void shade_real_frame(const CameraState& cam, int w, int h,
                      const std::vector<RaySample>& rays,
                      std::vector<uint8_t>& out_rgb) {
    out_rgb.resize(static_cast<size_t>(w) * h * 3);
    const double u = cam.u;
    const double res_s = static_cast<double>(h) / 720.0;
    const double px_per_rad_y = static_cast<double>(h) / (2.0 * cam.tan_half_vfov);
    const double band_phase = smoothstep(0.68, 0.98, u);
    const double end_sharp = smoothstep(0.92, 1.00, u);
    const double left_clear_strength = 1.0 - smoothstep(0.05, 0.30, u);

    auto blackbody_color = [](double t_norm, double& r, double& g, double& b) {
        double t = clamp01(t_norm);
        if (t < 0.28) {
            double k = t / 0.28;
            r = lerp(0.38, 0.94, k);
            g = lerp(0.08, 0.34, k);
            b = lerp(0.02, 0.06, k);
        } else if (t < 0.62) {
            double k = (t - 0.28) / 0.34;
            r = lerp(0.94, 1.00, k);
            g = lerp(0.34, 0.78, k);
            b = lerp(0.06, 0.40, k);
        } else {
            double k = (t - 0.62) / 0.38;
            r = lerp(1.00, 0.90, k);
            g = lerp(0.78, 0.95, k);
            b = lerp(0.40, 1.00, k);
        }
    };

    #pragma omp parallel for schedule(static)
    for (int y = 0; y < h; ++y) {
        double pyn = (y + 0.5) / static_cast<double>(h);
        for (int x = 0; x < w; ++x) {
            double pxn = (x + 0.5) / static_cast<double>(w);
            size_t idx = static_cast<size_t>(y) * w + x;
            const RaySample& s = rays[idx];

            double delta_a = static_cast<double>(s.alpha_obs) - cam.alpha_shadow;
            double px_from_shadow = delta_a * px_per_rad_y;
            double dy_center_px = (pyn - 0.5) * static_cast<double>(h);
            double eff_dist_px = lerp(px_from_shadow, dy_center_px, end_sharp);

            double cr = 0.005, cg = 0.006, cb = 0.009;

            // Razor-crisp 1px pinpoint stars outside shadow (zero blurry blobs!)
            if (!s.shadow && u < 0.94) {
                double g_sky = std::min(static_cast<double>(s.sky_g), 3.2);
                double sky_vis = (cam.r < 1.2) ? clamp01(std::pow(g_sky, 1.1)) : 1.0;
                double fade_end = 1.0 - smoothstep(0.84, 0.96, u);
                double temp = 0.5;
                double st = eval_pinpoint_star(x, y, w, h, rays, 58.0, 0.972, 101, &temp);
                if (st < 0.01) {
                    st = eval_pinpoint_star(x, y, w, h, rays, 118.0, 0.980, 211, &temp) * 0.68;
                }
                if (st > 0.01) {
                    double sr = lerp(0.76, 1.00, temp);
                    double sg = lerp(0.85, 0.94, temp);
                    double sb = lerp(1.00, 0.80, temp);
                    cr += st * sr * sky_vis * fade_end * 0.90;
                    cg += st * sg * sky_vis * fade_end * 0.90;
                    cb += st * sb * sky_vis * fade_end * 0.90;
                }
            }

            // Back-to-front disk accumulation preserving physical foreground occlusion
            double front_occlude = 0.0;
            if (s.hits[0].valid && s.hits[0].is_front) {
                front_occlude = smoothstep(0.015, 0.13, static_cast<double>(s.hits[0].emit));
            }
            double ring_vis = 1.0 - front_occlude * 0.95;

            auto blend_disk_hit = [&](const DiskHit& dh, int k) {
                double g_val = std::max(0.12, std::min(static_cast<double>(dh.g), 4.0));
                double intensity = dh.emit * std::pow(g_val, 2.55) * (k == 0 ? 1.25 : (k == 1 ? 1.05 : 1.32));
                double t_eff = 0.14 + 0.44 * (1.0 - (dh.r - R_DISK_IN) / (R_DISK_OUT - R_DISK_IN)) +
                               0.32 * clamp01((g_val - 0.82) * 0.90) + 0.24 * band_phase;
                double dr, dg, db;
                blackbody_color(t_eff, dr, dg, db);
                double alpha_d = clamp01(dh.emit * 1.15);
                cr = cr * (1.0 - 0.84 * alpha_d) + dr * intensity;
                cg = cg * (1.0 - 0.84 * alpha_d) + dg * intensity;
                cb = cb * (1.0 - 0.84 * alpha_d) + db * intensity;
            };

            // Pass 1: non-foreground disk crossings (far side, secondary arch, tertiary ring)
            for (int k = 2; k >= 0; --k) {
                const DiskHit& dh = s.hits[k];
                if (!dh.valid || dh.is_front) continue;
                blend_disk_hit(dh, k);
            }

            // Pass 2: slim crisp photon ring glow (properly occluded by foreground disk!)
            double ring_glow = (std::exp(-std::pow(std::abs(eff_dist_px + 1.2 * res_s) / (1.35 * res_s), 2.0)) * 1.18 +
                                std::exp(-std::pow(std::abs(eff_dist_px + 1.2 * res_s) / (5.2 * res_s), 2.0)) * 0.22 * (1.0 - end_sharp))
                               * ring_vis;
            cr += lerp(1.00, 0.85, band_phase) * ring_glow;
            cg += lerp(0.84, 0.93, band_phase) * ring_glow;
            cb += lerp(0.58, 1.00, band_phase) * ring_glow;

            // Pass 3: foreground disk crossing cleanly ON TOP of shadow & photon ring!
            if (s.hits[0].valid && s.hits[0].is_front) {
                blend_disk_hit(s.hits[0], 0);
            }

            // Pass 4: compressed cool-white transverse band converging to y=50% hairline
            if (u > 0.74) {
                double bw = smoothstep(0.74, 0.92, u);
                double ht = lerp(13.0, 0.74, smoothstep(0.76, 1.00, u)) * res_s;
                double b_glow = std::exp(-std::pow(std::abs(eff_dist_px) / std::max(0.58 * res_s, ht * 0.42), 2.0)) * 1.65;
                cr = lerp(cr, cr * 0.14 + 0.86 * b_glow, bw);
                cg = lerp(cg, cg * 0.14 + 0.93 * b_glow, bw);
                cb = lerp(cb, cb * 0.14 + 1.00 * b_glow, bw);
            }

            if (left_clear_strength > 0.001) {
                double lm = smoothstep(0.41, 0.45, pxn);
                cr = lerp(0.005, cr, lerp(1.0, lm, left_clear_strength));
                cg = lerp(0.006, cg, lerp(1.0, lm, left_clear_strength));
                cb = lerp(0.009, cb, lerp(1.0, lm, left_clear_strength));
            }

            auto tonemap = [](double v) {
                v = std::max(0.0, v);
                double m = (v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14);
                return std::pow(clamp01(m), 1.0 / 2.2);
            };
            size_t o = idx * 3;
            out_rgb[o + 0] = static_cast<uint8_t>(std::lround(tonemap(cr) * 255.0));
            out_rgb[o + 1] = static_cast<uint8_t>(std::lround(tonemap(cg) * 255.0));
            out_rgb[o + 2] = static_cast<uint8_t>(std::lround(tonemap(cb) * 255.0));
        }
    }
}

} // namespace

int main(int argc, char** argv) {
    int width = 1600;
    int height = 900;
    int total_frames = 60;
    int start_frame = 0;
    int end_frame = 59;
    std::string out_dir = "/tmp/bh_render";
    bool dump_ray_sample = false;

    for (int i = 1; i < argc; ++i) {
        std::string a = argv[i];
        if (a == "--width" && i + 1 < argc) width = std::atoi(argv[++i]);
        else if (a == "--height" && i + 1 < argc) height = std::atoi(argv[++i]);
        else if (a == "--frames" && i + 1 < argc) { total_frames = std::atoi(argv[++i]); end_frame = total_frames - 1; }
        else if (a == "--start" && i + 1 < argc) start_frame = std::atoi(argv[++i]);
        else if (a == "--end" && i + 1 < argc) end_frame = std::atoi(argv[++i]);
        else if (a == "--out" && i + 1 < argc) out_dir = argv[++i];
        else if (a == "--dump-sample") dump_ray_sample = true;
    }

    std::filesystem::create_directories(out_dir + "/ink");
    std::filesystem::create_directories(out_dir + "/real");

    std::vector<RaySample> rays(static_cast<size_t>(width) * height);
    std::vector<uint8_t> rgb_ink;
    std::vector<uint8_t> rgb_real;

    double t_all = omp_get_wtime();

    std::printf("frame |   u   |  r/rs  | sh_deg | fwd_deg | pt0_deg | cx_pct | vfov | ms\n");
    std::printf("------+-------+--------+--------+---------+---------+--------+------+------\n");

    for (int f = start_frame; f <= end_frame; ++f) {
        double t0 = omp_get_wtime();
        CameraState cam = make_camera(f, total_frames, width, height);

        #pragma omp parallel for schedule(dynamic, 8)
        for (int y = 0; y < height; ++y) {
            double pyn = (y + 0.5) / static_cast<double>(height);
            for (int x = 0; x < width; ++x) {
                double pxn = (x + 0.5) / static_cast<double>(width);
                Vec3 dir = ray_dir_for_pixel(cam, pxn, pyn);
                rays[static_cast<size_t>(y) * width + x] = trace_ray(cam, dir);
            }
        }

        shade_ink_frame(cam, width, height, rays, rgb_ink);
        shade_real_frame(cam, width, height, rays, rgb_real);

        char name[32];
        std::snprintf(name, sizeof(name), "%03d.ppm", f);
        write_ppm(out_dir + "/ink/" + name, width, height, rgb_ink);
        write_ppm(out_dir + "/real/" + name, width, height, rgb_real);

        if (dump_ray_sample && (f == 0 || f == 36 || f == 40 || f == 59)) {
            char bname[64];
            std::snprintf(bname, sizeof(bname), "%s/rays_%03d.bin", out_dir.c_str(), f);
            write_ray_dump(bname, width, height, rays);
        }

        double ms = (omp_get_wtime() - t0) * 1000.0;
        double sh_inward_deg = (180.0 - cam.alpha_shadow * 180.0 / PI);
        double fwd_a_deg = std::acos(std::max(-1.0, std::min(1.0, dot(cam.forward, cam.rhat)))) * 180.0 / PI;
        double pt0_deg = (cam.r < 1.0) ? (cam.alpha_pt0 * 180.0 / PI) : 0.0;
        double cx_pct = (0.5 + 0.5 * cam.center_x_ndc) * 100.0;
        std::printf("%5d | %5.3f | %6.3f | %6.2f | %7.2f | %7.2f | %6.2f | %4.1f | %5.0f\n",
                    f, cam.u, cam.r, sh_inward_deg, fwd_a_deg, pt0_deg, cx_pct,
                    cam.vfov_rad * 180.0 / PI, ms);
        std::fflush(stdout);
    }

    std::printf("Total elapsed: %.2fs\n", omp_get_wtime() - t_all);
    return 0;
}
