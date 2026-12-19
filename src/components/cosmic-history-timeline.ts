/**
 * Pure cosmic-history timeline math & epoch descriptors.
 *
 * Maps normalized catalogue scroll progress (0 -> 1) strictly linearly in cosmic
 * age from today (13.80 Gyr) back to ~400 Myr (0.40 Gyr). The sibling final exit
 * section handles the finer 400 Myr -> Dark Ages -> 380 kyr CMB -> Big Bang span,
 * so the final state here resolves into sparse primordial warm gas and first lights.
 */

export const PRESENT_AGE_GYR = 13.8;
export const CATALOGUE_END_AGE_GYR = 0.4; // 400 Myr

export interface CosmicEpoch {
  id: "spiral" | "nurseries" | "filaments" | "clusters" | "dawn";
  label: string;
  shortLabel: string;
  /** Progress range center for reference */
  centerProgress: number;
}

export const COSMIC_EPOCHS: readonly CosmicEpoch[] = [
  {
    id: "spiral",
    label: "Resolved spiral",
    shortLabel: "Spiral",
    centerProgress: 0.04,
  },
  {
    id: "nurseries",
    label: "Dust & stellar nurseries",
    shortLabel: "Nurseries",
    centerProgress: 0.24,
  },
  {
    id: "filaments",
    label: "Starburst filaments",
    shortLabel: "Filaments",
    centerProgress: 0.54,
  },
  {
    id: "clusters",
    label: "Irregular star clusters",
    shortLabel: "Clusters",
    centerProgress: 0.8,
  },
  {
    id: "dawn",
    label: "First stars & primordial gas",
    shortLabel: "First stars",
    centerProgress: 0.96,
  },
];

export interface EpochWeights {
  spiral: number;
  nurseries: number;
  filaments: number;
  clusters: number;
  dawn: number;
}

export interface TimelineSnapshot {
  progress: number;
  ageGyr: number;
  ageFormatted: string;
  epoch: CosmicEpoch;
  weights: EpochWeights;
}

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

/**
 * Strictly linear reverse cosmic age mapping from 13.80 Gyr (p = 0)
 * down to 0.40 Gyr / 400 Myr (p = 1).
 */
export function progressToAgeGyr(progress: number): number {
  const p = clamp01(progress);
  return lerp(PRESENT_AGE_GYR, CATALOGUE_END_AGE_GYR, p);
}

/**
 * Concise human-readable cosmic age with no fabricated decimal precision.
 * Uses Gyr down to 1.0 Gyr, then transitions cleanly to Myr.
 */
export function formatCosmicAge(ageGyr: number): string {
  const clamped = Math.max(CATALOGUE_END_AGE_GYR, Math.min(PRESENT_AGE_GYR, ageGyr));
  if (clamped >= 1.0) {
    return `${clamped.toFixed(1)} Gyr`;
  }
  const myr = Math.round((clamped * 1000) / 10) * 10;
  return `${myr} Myr`;
}

/**
 * Smooth overlapping visual weights across 5 genuinely distinct cosmic epochs.
 * Exactly one resolved spiral appears near the present; the middle transitions
 * through sweeping copper/blue nurseries, starburst filaments, and irregular
 * star clusters into sparse primordial ribbons and first lights at 400 Myr.
 */
export function computeEpochWeights(progress: number): EpochWeights {
  const p = clamp01(progress);

  // 0.00 -> 0.145: Single large resolved spiral anchored to the opening spread (ChipCheck),
  // sweeping out toward the far top-right edge past VeloCell before dissolving.
  const spiral = 1 - smoothstep(0.035, 0.145, p);

  // 0.055 -> 0.48: Sweeping copper & cool sapphire dust / stellar nurseries
  // (takes over clearly across Overwatch, Bootkit & More projects)
  const nurseries = smoothstep(0.055, 0.145, p) * (1 - smoothstep(0.32, 0.48, p));

  // 0.30 -> 0.78: Turbulent starburst gas rivers & shock-compressed filaments
  // (spans About & Experience)
  const filaments = smoothstep(0.3, 0.44, p) * (1 - smoothstep(0.62, 0.78, p));

  // 0.60 -> 0.96: Ancient irregular star clusters & branching cosmic-web tendrils
  // (frames Writing & talks)
  const clusters = smoothstep(0.6, 0.74, p) * (1 - smoothstep(0.84, 0.96, p));

  // 0.80 -> 1.00: Sparse Population III first lights & silky primordial gas
  const dawn = smoothstep(0.8, 0.93, p);

  return { spiral, nurseries, filaments, clusters, dawn };
}

export function getDominantEpoch(progress: number): CosmicEpoch {
  const p = clamp01(progress);
  if (p < 0.12) return COSMIC_EPOCHS[0];
  if (p < 0.36) return COSMIC_EPOCHS[1];
  if (p < 0.68) return COSMIC_EPOCHS[2];
  if (p < 0.89) return COSMIC_EPOCHS[3];
  return COSMIC_EPOCHS[4];
}

export function evaluateTimeline(progress: number): TimelineSnapshot {
  const p = clamp01(progress);
  const ageGyr = progressToAgeGyr(p);
  return {
    progress: p,
    ageGyr,
    ageFormatted: formatCosmicAge(ageGyr),
    epoch: getDominantEpoch(p),
    weights: computeEpochWeights(p),
  };
}

/** Deterministic PRNG for procedural starfield, clusters & LUT generation */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
