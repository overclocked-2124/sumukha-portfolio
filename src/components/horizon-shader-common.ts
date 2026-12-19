/**
 * Shared GLSL 300 es primitives for the realistic Horizon WebGL2 Schwarzschild engine.
 *
 * - Texture-accelerated 2D smoothstep value noise, FBM/ridged turbulence, and
 *   precomputed periodic curl-flow LUT (1 hardware bilinear fetch per octave
 *   instead of 4 ALU hashes + interpolation math).
 * - Adaptive symplectic Velocity-Verlet Schwarzschild null-geodesic integrator
 *   (r_s = 1.0, photon sphere r = 1.5, critical impact parameter b_c = 1.5 * sqrt(3))
 *   with exact RK4 equatorial-crossing refinement and analytic outer-miss early-out.
 */

export const HORIZON_VERTEX_SHADER = `#version 300 es
precision highp float;

const vec2 VERTS[3] = vec2[3](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);

void main() {
  gl_Position = vec4(VERTS[gl_VertexID], 0.0, 1.0);
}
`;

// One-shot GPU bake shader producing a seamless 512x512 RGBA8 periodic disk noise LUT.
// R: 3-octave FBM (eddyMask), G: 3-octave ridged (ridgeMacro),
// B: 4-octave ridged fine (ridgeFine), A: 3-octave FBM offset (riftNoise).
export const HORIZON_DISK_LUT_FRAGMENT_SHADER = `#version 300 es
precision highp float;

out vec4 fragColor;
uniform sampler2D uNoiseTex;

float pNoise(vec2 uv, float period, int ch) {
  vec2 p = uv * period;
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  int per = int(period);
  ivec2 i0 = ivec2(i);
  int x0 = ((i0.x % per) + per) % per;
  int y0 = ((i0.y % per) + per) % per;
  int x1 = (x0 + 1) % per;
  int y1 = (y0 + 1) % per;
  vec4 va = texelFetch(uNoiseTex, ivec2(x0, y0), 0);
  vec4 vb = texelFetch(uNoiseTex, ivec2(x1, y0), 0);
  vec4 vc = texelFetch(uNoiseTex, ivec2(x0, y1), 0);
  vec4 vd = texelFetch(uNoiseTex, ivec2(x1, y1), 0);
  float a = ch == 0 ? va.r : (ch == 1 ? va.g : (ch == 2 ? va.b : va.a));
  float b = ch == 0 ? vb.r : (ch == 1 ? vb.g : (ch == 2 ? vb.b : vb.a));
  float c = ch == 0 ? vc.r : (ch == 1 ? vc.g : (ch == 2 ? vc.b : vc.a));
  float d = ch == 0 ? vd.r : (ch == 1 ? vd.g : (ch == 2 ? vd.b : vd.a));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float pFbm3(vec2 uv, float baseP, int ch) {
  float s = 0.0;
  float a = 0.54;
  float p = baseP;
  for (int i = 0; i < 3; i++) {
    s += a * pNoise(uv, p, ch);
    uv = uv + vec2(0.19, 0.37);
    p *= 2.0;
    a *= 0.50;
  }
  return s;
}

float pRidged3(vec2 uv, float baseP, int ch) {
  float s = 0.0;
  float a = 0.56;
  float norm = 0.0;
  float p = baseP;
  for (int i = 0; i < 3; i++) {
    float r = 1.0 - abs(2.0 * pNoise(uv, p, ch) - 1.0);
    s += a * r * r;
    norm += a;
    uv = uv + vec2(0.31, 0.13);
    p *= 2.0;
    a *= 0.50;
  }
  return s / max(norm, 1e-4);
}

float pRidged4(vec2 uv, float baseP, int ch) {
  float s = 0.0;
  float a = 0.55;
  float norm = 0.0;
  float p = baseP;
  for (int i = 0; i < 4; i++) {
    float r = 1.0 - abs(2.0 * pNoise(uv, p, ch) - 1.0);
    s += a * r * r;
    norm += a;
    uv = uv + vec2(0.17, 0.43);
    p *= 2.0;
    a *= 0.50;
  }
  return s / max(norm, 1e-4);
}

void main() {
  vec2 uv = gl_FragCoord.xy / 512.0;
  float eddy = pFbm3(uv, 8.0, 0);
  float ridgeM = pRidged3(uv + vec2(0.11, 0.27), 8.0, 1);
  float ridgeF = pRidged4(uv + vec2(0.41, 0.19), 12.0, 2);
  float rift = pFbm3(uv + vec2(0.63, 0.37), 8.0, 3);
  fragColor = vec4(eddy, ridgeM, ridgeF, rift);
}
`;

export const HORIZON_COMMON_GLSL = /* glsl */ `
const float PI = 3.14159265359;
const float TAU = 6.28318530718;
// Schwarzschild units: r_s = 1.0, photon sphere = 1.5, b_c = 1.5 * sqrt(3)
const float B_CRIT = 2.59807621135;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Periodic 3-octave FBM value + analytic gradient packed in uFlowTex (RGBA8).
// Returns vec3(value [0..1], dval/dx, dval/dy) in a single texture fetch.
vec3 sampleFlowD(vec2 p) {
  vec4 f = texture(uFlowTex, p * 0.125);
  return vec3(f.r, (f.gb - 0.5) * 4.0);
}

struct DiskHit {
  float hit;      // 1.0 if valid equatorial crossing
  float r;        // Schwarzschild radial coordinate
  float phi;      // Equatorial azimuthal angle
  float doppler;  // Signed projection along orbital velocity [-1, 1]
  float mu;       // |dot(rayDir, diskNormal)| for grazing optical depth
  float order;    // 0.0 primary direct/lensed, 1.0 secondary photon ring
};

struct TraceResult {
  float captured;    // 1.0 if ray falls into the event horizon
  float rMin;        // Minimum Schwarzschild radius reached
  float bImpact;     // Curved-space impact parameter
  float photonGlow;  // Closeness integral near photon sphere r = 1.5
  vec3 skyDir;       // Escaped asymptotic direction for subtle gravitational lensing
  DiskHit h0;
  DiskHit h1;
};

// Schwarzschild null geodesic ODE: u'' + u = 1.5 * u^2 where u = 1 / r
vec2 geodesicDeriv(vec2 s) {
  return vec2(s.y, 1.5 * s.x * s.x - s.x);
}

// High-accuracy RK4 reserved strictly for exact equatorial-crossing evaluation
vec2 rk4Step(vec2 s, float h) {
  vec2 k1 = geodesicDeriv(s);
  vec2 k2 = geodesicDeriv(s + 0.5 * h * k1);
  vec2 k3 = geodesicDeriv(s + 0.5 * h * k2);
  vec2 k4 = geodesicDeriv(s + h * k3);
  return s + (h / 6.0) * (k1 + 2.0 * k2 + 2.0 * k3 + k4);
}

// Symplectic Velocity-Verlet step for Schwarzschild u'' = 1.5*u^2 - u.
// Evaluates acceleration once per new point (vs 4x in RK4) while conserving the
// photon orbital Hamiltonian over long curves near the photon sphere.
vec3 verletStep(vec2 s, float a, float h) {
  float uNext = s.x + h * (s.y + 0.5 * h * a);
  float aNext = 1.5 * uNext * uNext - uNext;
  float vNext = s.y + 0.5 * h * (a + aNext);
  return vec3(uNext, vNext, aNext);
}

DiskHit makeDiskHit(
  float uCross,
  float vCross,
  float phiCross,
  vec3 e1,
  vec3 e2,
  vec3 diskX,
  vec3 diskZ,
  vec3 diskN,
  float order
) {
  DiskHit d;
  d.hit = 0.0;
  d.r = 1.0 / max(uCross, 1e-4);
  d.phi = 0.0;
  d.doppler = 0.0;
  d.mu = 0.25;
  d.order = order;

  if (uCross <= 0.015 || uCross >= 0.995) {
    return d;
  }

  float cp = cos(phiCross);
  float sp = sin(phiCross);
  vec3 posDir = cp * e1 + sp * e2;

  // Normalized photon tangent direction traveling forward in phi
  vec3 rayTan = normalize((-sp * e1 + cp * e2) * uCross - posDir * vCross);

  float dx = dot(posDir, diskX);
  float dz = dot(posDir, diskZ);
  d.phi = atan(dz, dx);

  // Prograde orbital velocity: approaching left side (x < 0) moves toward camera (+Z)
  vec3 orbDir = normalize(dz * diskX - dx * diskZ);

  // Beaming uses observed photon arrival vector (-rayTan)
  d.doppler = dot(orbDir, -rayTan);
  d.mu = clamp(abs(dot(rayTan, diskN)), 0.04, 1.0);
  d.hit = 1.0;
  return d;
}

TraceResult traceSchwarzschild(
  vec3 ro,
  vec3 rd,
  float r0,
  vec3 e1,
  float cosPsi,
  vec3 sinVec,
  float sinPsi,
  float bImpact,
  vec3 diskX,
  vec3 diskZ,
  vec3 diskN,
  float rOuter,
  int maxSteps,
  bool wantSecondary,
  bool wantPhotonGlow
) {
  TraceResult res;
  res.captured = 0.0;
  res.rMin = r0;
  res.bImpact = bImpact;
  res.photonGlow = 0.0;
  res.skyDir = rd;
  res.h0.hit = 0.0;
  res.h1.hit = 0.0;

  if (sinPsi < 1e-5) {
    if (cosPsi < 0.0) {
      res.captured = 1.0;
      res.rMin = 0.0;
    }
    return res;
  }

  vec3 e2 = sinVec / sinPsi;

  // Initial state in orbital plane: u = 1/r, v = du/dphi
  float u0 = 1.0 / r0;
  vec2 s = vec2(u0, -u0 * (cosPsi / sinPsi));
  float a = 1.5 * s.x * s.x - s.x;
  float phi = 0.0;
  float uMax = u0;

  // Analytic equatorial crossing angles: dot(cos(phi)*e1 + sin(phi)*e2, diskN) = 0
  float aN = dot(e1, diskN);
  float bN = dot(e2, diskN);
  bool canCross = (abs(aN) + abs(bN)) > 1e-5;
  float nextCross = 0.0;
  if (canCross) {
    nextCross = mod(atan(-aN, bN), PI);
    if (nextCross < 1e-4) {
      nextCross += PI;
    }
  }
  int hitCount = 0;
  int maxHits = wantSecondary ? 2 : 1;

  float uOuter = 1.0 / rOuter;
  float uOuterHit = uOuter * 0.72;
  float uEscape = min(uOuter * 0.56, 0.085);
  float maxPhi = wantSecondary ? 2.85 * PI : 1.75 * PI;
  bool terminated = false;
  bool definitelyCaptured = (r0 > 1.5 && cosPsi < 0.0 && bImpact < B_CRIT * 0.992);

  for (int i = 0; i < 64; i++) {
    if (i >= maxSteps) break;

    float uCurr = s.x;
    // Adaptive angular step: fine near photon sphere (u ~ 0.667), larger far away
    float dPhi = clamp(0.185 - 0.142 * smoothstep(0.18, 0.72, uCurr), 0.042, 0.20);
    if (phi + dPhi > maxPhi) {
      dPhi = maxPhi - phi;
    }
    if (dPhi <= 1e-4) break;

    // Land exactly on equatorial plane crossings inside [phi, phi + dPhi]
    if (canCross && hitCount < maxHits && nextCross <= phi + dPhi && nextCross > phi) {
      float hSub = nextCross - phi;
      vec2 sHit = rk4Step(s, hSub);
      if (sHit.x < 1.0) {
        if (sHit.x >= uOuterHit) {
          DiskHit dh = makeDiskHit(sHit.x, sHit.y, nextCross, e1, e2, diskX, diskZ, diskN, float(hitCount));
          if (dh.hit > 0.5) {
            if (hitCount == 0) {
              res.h0 = dh;
            } else {
              res.h1 = dh;
            }
            hitCount++;
            // Deeply captured rays can only show the foreground h0 crossing — exit right away
            if (definitelyCaptured && hitCount >= 1 && !wantPhotonGlow) {
              res.captured = 1.0;
              uMax = 1.0;
              terminated = true;
              break;
            }
            if (hitCount >= maxHits && !wantPhotonGlow) {
              terminated = true;
              break;
            }
          }
        }
      } else {
        res.captured = 1.0;
        uMax = 1.0;
        terminated = true;
        break;
      }
      nextCross += PI;
    }

    vec3 stepRes = verletStep(s, a, dPhi);
    phi += dPhi;
    s = stepRes.xy;
    a = stepRes.z;

    if (s.x > uMax) {
      uMax = s.x;
    }
    if (wantPhotonGlow && s.x > 0.48 && s.x < 0.90) {
      float dU = (s.x - 0.6666667) * 20.25;
      res.photonGlow += exp(-dU * dU) * dPhi;
    }

    if (s.x >= 1.0) {
      res.captured = 1.0;
      uMax = 1.0;
      terminated = true;
      break;
    }
    // Deeply captured ray already passed all possible foreground crossings
    if (definitelyCaptured && !wantPhotonGlow && (!canCross || nextCross > phi + PI * 0.9 || hitCount >= 1)) {
      if (s.x > 0.72) {
        res.captured = 1.0;
        uMax = 1.0;
        terminated = true;
        break;
      }
    }
    // Escaped strictly outward well beyond outer disk edge
    if (s.x < uEscape && s.y < 0.0) {
      terminated = true;
      break;
    }
    if (phi >= maxPhi) {
      break;
    }
  }

  res.rMin = 1.0 / max(uMax, 1e-4);

  // Analytic fallback for rays hovering right on the unstable photon sphere when maxSteps completes
  if (!terminated && r0 > 1.5 && cosPsi < 0.0 && bImpact < B_CRIT) {
    res.captured = 1.0;
    res.rMin = 1.0;
  }

  // Final approximate escaped ray direction for subtle gravitationally lensed stars
  float cp = cos(phi);
  float sp = sin(phi);
  float uEnd = max(s.x, 1e-4);
  vec3 posEnd = cp * e1 + sp * e2;
  res.skyDir = normalize((-sp * e1 + cp * e2) * uEnd - posEnd * s.y);
  return res;
}
`;
