/**
 * True 3D Schwarzschild WebGL2 fragment shader for the live white-hole finale.
 *
 * Sibling counterpart to the black-hole opening (horizon-shaders.ts):
 * - Reuses the exact Velocity-Verlet + RK4 null-geodesic integrator and GPU-baked
 *   seamless periodic noise/flow/disk LUTs from horizon-shader-common.ts (read-only).
 * - Unified continuous emergence across ALL viewports (desktop & mobile):
 *   1) At p = 0, ONLY the luminous horizontal rule renders at exact y = 50% with
 *      transparent alpha outside the line glow so Engineering Notes stays clear.
 *   2) Immediately past p = 0, the #030405 void veil seals while ONE continuous
 *      luminous edge bends smoothly from y = 50% into the exact projected 3D
 *      white-hole rim (zero double edges, zero ghost rule, zero flash).
 *   3) Radiant pearl-ivory light swells progressively outward/inward from that
 *      curved edge over meaningful scroll distance (never a flat white hemisphere
 *      or matte brown slab).
 *   4) Sculpted, turbulent, outward-spiraling white-hot & warm gold relativistic
 *      filaments emerge behind the rim during monotonic pull-back to Contact.
 */

import { HORIZON_COMMON_GLSL } from "@/components/horizon-shader-common";

export const WHITE_HOLE_FRAGMENT_SHADER = `#version 300 es
precision highp float;

out vec4 fragColor;

uniform vec2 uResolution;    // Drawing buffer pixels
uniform float uTime;         // Elapsed simulation seconds (frozen when paused)
uniform float uPull;         // 0..1 monotonic pull-back progress
uniform vec3 uCameraPos;     // 3D Schwarzschild camera position (r_s = 1)
uniform vec3 uCamFwd;        // Orthonormal camera forward vector
uniform vec3 uCamRight;      // Orthonormal camera right vector
uniform vec3 uCamUp;         // Orthonormal camera up vector
uniform float uFocalPx;      // Perspective focal length in drawing-buffer px
uniform float uShadowAngle;  // Apparent horizon half-angle asin(b_c * lapse / r0)
uniform float uHorizonMix;   // 1 at straight rule y = 50%, 0 at pure 3D white hole
uniform float uVeil;         // 0..1 dark stage opacity over Engineering Notes
uniform float uLineGlow;     // Horizon rule brightness when transitioning out of rule
uniform float uRestMix;      // 0..1 settled contact clearance dimming
uniform float uBend;         // 0..1 single-contour bend (flat rule -> exact 3D rim)
uniform float uCoreIgnite;   // 0..1 progressive luminous light reveal from the rim
uniform float uDiskReveal;   // 0..1 disk & secondary lensed arch reveal
uniform float uIsMobile;     // 1.0 when width < 800px or portrait
uniform float uQuality;      // 0.60..1.0 adaptive render quality
uniform sampler2D uNoiseTex; // 256x256 RGBA8 periodic lattice random LUT
uniform sampler2D uFlowTex;  // 256x256 RGBA8 periodic FBM value + gradient LUT
uniform sampler2D uDiskTex;  // 512x512 RGBA8 mipmapped periodic FBM/ridged disk LUT

${HORIZON_COMMON_GLSL}

const mat2 DISK_ROT = mat2(0.80, -0.60, 0.60, 0.80);
const vec3 VOID_BASE = vec3(0.0118, 0.0157, 0.0196); // #030405

vec3 acesToneMap(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

// Sculpted turbulent outward-spiraling white-hot & warm gold plasma disk.
// Deep smoky bronze rifts carve sharp negative space between silk filaments.
vec4 shadeOutflowDisk(
  DiskHit h,
  float rInner,
  float rOuter,
  float time,
  float isSecondary,
  float closeCalm
) {
  if (h.hit < 0.5 || h.r < rInner * 0.90 || h.r > rOuter * 1.12) {
    return vec4(0.0);
  }

  float span = max(rOuter - rInner, 0.1);
  float rNorm = clamp((h.r - rInner) / span, 0.0, 1.25);

  float innerFade = smoothstep(rInner * 0.92, rInner * 1.12, h.r);
  float outerFade = 1.0 - smoothstep(0.16, 0.99, rNorm);
  float wideSpread = (1.0 - isSecondary) * mix(0.68, 1.0, smoothstep(0.18, 0.78, uPull));
  outerFade = mix(outerFade * outerFade, 1.0 - smoothstep(0.32, 0.99, rNorm), wideSpread * 0.62);
  float env = innerFade * outerFade;
  if (env < 0.004) {
    return vec4(0.0);
  }

  float secondaryTrim = isSecondary > 0.5 ? exp(-rNorm * 4.2) * 0.72 : 1.0;

  // Opposite sign from the black hole: braided plasma filaments spiral OUTWARD.
  float logR = log(max(h.r, 0.45));
  float rr = max(h.r * 0.44, 0.68);
  float omega = 2.15 / (rr * sqrt(rr));
  float advTime = time * 0.25;
  float radialOut = logR - advTime * 0.42;
  float ang = h.phi + omega * advTime - logR * 2.85;

  vec2 c1 = vec2(cos(ang), sin(ang));
  vec2 c2raw = vec2(c1.x * c1.x - c1.y * c1.y, 2.0 * c1.x * c1.y);
  vec2 c2 = vec2(
    c2raw.x * 0.69670671 - c2raw.y * 0.71735609,
    c2raw.x * 0.71735609 + c2raw.y * 0.69670671
  );

  vec2 baseP = c1 * 1.62 + vec2(radialOut * 2.25, advTime * 0.07);
  vec3 flowD = sampleFlowD(baseP * 0.95 + vec2(-1.7, 2.3));
  vec2 curl = vec2(flowD.z, -flowD.y) * 0.27;

  float angW = ang + (flowD.x - 0.5) * 0.92 + curl.x * 0.48;
  vec2 cW = vec2(cos(angW), sin(angW));
  vec2 eddyP = cW * (2.48 + 0.36 * rNorm) + vec2(radialOut * 3.7 + flowD.x * 2.2, flowD.x * 1.55) + curl * 1.25;

  float eddyMask   = texture(uDiskTex, (DISK_ROT * eddyP * 0.92 + vec2(2.8, -1.7)) * 0.125).r;
  float ridgeMacro = texture(uDiskTex, (eddyP * 1.38 + curl * 0.95) * 0.125).g;

  vec2 fineP = c2 * 2.1 + cW * 1.9 + vec2(radialOut * 6.0 + ridgeMacro * 2.3 + eddyMask * 1.8, -advTime * 0.18) + curl * 0.85;
  float ridgeFine  = texture(uDiskTex, (DISK_ROT * fineP) * 0.0833333).b;

  float riftNoise  = texture(uDiskTex, (c1 * 2.1 + vec2(radialOut * 3.5 - flowD.x * 2.2, advTime * 0.06) + curl * 0.55) * 0.125).a;
  float darkRift = smoothstep(0.25, 0.77, riftNoise * 0.62 + eddyMask * 0.56);

  float swirlZone = smoothstep(0.06, 0.44, rNorm) * (1.0 - smoothstep(0.44, 0.94, rNorm));
  float billowBase = clamp(length(curl) * 1.48 + ridgeMacro * 0.56, 0.0, 1.0);
  float billow = billowBase * billowBase * swirlZone;

  float ts = clamp(ridgeFine * 0.68 + ridgeMacro * 0.42, 0.0, 1.0);
  float threadSharp = ts * ts * ts;
  float tm = clamp(ridgeMacro * 0.70 + eddyMask * 0.36, 0.0, 1.0);
  float threadMid = tm * tm;
  float di = (h.r - rInner * 1.06) / (span * 0.09);
  float hotInner = exp(-di * di) * (0.42 + 0.98 * ridgeFine);

  float wt = clamp(eddyMask * 0.62 + ridgeFine * 0.52, 0.0, 1.0);
  float wispTail = exp(-rNorm * 1.55) * (wt * wt);

  float emission = (
    threadSharp * 1.32 +
    threadMid * 0.44 +
    hotInner * 0.84 +
    billow * 0.48 +
    wispTail * 0.25
  ) * mix(0.11, 1.32, darkRift);

  float radialHeat = exp(-rNorm * 3.55) * 1.24 + exp(-rNorm * 1.40) * 0.30;

  float doppler = clamp(h.doppler, -1.0, 1.0);
  float bRaw = clamp(1.0 + 0.32 * doppler, 0.48, 1.30);
  float beam = bRaw * sqrt(bRaw);

  float sinLeft = sin((h.phi - 2.60) * 0.5);
  float flareKnot = exp(-sinLeft * sinLeft * 5.8) * (0.35 + 0.65 * swirlZone) * 0.45;
  beam *= (1.0 + flareKnot * (1.0 - closeCalm * 0.72));

  float grazingBoost = mix(1.0, inversesqrt(sqrt(max(h.mu, 0.14))), 1.0 - closeCalm * 0.75);
  grazingBoost = clamp(grazingBoost, 1.0, 1.42);

  float intensity = env * secondaryTrim * radialHeat * emission * beam * grazingBoost;

  vec2 shear = cW * 1.45 + vec2(radialOut * 4.8, logR * 11.5 + eddyMask * 0.46);
  vec4 knots = texture(uDiskTex, shear + curl * 0.18);
  float filaments = smoothstep(0.24, 0.80, knots.b * 0.64 + knots.r * 0.46);
  intensity *= mix(1.0, (0.28 + filaments * 1.04) * (1.0 - 0.42 * smoothstep(0.14, 0.58, rNorm)), wideSpread * 0.65);

  float power = intensity * mix(0.94, 0.74, closeCalm);

  float hp = max(power, 0.0) * 0.86;
  float heat = clamp(
    sqrt(hp * sqrt(hp)) +
    0.09 * max(doppler, 0.0) * exp(-rNorm * 2.4) +
    0.20 * threadSharp * exp(-rNorm * 1.8),
    0.0,
    1.0
  );

  vec3 cUmber  = vec3(0.22, 0.07, 0.02);
  vec3 cBronze = vec3(0.76, 0.34, 0.08);
  vec3 cGold   = vec3(0.99, 0.69, 0.28);
  vec3 cPearl  = vec3(1.00, 0.89, 0.68);
  vec3 cIvory  = vec3(1.00, 0.985, 0.94);

  vec3 col = mix(cUmber, cBronze, smoothstep(0.02, 0.28, heat));
  col = mix(col, cGold, smoothstep(0.24, 0.56, heat));
  col = mix(col, cPearl, smoothstep(0.50, 0.78, heat));
  col = mix(col, cIvory, smoothstep(0.72, 0.96, heat));

  float alpha = clamp(power * 1.48, 0.0, 0.95);
  alpha *= smoothstep(0.010, 0.072, power);

  return vec4(col * power * 1.15, alpha);
}

// Blazing, sculpted, spherical white-hole event horizon surface.
// Progressive rim-inward light reveal (ALL viewports): radiant pearl-ivory light
// spills organically inward from the curved contour across scroll progress,
// keeping the deep interior dark cosmic void initially so there is zero white
// flash and zero matte brown dome.
vec3 shadeWhiteHoleCore(
  vec3 rd,
  vec3 toCenter,
  float shadowAngle,
  float rayAng,
  float angDist,
  float time,
  float closeCalm
) {
  // Measure depth strictly from the ACTIVE bending contour (angDist = dSingle)
  // so there is zero silver/gap band between the bending edge and core plasma.
  float depth = clamp(-angDist / max(shadowAngle, 1e-4), 0.0, 1.0);
  float frac = 1.0 - depth;
  float limb = frac * frac;
  float zs = sqrt(max(1.0 - frac * frac, 0.0));

  vec3 refUp = abs(toCenter.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 sRight = normalize(cross(toCenter, refUp));
  vec3 sUp = normalize(cross(sRight, toCenter));

  float sx = dot(rd, sRight) / max(sin(shadowAngle), 1e-4);
  float sy = dot(rd, sUp) / max(sin(shadowAngle), 1e-4);
  vec2 sp = vec2(sx, sy);

  float rSph = length(sp);
  vec2 dir = sp / max(rSph, 1e-4);
  vec2 proj = sp / (0.66 + zs);
  vec3 flow = sampleFlowD(proj * 2.2 + vec2(time * 0.055, -time * 0.04));
  vec2 curl = vec2(flow.z, -flow.y) * 0.26;

  float tOut = time * 0.14;
  float gran = texture(uDiskTex, (proj * 3.6 + curl * 0.9 - dir * tOut * 0.35) * 0.22).r;
  float ridge = texture(uDiskTex, (DISK_ROT * proj * 5.8 + curl * 0.65 - dir * tOut * 0.55) * 0.20).g;
  float fine = texture(uDiskTex, (proj * 9.2 + vec2(flow.x * 0.8, -tOut * 0.28)) * 0.18).b;

  float ang = atan(sy, sx);
  vec2 pRad = vec2(cos(ang), sin(ang)) * 2.2 + vec2(log(max(rSph, 0.08)) * 0.85 - tOut * 0.45, 0.0);
  float streak = texture(uDiskTex, (pRad + curl * 0.28) * 0.28).b;

  float ridgeSharp = pow(clamp(ridge * 0.65 + fine * 0.55, 0.0, 1.0), 1.6);
  float turb = (gran - 0.5) * 0.28 + (ridgeSharp - 0.35) * 0.65 + (fine - 0.45) * 0.26;
  float limbMask = smoothstep(0.48, 1.0, frac);
  float rimVeins = smoothstep(0.28, 0.86, streak * 0.62 + ridgeSharp * 0.60) * limbMask;

  float heat = mix(1.42, 0.52, pow(limb, 1.35)) + turb * (0.18 + 0.58 * limbMask + closeCalm * 0.20) + rimVeins * 0.34;
  heat = clamp(heat, 0.08, 1.55);

  vec3 cEdge  = vec3(0.48, 0.16, 0.035);
  vec3 cGold  = vec3(0.96, 0.58, 0.19);
  vec3 cChamp = vec3(1.00, 0.88, 0.66);
  vec3 cIvory = vec3(1.00, 0.982, 0.935);
  vec3 cBlaze = vec3(1.00, 0.995, 0.97);

  vec3 col = mix(cEdge, cGold, smoothstep(0.08, 0.34, heat));
  col = mix(col, cChamp, smoothstep(0.30, 0.60, heat));
  col = mix(col, cIvory, smoothstep(0.54, 0.88, heat));
  col = mix(col, cBlaze, smoothstep(0.84, 1.30, heat));

  float gain = mix(2.48, 1.12, pow(limb, 1.3)) * mix(1.0, 0.82, closeCalm * (1.0 - limbMask * 0.5));

  // Keep close-range emergence richly granulated & progressively lit from the
  // luminous curved rim inward across scroll progress (desktop & mobile).
  float ignite = clamp(uCoreIgnite, 0.0, 1.0);
  if (ignite < 0.999 || closeCalm > 0.001) {
    float texContrast = (0.72 + 0.52 * ridgeSharp + 0.22 * streak) * mix(1.0, 0.92 + 0.16 * limbMask, 0.5);
    gain *= mix(1.0, 0.80, closeCalm * (1.0 - limbMask * 0.40)) * mix(1.0, texContrast, closeCalm * 0.55);

    // Expanding luminous wavefront measured inward from the active rim (depth = 0 at rim).
    float waveReach = mix(0.015, 2.2, pow(ignite, 1.35));
    // Softly feather the advancing light front with filament turbulence so it
    // spills organically like solar plasma rather than a hard geometric circle.
    float frontPerturb = (ridgeSharp - 0.35) * 0.08 + (gran - 0.5) * 0.06;
    float depthMaskRaw = 1.0 - smoothstep(waveReach * 0.18, waveReach + 0.02, depth + frontPerturb * (1.0 - ignite * 0.65));
    // Guarantee full uniform core fill well before ignite reaches 1.0 (zero center dimple).
    float depthMask = mix(depthMaskRaw, 1.0, smoothstep(0.55, 0.96, ignite));

    // Luminous ivory-pearl -> champagne plasma gradient directly beneath the rim
    // (never fills dark void with matte rust-brown).
    float edgeBand = smoothstep(0.22, 0.0, depth / max(waveReach, 0.06));
    float fil = 0.56 + 0.72 * ridgeSharp + 0.24 * rimVeins;
    vec3 rimPlasma = mix(vec3(0.95, 0.80, 0.54), cIvory * 1.12, smoothstep(0.0, 0.85, edgeBand + ridgeSharp * 0.38));
    float colorSettle = smoothstep(0.22, 0.90, ignite);
    vec3 emerging = mix(rimPlasma * fil, col, colorSettle);

    float intensityScale = smoothstep(0.0, 0.26, ignite) * depthMask;
    col = mix(VOID_BASE, emerging * gain, intensityScale);
    return col;
  }

  return col * gain;
}

// Fast LUT-backed cool starfield with pinpoint crispness across #030405 space.
vec3 starfieldLayer(vec2 uvTop, vec2 res, float time, float density, float scale, float seedX, float seedY) {
  vec2 aspect = vec2(res.x / max(res.y, 1.0), 1.0);
  vec2 p = uvTop * aspect * scale + vec2(seedX, seedY);
  ivec2 ic = ivec2(floor(p));
  vec4 r1 = texelFetch(uNoiseTex, (ic + ivec2(int(seedX), int(seedY))) & 255, 0);
  if (r1.r < density) return vec3(0.0);

  vec2 f = fract(p) - 0.5;
  vec2 jitter = (r1.gb - 0.5) * 0.70;
  float d = length(f - jitter);

  float size = mix(0.028, 0.058, r1.a);
  if (d >= size) return vec3(0.0);

  vec4 r2 = texelFetch(uNoiseTex, (ic + ivec2(53, 97)) & 255, 0);
  float star = 1.0 - smoothstep(size * 0.16, size, d);

  float phase = r2.r * TAU;
  float twinkle = 0.84 + 0.16 * sin(time * (0.45 + 0.70 * r2.g) + phase);

  float temp = r2.b;
  vec3 starCol = mix(vec3(0.68, 0.82, 1.00), vec3(0.88, 0.93, 1.00), smoothstep(0.18, 0.78, temp));
  starCol = mix(starCol, vec3(0.98, 0.92, 0.82), smoothstep(0.88, 1.0, temp));

  float mag = r2.a * r2.a;
  return starCol * star * twinkle * mix(0.24, 0.98, mag);
}

// Crisp glowing horizontal horizon rule matching Engineering Notes' bottom rule at y = 50%.
vec3 shadeHorizonRule(vec2 uvTop, vec2 res, float time, float glow) {
  if (glow <= 0.002) return vec3(0.0);
  float dy = uvTop.y - 0.5;
  float pxY = max(1.0 / max(res.y, 1.0), 1e-4);
  if (abs(dy) > pxY * 140.0) return vec3(0.0);

  float dx = uvTop.x - 0.5;
  float edgeX = 1.0 - smoothstep(0.32, 0.498, abs(dx));
  float centerFocus = exp(-dx * dx * 10.0);

  float wave = sampleFlowD(vec2(uvTop.x * 18.0 - time * 0.30, time * 0.08)).x - 0.5;
  float shimmer = 0.86 + 0.14 * sin(uvTop.x * 40.0 - time * 0.9 + wave * 3.2);

  float dCore = dy / max(pxY * 1.15, 0.0008);
  float dInner = dy / (pxY * 9.5);
  float dWide = dy / (pxY * 42.0);
  float core = exp(-dCore * dCore);
  float innerHalo = exp(-dInner * dInner) * (0.24 + 0.28 * centerFocus);
  float wideHalo = exp(-dWide * dWide) * 0.09 * centerFocus;

  vec3 cGold  = vec3(0.96, 0.64, 0.26);
  vec3 cPearl = vec3(1.00, 0.87, 0.64);
  vec3 cIvory = vec3(1.00, 0.97, 0.91);
  vec3 lineCol = mix(cGold, cPearl, smoothstep(0.08, 0.50, core + centerFocus * 0.20));
  lineCol = mix(lineCol, cIvory, smoothstep(0.46, 0.88, core + centerFocus * 0.18));

  float lineBright = (core * 1.28 * shimmer + innerHalo * (0.85 + 0.28 * wave) + wideHalo) * edgeX;
  return lineCol * lineBright * glow;
}

// Single continuous contour (ALL viewports): originates EXACTLY on Engineering Notes'
// bottom rule (d = 0 at y = 50%), smoothly bends into the exact 3D white-hole rim with
// zero double edges, zero ghost rule, zero flash, and zero rectangular clip.
vec3 shadeSingleContour(
  float dSingle,
  float pxSingle,
  vec2 uvTop,
  float time,
  float bend,
  float glow
) {
  float dx = uvTop.x - 0.5;
  float edgeFlat = 1.0 - smoothstep(0.32, 0.498, abs(dx));
  float edgeX = mix(edgeFlat, 1.0, smoothstep(0.06, 0.48, bend));
  float centerFocus = mix(exp(-dx * dx * 10.0), 1.0, smoothstep(0.12, 0.72, bend) * 0.75);

  float wave = sampleFlowD(vec2(uvTop.x * 18.0 - time * 0.30, time * 0.08)).x - 0.5;
  float shimmer = 0.86 + 0.14 * sin(uvTop.x * 40.0 - time * 0.9 + wave * 3.2);

  float angPerPx = max(1.0 / max(uFocalPx, 1.0), pxSingle * 0.85);
  float coreW = mix(angPerPx * 1.15, max(pxSingle * 1.35, angPerPx * 1.45), smoothstep(0.0, 0.6, bend));
  float innerW = angPerPx * mix(9.5, 13.0, smoothstep(0.04, 0.55, bend));
  float wideW = angPerPx * mix(42.0, 32.0, smoothstep(0.04, 0.55, bend));

  float dCore = dSingle / max(coreW, 0.00045);
  float dInner = dSingle / max(innerW, 0.002);
  float dWide = dSingle / max(wideW, 0.008);
  float core = exp(-dCore * dCore);
  float innerHalo = exp(-dInner * dInner) * (0.24 + 0.28 * centerFocus);
  float wideHalo = exp(-dWide * dWide) * 0.09 * centerFocus;

  // Delicate pearl-champagne corona tucked snugly beneath the bending crest.
  float subGlow = step(dSingle, 0.0) * exp(-pow(dSingle / max(angPerPx * 16.0, 0.0045), 2.0));
  float wakeAmt = smoothstep(0.05, 0.42, bend) * (1.0 - smoothstep(0.55, 1.0, bend)) * 0.22;

  vec3 cWarm  = vec3(0.98, 0.84, 0.56);
  vec3 cGold  = vec3(0.96, 0.64, 0.26);
  vec3 cPearl = vec3(1.00, 0.87, 0.64);
  vec3 cIvory = vec3(1.00, 0.97, 0.91);
  vec3 lineCol = mix(cGold, cPearl, smoothstep(0.08, 0.50, core + centerFocus * 0.20));
  lineCol = mix(lineCol, cIvory, smoothstep(0.46, 0.88, core + centerFocus * 0.18));

  float bright = (core * 1.28 * shimmer + innerHalo * (0.85 + 0.28 * wave) + wideHalo) * edgeX;
  return (lineCol * bright + cWarm * subGlow * wakeAmt * edgeX) * glow;
}

void main() {
  vec2 res = max(uResolution, vec2(1.0));
  vec2 uvGL = gl_FragCoord.xy / res;
  vec2 uvTop = vec2(uvGL.x, 1.0 - uvGL.y);

  float dither = (hash21(gl_FragCoord.xy + fract(uTime * 0.37)) - 0.5) * (1.0 / 255.0);

  // Fast path before pinning / right at p = 0 (exact Engineering Notes rule match,
  // transparent alpha outside the line glow on ALL screen sizes).
  if (uBend <= 0.001 && uVeil <= 0.002) {
    vec3 lineCol = pow(max(acesToneMap(shadeHorizonRule(uvTop, res, uTime, uLineGlow)), vec3(0.0)), vec3(0.985));
    float alpha = clamp(max(max(lineCol.r, lineCol.g), lineCol.b) * 1.15, 0.0, 1.0);
    lineCol = clamp(lineCol + dither * alpha, 0.0, alpha);
    fragColor = vec4(lineCol, alpha);
    return;
  }

  // True 3D perspective pinhole ray cast matching horizon-shaders.ts
  vec2 relPx = gl_FragCoord.xy - 0.5 * res;
  vec3 rd = normalize(uCamFwd * uFocalPx + uCamRight * relPx.x + uCamUp * relPx.y);

  vec3 ro = uCameraPos;
  float r0 = max(length(ro), 1.505);
  vec3 e1 = ro / r0;
  vec3 toCenter = -e1;

  // Compute fwidth in uniform control flow
  float rayAng = acos(clamp(dot(rd, toCenter), -1.0, 1.0));
  float pxAng = max(fwidth(rayAng), 0.0008);
  float dFlat = atan((0.5 - uvTop.y) * res.y / max(uFocalPx, 1.0));
  float dSingle = mix(dFlat, rayAng - uShadowAngle, clamp(uBend, 0.0, 1.0));
  float pxSingle = max(fwidth(dSingle), 0.0007);

  // Early bending fast path (p = 0..0.04): zero raytracing, zero white sheet,
  // even void dimming behind ONE single warm contour gently bowing from y = 50%.
  float contourGlow = mix(uLineGlow, 1.08, smoothstep(0.01, 0.25, uBend));
  if (uCoreIgnite <= 0.002 && uDiskReveal <= 0.002) {
    vec3 contourRaw = shadeSingleContour(dSingle, pxSingle, uvTop, uTime, uBend, contourGlow);
    vec3 mappedVoid = pow(max(acesToneMap(VOID_BASE), vec3(0.0)), vec3(0.985));
    vec3 mappedContour = pow(max(acesToneMap(VOID_BASE * uVeil + contourRaw), vec3(0.0)), vec3(0.985));
    float cLum = clamp(max(max(contourRaw.r, contourRaw.g), contourRaw.b) * 1.15, 0.0, 1.0);
    float alpha = clamp(max(uVeil, cLum), 0.0, 1.0);
    vec3 rgb = mix(mappedVoid * uVeil, mappedContour, smoothstep(0.0, 0.06, cLum));
    rgb = clamp(rgb + dither * alpha, 0.0, alpha);
    fragColor = vec4(rgb, alpha);
    return;
  }

  float cosPsi = dot(rd, e1);
  vec3 sinVec = rd - cosPsi * e1;
  float sinPsi = length(sinVec);
  float lapse = sqrt(max(1.0 - 1.0 / r0, 1e-4));
  float bImpact = (r0 * sinPsi) / lapse;

  vec3 diskX = vec3(1.0, 0.0, 0.0);
  vec3 diskZ = vec3(0.0, 0.0, 1.0);
  vec3 diskN = vec3(0.0, 1.0, 0.0);

  float closeCalm = 1.0 - smoothstep(0.08, 0.56, uPull);
  float rInner = 1.51;
  float rOuter = uIsMobile > 0.5
    ? (9.4 + closeCalm * 3.0)
    : (11.4 + closeCalm * 3.8 + 1.0);

  float rOuterHit = rOuter * 1.12;
  float bOuterMax = rOuterHit / sqrt(max(1.0 - 1.0 / rOuterHit, 0.1));
  bool diskPossible = uDiskReveal > 0.004 && bImpact <= bOuterMax;

  float angDist = dSingle;
  float edgePx = pxSingle;
  float outsideMask = smoothstep(-edgePx * 1.25, edgePx * 1.25, angDist);
  float coreMask = 1.0 - outsideMask;

  TraceResult tr;
  tr.captured = (cosPsi < 0.0 && bImpact < B_CRIT) ? 1.0 : 0.0;
  tr.rMin = r0;
  tr.bImpact = bImpact;
  tr.photonGlow = 0.0;
  tr.skyDir = rd;
  tr.h0.hit = 0.0;
  tr.h1.hit = 0.0;

  float farFieldOnly = smoothstep(1.65, 3.8, r0);
  bool wantPhotonGlow = farFieldOnly > 0.002 && (bImpact - B_CRIT) < 0.65 && (bImpact - B_CRIT) > -0.15;
  bool wantSecondary = diskPossible && (tr.captured < 0.5);
  bool needTrace = diskPossible || wantPhotonGlow;

  if (needTrace) {
    float baseSteps = uQuality > 0.85 ? 40.0 : 28.0;
    int steps = int(mix(26.0, baseSteps, smoothstep(0.08, 0.50, uPull)));
    tr = traceSchwarzschild(
      ro, rd, r0, e1, cosPsi, sinVec, sinPsi, bImpact,
      diskX, diskZ, diskN, rOuter, steps, wantSecondary, wantPhotonGlow
    );
  }

  // Cool starlight + subtle blue-slate gravitationally lensed cosmic dust haze
  float skyReveal = smoothstep(0.06, 0.44, uBend + uCoreIgnite * 0.35);
  vec3 lensedSky = vec3(0.0);
  if (outsideMask > 0.001 && skyReveal > 0.002) {
    vec2 offset = vec2(dot(toCenter, uCamRight), dot(toCenter, uCamUp)) * uFocalPx / max(dot(toCenter, uCamFwd), 0.1);
    vec2 delta = (relPx - offset) / res.y;
    float bend = clamp(uShadowAngle / max(rayAng, 0.001), 0.0, 1.0);
    vec2 sky = delta * (1.0 - 0.82 * bend * bend) + vec2(-0.0018, 0.0004) * uTime;

    vec3 stars =
      starfieldLayer(sky, vec2(1.0), uTime, 0.875, 29.0, 17.0, 41.0) +
      starfieldLayer(sky, vec2(1.0), uTime, 0.80, 58.0, 61.0, 113.0) * 0.76 +
      starfieldLayer(sky, vec2(1.0), uTime, 0.90, 96.0, 131.0, 199.0) * 0.42;

    vec2 dustUV = sky * vec2(0.72, 1.25);
    float cloud = texture(uDiskTex, dustUV * 0.44).r;
    float dust = texture(uDiskTex, dustUV * 1.65 + cloud * 0.22).a;
    float lane = sky.y - 0.28 * sky.x + (cloud - 0.5) * 0.60;
    float gas = exp(-lane * lane * 7.5) * cloud * dust;
    vec3 haze = mix(vec3(0.045, 0.105, 0.21), vec3(0.24, 0.11, 0.04), smoothstep(0.28, 0.92, bend));
    lensedSky = (stars + haze * gas * 1.25 + vec3(0.004, 0.008, 0.015)) * outsideMask * skyReveal;
  }

  // Primary & secondary lensed equatorial crossings fade in cleanly behind the rim
  vec4 hitPrimary = vec4(0.0);
  vec4 hitSecondary = vec4(0.0);
  if (diskPossible && tr.h0.hit > 0.5) {
    hitPrimary = shadeOutflowDisk(tr.h0, rInner, rOuter, uTime, 0.0, closeCalm) * uDiskReveal;
  }
  if (diskPossible && tr.h1.hit > 0.5 && hitPrimary.a < 0.90) {
    hitSecondary = shadeOutflowDisk(tr.h1, rInner, rOuter * 0.86, uTime, 1.0, closeCalm) * uDiskReveal;
  }

  // Razor-hot white-gold photon ring hugging the exact limb
  float angSigma = max(0.0020, edgePx * mix(1.8, 1.12, smoothstep(0.05, 0.50, uPull)));
  float dRing = (angDist - angSigma * 0.35) / angSigma;
  float dCorona = max(angDist, 0.0) / mix(0.018, 0.032, uPull);
  float crispRingAng = exp(-dRing * dRing);
  float tightCorona = exp(-dCorona * dCorona * 3.0) * step(-0.015, angDist);

  float bDist = tr.bImpact - B_CRIT;
  float bPos = max(bDist, 0.0);
  float innerHugB = exp(-pow(bPos / 0.044, 2.0)) * step(-0.010, bDist) * farFieldOnly;
  float outerGlowB = exp(-pow(bPos / 0.12, 2.0)) * step(-0.012, bDist) * farFieldOnly;

  vec2 screenDir = normalize(relPx + vec2(1e-4));
  float ringAsym = mix(0.92, 0.72 + 0.36 * (0.6 - screenDir.x * 0.35 + screenDir.y * 0.25), smoothstep(0.15, 0.65, uPull));
  float limbGlow = clamp(tr.photonGlow * 0.12, 0.0, 0.34) * farFieldOnly;

  vec3 photonCol = (
    vec3(1.00, 0.96, 0.88) * crispRingAng * 1.32 +
    vec3(0.99, 0.74, 0.36) * (tightCorona * 0.34 + innerHugB * 0.32 + limbGlow * 0.22) +
    vec3(0.84, 0.42, 0.14) * outerGlowB * 0.12
  ) * ringAsym * outsideMask;

  // Blazing spherical white-hole core interior with progressive rim-inward reveal
  vec3 coreCol = vec3(0.0);
  if (coreMask > 0.001) {
    coreCol = shadeWhiteHoleCore(rd, toCenter, uShadowAngle, rayAng, angDist, uTime, closeCalm);
  }

  // Physical compositing (ZERO separate overlaid flat rule => zero double edge / ghost rule):
  // 1) Deep void + cool starlight
  vec3 col = VOID_BASE + lensedSky;
  // 2) Secondary n=1 lensed arc outside the sphere
  col += hitSecondary.rgb * outsideMask * (1.0 - hitPrimary.a * 0.78);
  // 3) Single luminous contour morphing seamlessly into the exact photon ring
  if (uBend < 0.995) {
    vec3 singleRim = shadeSingleContour(dSingle, pxSingle, uvTop, uTime, uBend, contourGlow);
    float rimHandoff = smoothstep(0.35, 0.98, uBend);
    col += mix(singleRim, photonCol, rimHandoff) * mix(1.0, 0.36, hitPrimary.a);
  } else {
    col += photonCol * mix(1.0, 0.36, hitPrimary.a);
  }
  // 4) Blazing white-hole spherical core
  col = mix(col, max(col * 0.35, coreCol), coreMask);
  // 5) Foreground equatorial plasma crossing cuts dramatically across the front
  vec3 fgTint = mix(hitPrimary.rgb, hitPrimary.rgb * 0.62 + vec3(0.14, 0.045, 0.01), coreMask * 0.55);
  col = col * (1.0 - hitPrimary.a * mix(0.88, 0.58, coreMask)) + fgTint * mix(1.0, 0.86, coreMask);

  // Generous reading-column clearance so Contact stays crisp and uncrowded.
  if (uRestMix > 0.001) {
    if (uIsMobile < 0.5) {
      vec2 contactMask = (uvTop - vec2(0.19, 0.50)) / vec2(0.32, 0.38);
      float clearDesk = 1.0 - smoothstep(0.30, 1.15, length(contactMask));
      col = mix(col, VOID_BASE + lensedSky * 0.42, clearDesk * 0.82 * uRestMix);
    } else {
      float clearMob = smoothstep(0.48, 0.64, uvTop.y);
      col = mix(col, VOID_BASE + lensedSky * 0.36, clearMob * 0.86 * uRestMix);
    }
  }

  vec3 mapped = pow(max(acesToneMap(col), vec3(0.0)), vec3(0.985));
  float alpha = clamp(uVeil, 0.0, 1.0);
  vec3 rgb = clamp(mapped * alpha + dither * alpha, 0.0, alpha);
  fragColor = vec4(rgb, alpha);
}
`;
