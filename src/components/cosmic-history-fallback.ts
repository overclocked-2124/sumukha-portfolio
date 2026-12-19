/**
 * Lightweight Canvas2D procedural fallback when WebGL2 is unavailable.
 * Mirrors the 5 distinct epochs: ONE single resolved spiral near present only,
 * sweeping copper & cool-blue dust curtains, diagonal starburst ribbons,
 * sharp pinpoint irregular star clusters, and sparse primordial first lights.
 */

import {
  type EpochWeights,
  clamp01,
  lerp,
  mulberry32,
  smoothstep,
} from "@/components/cosmic-history-timeline";

interface FallbackStar {
  x: number;
  y: number;
  size: number;
  depth: number;
  alpha: number;
  color: string;
}

interface FallbackClusterStar {
  node: number;
  ox: number;
  oy: number;
  size: number;
  color: string;
}

function pickColor(roll: number): string {
  if (roll < 0.44) return "#F4EFE6";
  if (roll < 0.78) return "#B8D2F5";
  return "#EFC084";
}

function buildFallbackCatalog(): {
  stars: FallbackStar[];
  clusters: FallbackClusterStar[];
} {
  const rng = mulberry32(0x7e21a4c);
  const stars: FallbackStar[] = [];
  for (let i = 0; i < 290; i++) {
    stars.push({
      x: rng(),
      y: rng(),
      size: 0.7 + rng() * 1.15,
      depth: 0.1 + rng() * 0.45,
      alpha: 0.25 + rng() * 0.65,
      color: pickColor(rng()),
    });
  }

  const clusters: FallbackClusterStar[] = [];
  for (let node = 0; node < 4; node++) {
    for (let m = 0; m < 28; m++) {
      const spread = Math.pow(rng(), 1.7);
      const ang = rng() * Math.PI * 2;
      clusters.push({
        node,
        ox: Math.cos(ang) * spread * 0.08,
        oy: Math.sin(ang) * spread * 0.04,
        size: m < 3 ? 1.8 : 0.9 + rng() * 0.7,
        color: node % 2 === 0 ? "#C8DEFC" : "#F3D3A6",
      });
    }
  }
  return { stars, clusters };
}

const CATALOG = buildFallbackCatalog();

function wrap01(v: number): number {
  const m = v % 1;
  return m < 0 ? m + 1 : m;
}

function drawTiltedGlow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  angle: number,
  coreColor: string,
  outerColor: string,
  alpha: number,
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(1, ry / Math.max(rx, 1));
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  grad.addColorStop(0, coreColor);
  grad.addColorStop(0.32, outerColor);
  grad.addColorStop(1, "rgba(3,5,8,0)");
  ctx.globalAlpha = alpha;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCosmicHistoryFallback(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
  scrollShiftPx: number,
  timeSeconds: number,
  weights: EpochWeights,
  reducedMotion: boolean,
): void {
  const p = clamp01(progress);
  ctx.clearRect(0, 0, width, height);

  const bg = ctx.createRadialGradient(
    width * 0.5,
    height * 0.46,
    0,
    width * 0.5,
    height * 0.46,
    Math.hypot(width, height) * 0.68,
  );
  bg.addColorStop(0, "#050912");
  bg.addColorStop(0.62, "#030406");
  bg.addColorStop(1, "#020203");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const drift = reducedMotion ? 0 : Math.sin(timeSeconds * 0.16) * 10;
  ctx.globalCompositeOperation = "screen";

  // Epoch 0: single large resolved spiral glow near present ONLY
  if (weights.spiral > 0.01) {
    const r = Math.min(width, height) * 0.46;
    drawTiltedGlow(
      ctx,
      width * 0.9,
      height * lerp(0.43, 0.16, smoothstep(0, 0.29, p)) + drift,
      r * 1.18,
      r * 0.48,
      -0.36,
      "rgba(255,244,220,0.88)",
      "rgba(206,120,58,0.28)",
      weights.spiral * 0.78,
    );
  }

  // Epoch 1: sweeping copper & cool blue dust nurseries
  if (weights.nurseries > 0.01) {
    const r = Math.min(width, height) * 0.52;
    drawTiltedGlow(
      ctx,
      width * 0.08,
      height * 0.46 + drift,
      r,
      r * 0.65,
      -0.42,
      "rgba(228,134,62,0.42)",
      "rgba(132,62,26,0.16)",
      weights.nurseries * 0.72,
    );
    drawTiltedGlow(
      ctx,
      width * 0.92,
      height * 0.52 - drift,
      r,
      r * 0.68,
      -0.38,
      "rgba(98,154,226,0.38)",
      "rgba(42,74,122,0.16)",
      weights.nurseries * 0.72,
    );
  }

  // Epoch 2: opposite-diagonal starburst gas ribbons
  if (weights.filaments > 0.01) {
    const r = Math.min(width, height) * 0.5;
    drawTiltedGlow(
      ctx,
      width * 0.14,
      height * 0.74 - drift * 0.7,
      r * 1.1,
      r * 0.34,
      0.52,
      "rgba(232,140,68,0.44)",
      "rgba(116,58,28,0.12)",
      weights.filaments * 0.68,
    );
    drawTiltedGlow(
      ctx,
      width * 0.86,
      height * 0.28 + drift * 0.7,
      r * 1.1,
      r * 0.32,
      0.52,
      "rgba(112,162,226,0.38)",
      "rgba(182,102,48,0.12)",
      weights.filaments * 0.68,
    );
  }

  // Epoch 4: calm warm primordial horizon ribbons
  if (weights.dawn > 0.01) {
    const r = Math.min(width, height) * 0.4;
    drawTiltedGlow(
      ctx,
      width * 0.12,
      height * 0.72,
      r,
      r * 0.56,
      0.16,
      "rgba(218,136,66,0.28)",
      "rgba(104,54,24,0.08)",
      weights.dawn * 0.58,
    );
    drawTiltedGlow(
      ctx,
      width * 0.88,
      height * 0.68,
      r,
      r * 0.56,
      -0.18,
      "rgba(126,166,226,0.24)",
      "rgba(180,112,56,0.08)",
      weights.dawn * 0.54,
    );
  }

  ctx.globalCompositeOperation = "source-over";

  // Epoch 3: pinpoint irregular star clusters
  if (weights.clusters > 0.02) {
    const nodes = [
      [width * 0.13, height * 0.28],
      [width * 0.88, height * 0.31],
      [width * 0.1, height * 0.66],
      [width * 0.86, height * 0.7],
    ];
    for (let i = 0; i < CATALOG.clusters.length; i++) {
      const cs = CATALOG.clusters[i];
      const [nx, ny] = nodes[cs.node];
      ctx.fillStyle = cs.color;
      ctx.globalAlpha = weights.clusters * 0.82;
      ctx.fillRect(nx + cs.ox * width, ny + cs.oy * height, cs.size, cs.size);
    }
  }

  const scrollNormY = reducedMotion ? 0 : scrollShiftPx / Math.max(height, 1);
  const halfW = width * 0.5;
  for (let i = 0; i < CATALOG.stars.length; i++) {
    const s = CATALOG.stars[i];
    const yFrac = wrap01(s.y - scrollNormY * s.depth * 0.45);
    const x = s.x * width;
    const y = yFrac * height;
    const corridor = smoothstep(0.2, 0.88, Math.abs(x - halfW) / Math.max(halfW, 1));
    ctx.fillStyle = s.color;
    ctx.globalAlpha = s.alpha * lerp(0.24, 1, corridor) * lerp(1, 0.4, weights.dawn * 0.7);
    ctx.fillRect(x, y, s.size, s.size);
  }
  ctx.globalAlpha = 1;
}
