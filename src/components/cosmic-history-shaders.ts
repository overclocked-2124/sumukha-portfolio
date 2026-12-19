/**
 * Original procedural GLSL 300 es shaders for the reverse cosmic timeline.
 *
 * Visual language harmonized with the opening Schwarzschild black hole:
 * obsidian-midnight void, crisp ivory cores, sculpted burnt-copper filaments,
 * cool steel-blue reflection dust, deep multiplicative dark rifts, and ACES
 * filmic roll-off. Zero repeated spirals, zero stamped photos, zero blur blobs.
 *
 * Pass 1 (COSMIC_BG_*): Mipmapped periodic LUT volumetric renderer producing
 * five genuinely distinct silhouettes across cosmic age:
 *   0. One single large resolved spiral near the present only
 *   1. Sweeping diagonal copper & sapphire dust curtains / stellar nurseries
 *   2. Turbulent starburst gas rivers & curved shock-compressed filaments
 *   3. Branching cosmic-web tendrils & delicate ionization halos (clusters in Pass 2)
 *   4. Silky primordial warm-hydrogen ribbons opening toward the 400 Myr handoff
 *
 * Pass 2 (COSMIC_STARS_*): Single-draw-call native-DPR spectral point renderer
 * for persistent deep-field stars, nursery O/B edge stars, 6 razor-sharp ancient
 * irregular star cluster constellations, and piercing Population III first lights.
 */

export const COSMIC_BG_VERTEX_SHADER = `#version 300 es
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

export const COSMIC_BG_FRAGMENT_SHADER = `#version 300 es
precision highp float;

out vec4 fragColor;

uniform vec2 uResolution;
uniform vec2 uCssSize;
uniform float uTime;
uniform float uProgress;
uniform float uQuality;     // 0.60 (mobile/low) .. 1.0 (desktop high)
uniform float uScrollShift; // normalized viewport scroll offset
uniform vec3 uWeightsA;     // x: spiral, y: nurseries, z: filaments
uniform vec2 uWeightsB;     // x: clusters, y: dawn
uniform sampler2D uNoiseLut; // 256x256 mipmapped periodic RGBA: r=fbm, g=ridged, b=crossFbm, a=fine

const float PI = 3.14159265359;
const mat2 ROT = mat2(0.80, -0.60, 0.60, 0.80);

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

vec2 rot2(vec2 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec2(c * p.x - s * p.y, s * p.x + c * p.y);
}

// Fast mipmapped hardware LUT samplers (zero seam, razor-sharp filaments)
vec4 lutSample(vec2 p) {
  return texture(uNoiseLut, p);
}

float lutFbm(vec2 p) {
  float a = lutSample(p * 0.24).r;
  float b = lutSample((ROT * p) * 0.52 + vec2(0.37, 0.19)).b;
  return a * 0.62 + b * 0.38;
}

float lutRidged(vec2 p) {
  float r1 = lutSample(p * 0.22).g;
  float r2 = lutSample((ROT * p) * 0.48 + vec2(0.61, 0.27)).g;
  return r1 * 0.64 + r2 * 0.36;
}

// ACES filmic shoulder keeping copper rich, sapphire clean, and ivory cores crisp
vec3 acesToneMap(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

// ---------------------------------------------------------------------------
// EPOCH 0: ONE single large resolved grand-design spiral galaxy
// High-contrast copper/ivory bulge, sweeping steel-blue outer arms, dark shock lanes.
// ---------------------------------------------------------------------------

vec3 evalHeroSpiral(
  vec2 uv,
  vec2 center,
  float radius,
  float pa,
  float tiltCos,
  float time
) {
  vec2 rel = uv - center;
  float maxB = radius * 1.7;
  if (abs(rel.x) > maxB || abs(rel.y) > maxB) return vec3(0.0);

  vec2 local = rot2(rel, pa);
  vec2 disk = vec2(local.x, local.y / max(tiltCos, 0.2));
  float r = length(disk) / max(radius, 1e-4);
  if (r > 1.56) return vec3(0.0);

  float outerMask = 1.0 - smoothstep(0.64, 1.48, r);
  float rBulge3d = length(vec2(local.x, local.y / max(mix(tiltCos, 0.72, 0.64), 0.3))) / max(radius, 1e-4);
  float coreGlow = exp(-rBulge3d * rBulge3d * 54.0);
  float innerBulge = exp(-pow(max(rBulge3d * 4.2, 0.0), 0.82));
  float halo = exp(-rBulge3d * 2.55) * (1.0 - smoothstep(0.85, 1.48, r));

  // Visibly alive Keplerian differential swirl
  float omega = 0.145 / (0.42 + r * 1.15);
  float phi = atan(disk.y, disk.x);
  float logR = log(max(r, 0.05));
  float twist = 3.45;
  float armAngle = phi - twist * logR + omega * time + 1.05;
  float spiralPhase = 2.0 * armAngle;

  // Seamless periodic disk warp coordinates (no radial streaking)
  vec2 diskNorm = disk / max(radius, 1e-4);
  vec2 rotDisk = rot2(diskNorm, omega * time * 0.65 - 0.85);
  vec2 alongArm = vec2(cos(armAngle), sin(armAngle)) * (0.95 + r * 1.15);
  vec2 warpP = mix(rotDisk * 1.45, alongArm, 0.36);

  vec4 n1 = lutSample(warpP * 0.22 + vec2(0.11, 0.23));
  vec4 n2 = lutSample((ROT * warpP) * 0.44 + vec2(n1.r * 0.38, -n1.b * 0.32));
  float warp = n1.r * 0.65 + n2.b * 0.35;
  float filament = n2.g * 0.62 + n1.g * 0.38;
  float fineThread = lutSample(warpP * 0.85 + vec2(n2.r * 0.45, time * 0.008)).a;

  // Major grand-design 2 arms + sculpted wispy inter-arm spurs
  float phaseW = spiralPhase + (warp - 0.5) * 2.15 + (n2.r - 0.5) * 0.72;
  float armWave = 0.5 + 0.5 * cos(phaseW);
  float armRidge = pow(clamp(armWave, 0.0, 1.0), 1.75);
  float spurWave = 0.5 + 0.5 * cos(phaseW * 2.0 + 1.38 + n2.b * 1.55);
  float spurRidge = pow(clamp(spurWave, 0.0, 1.0), 3.1) * smoothstep(0.14, 0.46, r);

  // Inner bar hint for mature grand-design silhouette
  float barEnv = exp(-r * r * 14.0) * pow(clamp(abs(cos(phi + 0.72 + time * 0.03)), 0.0, 1.0), 3.0);

  // Luminous stranded star-cloud arms with crisp high-frequency filament granulation
  vec4 fineGrain = lutSample(warpP * 2.15 + vec2(n2.a * 0.42, -time * 0.012));
  float starGran = smoothstep(0.32, 0.86, fineGrain.r * 0.55 + fineGrain.g * 0.45);
  float baseDisk = exp(-r * 2.08);
  float cloudMod = mix(0.36, 1.72, filament * 0.46 + fineThread * 0.30 + starGran * 0.24);
  float armLight = baseDisk * (0.16 + 1.44 * armRidge + 0.56 * spurRidge) * cloudMod;
  armLight *= smoothstep(0.025, 0.13, r) * outerMask;

  // Sculpted dark concave dust shock lanes (foreground side absorbs more bulge light)
  float dustPhase = phaseW + 0.86 + (fineThread - 0.5) * 0.72 + (fineGrain.b - 0.5) * 0.32;
  float dustLane = pow(clamp(0.5 + 0.5 * cos(dustPhase), 0.0, 1.0), 2.75);
  float dustTex = smoothstep(0.20, 0.76, fineThread * 0.48 + n2.b * 0.30 + fineGrain.a * 0.22);
  float nearBias = smoothstep(-0.34, 0.24, -local.y / max(radius, 1e-4));
  float outerDust = smoothstep(0.09, 0.32, r) * (1.0 - smoothstep(0.92, 1.38, r));
  float dustTau = (dustLane * 1.28 + spurRidge * 0.20) * dustTex * outerDust * mix(0.62, 1.48, nearBias);

  // Razor-thin equatorial dust streak across the tilted pearl bulge
  float eqBand = exp(-abs(local.y / max(radius, 1e-4) + (n1.r - 0.5) * 0.035) * 16.0);
  dustTau += eqBand * smoothstep(-0.04, 0.14, -local.y / max(radius, 1e-4)) * exp(-r * r * 3.0) * dustTex * 0.80;
  float transmit = exp(-dustTau * 2.1);

  // Ivory core -> rich burnt copper inner arms -> cool steel-blue outer star arcs
  vec3 coreCol = vec3(1.0, 0.96, 0.88);
  vec3 bulgeCol = vec3(0.94, 0.64, 0.38);
  vec3 innerCopper = vec3(0.88, 0.48, 0.22);
  vec3 outerBlue = vec3(0.42, 0.66, 0.96);
  vec3 dustRimCol = vec3(0.80, 0.34, 0.13);
  vec3 hiiRose = vec3(0.92, 0.44, 0.32);

  float hiiKnots = smoothstep(0.64, 0.92, armRidge) * smoothstep(0.58, 0.86, fineGrain.g)
    * smoothstep(0.20, 0.46, r) * (1.0 - smoothstep(0.82, 1.16, r));
  float obArcs = smoothstep(0.52, 0.86, armRidge * 0.72 + spurRidge * 0.40)
    * smoothstep(0.50, 0.82, filament * 0.55 + fineGrain.g * 0.45) * smoothstep(0.18, 0.42, r) * outerMask;
  // Crisp starlight knots speckling the spiral arms so it reads unmistakably as a resolved galaxy
  float starSpecks = pow(clamp(fineGrain.g * fineThread, 0.0, 1.0), 4.6) * armRidge * smoothstep(0.16, 0.42, r) * outerMask;

  vec3 diskCol = mix(innerCopper, outerBlue, smoothstep(0.26, 0.80, r));
  vec3 col = vec3(0.0);
  col += bulgeCol * (innerBulge * 0.76 + barEnv * 0.24);
  col += coreCol * coreGlow * 0.98;
  col += diskCol * armLight * 1.08;
  col += vec3(0.70, 0.86, 1.0) * obArcs * 0.72;
  col += vec3(1.0, 0.95, 0.88) * starSpecks * 2.2;

  // Multiplicative dust extinction + warm backlit copper scatter rim
  float dustRim = smoothstep(0.22, 0.72, dustTau) * (1.0 - smoothstep(0.72, 1.35, dustTau));
  col = col * transmit + dustRimCol * dustRim * (innerBulge + armLight) * 0.82;
  col += hiiRose * hiiKnots * (0.48 + 0.36 * transmit);
  col += mix(vec3(0.58, 0.44, 0.34), outerBlue, 0.48) * halo * 0.075;

  return col * outerMask;
}

// ---------------------------------------------------------------------------
// EPOCH 1: Sweeping Copper & Cool-Blue Dust Curtains / Stellar Nurseries
// Carina/Orion-inspired sculpted ionization rims + dark Bok pillars (NO spirals!).
// ---------------------------------------------------------------------------

vec3 evalNurseryCurtain(vec2 uv, float p, float time, float distCenter, float wideFactor, float isMobile) {
  float shift = (p - 0.24) * 0.76;
  vec2 flow = vec2(time * 0.022, -time * 0.015);

  // Diagonal sweep from upper-left margin down-right across the flanks
  vec2 diagL = rot2(uv + vec2(0.58 * wideFactor + 0.14, -0.18 + shift * 0.52), -0.44);
  vec2 diagR = rot2(uv + vec2(-0.56 * wideFactor - 0.10, -0.05 + shift * 0.34), -0.38);

  // Left nursery: warm billowing copper ionization wall + dark pillar silhouettes
  vec4 wL = lutSample(diagL * 0.32 + flow * 0.16 + vec2(0.17, 0.41));
  vec2 qL = diagL * 0.78 + (vec2(wL.r, wL.b) - 0.5) * 0.92;
  vec4 dL = lutSample(qL * 0.38 + flow * 0.22 + vec2(0.05, 0.62));
  vec4 fL = lutSample((ROT * qL) * 0.76 - flow * 0.26 + vec2(dL.r * 0.35, -dL.b * 0.25));

  float cloudL = smoothstep(0.28, 0.78, dL.r * 0.56 + wL.b * 0.44);
  vec4 microL = lutSample((ROT * qL) * 1.95 - flow * 0.32 + vec2(0.23, 0.81));
  float rimL = smoothstep(0.50, 0.88, dL.g * 0.44 + fL.g * 0.34 + microL.g * 0.22) * smoothstep(0.18, 0.58, cloudL);
  float coreThreadL = pow(clamp(fL.g * 0.65 + microL.g * 0.35, 0.0, 1.0), 2.9) * smoothstep(0.32, 0.76, dL.r);
  float pillarL = smoothstep(0.50, 0.82, fL.b * 0.54 + microL.a * 0.46);

  // Right nursery: cool sapphire reflection valley rimmed by warm copper arcs
  vec4 wR = lutSample(diagR * 0.30 - flow * 0.14 + vec2(0.53, 0.29));
  vec2 qR = diagR * 0.72 + (vec2(wR.b, wR.r) - 0.5) * 0.96;
  vec4 dR = lutSample(qR * 0.36 - flow * 0.20 + vec2(0.71, 0.14));
  vec4 fR = lutSample((ROT * qR) * 0.72 + flow * 0.24 + vec2(-dR.b * 0.32, dR.r * 0.28));
  vec4 microR = lutSample((ROT * qR) * 1.88 + flow * 0.30 + vec2(0.64, 0.39));

  float cloudR = smoothstep(0.26, 0.76, dR.r * 0.54 + wR.r * 0.46);
  float blueCavityR = smoothstep(0.30, 0.78, dR.b * 0.58 + wR.b * 0.42);
  float rimR = smoothstep(0.52, 0.88, dR.g * 0.42 + fR.g * 0.36 + microR.g * 0.22) * smoothstep(0.16, 0.56, cloudR);
  float pillarR = smoothstep(0.52, 0.84, fR.a * 0.54 + microR.a * 0.46);

  // Sculpted asymmetric side envelopes keeping the central reading lane dark and quiet
  float envLeft = smoothstep(0.42, 0.04, (uv.x / max(0.85, wideFactor + 0.5)) * 0.52 + 0.5);
  float envRight = smoothstep(0.58, 0.96, (uv.x / max(0.85, wideFactor + 0.5)) * 0.52 + 0.5);
  float sweepRibbon = exp(-pow(abs((uv.y - 0.18 + shift * 0.25) - uv.x * 0.42), 1.55) * 6.4);
  float maskL = clamp(envLeft * 0.98 + sweepRibbon * 0.36 * smoothstep(0.24, 0.90, distCenter), 0.0, 1.0);
  float maskR = clamp(envRight * 0.98 + sweepRibbon * 0.32 * smoothstep(0.24, 0.90, distCenter), 0.0, 1.0);

  // Rich observatory palette: deep burnt sienna, incandescent copper-ivory, steel sapphire
  vec3 deepCopper = vec3(0.52, 0.20, 0.07);
  vec3 warmCopper = vec3(0.94, 0.54, 0.22);
  vec3 ivoryEdge = vec3(1.0, 0.92, 0.78);
  vec3 deepSlate = vec3(0.11, 0.23, 0.44);
  vec3 brightSapphire = vec3(0.32, 0.58, 0.92);

  vec3 colL = mix(deepCopper, warmCopper, smoothstep(0.38, 0.84, wL.r)) * cloudL * 0.54;
  colL += warmCopper * rimL * 0.92;
  colL += ivoryEdge * coreThreadL * 0.68;
  colL += brightSapphire * smoothstep(0.50, 0.86, wL.b) * (1.0 - cloudL * 0.58) * 0.36;
  colL *= mix(1.0, 0.11, pillarL * smoothstep(0.18, 0.66, cloudL));

  vec3 colR = mix(deepSlate, brightSapphire, smoothstep(0.34, 0.84, blueCavityR)) * (cloudR * 0.40 + blueCavityR * 0.46);
  colR += mix(warmCopper, ivoryEdge, smoothstep(0.68, 0.96, rimR)) * rimR * 0.96;
  colR += deepCopper * smoothstep(0.46, 0.82, dR.b) * 0.22;
  colR *= mix(1.0, 0.12, pillarR * smoothstep(0.22, 0.70, cloudR));

  // Living cavity breathing glow (subtle, never strobing)
  float breathe = 0.88 + 0.12 * sin(time * 0.65 + uv.y * 3.1);
  vec3 total = (colL * maskL + colR * maskR) * breathe;

  // Soft vertical envelope so it dissolves gracefully into neighbouring eras
  float vertEnv = smoothstep(-0.08, 0.16, uv.y) * (1.0 - smoothstep(0.84, 1.08, uv.y));
  float strength = mix(0.82, 1.12, wideFactor) * mix(1.0, 0.62, isMobile);
  return total * mix(0.55, 1.0, vertEnv) * strength;
}

// ---------------------------------------------------------------------------
// EPOCH 2: Turbulent Starburst Gas Rivers & Shock-Compressed Filaments
// Distinct opposite-diagonal ribbon flow (lower-left rising to upper-right)
// with crisp bright shock intersections and cool slate voids.
// ---------------------------------------------------------------------------

vec3 evalStarburstFilaments(vec2 uv, float p, float time, float distCenter, float wideFactor, float isMobile) {
  float shift = (p - 0.54) * 0.72;
  // Opposite diagonal from Epoch 1 for unmistakable visual progression
  vec2 base = rot2(uv + vec2(0.0, -0.5 + shift * 0.45), 0.52);
  vec2 flow = vec2(time * 0.048, -time * 0.018);

  // Domain-warped flowing ribbon coordinates
  vec4 w1 = lutSample(base * 0.28 + flow * 0.25 + vec2(0.42, 0.19));
  vec2 q1 = base * 0.72 + (vec2(w1.r, w1.b) - 0.5) * 0.74;
  float rA = lutSample(vec2(q1.x * 0.30 - flow.x * 0.32, q1.y * 0.88 + 0.31)).g;
  float rB = lutSample(vec2(q1.x * 0.42 + flow.x * 0.22 + 0.54, q1.y * 1.15 + w1.r * 0.42)).g;
  float fine = lutSample(q1 * 0.92 - flow * 0.40 + vec2(0.22, 0.77)).a;

  // Dual sweeping curved filament streams flanking the central reading lane
  // Tighter exponential cross-section leaves rich ink-black space around incandescent threads
  float streamY1 = sin(base.x * 2.15 + 0.45) * 0.14 - 0.44;
  float streamY2 = cos(base.x * 1.95 - 0.35) * 0.16 + 0.46;
  float streamBand1 = exp(-pow(abs(base.y - streamY1), 1.45) * 9.8);
  float streamBand2 = exp(-pow(abs(base.y - streamY2), 1.45) * 9.2);

  // Sharp braided plasma filaments + bright shock intersection nodes
  float micro = lutSample((ROT * q1) * 1.85 - flow * 0.48 + vec2(0.11, 0.59)).g;
  float threadA = pow(clamp(rA * 0.72 + micro * 0.28, 0.0, 1.0), 3.1);
  float threadB = pow(clamp(rB * 0.70 + micro * 0.30, 0.0, 1.0), 3.6);
  float shockNode = pow(clamp(rA * rB, 0.0, 1.0), 2.5) * smoothstep(0.30, 0.80, fine);

  // Dark foreground dust ribbons slicing diagonally across the luminous rivers
  float dustSlice = smoothstep(0.52, 0.84, lutSample(q1 * 0.62 + vec2(0.81, 0.12) - flow * 0.18).b);

  vec3 copperCore = vec3(0.96, 0.52, 0.20);
  vec3 emberDeep = vec3(0.54, 0.18, 0.08);
  vec3 blueStream = vec3(0.30, 0.56, 0.94);
  vec3 shockIvory = vec3(1.0, 0.93, 0.80);

  vec3 river1 = mix(blueStream, copperCore, smoothstep(0.30, 0.78, w1.r)) * threadA * 1.18
    + shockIvory * shockNode * 1.25;
  vec3 river2 = mix(emberDeep, copperCore, smoothstep(0.28, 0.76, rB)) * (threadA * 0.68 + threadB * 1.05)
    + blueStream * smoothstep(0.46, 0.86, w1.b) * threadA * 0.55;

  // Restrained deep-blue ionized mist only hugging flanks (no milky haze)
  float flankMask = smoothstep(0.22, 0.92, distCenter);
  float softMist = pow(clamp(lutFbm(q1 * 0.72 + flow * 0.12), 0.0, 1.0), 1.6) * flankMask;

  vec3 col = river1 * (streamBand1 * 1.22 + 0.12 * flankMask)
    + river2 * (streamBand2 * 1.26 + 0.12 * flankMask)
    + vec3(0.14, 0.28, 0.50) * softMist * 0.20;

  // Carve crisp dark rifts for deep 3D sculptural contrast
  col *= mix(1.0, 0.14, dustSlice * 0.82);

  // Subtle living shimmer along shock knots
  float pulse = 0.85 + 0.15 * sin(time * 0.95 + base.x * 4.2 + w1.r * 5.0);
  col *= mix(0.84, 1.14, pulse);

  float strength = mix(0.88, 1.20, wideFactor) * mix(1.0, 0.62, isMobile);
  return col * strength;
}

// ---------------------------------------------------------------------------
// EPOCH 3: Cosmic-Web Filament Tendrils & Irregular Cluster Ionization Halos
// Zero blurry white circles! Pass 2 overlays 260 razor-sharp native-DPR stars
// forming 6 distinct asymmetric ancient irregular star clusters along these nodes.
// ---------------------------------------------------------------------------

vec3 evalCosmicWebAndHalos(vec2 uv, vec2 screen, float p, float time, float distCenter, float wideFactor, float isMobile) {
  float prT = smoothstep(0.61, 0.96, p);
  float py = mix(0.14, -0.14, prT);
  vec2 flow = vec2(time * 0.018, -time * 0.014);

  // Slender branching cosmic-web neutral hydrogen network
  vec2 webP = uv * 1.08 + vec2(0.0, -py * 0.52) + flow * 0.18;
  vec4 ww = lutSample(webP * 0.26 + vec2(0.31, 0.62));
  vec2 qw = webP + (vec2(ww.r, ww.b) - 0.5) * 0.68;
  float web1 = pow(clamp(lutSample(qw * 0.48 + flow * 0.12).g, 0.0, 1.0), 3.85);
  float web2 = pow(clamp(lutSample((ROT * qw) * 0.78 - flow * 0.16 + vec2(0.47, 0.11)).g, 0.0, 1.0), 4.25);
  float tendril = clamp(web1 * 1.25 + web2 * 0.85, 0.0, 1.0);

  // Flank-focused cosmic web so the center reading lane stays dark and crisp
  float webMask = smoothstep(0.24, 0.92, distCenter);
  vec3 webBlue = vec3(0.38, 0.60, 0.94);
  vec3 webCopper = vec3(0.82, 0.46, 0.20);
  vec3 col = mix(webBlue, webCopper, smoothstep(0.34, 0.76, ww.r)) * tendril * webMask * 0.72;

  // Faint irregular UV-blue & warm-amber gas shrouds pinned to the 6 exact Pass-2 cluster nodes
  // (Coords mirrored identically in buildStarVertexData in cosmic-history-engine.ts!)
  float aspect = uCssSize.x / max(uCssSize.y, 1.0);
  vec2 nodes[6];
  nodes[0] = vec2(-0.37 * aspect, fract(0.24 + py * 0.42));
  nodes[1] = vec2( 0.39 * aspect, fract(0.28 + py * 0.60));
  nodes[2] = vec2(-0.42 * aspect, fract(0.60 + py * 0.54));
  nodes[3] = vec2( 0.37 * aspect, fract(0.66 + py * 0.40));
  nodes[4] = vec2(-0.34 * aspect, fract(0.84 + py * 0.48));
  nodes[5] = vec2( 0.43 * aspect, fract(0.82 + py * 0.62));

  // Crisp wispy gas tails (elongated + noise-carved, never soft round snowballs)
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    if (i >= 4 && wideFactor < 0.2) continue;
    vec2 rel = uv - nodes[i];
    if (abs(rel.x) > 0.28 || abs(rel.y) > 0.24) continue;
    vec2 lp = rot2(rel, fi * 1.37 - 0.5 + sin(time * 0.14 + fi) * 0.08);
    float tailTex = lutSample(lp * 1.9 + vec2(fi * 0.31, time * 0.025)).r;
    float wispR = lutSample(lp * 2.8 - vec2(fi * 0.17, -time * 0.02)).g;
    // Asymmetric elongated tidal smudge
    float env = exp(-dot(vec2(lp.x * 7.8, lp.y * 14.5), vec2(lp.x * 7.8, lp.y * 14.5)));
    float tail = exp(-dot(vec2((lp.x - 0.04) * 5.2, lp.y * 22.0), vec2((lp.x - 0.04) * 5.2, lp.y * 22.0)));
    float gas = (env * 0.68 + tail * 0.55) * smoothstep(0.28, 0.80, tailTex * 0.62 + wispR * 0.38);
    vec3 tint = (i % 2 == 0) ? vec3(0.46, 0.68, 0.96) : vec3(0.88, 0.62, 0.34);
    col += tint * gas * 0.38;
  }

  // Gentle vertical seam feathering for crisp scroll transitions
  float seam = smoothstep(0.0, 0.06, screen.y) * (1.0 - smoothstep(0.94, 1.0, screen.y));
  float strength = mix(0.82, 1.12, wideFactor) * mix(1.0, 0.68, isMobile);
  return col * seam * strength;
}

// ---------------------------------------------------------------------------
// EPOCH 4: First Stars & Silky Primordial Warm Gas (1.4 Gyr -> 400 Myr handoff)
// Calm, expansive, unmistakably luminous without competing with the exit rule.
// ---------------------------------------------------------------------------

vec3 evalPrimordialDawn(vec2 uv, vec2 screen, float p, float time, float distCenter) {
  float endSoftFade = 1.0 - smoothstep(0.94, 1.0, p) * 0.22;
  vec2 dP = uv * 0.78 + vec2(time * 0.016, -time * 0.009);
  vec4 w = lutSample(dP * 0.26 + vec2(0.19, 0.73));
  vec2 q = dP + (vec2(w.r, w.b) - 0.5) * 0.95;

  float silkA = smoothstep(0.28, 0.82, lutSample(q * 0.36 + vec2(0.44, 0.12)).r);
  float silkRidges = pow(clamp(lutSample((ROT * q) * 0.52 - vec2(0.15, time * 0.012)).g, 0.0, 1.0), 2.1);
  float broad = smoothstep(0.22, 0.78, lutSample(q * 0.20 + vec2(0.68, 0.55)).b);

  float edgeEnv = smoothstep(0.08, 0.88, distCenter);
  vec3 umber = vec3(0.40, 0.21, 0.09);
  vec3 copperGlow = vec3(0.86, 0.54, 0.26);
  vec3 coolHydrogen = vec3(0.20, 0.34, 0.56);

  // Thin luminous primordial gas ribbons crossing calmly behind the piercing first stars
  vec3 dawn = mix(umber, copperGlow, smoothstep(0.38, 0.85, silkRidges)) * (silkA * 0.34 + silkRidges * 0.42) * edgeEnv;
  dawn += mix(umber, coolHydrogen, 0.58) * broad * edgeEnv * 0.22;

  // Quiet warm horizon bloom rising softly near the bottom edge as we hand off to 400 Myr exit
  float exitApproach = smoothstep(0.84, 1.0, p);
  float bottomBloom = smoothstep(0.50, 1.0, screen.y) * smoothstep(0.08, 0.84, distCenter);
  dawn += vec3(0.72, 0.44, 0.20) * bottomBloom * (0.28 + 0.54 * silkA) * exitApproach * 0.30;

  return dawn * endSoftFade;
}

// ---------------------------------------------------------------------------
// Main composite
// ---------------------------------------------------------------------------

void main() {
  vec2 fragNorm = gl_FragCoord.xy / max(uResolution, vec2(1.0));
  vec2 screen = vec2(fragNorm.x, 1.0 - fragNorm.y);
  float aspect = uCssSize.x / max(uCssSize.y, 1.0);
  vec2 uv = vec2((screen.x - 0.5) * aspect, screen.y);

  // Deep velvety obsidian-midnight void matching heroQA1440.png
  vec2 voidDist = (screen - vec2(0.5, 0.46)) * vec2(1.05, 1.25);
  vec3 baseVoid = mix(vec3(0.012, 0.018, 0.032), vec3(0.005, 0.007, 0.012), smoothstep(0.0, 1.12, length(voidDist)));

  float wideFactor = smoothstep(0.85, 1.65, aspect);
  float isMobile = 1.0 - smoothstep(0.62, 1.05, aspect);
  float distCenter = abs(screen.x - 0.5) * 2.0; // 0 at center, 1 at side edges

  // Quiet dark central text lane so warm ivory typography pops with crisp contrast
  float corridor = mix(
    mix(0.22, 1.0, smoothstep(0.24, 0.72, distCenter)),
    mix(0.28, 0.82, smoothstep(0.16, 0.88, distCenter)),
    isMobile
  );

  float p = uProgress;
  float slowT = uTime;
  vec3 accum = vec3(0.0);

  // EPOCH 0: ONE single majestic resolved spiral galaxy on the right (NO second spiral!)
  // Anchored behind the opening ChipCheck spread, then sweeps decisively outward
  // past the right-hand VeloCell text lane to the upper-right margin and dissolves.
  float wSpiral = uWeightsA.x;
  if (wSpiral > 0.004) {
    float sP = smoothstep(0.0, 0.145, p);
    float escapeOut = smoothstep(0.025, 0.11, p);
    float rightAnchor = isMobile > 0.3
      ? (0.40 + escapeOut * 0.12) * aspect
      : (mix(0.37, 0.405, wideFactor) + escapeOut * 0.17) * aspect;
    vec2 spCenter = vec2(
      rightAnchor,
      mix(0.46, 0.12, escapeOut) + sin(slowT * 0.12) * 0.008
    );
    float spRadius = isMobile > 0.3
      ? 0.40 * mix(1.0, 0.72, sP)
      : mix(0.46, 0.58, wideFactor) * mix(1.0, 0.68, sP);
    float spPa = -0.36 + sP * 0.18;
    float spTilt = mix(0.45, 0.34, sP);

    vec3 spiral = evalHeroSpiral(uv, spCenter, spRadius, spPa, spTilt, slowT);
    // Extra dark quiet lane protection over right-hand VeloCell copy (x ~ 0.48..0.88)
    float rightTextGuard = 1.0 - (
      escapeOut * (1.0 - isMobile)
      * smoothstep(0.42, 0.54, screen.x) * (1.0 - smoothstep(0.84, 0.98, screen.x))
      * smoothstep(0.14, 0.28, screen.y) * (1.0 - smoothstep(0.62, 0.78, screen.y))
      * 0.78
    );
    float mobileTextCalm = mix(1.0, mix(0.62, 0.34, escapeOut), isMobile);
    float spScale = mix(0.84, 1.15, wideFactor) * mobileTextCalm * rightTextGuard;
    accum += spiral * wSpiral * spScale;

    // Quiet complementary outer-left tidal blue-copper wisp (NOT another galaxy!)
    if (wideFactor > 0.25) {
      vec2 wispP = (uv + vec2(0.55 * aspect, -0.74 + sP * 0.14)) * 1.15;
      float wMask = smoothstep(0.38, 0.0, screen.x) * exp(-abs(wispP.y) * 5.2);
      float wTex = lutFbm(wispP * 1.3 + vec2(slowT * 0.015, 0.22));
      accum += vec3(0.28, 0.44, 0.68) * wMask * wTex * wSpiral * wideFactor * 0.22;
    }
  }

  // EPOCH 1: Sweeping Copper & Cool-Blue Dust / Stellar Nurseries
  float wNurseries = uWeightsA.y;
  if (wNurseries > 0.004) {
    accum += evalNurseryCurtain(uv, p, slowT, distCenter, wideFactor, isMobile) * wNurseries;
  }

  // EPOCH 2: Turbulent Starburst Gas Rivers & Shock Filaments
  float wFilaments = uWeightsA.z;
  if (wFilaments > 0.004) {
    accum += evalStarburstFilaments(uv, p, slowT, distCenter, wideFactor, isMobile) * wFilaments;
  }

  // EPOCH 3: Cosmic-Web Filament Tendrils & Elongated Cluster Gas Halos
  float wClusters = uWeightsB.x;
  if (wClusters > 0.004) {
    accum += evalCosmicWebAndHalos(uv, screen, p, slowT, distCenter, wideFactor, isMobile) * wClusters;
  }

  // EPOCH 4: First Stars & Sparse Primordial Warm Gas (400 Myr handoff)
  float wDawn = uWeightsB.y;
  if (wDawn > 0.004) {
    accum += evalPrimordialDawn(uv, screen, p, slowT, distCenter) * wDawn;
  }

  // Keep central text lane dark & calm, apply ACES filmic tone map for hero-matched richness
  vec3 raw = baseVoid + accum * corridor;

  // Seamless feather at very top & bottom joins with DescentStage and White-Hole Exit
  float topSeam = smoothstep(0.0, 0.045, screen.y);
  float bottomSeam = 1.0 - smoothstep(0.94, 1.0, screen.y);
  raw = mix(vec3(0.007, 0.009, 0.014), raw, mix(0.42, 1.0, topSeam * bottomSeam));

  vec3 col = acesToneMap(raw * 1.16);
  // Subtle micro-dither to eliminate 8-bit gradient banding in dark deep-space falloffs
  float dither = (hash21(gl_FragCoord.xy + fract(uTime) * 29.0) - 0.5) / 255.0;
  col = clamp(col + dither, 0.0, 1.0);

  fragColor = vec4(col, 1.0);
}
`;

// ---------------------------------------------------------------------------
// Pass 2: Sharp Native-DPR Spectral Stars, Irregular Clusters & First Lights
// ---------------------------------------------------------------------------

export const COSMIC_STARS_VERTEX_SHADER = `#version 300 es
precision highp float;

// Attributes per star
layout(location = 0) in vec2 aPos;        // base x,y (for cluster stars: offset around node center!)
layout(location = 1) in float aSize;      // CSS px diameter
layout(location = 2) in float aDepth;     // parallax rate or cluster node index (0..5) when epochKind==3
layout(location = 3) in float aAlpha;     // peak opacity
layout(location = 4) in float aTemp;      // 0 = cool sapphire, 0.5 = warm ivory, 1 = burnt copper/gold
layout(location = 5) in float aPhase;     // scintillation / orbit phase
layout(location = 6) in float aEpochKind; // 0=persistent, 1=nursery O/B, 2=Pop III first light, 3=irregular cluster member
layout(location = 7) in float aFlare;     // 0 or 1 delicate 4-point optical diffraction spike

uniform vec2 uCssSize;
uniform float uDpr;
uniform float uTime;
uniform float uProgress;
uniform float uScrollNormY;
uniform float uReducedMotion;
uniform vec3 uWeightsA; // spiral, nurseries, filaments
uniform vec2 uWeightsB; // clusters, dawn

out float vAlpha;
out vec3 vColor;
out float vFlare;

float smoothstepSafe(float e0, float e1, float x) {
  float t = clamp((x - e0) / max(e1 - e0, 1e-5), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

void main() {
  float aspect = uCssSize.x / max(uCssSize.y, 1.0);
  float isWide = smoothstepSafe(0.85, 1.65, aspect);
  float xFrac = aPos.x;
  float yFrac = aPos.y;
  float popWeight = 1.0;

  if (aEpochKind > 2.5) {
    // Ancient irregular star cluster members locked to the exact 6 Pass-1 web nodes!
    float prT = smoothstepSafe(0.61, 0.96, uProgress);
    float py = mix(0.14, -0.14, prT);
    int idx = int(aDepth + 0.5);
    vec2 nodeUv = vec2(0.0, 0.0);
    if (idx == 0)      nodeUv = vec2(-0.37 * aspect, fract(0.24 + py * 0.42));
    else if (idx == 1) nodeUv = vec2( 0.39 * aspect, fract(0.28 + py * 0.60));
    else if (idx == 2) nodeUv = vec2(-0.42 * aspect, fract(0.60 + py * 0.54));
    else if (idx == 3) nodeUv = vec2( 0.37 * aspect, fract(0.66 + py * 0.40));
    else if (idx == 4) nodeUv = vec2(-0.34 * aspect, fract(0.84 + py * 0.48));
    else               nodeUv = vec2( 0.43 * aspect, fract(0.82 + py * 0.62));

    // Gentle living internal orbital shimmer inside each irregular cluster
    float ang = (uReducedMotion > 0.5) ? 0.0 : uTime * (0.045 + 0.025 * sin(aPhase));
    float c = cos(ang);
    float s = sin(ang);
    vec2 rel = vec2(c * aPos.x - s * aPos.y, s * aPos.x + c * aPos.y);
    xFrac = (nodeUv.x + rel.x) / max(aspect, 0.01) + 0.5;
    yFrac = nodeUv.y + rel.y;
    popWeight = uWeightsB.x * ((idx >= 4 && isWide < 0.2) ? 0.0 : 1.0);
  } else {
    float parallaxY = (uReducedMotion > 0.5) ? 0.0 : uScrollNormY * aDepth * 0.48;
    yFrac = fract(aPos.y - parallaxY);
    float driftX = (uReducedMotion > 0.5)
      ? 0.0
      : (aPos.x - 0.5) * aDepth * (uProgress * 0.06);
    xFrac = aPos.x + driftX;

    if (aEpochKind > 1.5) {
      // Sparse piercing Population III first lights
      popWeight = 0.04 + 0.96 * clamp(uWeightsB.x * 0.52 + uWeightsB.y * 1.15, 0.0, 1.0);
    } else if (aEpochKind > 0.5) {
      // Newborn O/B stars nested in copper/blue dust nurseries & starburst filaments
      popWeight = 0.14 + 0.86 * clamp(uWeightsA.y * 0.95 + uWeightsA.z * 0.92, 0.0, 1.0);
    } else {
      // Persistent spectral field thins serenely toward 400 Myr
      popWeight = mix(1.0, 0.34, uWeightsB.y * 0.80);
    }
  }

  float distCenter = abs(xFrac - 0.5) * 2.0;
  float corridor = (aEpochKind > 2.5)
    ? mix(0.35, 1.0, smoothstepSafe(0.20, 0.72, distCenter))
    : mix(0.22, 1.0, smoothstepSafe(0.20, 0.86, distCenter));
  float edgeY = smoothstepSafe(0.0, 0.05, yFrac) * (1.0 - smoothstepSafe(0.95, 1.0, yFrac));

  // Visibly alive calm scintillation (never strobing)
  float twinkle = (uReducedMotion > 0.5)
    ? 1.0
    : 0.78 + 0.22 * sin(uTime * (1.1 + aDepth * 0.35) + aPhase);

  vAlpha = clamp(aAlpha * corridor * mix(0.42, 1.0, edgeY) * popWeight * twinkle, 0.0, 1.0);

  // Realistic observatory blackbody spectrum aligned with ivory/copper/sapphire palette
  vec3 cBlue = vec3(0.62, 0.79, 1.0);
  vec3 cIvory = vec3(0.98, 0.95, 0.90);
  vec3 cCopper = vec3(0.96, 0.72, 0.44);
  vColor = (aTemp < 0.5)
    ? mix(cBlue, cIvory, aTemp * 2.0)
    : mix(cIvory, cCopper, (aTemp - 0.5) * 2.0);
  if (aEpochKind > 1.5 && aEpochKind < 2.5) {
    vColor = mix(vColor, vec3(0.84, 0.92, 1.0), 0.52);
  }

  vFlare = (distCenter > 0.44 && uCssSize.x >= 768.0) ? aFlare : 0.0;
  float cssDiameter = vFlare > 0.5 ? aSize * 8.2 : aSize * 2.5;
  gl_PointSize = max(cssDiameter * uDpr, 1.5);
  gl_Position = vec4(xFrac * 2.0 - 1.0, 1.0 - yFrac * 2.0, 0.0, 1.0);
}
`;

export const COSMIC_STARS_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in float vAlpha;
in vec3 vColor;
in float vFlare;

out vec4 fragColor;

void main() {
  if (vAlpha < 0.012) discard;

  vec2 uv = (gl_PointCoord - 0.5) * 2.0;
  float d = length(uv);

  float intensity = 0.0;
  if (vFlare > 0.5) {
    // Crisp bright core + razor-fine 4-point optical diffraction spike
    float core = exp(-d * d * 26.0);
    float spikeX = exp(-abs(uv.y) * 28.0) * smoothstep(1.0, 0.06, abs(uv.x));
    float spikeY = exp(-abs(uv.x) * 28.0) * smoothstep(1.0, 0.06, abs(uv.y));
    intensity = core + (spikeX + spikeY) * 0.28;
  } else {
    float core = exp(-d * d * 7.8);
    float rim = smoothstep(1.0, 0.14, d);
    intensity = core * rim;
  }

  float a = intensity * vAlpha;
  if (a < 0.004) discard;
  fragColor = vec4(vColor * a, a);
}
`;
