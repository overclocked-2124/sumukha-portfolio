/**
 * Pure scroll-timeline and 3D Schwarzschild camera math for the white-hole finale.
 *
 * Unified single-contour emergence from Engineering Notes' bottom rule to settled
 * Contact across ALL screen sizes (desktop and mobile):
 * - At p = 0.0 (rule pinned at y = 50%), the luminous horizontal rule sits cleanly
 *   in place with zero dark box obscuring Engineering Notes above it.
 * - Immediately past p = 0.0, the dark #030405 void veil seals smoothly while that
 *   EXACT single luminous edge bends seamlessly into the projected 3D white-hole
 *   upper limb (rolling around the sphere center so there is zero lateral drift).
 * - Light swells progressively inward/outward from that curved rim over meaningful
 *   scroll distance (zero white flash, zero matte brown slab, zero double edges,
 *   zero approach/entry zoom).
 * - From p = 0.0 -> 0.88, the camera pulls away strictly monotonically straight
 *   out to the settled composition (right half on desktop, centered upper half on
 *   mobile) with generous dark clearance for Contact.
 *
 * Shared by the WebGL2 engine, SVG fallback, and DOM readout.
 */

export const EXIT_MAX_AGE_YEARS = 400_000_000;

/** Progress where cosmic age reaches t = 0 while the horizon breaks free. */
export const P_ZERO_AGE = 0.50;
/** Progress where camera pull-back finishes settling into its resting frame. */
export const P_SETTLED = 0.88;

const DEG_TO_RAD = Math.PI / 180;
export const WHITE_HOLE_B_CRIT = 1.5 * Math.sqrt(3);

export function clamp01(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(edge1 - edge0, 1e-6));
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export interface WhiteHoleCameraState {
  roX: number;
  roY: number;
  roZ: number;
  fwdX: number;
  fwdY: number;
  fwdZ: number;
  rightX: number;
  rightY: number;
  rightZ: number;
  upX: number;
  upY: number;
  upZ: number;
  focalPx: number;
  shadowAngleRad: number;
  r0: number;
  /** 1 at flat horizontal rule emergence, 0 once bent into exact 3D rim. */
  horizonMix: number;
  /** 0 at p = 0 (transparent over Engineering Notes), 1 once void veil is seated. */
  veil: number;
  /** Intensity of the horizon hairline aligned to the Engineering Notes rule. */
  lineGlow: number;
  /** 0..1 monotonic pull-back progress. */
  pull: number;
  /** 0..1 resting composition blend used for text-clearance dimming. */
  restMix: number;
  /** 0..1 single-contour bend from flat rule (0) into exact 3D white-hole rim (1). */
  bend: number;
  /** 0..1 progressive luminous light reveal from the curved rim inward. */
  coreIgnite: number;
  /** 0..1 outward-spiraling plasma disk & secondary lensed arch reveal. */
  diskReveal: number;
  /** 0..1 opacity of the Contact block. */
  contactReveal: number;
  /** Cosmic age in years; counts down from 400 Myr to t = 0. */
  ageYears: number;
  captionVisible: boolean;
  isMobile: boolean;
  /** Exact screen-space resting/current framing hints for the SVG fallback. */
  centerX: number;
  centerY: number;
  radiusUv: number;
  tiltSin: number;
}

export function evaluateWhiteHoleCamera(
  progress: number,
  approach: number,
  cssWidth: number,
  cssHeight: number,
  bufWidth: number,
  bufHeight: number,
): WhiteHoleCameraState {
  const p = clamp01(progress);
  const a = clamp01(approach);
  const w = Math.max(cssWidth, 1);
  const h = Math.max(cssHeight, 1);
  const aspect = w / h;
  const isMobile = w < 800 || aspect < 0.95;

  const dprScale = Math.max((bufWidth / w + bufHeight / h) * 0.5, 0.25);

  // Resting framing: preserves settled desktop composition on right half and
  // balanced centered mobile composition above Contact.
  const restR0 = isMobile ? 14.6 : 13.6;
  const restCx = isMobile ? 0.5 : aspect > 1.85 ? 0.742 : 0.756;
  const restCy = isMobile ? (h < 700 ? 0.26 : 0.315) : 0.425;
  const restShadowCss = isMobile
    ? h < 700
      ? Math.min(0.215 * w, 0.116 * h)
      : Math.min(0.238 * w, 0.13 * h)
    : Math.min(0.114 * w, 0.205 * h);
  const restTiltDeg = isMobile ? 12.0 : 15.0;
  const restIncDeg = isMobile ? 5.8 : 5.6;

  // Derive pinhole focal length from resting framing
  const restLapse = Math.sqrt(Math.max(1 - 1 / restR0, 1e-4));
  const restThetaS = Math.asin(Math.min(0.999, (WHITE_HOLE_B_CRIT * restLapse) / restR0));
  const restFocalCss = restShadowCss / Math.max(Math.tan(restThetaS), 1e-4);
  const restHalfFovY = Math.atan((0.5 * h) / restFocalCss);

  // Strictly monotonic one-way outward pull-back (zero approach / entry zoom).
  const startR0 = isMobile ? 2.18 : 2.08;
  const pullU = clamp01(p / P_SETTLED);
  const pull = lerp(pullU, easeInOutCubic(pullU), 0.72);
  const r0 = Math.exp(lerp(Math.log(startR0), Math.log(restR0), pull));
  const lapse = Math.sqrt(Math.max(1 - 1 / r0, 1e-4));
  const shadowAngleRad = Math.asin(
    Math.min(0.9995, (WHITE_HOLE_B_CRIT * lapse) / r0),
  );

  // Start slightly wide on the massive close limb, easing cleanly to resting lens.
  const startHalfFovY = (isMobile ? 34.0 : 29.0) * DEG_TO_RAD;
  const halfFovY = lerp(startHalfFovY, restHalfFovY, easeInOutCubic(pullU));
  const focalCss = (0.5 * h) / Math.max(Math.tan(halfFovY), 1e-4);
  const focalPx = Math.max(focalCss * dprScale, 8);

  // Start perfectly symmetric (roll = 0) so the bending edge dips evenly on
  // both sides, then gracefully bank into the tilted sweeping diagonal disk.
  const roll = lerp(
    0,
    restTiltDeg * DEG_TO_RAD,
    easeInOutCubic(smoothstep(0.08, 0.84, p)),
  );
  const incRad = lerp(
    2.6 * DEG_TO_RAD,
    restIncDeg * DEG_TO_RAD,
    easeInOutCubic(smoothstep(0.06, 0.84, p)),
  );

  const sinInc = Math.sin(incRad);
  const cosInc = Math.cos(incRad);
  const roX = 0;
  const roY = r0 * sinInc;
  const roZ = r0 * cosInc;

  const tcX = 0;
  const tcY = -sinInc;
  const tcZ = -cosInc;

  const luX = 0;
  const luY = cosInc;
  const luZ = -sinInc;

  // Roll image axes around toCenter FIRST so rolling never swings the white hole
  // laterally off-center when pitched away from the screen origin.
  const cr = Math.cos(roll);
  const sr = Math.sin(roll);
  const rRolledX = cr * 1 - sr * luX;
  const rRolledY = -sr * luY;
  const rRolledZ = -sr * luZ;

  const uRolledX = sr * 1 + cr * luX;
  const uRolledY = cr * luY;
  const uRolledZ = cr * luZ;

  // Exact screen-plane placement:
  // - At p = 0: alpha = 0, beta = +shadowAngleRad -> sphere center x = 0.500,
  //   upper limb apex sits at exact y = 0.500 (aligned on Engineering Notes' rule).
  // - As p -> P_SETTLED: alpha, beta ease smoothly to exact (restCx, restCy).
  const restSx = ((restCx - 0.5) * w) / focalCss;
  const restSy = ((0.5 - restCy) * h) / focalCss;
  const restAlpha = -Math.atan(restSx);
  const restBeta = -Math.atan(restSy * Math.cos(restAlpha));

  const orientT = easeInOutCubic(smoothstep(0.05, P_SETTLED, p));
  const yawT = easeInOutCubic(smoothstep(0.08, P_SETTLED, p));
  const alpha = isMobile ? 0 : lerp(0, restAlpha, yawT);
  const beta = lerp(shadowAngleRad, restBeta, orientT);

  // Rotate (tc, uRolled) by beta around rRolled, then (f1, rRolled) by alpha around u1.
  const cb = Math.cos(beta);
  const sb = Math.sin(beta);
  const f1X = cb * tcX + sb * uRolledX;
  const f1Y = cb * tcY + sb * uRolledY;
  const f1Z = cb * tcZ + sb * uRolledZ;

  const upX = -sb * tcX + cb * uRolledX;
  const upY = -sb * tcY + cb * uRolledY;
  const upZ = -sb * tcZ + cb * uRolledZ;

  const ca = Math.cos(alpha);
  const sa = Math.sin(alpha);
  const fX = ca * f1X + sa * rRolledX;
  const fY = ca * f1Y + sa * rRolledY;
  const fZ = ca * f1Z + sa * rRolledZ;

  const rightX = -sa * f1X + ca * rRolledX;
  const rightY = -sa * f1Y + ca * rRolledY;
  const rightZ = -sa * f1Z + ca * rRolledZ;

  // Unified progressive emergence across ALL screen sizes:
  // 1) Dark #030405 void veil seals first (p = 0 -> 0.045) while the single warm
  //    line stays crisp at y = 50% and begins curving downward (zero white flash,
  //    zero notes bleeding over white).
  // 2) Single luminous edge bends smoothly into the exact 3D white-hole rim
  //    (p = 0.004 -> 0.22).
  // 3) Radiant pearl-ivory light swells progressively outward from that curved
  //    edge over meaningful scroll distance (p = 0.04 -> 0.34).
  // 4) Outward-spiraling plasma disk & secondary lensed arch emerge cleanly from
  //    behind the curved rim (p = 0.08 -> 0.34).
  const veil = smoothstep(0.0, 0.045, p);
  const bend = smoothstep(0.004, 0.22, p);
  const coreIgnite = Math.pow(smoothstep(0.04, 0.34, p), 1.25);
  const diskReveal = smoothstep(0.08, 0.34, p);
  const horizonMix = 1 - bend;
  const lineGlow = lerp(0.55, 1.0, a) * (1 - smoothstep(0.14, 0.30, p));

  // Reading-column clearance deepens softly as Contact resolves.
  const restMix = smoothstep(isMobile ? 0.48 : 0.45, 0.86, p);
  const contactReveal = smoothstep(isMobile ? 0.68 : 0.66, 0.88, p);

  // Reverse cosmic age from 400 Myr down to t = 0 as the white hole resolves free.
  const ageU = clamp01(p / P_ZERO_AGE);
  const ageYears = p >= P_ZERO_AGE ? 0 : EXIT_MAX_AGE_YEARS * Math.pow(1 - ageU, 2.4);

  // Exact screen-space projection hints for the SVG fallback (uv: height [-1, 1])
  const restRadiusUv = restShadowCss / (0.5 * h);
  const restXUv = isMobile ? 0 : (restCx * 2 - 1) * aspect;
  const restYUv = 1 - 2 * restCy;
  const fbPull = easeInOutCubic(pullU);
  const fbRadiusUv = Math.exp(
    lerp(Math.log(Math.max(aspect * 1.45, 1.8)), Math.log(restRadiusUv), fbPull),
  );
  const centerX = lerp(0, restXUv, yawT);
  const centerY = lerp(-fbRadiusUv, restYUv, orientT);
  const tiltSin = Math.sin(roll);

  return {
    roX,
    roY,
    roZ,
    fwdX: fX,
    fwdY: fY,
    fwdZ: fZ,
    rightX,
    rightY,
    rightZ,
    upX,
    upY,
    upZ,
    focalPx,
    shadowAngleRad,
    r0,
    horizonMix,
    veil,
    lineGlow,
    pull,
    restMix,
    bend,
    coreIgnite,
    diskReveal,
    contactReveal,
    ageYears,
    captionVisible: p < 0.70,
    isMobile,
    centerX,
    centerY,
    radiusUv: fbRadiusUv,
    tiltSin,
  };
}

export function formatExitAge(ageYears: number): string {
  if (ageYears <= 1_000) return "t = 0";
  if (ageYears < 1_000_000) {
    return `${Math.max(1, Math.round(ageYears / 1_000))} kyr`;
  }
  return `${Math.max(1, Math.round(ageYears / 1_000_000))} Myr`;
}

/** Honest epoch names; the final one is flagged as an illustration. */
export function getExitEpochLabel(ageYears: number): string {
  if (ageYears > 150_000_000) return "First stars & primordial gas";
  if (ageYears > 380_000) return "Cosmic dark ages";
  if (ageYears > 1_000) return "Opaque plasma before first light";
  return "Big Bang (illustration)";
}
