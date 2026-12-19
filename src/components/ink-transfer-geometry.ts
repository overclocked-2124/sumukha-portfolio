/**
 * Pure geometry and Canvas2D drawing routines for the restrained single-arc
 * ink mote stream flowing from the lower-right terminal of the display name
 * into the approaching horizon arc.
 *
 * Replaces the earlier scattered glyph-scratch overlay: zero strokes above
 * letters, zero isolated long dashes, zero punctuation-like specks.
 */

export interface Point {
  x: number;
  y: number;
}

export interface RectBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface HorizonGeometry {
  cx: number;
  cy: number;
  shadowRadius: number;
  tiltRad: number;
  isDesktop: boolean;
  dark: boolean;
  /** Uppermost y-coordinate of the engraved outer flow arcs (light mode). */
  upperArcTopY: number;
}

const DARK_TILT_RAD = (-15 * Math.PI) / 180;

/**
 * Exact viewport-relative horizon framing matching the GPU engine contract:
 * - Light desktop (>= 800px): center (56%, 110%), radius min(31vw, 48vh), upper arcs from y=38%.
 * - Dark desktop (>= 800px): center (73%, 51%), radius min(13vw, 26vh), tilted up-right 15°.
 * - Light mobile (< 800px): center (54%, 104%), radius min(65vw, 36vh).
 * - Dark mobile (< 800px): center (50%, 68%), radius min(28vw, 18vh), tilted up-right 15°.
 */
export function resolveHorizonStageGeometry(
  stageWidth: number,
  stageHeight: number,
  dark: boolean,
): HorizonGeometry | null {
  if (stageWidth <= 0 || stageHeight <= 0) return null;

  const isDesktop = stageWidth >= 800;

  if (!dark && isDesktop) {
    return {
      cx: 0.56 * stageWidth,
      cy: 1.1 * stageHeight,
      shadowRadius: Math.min(0.31 * stageWidth, 0.48 * stageHeight),
      tiltRad: 0,
      isDesktop: true,
      dark: false,
      upperArcTopY: 0.38 * stageHeight,
    };
  }

  if (dark && isDesktop) {
    return {
      cx: 0.73 * stageWidth,
      cy: 0.51 * stageHeight,
      shadowRadius: Math.min(0.13 * stageWidth, 0.26 * stageHeight),
      tiltRad: DARK_TILT_RAD,
      isDesktop: true,
      dark: true,
      upperArcTopY: 0.51 * stageHeight - Math.min(0.13 * stageWidth, 0.26 * stageHeight) * 1.25,
    };
  }

  if (!dark) {
    const r = Math.min(0.65 * stageWidth, 0.36 * stageHeight);
    return {
      cx: 0.54 * stageWidth,
      cy: 1.04 * stageHeight,
      shadowRadius: r,
      tiltRad: 0,
      isDesktop: false,
      dark: false,
      upperArcTopY: 1.04 * stageHeight - r * 1.42,
    };
  }

  const r = Math.min(0.28 * stageWidth, 0.18 * stageHeight);
  return {
    cx: 0.5 * stageWidth,
    cy: 0.68 * stageHeight,
    shadowRadius: r,
    tiltRad: DARK_TILT_RAD,
    isDesktop: false,
    dark: true,
    upperArcTopY: 0.68 * stageHeight - r * 1.25,
  };
}

export interface InkRibbonCurve {
  p0: Point;
  p1: Point;
  p2: Point;
  p3: Point;
  /** Approximate ribbon arc length in CSS pixels. */
  lengthPx: number;
  /** Half-width of the narrow coherent stream at midpoint (CSS pixels). */
  spreadPx: number;
}

export interface InkMote {
  id: number;
  phase: number;
  durationSec: number;
  /** Normalized perpendicular offset within [-1, 1] across the single narrow ribbon. */
  laneOffset: number;
  /** Subtle organic drift amplitude in pixels along the normal. */
  swayAmpPx: number;
  swayFreq: number;
  swayPhase: number;
  /** Short tapered stroke length in normalized curve distance. */
  tailU: number;
  /** Maximum thickness at belly (CSS pixels). */
  widthPx: number;
  /** Peak opacity (kept restrained so the stream reads as delicate ink dust). */
  peakAlpha: number;
}

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp01(v: number): number {
  if (v <= 0) return 0;
  if (v >= 1) return 1;
  return v;
}

function evalCubic(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return {
    x: mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x,
    y: mt2 * mt * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t2 * t * p3.y,
  };
}

function evalCubicTangent(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const mt = 1 - t;
  const dx =
    3 * mt * mt * (p1.x - p0.x) +
    6 * mt * t * (p2.x - p1.x) +
    3 * t * t * (p3.x - p2.x);
  const dy =
    3 * mt * mt * (p1.y - p0.y) +
    6 * mt * t * (p2.y - p1.y) +
    3 * t * t * (p3.y - p2.y);
  const len = Math.hypot(dx, dy);
  if (len < 1e-5) return { x: 1, y: 0 };
  return { x: dx / len, y: dy / len };
}

function estimateCubicLength(p0: Point, p1: Point, p2: Point, p3: Point): number {
  let len = 0;
  let prev = p0;
  for (let i = 1; i <= 20; i++) {
    const pt = evalCubic(p0, p1, p2, p3, i / 20);
    len += Math.hypot(pt.x - prev.x, pt.y - prev.y);
    prev = pt;
  }
  return len;
}

/**
 * Builds ONE narrow, coherent cubic Bézier arc starting strictly at the
 * lower-right terminal of the display name and merging tangentially into the
 * approaching outer edge of the accretion disk / engraved flow arch.
 *
 * Returns `null` on narrow mobile or whenever there is insufficient clean gap
 * between the name terminal and the disk (so the overlay cleanly omits itself).
 */
export function buildInkRibbonCurve(
  terminalRect: RectBox,
  geom: HorizonGeometry,
  stageWidth: number,
  stageHeight: number,
  exclusionBox: RectBox | null,
): InkRibbonCurve | null {
  // Only render the subtle arc on desktop where horizontal clearance reads cleanly.
  if (!geom.isDesktop) return null;

  // Start strictly just off the lower-right terminal of the name (never above letters).
  const p0: Point = {
    x: terminalRect.right + 4,
    y: terminalRect.bottom - terminalRect.height * 0.24,
  };

  let p1: Point;
  let p2: Point;
  let p3: Point;

  if (!geom.dark) {
    // Light desktop: name sits on one line upper-left (y ~ 14%), giant engraved arch rises from bottom.
    // Arc leaves the trailing lower-right corner of "Upadhyaya" horizontally right, bows smoothly
    // downward toward the left shoulder of the rising upper engraved crest (y ~ 42-50%).
    const targetX = geom.cx - geom.shadowRadius * 0.42;
    const targetY = Math.max(geom.upperArcTopY + geom.shadowRadius * 0.16, p0.y + 96);

    if (targetX <= p0.x + 28 || targetY <= p0.y + 36 || targetY >= stageHeight) {
      return null;
    }

    const dx = targetX - p0.x;
    const dy = targetY - p0.y;
    p3 = { x: targetX, y: targetY };
    p1 = {
      x: p0.x + dx * 0.56,
      y: p0.y + dy * 0.08,
    };
    p2 = {
      x: p3.x - dx * 0.28,
      y: p3.y - dy * 0.46,
    };

    // Abort cleanly if any sample would touch subtitle / skip link.
    if (exclusionBox) {
      for (let i = 0; i <= 14; i++) {
        const pt = evalCubic(p0, p1, p2, p3, i / 14);
        if (
          pt.x >= exclusionBox.left - 8 &&
          pt.x <= exclusionBox.right + 14 &&
          pt.y >= exclusionBox.top - 8 &&
          pt.y <= exclusionBox.bottom + 8
        ) {
          return null;
        }
      }
    }
  } else {
    // Dark desktop: two-line name left, black hole centered at (73%, 51%) tilted up-right 15°.
    // Arc leaves lower-right terminal of "Upadhyaya" and sweeps gracefully into the approaching
    // lower-left equatorial disk tip without crossing the title or subtitle.
    const cos = Math.cos(geom.tiltRad);
    const sin = Math.sin(geom.tiltRad);
    const diskLeftDist = geom.shadowRadius * 2.15;
    const targetX = geom.cx - diskLeftDist * cos;
    const targetY = geom.cy - diskLeftDist * sin - geom.shadowRadius * 0.08;

    const gapX = targetX - p0.x;
    // If the viewport is too narrow to leave a clean graceful gap, omit the overlay.
    if (gapX < 70 || targetX > stageWidth) {
      return null;
    }

    const dy = targetY - p0.y;
    p3 = { x: targetX, y: targetY };
    p1 = {
      x: p0.x + gapX * 0.36,
      y: p0.y + Math.max(8, dy * 0.14),
    };
    p2 = {
      x: p3.x - gapX * 0.34,
      y: p3.y - dy * 0.12 - Math.tan(geom.tiltRad) * gapX * 0.22,
    };
  }

  const lengthPx = estimateCubicLength(p0, p1, p2, p3);
  if (lengthPx < 90) return null;

  return {
    p0,
    p1,
    p2,
    p3,
    lengthPx,
    spreadPx: geom.dark ? 4.2 : 3.4,
  };
}

export function buildInkMotes(curve: InkRibbonCurve, dark: boolean): InkMote[] {
  const rand = createSeededRandom(dark ? 212491 : 212477);
  const count = Math.max(22, Math.min(34, Math.round(curve.lengthPx / 12)));
  const motes: InkMote[] = [];

  for (let i = 0; i < count; i++) {
    // Gaussian-ish clustering toward the centerline so it reads as ONE coherent stream.
    const laneOffset = ((rand() + rand()) * 0.5 - 0.5) * 2;
    motes.push({
      id: i,
      // Closely spaced evenly along the ribbon so there are never isolated lone dashes.
      phase: (i + rand() * 0.55) / count,
      durationSec: dark ? 6.8 + rand() * 1.4 : 7.6 + rand() * 1.6,
      laneOffset,
      swayAmpPx: 0.7 + rand() * 1.1,
      swayFreq: 1.5 + rand() * 1.2,
      swayPhase: rand() * Math.PI * 2,
      // Short fine tapered motes (roughly 5–10px depending on curve length).
      tailU: clamp01((5.5 + rand() * 5) / curve.lengthPx),
      widthPx: dark ? 0.9 + rand() * 0.5 : 0.85 + rand() * 0.45,
      peakAlpha: dark ? 0.28 + rand() * 0.22 : 0.26 + rand() * 0.26,
    });
  }

  return motes;
}

export function stepInkMotes(
  motes: InkMote[],
  dtSec: number,
  spawnEnabled: boolean,
): void {
  const dt = Math.max(0, Math.min(0.05, dtSec));
  for (let i = 0; i < motes.length; i++) {
    const m = motes[i];
    const next = m.phase + dt / m.durationSec;
    if (next >= 1) {
      m.phase = spawnEnabled ? next - Math.floor(next) : 1;
    } else if (m.phase < 1) {
      m.phase = next;
    } else if (spawnEnabled) {
      m.phase = (m.id * 0.043) % 0.12;
    }
  }
}

function evalRibbonPoint(
  curve: InkRibbonCurve,
  m: InkMote,
  u: number,
): Point {
  const base = evalCubic(curve.p0, curve.p1, curve.p2, curve.p3, u);
  const tan = evalCubicTangent(curve.p0, curve.p1, curve.p2, curve.p3, u);
  const nx = -tan.y;
  const ny = tan.x;
  // Tight at the terminal, softly widens slightly near mid-arc, converges into the rim.
  const envelope = 0.25 + 0.75 * Math.sin(u * Math.PI);
  const sway = Math.sin(u * Math.PI * 2 * m.swayFreq + m.swayPhase) * m.swayAmpPx * envelope;
  const offset = m.laneOffset * curve.spreadPx * envelope + sway;
  return {
    x: base.x + nx * offset,
    y: base.y + ny * offset,
  };
}

function drawTaperedMote(
  ctx: CanvasRenderingContext2D,
  pts: Point[],
  maxWidth: number,
): void {
  const n = pts.length;
  if (n < 2) return;

  const left: Point[] = [];
  const right: Point[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(n - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    // Smooth teardrop/needle taper: pointed tail, gentle mid-belly, fine leading tip.
    const halfW = maxWidth * 0.5 * Math.sin(Math.pow(t, 0.85) * Math.PI);
    left.push({ x: pts[i].x + nx * halfW, y: pts[i].y + ny * halfW });
    right.push({ x: pts[i].x - nx * halfW, y: pts[i].y - ny * halfW });
  }

  ctx.beginPath();
  ctx.moveTo(left[0].x, left[0].y);
  for (let i = 1; i < n; i++) ctx.lineTo(left[i].x, left[i].y);
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(right[i].x, right[i].y);
  ctx.closePath();
  ctx.fill();
}

export function drawInkMoteStream(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  curve: InkRibbonCurve | null,
  motes: InkMote[],
  dark: boolean,
  globalOpacity: number,
): void {
  ctx.clearRect(0, 0, width, height);
  if (!curve || motes.length === 0 || globalOpacity <= 0.01) return;

  // Barely-perceptible fine ink guide beneath the motes ties the ribbon into one cohesive arc.
  ctx.save();
  const guideGrad = ctx.createLinearGradient(curve.p0.x, curve.p0.y, curve.p3.x, curve.p3.y);
  const rgb = dark ? "239, 224, 198" : "17, 19, 21";
  guideGrad.addColorStop(0, `rgba(${rgb}, 0)`);
  guideGrad.addColorStop(0.22, `rgba(${rgb}, ${(dark ? 0.08 : 0.06) * globalOpacity})`);
  guideGrad.addColorStop(0.75, `rgba(${rgb}, ${(dark ? 0.09 : 0.07) * globalOpacity})`);
  guideGrad.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.strokeStyle = guideGrad;
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.moveTo(curve.p0.x, curve.p0.y);
  ctx.bezierCurveTo(curve.p1.x, curve.p1.y, curve.p2.x, curve.p2.y, curve.p3.x, curve.p3.y);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = dark ? "#F0E2C8" : "#111315";

  for (let i = 0; i < motes.length; i++) {
    const m = motes[i];
    const u = m.phase;
    if (u <= 0 || u >= 1) continue;

    // Gentle fade in right past the terminal and smooth fade out at disk entry.
    const fadeIn = clamp01(u / 0.14);
    const fadeOut = 1 - clamp01((u - 0.78) / 0.22);
    const alpha = m.peakAlpha * fadeIn * fadeOut * globalOpacity;
    if (alpha <= 0.015) continue;

    const uTail = Math.max(0, u - m.tailU);
    if (u - uTail < 0.002) continue;

    const samples = 5;
    const pts: Point[] = [];
    for (let s = 0; s < samples; s++) {
      const su = uTail + (u - uTail) * (s / (samples - 1));
      pts.push(evalRibbonPoint(curve, m, su));
    }

    ctx.globalAlpha = alpha;
    drawTaperedMote(ctx, pts, m.widthPx);
  }

  ctx.globalAlpha = 1;
}
