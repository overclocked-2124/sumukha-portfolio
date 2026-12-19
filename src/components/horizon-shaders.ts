/**
 * Realistic-only fragment shader for the Horizon WebGL2 Schwarzschild black hole engine.
 *
 * - Hero arrival (progress = 0): matches public/horizon/dark.webp closely — pitch-black
 *   void, pure black shadow hugged snugly by a razor-thin photon ring (zero moat gap),
 *   multi-stranded asymmetrical white-hot & copper turbulent accretion filaments with
 *   dark dusty rifts, billowing left-shoulder curl eddies, fiery foreground crossing,
 *   and continuous Keplerian differential swirling motion even when idle.
 * - Scroll infall (progress 0 -> 1): true 3D Schwarzschild camera plunges from r0 ~ 13.6
 *   down to the photon sphere r0 ~ 1.535, growing the shadow dramatically while one
 *   massive curved limb and turbulent disk sweep past the camera, then pitching
 *   tangentially so the horizon flattens naturally into a razor-fine centered band at
 *   exact y = 50% inside deep carbon-black (#030405) starlit space.
 */

import { HORIZON_COMMON_GLSL } from "@/components/horizon-shader-common";

export const HORIZON_FRAGMENT_SHADER = `#version 300 es
precision highp float;

out vec4 fragColor;

uniform vec2 uResolution;    // Drawing buffer pixels
uniform vec2 uCssSize;       // CSS viewport size (px)
uniform float uTime;         // Elapsed animation seconds
uniform float uProgress;     // Normalized scroll 0..1
uniform vec3 uCameraPos;     // 3D Schwarzschild camera position (r_s = 1)
uniform vec3 uCamFwd;        // Orthonormal camera forward vector
uniform vec3 uCamRight;      // Orthonormal camera right vector
uniform vec3 uCamUp;         // Orthonormal camera up vector
uniform float uFocalPx;      // Perspective focal length in drawing-buffer px
uniform float uShadowAngle;  // Apparent shadow half-angle asin(b_c * lapse / r0)
uniform float uHorizonMix;   // 0..1 dissolve into final starlit horizontal horizon at y = 50%
uniform float uIsMobile;     // 1.0 when width < 800px
uniform float uQuality;      // 1.0 full desktop, 0.78 mobile / high-res cap
uniform sampler2D uNoiseTex; // 256x256 RGBA8 periodic lattice random LUT
uniform sampler2D uFlowTex;  // 256x256 RGBA8 periodic FBM value + gradient LUT
uniform sampler2D uDiskTex;  // 512x512 RGBA8 mipmapped periodic FBM/ridged disk LUT

${HORIZON_COMMON_GLSL}

const mat2 DISK_ROT = mat2(0.80, -0.60, 0.60, 0.80);

// Filmic highlight roll-off keeping copper midtones rich and ivory cores crisp
vec3 acesToneMap(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

// Fine asymmetrical turbulent plasma disk — white-hot threads, copper wisps, dark dusty rifts
vec4 shadeAccretionDisk(
  DiskHit h,
  float rInner,
  float rOuter,
  float time,
  float isSecondary,
  float infallCalm
) {
  if (h.hit < 0.5 || h.r < rInner * 0.90 || h.r > rOuter * 1.12) {
    return vec4(0.0);
  }

  float span = max(rOuter - rInner, 0.1);
  float rNorm = clamp((h.r - rInner) / span, 0.0, 1.25);

  // Fast radial envelope check so outer invisible hits exit before noise evaluations
  float innerFade = smoothstep(rInner * 0.94, rInner * 1.12, h.r);
  float outerFade = 1.0 - smoothstep(0.08, 0.98, rNorm);
  float spread = (1.0 - smoothstep(0.02, 0.46, uProgress)) * (1.0 - isSecondary);
  outerFade = mix(outerFade * outerFade, 1.0 - smoothstep(0.32, 0.99, rNorm), spread);
  float env = innerFade * outerFade;
  if (env < 0.004) {
    return vec4(0.0);
  }

  // Secondary n=1 lensed arc hugs tightly as a razor-crisp filament, never a thick donut
  float secondaryTrim = isSecondary > 0.5 ? exp(-rNorm * 4.4) * 0.68 : 1.0;

  // Keplerian differential rotation: inner gas races noticeably faster than outer wings
  float logR = log(max(h.r, 0.45));
  float rr = max(h.r * 0.44, 0.68);
  float omega = 2.25 / (rr * sqrt(rr));
  float advTime = time * 0.24;
  float ang = h.phi - omega * advTime - logR * 2.95;

  // Seamless periodic disk coordinates (zero seam at phi = +-PI) using double-angle identity for c2
  vec2 c1 = vec2(cos(ang), sin(ang));
  vec2 c2raw = vec2(c1.x * c1.x - c1.y * c1.y, 2.0 * c1.x * c1.y);
  vec2 c2 = vec2(c2raw.x * 0.69670671 - c2raw.y * 0.71735609, c2raw.x * 0.71735609 + c2raw.y * 0.69670671);

  // Slow radial breathing along spiral arms via 1-fetch precomputed curl flow LUT
  vec2 baseP = c1 * 1.65 + vec2(logR * 2.35, advTime * 0.08);
  vec3 flowD = sampleFlowD(baseP * 0.95 + vec2(2.1, -1.3));
  vec2 curl = vec2(flowD.z, -flowD.y) * 0.26;

  // Strong angular + curl eddy warping breaks up regular concentric tracks across every view angle
  float angW = ang + (flowD.x - 0.5) * 0.95 + curl.x * 0.48;
  vec2 cW = vec2(cos(angW), sin(angW));
  vec2 eddyP = cW * (2.55 + 0.35 * rNorm) + vec2(logR * 3.8 + flowD.x * 2.35, flowD.x * 1.65) + curl * 1.25;

  // 4 mipmapped hardware LUT fetches replace 14 dependent noise loop fetches
  float eddyMask   = texture(uDiskTex, (DISK_ROT * eddyP * 0.92 + vec2(-3.4, 1.9)) * 0.125).r;
  float ridgeMacro = texture(uDiskTex, (eddyP * 1.38 + curl * 0.95) * 0.125).g;

  // Fine incandescent torn plasma threads & secondary counter-sheared wisps
  vec2 fineP = c2 * 2.05 + cW * 1.95 + vec2(logR * 6.2 + ridgeMacro * 2.4 + eddyMask * 1.9, -advTime * 0.16) + curl * 0.85;
  float ridgeFine  = texture(uDiskTex, (DISK_ROT * fineP) * 0.0833333).b;

  // Deep asymmetric dark dusty rifts carving crisp voids between bright strands (matches dark.webp)
  float riftNoise  = texture(uDiskTex, (c1 * 2.15 + vec2(logR * 3.6 - flowD.x * 2.25, advTime * 0.06) + curl * 0.55) * 0.125).a;
  float darkRift = smoothstep(0.26, 0.78, riftNoise * 0.64 + eddyMask * 0.56);

  // Swirling knot pockets concentrated on outer-mid disk (recreates billowing left wing eddies)
  float swirlZone = smoothstep(0.05, 0.42, rNorm) * (1.0 - smoothstep(0.42, 0.94, rNorm));
  float billowBase = clamp(length(curl) * 1.45 + ridgeMacro * 0.58, 0.0, 1.0);
  float billow = billowBase * billowBase * swirlZone;

  // Razor-sharp luminous threads separated by dark smoky lanes (never flat white slabs!)
  float ts = clamp(ridgeFine * 0.68 + ridgeMacro * 0.42, 0.0, 1.0);
  float threadSharp = ts * ts * ts;
  float tm = clamp(ridgeMacro * 0.70 + eddyMask * 0.36, 0.0, 1.0);
  float threadMid = tm * tm;
  float di = (h.r - rInner * 1.08) / (span * 0.085);
  float hotInner = exp(-di * di) * (0.34 + 0.92 * ridgeFine);

  // Delicate outer copper wisps trailing asymmetrically off the wings
  float wt = clamp(eddyMask * 0.62 + ridgeFine * 0.52, 0.0, 1.0);
  float wispTail = exp(-rNorm * 1.65) * (wt * wt);

  float emission = (
    threadSharp * 1.24 +
    threadMid * 0.42 +
    hotInner * 0.76 +
    billow * 0.46 +
    wispTail * 0.24
  ) * mix(0.09, 1.26, darkRift);

  // Tighter radial decay so upper/lower arches stay slim & crisp like public/horizon/dark.webp
  float radialHeat = exp(-rNorm * 3.85) * 1.22 + exp(-rNorm * 1.48) * 0.28;

  // Relativistic Doppler beaming: bright approaching left knot without blowing out whole arch
  float doppler = clamp(h.doppler, -1.0, 1.0);
  float bRaw = clamp(1.0 + 0.36 * doppler, 0.42, 1.32);
  float beam = bRaw * sqrt(bRaw);

  // Focus incandescent flare right at the approaching left junction & wing eddies
  float sinLeft = sin((h.phi - 2.65) * 0.5);
  float leftKnot = exp(-sinLeft * sinLeft * 6.5) * (0.35 + 0.65 * swirlZone) * 0.52;
  beam *= (1.0 + leftKnot * (1.0 - infallCalm * 0.75));

  // Grazing optical depth (foreground disk sharp & bright, calmed during tangent plunge)
  float grazingBoost = mix(1.0, inversesqrt(sqrt(max(h.mu, 0.14))), 1.0 - infallCalm * 0.76);
  grazingBoost = clamp(grazingBoost, 1.0, 1.46);

  float intensity = env * secondaryTrim * radialHeat * emission * beam * grazingBoost;
  // Fine shear follows the gas in orbital coordinates, including behind the shadow.
  vec2 shear = cW * 1.45 + vec2(logR * 4.9, logR * 12.0 + eddyMask * 0.48);
  vec4 knots = texture(uDiskTex, shear + curl * 0.18);
  float filaments = smoothstep(0.24, 0.80, knots.b * 0.64 + knots.r * 0.46);
  intensity *= mix(1.0, (0.24 + filaments * 1.04) * (1.0 - 0.47 * smoothstep(0.12, 0.57, rNorm)), spread);
  float power = intensity * mix(0.88, 0.68, infallCalm);

  // Blackbody ramp matched to public/horizon/dark.webp (deep copper midtones, sharp ivory threads)
  float hp = max(power, 0.0) * 0.82;
  float heat = clamp(
    sqrt(hp * sqrt(hp)) +
    0.08 * max(doppler, 0.0) * exp(-rNorm * 2.5) +
    0.16 * threadSharp * exp(-rNorm * 2.0),
    0.0,
    1.0
  );

  vec3 cSmoke  = vec3(0.40, 0.035, 0.018);
  vec3 cCopper = vec3(0.99, 0.17, 0.045);
  vec3 cAmber  = vec3(0.97, 0.56, 0.17);
  vec3 cChamp  = vec3(1.00, 0.82, 0.52);
  vec3 cWhite  = vec3(0.81, 0.92, 1.00);

  vec3 col = mix(cSmoke, cCopper, smoothstep(0.02, 0.34, heat));
  col = mix(col, cAmber, smoothstep(0.30, 0.60, heat));
  col = mix(col, cChamp, smoothstep(0.58, 0.84, heat));
  col = mix(col, cWhite, smoothstep(0.82, 1.00, heat));

  float alpha = clamp(power * 1.52, 0.0, 0.96);
  alpha *= smoothstep(0.010, 0.075, power);

  return vec4(col * power * 1.08, alpha);
}

// Fast LUT-backed pinpoint starfield inside deep carbon-black #030405 space.
// Early-outs ~95% of pixels after a single cache-hot texelFetch.
vec3 starfieldLayer(vec2 uvTop, vec2 res, float time, float density, float scale, float seedX, float seedY) {
  vec2 aspect = vec2(res.x / max(res.y, 1.0), 1.0);
  vec2 p = uvTop * aspect * scale + vec2(seedX, seedY);
  ivec2 ic = ivec2(floor(p));
  vec4 r1 = texelFetch(uNoiseTex, (ic + ivec2(int(seedX), int(seedY))) & 255, 0);
  if (r1.r < density) return vec3(0.0);

  vec2 f = fract(p) - 0.5;
  vec2 jitter = (r1.gb - 0.5) * 0.70;
  float d = length(f - jitter);

  float size = mix(0.030, 0.062, r1.a);
  if (d >= size) return vec3(0.0);

  vec4 r2 = texelFetch(uNoiseTex, (ic + ivec2(53, 97)) & 255, 0);
  float star = 1.0 - smoothstep(size * 0.16, size, d);

  float phase = r2.r * TAU;
  float twinkle = 0.82 + 0.18 * sin(time * (0.45 + 0.70 * r2.g) + phase);

  float temp = r2.b;
  vec3 starCol = mix(vec3(0.78, 0.85, 1.00), vec3(0.96, 0.95, 0.92), smoothstep(0.16, 0.72, temp));
  starCol = mix(starCol, vec3(0.98, 0.85, 0.68), smoothstep(0.82, 1.0, temp));

  float mag = r2.a * r2.a;
  return starCol * star * twinkle * mix(0.20, 0.92, mag);
}

// Subtle gravitationally-lensed stars seen over the curved dark limb during infall
vec3 lensedBackgroundStars(vec3 dir, float time, float reveal) {
  if (reveal <= 0.001) return vec3(0.0);
  vec2 uv = vec2(atan(dir.x, dir.z) / TAU + 0.5, asin(clamp(dir.y, -1.0, 1.0)) / PI + 0.5);
  vec3 s =
    starfieldLayer(uv, vec2(2.0, 1.0), time, 0.955, 26.0, 42.0, 91.0) * 0.62 +
    starfieldLayer(uv, vec2(2.0, 1.0), time, 0.942, 54.0, 101.0, 217.0) * 0.36;
  return s * reveal;
}

// Shared warm horizon hairline emission profile (used by both the flattening
// mobile curved limb and the final settled flat horizon so they match pixel-for-pixel).
vec3 computeHorizonLineGlow(float distY, float uvX, float pxY, float time, float tighten, float lowerTaper) {
  if (abs(distY) >= pxY * 140.0) return vec3(0.0);

  float dx = uvX - 0.5;
  float edgeX = 1.0 - smoothstep(0.32, 0.498, abs(dx));
  float centerFocus = exp(-dx * dx * 13.0);

  float wave = sampleFlowD(vec2(uvX * 18.0 - time * 0.26, time * 0.07)).x - 0.5;
  float shimmer = 0.84 + 0.16 * sin(uvX * 38.0 - time * 0.82 + wave * 3.4);

  float halfThickness = mix(pxY * 2.5, pxY * 1.05, tighten);
  float dCore = distY / max(halfThickness, pxY * 0.72);
  float dInner = distY / (pxY * 9.5);
  float dWide = distY / (pxY * 38.0);
  float core = exp(-dCore * dCore);
  float innerHalo = exp(-dInner * dInner) * (0.20 + 0.24 * centerFocus) * lowerTaper;
  float wideHalo = exp(-dWide * dWide) * 0.065 * centerFocus * lowerTaper;

  vec3 cCopper = vec3(0.86, 0.42, 0.13);
  vec3 cGold   = vec3(0.99, 0.76, 0.44);
  vec3 cWhite  = vec3(1.00, 0.95, 0.88);
  vec3 lineCol = mix(cCopper, cGold, smoothstep(0.08, 0.48, core + centerFocus * 0.20));
  lineCol = mix(lineCol, cWhite, smoothstep(0.46, 0.88, core + centerFocus * 0.16));

  float lineBright = (core * 1.12 * shimmer + innerHalo * (0.78 + 0.30 * wave) + wideHalo) * edgeX;
  return lineCol * lineBright;
}

// Final state at progress -> 1.0: deep carbon-black #030405 starry space with a
// razor-fine glowing horizontal horizon line at exact y = 50% matching InnerUniverse.
vec3 shadeFinalHorizon(vec2 uvTop, vec2 res, float time, float mixAmt) {
  float dy = uvTop.y - 0.5;
  float dx = uvTop.x - 0.5;
  float pxY = max(1.0 / max(res.y, 1.0), 1e-4);

  // Exact InnerUniverse void base (#030405 -> subtle #06090e center lift)
  vec3 deepVoid = vec3(0.0118, 0.0157, 0.0196);
  float centerLift = exp(-(dx * dx * 2.4 + dy * dy * 4.5));
  vec3 spaceCol = mix(deepVoid, vec3(0.022, 0.030, 0.044), centerLift * 0.65);

  float starReveal = smoothstep(0.06, 0.80, mixAmt);
  if (starReveal > 0.001) {
    vec2 drift = vec2(time * 0.0010, -time * 0.0004);
    vec3 stars =
      starfieldLayer(uvTop + drift * 0.35, res, time, 0.962, 22.0, 14.0, 29.0) * 0.72 +
      starfieldLayer(uvTop + drift * 0.85, res, time, 0.950, 46.0, 37.0, 79.0) * 0.46 +
      starfieldLayer(uvTop + drift * 1.40, res, time, 0.932, 80.0, 70.0, 149.0) * 0.22;
    float clearBand = smoothstep(0.0, 0.042, abs(dy));
    spaceCol += stars * mix(0.20, 1.0, clearBand) * starReveal;
  }

  // On mobile, gently soften the lower halo only as Selected Work arrives flush
  // at y = 50% (p >= 0.95) so the glow stays symmetric while approaching and never
  // looks hard-sliced at the final seam.
  float lowerTaper = (uIsMobile > 0.5 && dy > 0.0)
    ? mix(1.0, 1.0 - 0.65 * smoothstep(0.0, pxY * 14.0, dy), smoothstep(0.95, 1.0, uProgress))
    : 1.0;

  spaceCol += computeHorizonLineGlow(dy, uvTop.x, pxY, time, mixAmt, lowerTaper);

  return acesToneMap(spaceCol);
}

void main() {
  vec2 res = max(uResolution, vec2(1.0));
  vec2 uvGL = gl_FragCoord.xy / res;
  vec2 uvTop = vec2(uvGL.x, 1.0 - uvGL.y);

  // Subtle 1/255 triangular dither value (reused by fast early-out void pixels)
  float dither = (hash21(gl_FragCoord.xy + fract(uTime * 0.37)) - 0.5) * (1.0 / 255.0);

  // Final horizon-only fast path (zero raytracing or starfield double-work once fully settled)
  float endMix = smoothstep(0.0, 1.0, uHorizonMix);
  if (endMix >= 0.985) {
    vec3 horizonCol = clamp(shadeFinalHorizon(uvTop, res, uTime, endMix) + dither, 0.0, 1.0);
    fragColor = vec4(horizonCol, 1.0);
    return;
  }

  // Pure 3D perspective pinhole ray cast — zero fake shift-lens or vertical squeeze
  vec2 relPx = gl_FragCoord.xy - 0.5 * res;
  vec3 rd = normalize(uCamFwd * uFocalPx + uCamRight * relPx.x + uCamUp * relPx.y);

  vec3 ro = uCameraPos;
  float r0 = max(length(ro), 1.505);
  vec3 e1 = ro / r0;
  vec3 toCenter = -e1;

  // Compute fwidth() in uniform control flow before any non-uniform early returns
  float rayAng = acos(clamp(dot(rd, toCenter), -1.0, 1.0));
  float pxAng = max(fwidth(rayAng), 0.0008);

  float opening = 1.0 - smoothstep(0.02, 0.46, uProgress);

  float cosPsi = dot(rd, e1);
  vec3 sinVec = rd - cosPsi * e1;
  float sinPsi = length(sinVec);
  float lapse = sqrt(max(1.0 - 1.0 / r0, 1e-4));
  float bImpact = (r0 * sinPsi) / lapse;

  vec3 diskX = vec3(1.0, 0.0, 0.0);
  vec3 diskZ = vec3(0.0, 0.0, 1.0);
  vec3 diskN = vec3(0.0, 1.0, 0.0);

  // Tight luminous inner edge hugging the shadow directly (eliminates moat gap!)
  float rInner = 1.56;
  // Balanced sweeping wings matching dark.webp (long feathered left tail, slim upper/lower arches)
  float grazeBoost = uIsMobile > 0.5
    ? smoothstep(0.10, 0.62, uProgress) * (1.0 - smoothstep(0.74, 0.93, uProgress))
    : smoothstep(0.10, 0.56, uProgress) * (1.0 - smoothstep(0.64, 0.86, uProgress));
  float rOuter = 10.2 + grazeBoost * 1.8 + opening * 7.8;

  // Calm grazing brightness softly near tangent plunge so horizon never washes out
  float infallCalm = uIsMobile > 0.5
    ? smoothstep(0.42, 0.90, uProgress)
    : smoothstep(0.32, 0.80, uProgress);
  float spaceReveal = uIsMobile > 0.5
    ? smoothstep(0.54, 0.88, uProgress)
    : smoothstep(0.46, 0.82, uProgress);
  float diskExitFade = uIsMobile > 0.5
    ? 1.0 - smoothstep(0.72, 0.93, uProgress)
    : 1.0 - smoothstep(0.63, 0.80, uProgress);
  float farFieldOnly = smoothstep(1.68, 3.6, r0);

  // Exact GR turning-point bound: rays with b > rOuterHit / sqrt(1 - 1/rOuterHit)
  // CANNOT reach the accretion disk even under full Schwarzschild deflection.
  float rOuterHit = rOuter * 1.12;
  float bOuterMax = rOuterHit / sqrt(max(1.0 - 1.0 / rOuterHit, 0.1));
  bool diskPossible = (diskExitFade > 0.035) && (bImpact <= bOuterMax);

  // Signed angular offset from the exact apparent shadow limb (reliable even at r0 = 1.535!)
  float angDist = rayAng - uShadowAngle;
  float shadowEdge = smoothstep(-pxAng * 1.15, pxAng * 1.15, angDist);

  TraceResult tr;
  tr.captured = (cosPsi < 0.0 && bImpact < B_CRIT) ? 1.0 : 0.0;
  tr.rMin = r0;
  tr.bImpact = bImpact;
  tr.photonGlow = 0.0;
  tr.skyDir = rd;
  tr.h0.hit = 0.0;
  tr.h1.hit = 0.0;

  // Trace full curved null geodesic ONLY when disk, photon-sphere glow, or close-range lensing can contribute
  bool wantPhotonGlow = farFieldOnly > 0.002 && (bImpact - B_CRIT) < 0.55 && (bImpact - B_CRIT) > -0.15;
  bool wantSecondary = diskPossible && (tr.captured < 0.5);
  bool needTrace = diskPossible || wantPhotonGlow;

  if (needTrace) {
    float baseSteps = uQuality > 0.85 ? 40.0 : 28.0;
    float stepCalm = uIsMobile > 0.5
      ? smoothstep(0.74, 0.92, uProgress)
      : smoothstep(0.62, 0.82, uProgress);
    int steps = int(mix(baseSteps, 24.0, stepCalm));
    tr = traceSchwarzschild(
      ro, rd, r0, e1, cosPsi, sinVec, sinPsi, bImpact,
      diskX, diskZ, diskN, rOuter, steps, wantSecondary, wantPhotonGlow
    );
  }

  // Impact parameter offset for fine photon-ring glow
  float bDist = tr.bImpact - B_CRIT;

  // Pure pitch-black shadow interior & void transitioning gracefully to #030405 starry space on dive
  vec3 bgBase = mix(vec3(0.0, 0.0, 0.0), vec3(0.0118, 0.0157, 0.0196), spaceReveal);
  vec3 obsBase = mix(vec3(0.0, 0.0, 0.0), vec3(0.004, 0.005, 0.007), spaceReveal);

  float starReveal = shadowEdge * (1.0 - uHorizonMix);
  vec3 lensedStars = vec3(0.0);
  if (starReveal > 0.001) {
    // Project the distant sky in camera space and compress it tangentially near the limb.
    vec2 offset = vec2(dot(toCenter, uCamRight), dot(toCenter, uCamUp)) * uFocalPx / max(dot(toCenter, uCamFwd), 0.1);
    vec2 delta = (relPx - offset) / res.y;
    float bend = uShadowAngle / max(rayAng, 0.001);
    vec2 sky = delta * (1.0 - 0.83 * bend * bend) + vec2(0.002, -0.0004) * uTime;
    vec3 stars = starfieldLayer(sky, vec2(1.0), uTime, 0.87, 30.0, 14.0, 29.0)
               + starfieldLayer(sky, vec2(1.0), uTime, 0.79, 59.0, 37.0, 79.0) * 0.72;
    vec2 dustUV = sky * vec2(0.68, 1.24);
    float cloud = texture(uDiskTex, dustUV * 0.44).r;
    float dust = texture(uDiskTex, dustUV * 1.7 + cloud * 0.24).a;
    float lane = sky.y + 0.32 * sky.x + (cloud - 0.5) * 0.65;
    float gas = exp(-lane * lane * 8.0) * cloud * dust;
    vec3 haze = mix(vec3(0.046, 0.10, 0.18), vec3(0.19, 0.042, 0.018), smoothstep(0.25, 0.9, bend));
    lensedStars = (stars + haze * gas * 1.45 + vec3(0.004, 0.007, 0.012)) * starReveal * (1.0 - spaceReveal);
    if (spaceReveal > 0.001) lensedStars += lensedBackgroundStars(tr.skyDir, uTime, starReveal * spaceReveal);
  }

  // Evaluate primary foreground hit FIRST so we skip secondary lensed arc when occluded
  vec4 hitPrimary = vec4(0.0);
  vec4 hitSecondary = vec4(0.0);
  if (diskPossible && tr.h0.hit > 0.5) {
    hitPrimary = shadeAccretionDisk(tr.h0, rInner, rOuter, uTime, 0.0, infallCalm) * diskExitFade;
  }
  if (diskPossible && tr.h1.hit > 0.5 && hitPrimary.a < 0.90) {
    hitSecondary = shadeAccretionDisk(tr.h1, rInner, rOuter * 0.84, uTime, 1.0, infallCalm) * diskExitFade;
  }

  // Razor-fine photon ring hugging the exact shadow boundary — NO wide brown slab when r0 -> 1.535
  float mergeSoft = uIsMobile > 0.5
    ? smoothstep(0.66, 0.90, uProgress)
    : smoothstep(0.62, 0.84, uProgress);
  float angSigma = max(0.0020, pxAng * mix(1.15, 2.2, mergeSoft));
  float dRing = (angDist - angSigma * 0.45) / angSigma;
  float dRim = angDist / (angSigma * 0.82);
  float crispRingAng = exp(-dRing * dRing);
  float innerRimAng  = exp(-dRim * dRim);
  float bPos = max(bDist, 0.0);
  float outerB = bPos / 0.11;
  float innerB = bPos / 0.042;
  float outerGlowB = exp(-outerB * outerB) * step(-0.015, bDist) * farFieldOnly;
  float innerHugB  = exp(-innerB * innerB) * step(-0.010, bDist) * farFieldOnly;

  // Subtle azimuthal asymmetry matching dark.webp (bright top-left, bright right graze, quieter lower-left)
  vec2 screenDir = normalize(relPx + vec2(1e-4));
  float leftBias = clamp(0.68 - screenDir.x * 0.42 + screenDir.y * 0.28, 0.30, 1.24);
  float dRight = screenDir.y - 0.10;
  float rightFlare = exp(-dRight * dRight * 9.0) * smoothstep(0.15, 0.85, screenDir.x) * (1.0 - infallCalm * 0.7);
  float ringAsym = mix(0.55 + 0.40 * leftBias + 0.50 * rightFlare, 1.0, infallCalm);

  // Subtle warm grazing rim strictly confined to the distant/mid approach — fades cleanly near horizon
  float limbGlow = clamp(tr.photonGlow * 0.11, 0.0, 0.38) * farFieldOnly;

  vec3 photonCol = (
    vec3(1.00, 0.78, 0.40) * crispRingAng * 0.94 +
    vec3(0.92, 0.38, 0.09) * innerRimAng * 0.48 +
    vec3(0.96, 0.56, 0.20) * (innerHugB * 0.28 + limbGlow * 0.22) +
    vec3(0.74, 0.28, 0.07) * outerGlowB * 0.14
  ) * ringAsym * shadowEdge * (1.0 - mergeSoft * (uIsMobile > 0.5 ? 0.92 : 0.78));

  // Physical compositing order:
  // 1) Shadow vs background void (+ faint lensed stars late in dive)
  vec3 col = mix(obsBase, bgBase, shadowEdge) + lensedStars;

  // 2) Secondary n=1 lensed arc (outside shadow only)
  float outsideShadow = mix(1.0, shadowEdge, tr.captured);
  col += hitSecondary.rgb * outsideShadow * (1.0 - hitPrimary.a * 0.84);

  // 3) Photon ring & warm inner plasma hug (naturally attenuated under dense foreground crossing)
  col += photonCol * mix(1.0, 0.30, hitPrimary.a);

  // Mobile: carry a continuous warm copper/amber grazing corona along the curved
  // limb as far-field lensing subsides, then morph directly into the centered warm
  // horizon hairline on the EXACT same angDist curve (zero dark gap, zero doubling).
  if (uIsMobile > 0.5) {
    float pxY = max(1.0 / res.y, 1e-4);
    float angDistY = angDist / max(pxAng * res.y, 1e-4);
    float coronaBridge = smoothstep(0.54, 0.68, uProgress) * (1.0 - smoothstep(0.76, 0.92, uProgress));
    if (coronaBridge > 0.001 && angDistY > -pxY * 12.0 && angDistY < pxY * 160.0) {
      float dx = uvTop.x - 0.5;
      float cEdge = 1.0 - smoothstep(0.38, 0.56, abs(dx));
      float cWave = sampleFlowD(vec2(uvTop.x * 14.0 - uTime * 0.22, uTime * 0.06)).x - 0.5;
      float cDist = max(angDistY, 0.0) / (pxY * mix(46.0, 24.0, smoothstep(0.56, 0.88, uProgress)));
      float cTight = max(angDistY, 0.0) / (pxY * mix(14.0, 9.0, smoothstep(0.56, 0.88, uProgress)));
      float corona = exp(-cDist * cDist * 1.4) * 0.22 + exp(-cTight * cTight) * 0.34;
      vec3 cCol = mix(vec3(0.88, 0.32, 0.07), vec3(0.99, 0.68, 0.32), exp(-cTight * cTight * 1.6));
      col += cCol * corona * coronaBridge * (0.86 + 0.24 * cWave) * shadowEdge * cEdge * mix(1.0, 0.40, hitPrimary.a);
    }

    float limbLineMix = smoothstep(0.62, 0.90, uProgress);
    if (limbLineMix > 0.001) {
      float limbLowerTaper = angDistY < 0.0
        ? mix(1.0, 1.0 - 0.65 * smoothstep(0.0, pxY * 14.0, -angDistY), smoothstep(0.95, 1.0, uProgress))
        : 1.0;
      vec3 limbLineCol = computeHorizonLineGlow(
        angDistY, uvTop.x, pxY, uTime, smoothstep(0.70, 0.96, uProgress), limbLowerTaper
      );
      float lineMask = mix(shadowEdge, 1.0, smoothstep(0.0, 0.65, limbLineMix));
      col += limbLineCol * limbLineMix * lineMask * mix(1.0, 0.45, hitPrimary.a);
    }
  }

  // 4) Primary direct / foreground crossing (cleanly occludes shadow & back arcs)
  col = col * (1.0 - hitPrimary.a * 0.92) + hitPrimary.rgb;

  vec2 title = (uvTop - vec2(0.16, 0.47)) / vec2(0.26, 0.26);
  col *= 1.0 - 0.72 * (1.0 - uIsMobile) * opening * (1.0 - smoothstep(0.38, 1.16, length(title)));

  vec3 finalColor = acesToneMap(col);

  // Smooth dissolve into deep carbon-black #030405 starry space with centered horizon at exact y = 50%
  if (endMix > 0.001) {
    vec3 horizonCol = shadeFinalHorizon(uvTop, res, uTime, endMix);
    finalColor = mix(finalColor, horizonCol, endMix);
  }

  finalColor = clamp(finalColor + dither, 0.0, 1.0);
  fragColor = vec4(finalColor, 1.0);
}
`;
