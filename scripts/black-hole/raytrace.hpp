#pragma once

#include <algorithm>
#include <cmath>
#include <cstdint>
#include <limits>
#include <vector>

namespace bh {

constexpr double PI = 3.1415926535897932384626433832795;
constexpr double TWO_PI = 2.0 * PI;
// Units: r_s = 2GM/c^2 = 1.0  =>  M = 0.5
constexpr double RS = 1.0;
constexpr double R_PHOTON = 1.5;                 // 3M
constexpr double B_CRIT = 2.598076211353316;     // 3*sqrt(3)/2 * r_s
constexpr double R_DISK_IN = 3.0;                // ISCO = 6M = 3 r_s
constexpr double R_DISK_OUT = 6.2;               // Sculptural outer radius clearing left 44% naturally
constexpr double R_SKY = 60.0;                   // Outer celestial sphere cutoff

struct Vec3 {
    double x = 0.0;
    double y = 0.0;
    double z = 0.0;

    Vec3 operator+(const Vec3& o) const { return {x + o.x, y + o.y, z + o.z}; }
    Vec3 operator-(const Vec3& o) const { return {x - o.x, y - o.y, z - o.z}; }
    Vec3 operator-() const { return {-x, -y, -z}; }
    Vec3 operator*(double s) const { return {x * s, y * s, z * s}; }
    Vec3 operator/(double s) const { return {x / s, y / s, z / s}; }
    Vec3& operator+=(const Vec3& o) { x += o.x; y += o.y; z += o.z; return *this; }
};

inline double dot(const Vec3& a, const Vec3& b) {
    return a.x * b.x + a.y * b.y + a.z * b.z;
}

inline Vec3 cross(const Vec3& a, const Vec3& b) {
    return {
        a.y * b.z - a.z * b.y,
        a.z * b.x - a.x * b.z,
        a.x * b.y - a.y * b.x
    };
}

inline double norm(const Vec3& a) {
    return std::sqrt(dot(a, a));
}

inline Vec3 normalize(const Vec3& a) {
    double n = norm(a);
    return (n > 1e-18) ? (a / n) : Vec3{0.0, 0.0, 0.0};
}

inline double clamp01(double v) {
    return std::max(0.0, std::min(1.0, v));
}

inline double smoothstep(double e0, double e1, double x) {
    double t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3.0 - 2.0 * t);
}

inline double lerp(double a, double b, double t) {
    return a + (b - a) * t;
}

// Deterministic hash & smooth 2D/3D value noise for temporally coherent disk filaments
inline uint32_t hash_u32(uint32_t x) {
    x ^= x >> 16;
    x *= 0x7feb352du;
    x ^= x >> 15;
    x *= 0x846ca68bu;
    x ^= x >> 16;
    return x;
}

inline double hash2(int ix, int iy, uint32_t seed = 0u) {
    uint32_t h = hash_u32(static_cast<uint32_t>(ix) * 374761393u +
                          static_cast<uint32_t>(iy) * 668265263u + seed * 1442695041u);
    return static_cast<double>(h) * (1.0 / 4294967296.0);
}

inline double value_noise_periodic_theta(double r_coord, double phi, int n_theta, uint32_t seed) {
    // Periodic in phi with period 2*PI divided into n_theta cells
    double u = (phi / TWO_PI) * n_theta;
    while (u < 0.0) u += n_theta;
    int i0 = static_cast<int>(std::floor(u)) % n_theta;
    if (i0 < 0) i0 += n_theta;
    int i1 = (i0 + 1) % n_theta;
    double fu = u - std::floor(u);
    fu = fu * fu * (3.0 - 2.0 * fu);

    int j0 = static_cast<int>(std::floor(r_coord));
    int j1 = j0 + 1;
    double fv = r_coord - std::floor(r_coord);
    fv = fv * fv * (3.0 - 2.0 * fv);

    double a = hash2(i0, j0, seed);
    double b = hash2(i1, j0, seed);
    double c = hash2(i0, j1, seed);
    double d = hash2(i1, j1, seed);
    return lerp(lerp(a, b, fu), lerp(c, d, fu), fv);
}

// Structured accretion disk emission & filament density (0..1) evaluated at equatorial (r, phi).
// Phase shifts smoothly with frame progress u for coherent Keplerian shear.
inline double disk_emission_profile(double r, double phi, double u_prog,
                                    double* out_filament = nullptr,
                                    double* out_spiral_ring = nullptr) {
    if (r < R_DISK_IN || r > R_DISK_OUT) return 0.0;

    // Smooth inner edge (ISCO ramp) and graceful tapering outer edge
    double inner = smoothstep(R_DISK_IN, R_DISK_IN + 0.24, r);
    double outer = 1.0 - smoothstep(R_DISK_OUT - 2.2, R_DISK_OUT, r);
    outer = std::pow(outer, 1.55);

    // Novikov-Thorne-inspired radial brightness peaking just outside ISCO
    double x = r / R_DISK_IN;
    double radial_nt = std::pow(x, -1.95) * (1.0 - 0.80 * std::sqrt(1.0 / x));
    radial_nt = clamp01(radial_nt * 3.35);

    // Subtle differential Keplerian shear advance across the plunge
    double omega = 1.0 / std::sqrt(2.0 * r * r * r);
    double phi_s = phi - omega * (u_prog * 2.4);

    // Logarithmic spiral coordinates for coherent magneto-rotational filaments
    double lr = std::log(r / R_DISK_IN);
    double spiral_a = phi_s + 5.6 * lr;
    double spiral_b = phi_s + 10.5 * lr;
    double spiral_c = phi_s * 2.0 + 16.0 * lr;

    double f1 = value_noise_periodic_theta(r * 2.4, spiral_a, 14, 11);
    double f2 = value_noise_periodic_theta(r * 5.2, spiral_b, 28, 29);
    double f3 = value_noise_periodic_theta(r * 9.5, spiral_c, 40, 53);

    double filament = 0.52 * f1 + 0.31 * f2 + 0.17 * f3;

    // Distinct concentric plasma lanes / Keplerian ringlets for expressive linework
    double ring1 = 0.5 + 0.5 * std::cos(lr * 32.0 + f1 * 2.4);
    double ring2 = 0.5 + 0.5 * std::cos(lr * 68.0 + f2 * 3.0);
    double spiral_ridge = 0.5 + 0.5 * std::cos(spiral_a * 2.0 + lr * 20.0 + f1 * 2.0);

    double tex = 0.44 + 0.56 * clamp01(0.46 * filament + 0.32 * ring1 + 0.22 * spiral_ridge);
    double emit = inner * outer * radial_nt * tex * (0.86 + 0.14 * ring2);

    if (out_filament) *out_filament = filament;
    if (out_spiral_ring) *out_spiral_ring = 0.55 * ring1 + 0.45 * spiral_ridge;
    return emit;
}

struct DiskHit {
    float r = 0.0f;
    float phi = 0.0f;
    float g = 1.0f;          // relativistic Doppler + gravitational shift nu_obs / nu_emit
    float emit = 0.0f;       // intrinsic emission strength
    float filament = 0.0f;   // 0..1 filament density
    float ring_wave = 0.0f;  // 0..1 concentric ring phase
    uint8_t order = 0;       // 0 = primary, 1 = secondary arch, 2+ = higher photon rings
    uint8_t is_front = 0;    // 1 if crossing lies between camera and black hole midplane (occludes photon ring)
    uint8_t valid = 0;
};

struct RaySample {
    float b_norm = 0.0f;       // b / B_CRIT
    float closest_r = 1e6f;    // minimum r reached
    float alpha_obs = 0.0f;    // observer angle from +rhat (rad)
    float pT = 1.0f;           // conserved Killing energy factor (p_T > 0 means external universe)
    float sky_lon = 0.0f;      // escaped direction longitude
    float sky_lat = 0.0f;      // escaped direction latitude
    float sky_deflect = 0.0f;  // total deflection angle (rad)
    float sky_g = 1.0f;        // sky frequency shift 1 / p_T
    float hit_count = 0.0f;    // total equatorial crossings hitting the disk
    uint8_t shadow = 0;        // 1 if captured / shadow (no escape to outside infinity)
    DiskHit hits[3];           // up to 3 disk crossings (n=0,1,2+)
};

struct CameraState {
    int frame = 0;
    int total_frames = 60;
    double u = 0.0;            // normalized progress [0, 1]
    double r = 20.0;           // observer radius r / r_s
    double incl_rad = 0.0;     // elevation above equatorial disk plane
    double pitch_rad = 0.0;    // 0 = looking straight at BH (-rhat), ~pi/2 = looking sideways
    double center_x_ndc = 0.0; // screen horizontal shift of BH center (+0.30 => x=65%)
    double vfov_rad = 0.88;    // vertical FOV
    Vec3 pos;
    Vec3 rhat;
    Vec3 forward;
    Vec3 right;
    Vec3 up;
    double tan_half_vfov = 0.45;
    double tan_half_hfov = 0.80;
    double alpha_pt0 = PI;     // arccos(-sqrt(r)) for r <= 1
    double alpha_shadow = 0.0; // exact PG raindrop shadow half-angle from +rhat
    double horizon_blend = 0.0;
    double end_line_blend = 0.0;
};

inline double compute_alpha_shadow(double r) {
    // Exact C^inf closed-form shadow half-angle (measured from +rhat) for a
    // Painleve-Gullstrand raindrop observer falling from rest at infinity.
    //
    // Critical impact parameter condition:
    //   r * sin(alpha) = B_CRIT * (1 + cos(alpha) / sqrt(r)),  B_CRIT^2 = 27/4.
    // Rearranging as (B_CRIT/sqrt(r))*cos(a) - r*sin(a) = -B_CRIT and using the
    // exact factorization 4r^3 - 27r + 27 = (2r - 3)^2 (r + 3) >= 0 gives a single
    // branch-free root valid across r > 1.5 (inward critical ray), r = 1.5
    // (photon sphere tangent), 1.0 < r < 1.5 (outward escaping critical ray),
    // and 0 < r <= 1.0 (inside event horizon, p_T > 0 escaping branch).
    double r_safe = std::max(r, 1e-12);
    double b2 = B_CRIT * B_CRIT;
    double sqrt_r = std::sqrt(r_safe);
    double num = -b2 / sqrt_r - (r_safe - R_PHOTON) * std::sqrt(r_safe * (r_safe + 3.0));
    double den = r_safe * r_safe + b2 / r_safe;
    double cos_a = std::max(-1.0, std::min(1.0, num / den));
    return std::acos(cos_a);
}

inline CameraState make_camera(int frame, int total_frames, int width, int height) {
    CameraState cam;
    cam.frame = frame;
    cam.total_frames = total_frames;
    cam.u = (total_frames > 1) ? static_cast<double>(frame) / static_cast<double>(total_frames - 1) : 0.0;
    double u = cam.u;

    // Smooth piecewise-log radial free fall from r=15.6 down to r=0.0045.
    // Opening shadow radius ~0.151 of frame height (diameter ~30.2%, bolder than 0.134)
    // while keeping the entire visible disk naturally clear of the left 44% name area.
    struct Knot { double u; double lr; };
    static const Knot knots[] = {
        {0.00, std::log(15.6)},
        {0.16, std::log(9.6)},
        {0.32, std::log(5.1)},
        {0.48, std::log(2.55)},
        {0.60, std::log(1.48)},  // crossing photon sphere ~frame 35-36
        {0.68, std::log(0.98)},  // seamless horizon crossing ~frame 40
        {0.78, std::log(0.42)},
        {0.87, std::log(0.11)},
        {0.94, std::log(0.024)},
        {1.00, std::log(0.0045)}
    };
    const int nk = sizeof(knots) / sizeof(knots[0]);
    double lr = knots[nk - 1].lr;
    for (int i = 0; i < nk - 1; ++i) {
        if (u >= knots[i].u && u <= knots[i + 1].u) {
            double t = (u - knots[i].u) / (knots[i + 1].u - knots[i].u);
            // Smooth cubic Catmull-Rom blend between log-knots for continuous velocity
            double lr0 = knots[std::max(0, i - 1)].lr;
            double lr1 = knots[i].lr;
            double lr2 = knots[i + 1].lr;
            double lr3 = knots[std::min(nk - 1, i + 2)].lr;
            double t2 = t * t;
            double t3 = t2 * t;
            lr = 0.5 * ((2.0 * lr1) +
                        (-lr0 + lr2) * t +
                        (2.0 * lr0 - 5.0 * lr1 + 4.0 * lr2 - lr3) * t2 +
                        (-lr0 + 3.0 * lr1 - 3.0 * lr2 + lr3) * t3);
            break;
        }
    }
    cam.r = std::exp(lr);

    // Stronger initial inclination above equatorial plane (y=0) gives a dramatically
    // arched overhead disk and clean under-arch, easing gently during descent.
    cam.incl_rad = lerp(14.6, 8.8, smoothstep(0.14, 0.72, u)) * (PI / 180.0);
    cam.rhat = normalize({std::cos(cam.incl_rad), std::sin(cam.incl_rad), 0.0});
    cam.pos = cam.rhat * cam.r;

    // Right axis lies strictly horizontal in the equatorial disk plane (left side = +Z = approaching)
    Vec3 right_base = {0.0, 0.0, -1.0};
    Vec3 up_base = normalize(cross(right_base, -cam.rhat)); // mostly +Y, perpendicular to rhat

    cam.alpha_pt0 = (cam.r < 1.0) ? std::acos(-std::sqrt(cam.r)) : PI;
    cam.alpha_shadow = compute_alpha_shadow(cam.r);

    // Earlier, completely smooth C^inf pitch toward the upper shadow limb (alpha_shadow).
    // Eliminates the previous jump at r=1.0 AND avoids blank/black mid-plunge frames:
    // the curved photon rim and arched accretion band stay sweeping across upper-mid frame
    // from frame ~22 all the way through convergence onto y=50% at frame 59.
    double pitch_t = std::pow(smoothstep(0.26, 0.84, u), 1.05);
    double forward_alpha = lerp(PI, cam.alpha_shadow, pitch_t);

    // Slight FOV widening during the crossing for majestic scale, then crisp framing for the band
    double vfov_deg = 44.5 + 18.5 * smoothstep(0.32, 0.72, u) - 9.0 * smoothstep(0.82, 1.00, u);
    cam.vfov_rad = vfov_deg * (PI / 180.0);
    double aspect = static_cast<double>(width) / static_cast<double>(height);
    cam.tan_half_vfov = std::tan(0.5 * cam.vfov_rad);
    cam.tan_half_hfov = cam.tan_half_vfov * aspect;

    // First frame contract: BH centered at x = 65% (NDC x = +0.30), y = 50%.
    // Smoothly glides to horizontal center x = 50% (NDC x = 0.0) by mid-approach.
    double shift_t = 1.0 - smoothstep(0.03, 0.38, u);
    cam.center_x_ndc = 0.30 * shift_t;

    // Construct camera basis pitched smoothly around right_base
    cam.forward = normalize(cam.rhat * std::cos(forward_alpha) + up_base * std::sin(forward_alpha));
    cam.right = right_base;
    cam.up = normalize(cross(cam.right, cam.forward));

    // Artistic transition weights (strictly smooth & continuous, zero cuts)
    cam.horizon_blend = smoothstep(0.50, 0.76, u);
    cam.end_line_blend = smoothstep(0.88, 1.00, u);
    return cam;
}

inline Vec3 ray_dir_for_pixel(const CameraState& cam, double px_norm, double py_norm) {
    // px_norm, py_norm in [0, 1]; screen x=0 left, y=0 top
    double ndc_x = (2.0 * px_norm - 1.0) - cam.center_x_ndc;
    double ndc_y = 1.0 - 2.0 * py_norm;
    return normalize(cam.forward + cam.right * (ndc_x * cam.tan_half_hfov) + cam.up * (ndc_y * cam.tan_half_vfov));
}

// Painleve-Gullstrand Cartesian Hamiltonian null geodesic derivatives:
// H = 1/2 [ |q|^2 - (pT - beta * q_r)^2 ] = 0,  beta = r^(-1/2)
inline void pg_rhs(const Vec3& x, const Vec3& q, double pT, Vec3& dx, Vec3& dq) {
    double r2 = dot(x, x);
    double r = std::sqrt(std::max(r2, 1e-12));
    double invr = 1.0 / r;
    Vec3 rhat = x * invr;
    double beta = std::sqrt(invr);
    double qr = dot(q, rhat);
    double W = pT - beta * qr;
    dx = q + rhat * (beta * W);
    dq = (rhat * (1.5 * qr) - q) * (beta * W * invr);
}

inline void rk4_step(Vec3& x, Vec3& q, double pT, double h) {
    Vec3 dx1, dq1, dx2, dq2, dx3, dq3, dx4, dq4;
    pg_rhs(x, q, pT, dx1, dq1);
    pg_rhs(x + dx1 * (0.5 * h), q + dq1 * (0.5 * h), pT, dx2, dq2);
    pg_rhs(x + dx2 * (0.5 * h), q + dq2 * (0.5 * h), pT, dx3, dq3);
    pg_rhs(x + dx3 * h, q + dq3 * h, pT, dx4, dq4);
    double s = h / 6.0;
    x += (dx1 + dx2 * 2.0 + dx3 * 2.0 + dx4) * s;
    q += (dq1 + dq2 * 2.0 + dq3 * 2.0 + dq4) * s;
}

// Exact backward ray trace from raindrop observer at cam.pos looking along d_obs
inline RaySample trace_ray(const CameraState& cam, const Vec3& d_obs) {
    RaySample res;
    Vec3 x = cam.pos;
    Vec3 q = d_obs; // exact PG covariant spatial momentum at observer: q(0) = d_obs
    double r0 = cam.r;
    double beta0 = 1.0 / std::sqrt(r0);
    double d_dot_r = dot(d_obs, cam.rhat);
    double clamped_cos = std::max(-1.0, std::min(1.0, d_dot_r));
    res.alpha_obs = static_cast<float>(std::acos(clamped_cos));

    double pT = 1.0 + beta0 * d_dot_r;
    res.pT = static_cast<float>(pT);
    res.sky_g = static_cast<float>(1.0 / std::max(std::abs(pT), 1e-4));

    Vec3 L_vec = cross(x, q);
    double L = norm(L_vec);
    double b = (std::abs(pT) > 1e-12) ? (L / std::abs(pT)) : 1e9;
    res.b_norm = static_cast<float>(std::min(b / B_CRIT, 50.0));
    res.closest_r = static_cast<float>(r0);

    // Analytic exact shadow classification for rays inside the event horizon:
    // Any ray at r < 1 with pT <= 0 comes from the anti-horizon (not our external universe).
    // Any ray at r < 1 with pT > 0 and b >= B_CRIT turns around inside r=1.5 and never reaches
    // the accretion disk (r >= 3) or outside infinity.
    if (r0 <= 1.0001) {
        if (pT <= 1e-9 || b >= B_CRIT) {
            res.shadow = 1;
            return res;
        }
    }

    // Outside r > 1.5: if initially moving inward (dr/dlam < 0) and b < B_CRIT, ray plunges across
    // horizon (still trace disk crossings before it enters r <= 1.0!).
    int max_steps = (r0 < 0.08) ? 1400 : 620;
    double prev_y = x.y;
    Vec3 prev_x = x;
    Vec3 prev_q = q;
    double min_r = r0;
    int hit_n = 0;
    bool escaped = false;
    bool captured = false;

    // Fast radial-adaptive step control keeping accuracy high near photon sphere & r->0
    for (int step = 0; step < max_steps; ++step) {
        double r = norm(x);
        if (r < min_r) min_r = r;

        if (r >= R_SKY) {
            escaped = true;
            break;
        }
        // Only terminate captured rays once they pass inside the horizon (and can no longer hit disk)
        if (r0 > 1.0 && r < 0.995) {
            captured = true;
            break;
        }

        // Compute adaptive affine step h proportional to distance to origin and curvature
        Vec3 dx, dq;
        pg_rhs(x, q, pT, dx, dq);
        double speed = std::max(norm(dx), 1e-6);
        double qrate = norm(dq);

        // Smaller step near disk plane y=0 when in disk radial range for crisp intersection.
        // Scale h_min down with r so strong curvature near r -> 0 (r = 0.0045) never overshoots.
        double h_dist = (r < 1.0) ? (0.045 * r) : ((r < 4.5) ? (0.055 * (r - 0.65)) : (0.11 * r));
        if (r < 1.0) h_dist = std::max(h_dist, 1e-5);
        double h_geo = (r < 1.0) ? (h_dist / speed) : (std::max(h_dist, 0.025) / speed);
        double h_curv = (qrate > 1e-9) ? (0.045 / qrate) : 1.0;
        double h = std::min(h_geo, h_curv);
        double h_floor = (r < 0.1) ? std::max(1e-6, 0.0005 * r) : 0.00018;
        h = std::max(h, h_floor);

        // Tighten step gently near equatorial plane crossings (if outside r_in - 0.5)
        if (r > 2.2 && r < R_DISK_OUT + 1.5 && std::abs(dx.y) > 1e-6) {
            double h_plane = std::abs(x.y / dx.y) * 0.6;
            if (h_plane > 0.002 && h_plane < h) {
                h = std::max(h_plane, h * 0.25);
            }
        }

        // Prevent wild overshoot across r = 1.0 from inside
        if (r < 1.05 && dot(dx, x) > 0.0) {
            double dr_dt = dot(dx, x) / std::max(r, 1e-9);
            if (dr_dt > 1e-6 && r < 0.85) {
                double max_dr_step = 0.08 * r;
                h = std::min(h, std::max(h_floor, max_dr_step / dr_dt));
            }
        }

        prev_x = x;
        prev_q = q;
        prev_y = x.y;

        rk4_step(x, q, pT, h);

        // Renormalize small numerical drift in |q| relative to W = pT - beta*qr when safe (r > 0.01)
        // Exact null shell: |q| = |pT - beta*qr|
        // (Actually RK4 with these step sizes holds H=0 to <1e-5; skip renormalization inside r<0.02
        // where pT - beta*qr can be near cancellation.)

        // Check equatorial plane crossing (y = 0)
        if (prev_y * x.y <= 0.0 && (prev_y != x.y)) {
            double f = prev_y / (prev_y - x.y);
            f = clamp01(f);
            Vec3 hx = prev_x + (x - prev_x) * f;
            Vec3 hq = prev_q + (q - prev_q) * f;
            double hr = norm(hx);
            if (hr >= R_DISK_IN && hr <= R_DISK_OUT) {
                double hphi = std::atan2(hx.z, hx.x);
                double fil = 0.0, rw = 0.0;
                double emit = disk_emission_profile(hr, hphi, cam.u, &fil, &rw);
                if (emit > 1e-4) {
                    // Exact relativistic Keplerian 4-velocity in PG coords (M = 0.5)
                    double omega = 1.0 / std::sqrt(2.0 * hr * hr * hr);
                    double ut = 1.0 / std::sqrt(std::max(1.0 - 1.5 / hr, 1e-6));
                    // v_orb = omega * (y_hat x hx) = omega * (hx.z, 0, -hx.x) -> left side (+Z) approaches +X camera!
                    Vec3 v_orb = {omega * hx.z, 0.0, -omega * hx.x};
                    double denom = ut * (pT + dot(hq, v_orb));
                    double g = (std::abs(denom) > 1e-4) ? (1.0 / denom) : 0.0;
                    g = std::max(0.0, std::min(g, 8.0));

                    if (hit_n < 3) {
                        DiskHit& dh = res.hits[hit_n];
                        dh.r = static_cast<float>(hr);
                        dh.phi = static_cast<float>(hphi);
                        dh.g = static_cast<float>(g);
                        dh.emit = static_cast<float>(emit);
                        dh.filament = static_cast<float>(fil);
                        dh.ring_wave = static_cast<float>(rw);
                        dh.order = static_cast<uint8_t>(hit_n);
                        // Foreground occlusion flag: crossing lies on the near side of the black hole
                        // (between camera and midplane), so it physically passes IN FRONT of the shadow & photon ring!
                        double front_proj = dot(hx, cam.rhat);
                        double dist_cam = norm(hx - cam.pos);
                        dh.is_front = (cam.r > 2.2 && hit_n == 0 && front_proj > 0.0 && dist_cam < cam.r) ? 1 : 0;
                        dh.valid = 1;
                    }
                    ++hit_n;
                }
            }
        }
    }

    res.closest_r = static_cast<float>(min_r);
    res.hit_count = static_cast<float>(hit_n);
    res.shadow = (captured || !escaped) ? 1 : 0;

    if (escaped) {
        Vec3 dir_out = normalize(x);
        double lon = std::atan2(dir_out.z, dir_out.x);
        double lat = std::asin(std::max(-1.0, std::min(1.0, dir_out.y)));
        res.sky_lon = static_cast<float>(lon);
        res.sky_lat = static_cast<float>(lat);
        double cos_def = std::max(-1.0, std::min(1.0, dot(dir_out, d_obs)));
        res.sky_deflect = static_cast<float>(std::acos(cos_def));
    }

    return res;
}

} // namespace bh
