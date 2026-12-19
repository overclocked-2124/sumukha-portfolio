import {
  type DescentSequenceConfig,
  clampDescentFrame,
  formatFrameUrl,
} from "@/lib/descent";

export type DescentFrameSource = ImageBitmap | HTMLImageElement;

export interface DescentLoaderCallbacks {
  onFrameLoaded?: (index: number) => void;
  onStatusChange?: (status: DescentLoaderStatus) => void;
}

export interface DescentLoaderOptions {
  /** Override max decoded ImageBitmap/HTMLImageElement instances retained in memory. */
  maxDecodedFrames?: number;
}

export interface DescentLoaderStats {
  blobCount: number;
  decodedCount: number;
  failedCount: number;
  maxDecodedFrames: number;
}

export type DescentLoaderStatus = "idle" | "loading" | "ready" | "unavailable";

export interface DescentLoader {
  start: (initialTarget?: number) => void;
  setTargetFrame: (index: number) => void;
  getNearestFrame: (index: number) => {
    index: number;
    source: DescentFrameSource;
  } | null;
  getLoadedCount: () => number;
  getStats: () => DescentLoaderStats;
  getStatus: () => DescentLoaderStatus;
  dispose: () => void;
}

const MISSING_CIRCUIT_BREAKER = 3;
const DEFAULT_MAX_DECODE_CONCURRENCY = 2;

function buildCoarseIndices(sequence: DescentSequenceConfig): number[] {
  const set = new Set<number>();
  set.add(sequence.posterFrame);
  for (let i = 0; i < sequence.frameCount; i += sequence.coarseStride) {
    set.add(i);
  }
  set.add(sequence.finalFrame);
  return Array.from(set).sort((a, b) => a - b);
}

function isBitmap(source: DescentFrameSource): source is ImageBitmap {
  return typeof ImageBitmap !== "undefined" && source instanceof ImageBitmap;
}

function closeSource(source: DescentFrameSource): void {
  if (isBitmap(source)) {
    source.close();
  }
}

async function decodeFromBlob(blob: Blob): Promise<DescentFrameSource> {
  if (typeof createImageBitmap === "function") {
    return createImageBitmap(blob);
  }
  const objectUrl = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = objectUrl;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Two-tier frame loader:
 * 1. Compressed WebP `Blob` cache (all frames, typically < 5 MB total) avoids network refetches.
 * 2. Strictly bounded decoded bitmap cache (`maxDecodedFrames`) closes evicted `ImageBitmap`s
 *    so RAM/GPU usage stays capped regardless of sequence length or resolution.
 */
export function createDescentLoader(
  sequence: DescentSequenceConfig,
  callbacks: DescentLoaderCallbacks = {},
  options: DescentLoaderOptions = {},
): DescentLoader {
  const maxDecodedFrames = Math.max(
    3,
    Math.min(
      sequence.frameCount,
      Math.round(options.maxDecodedFrames ?? sequence.maxDecodedFrames),
    ),
  );
  // Reserve 2 slots for poster/final anchors + 1 for pinnedFrame so the active
  // window ALWAYS fits inside maxDecodedFrames without decode/evict thrashing.
  const windowRadius = Math.max(1, Math.floor((maxDecodedFrames - 4) / 2));

  const blobCache = new Map<number, Blob>();
  const decodedCache = new Map<number, DescentFrameSource>();
  const failed = new Set<number>();
  const inFlight = new Map<number, AbortController>();
  const decoding = new Set<number>();
  const coarseSet = new Set<number>(buildCoarseIndices(sequence));

  let disposed = false;
  let started = false;
  let status: DescentLoaderStatus = "idle";
  let targetFrame = sequence.posterFrame;
  let pinnedFrame: number | null = null;
  let consecutiveFailures = 0;

  const setStatus = (next: DescentLoaderStatus) => {
    if (status === next) return;
    status = next;
    callbacks.onStatusChange?.(next);
  };

  const isAnchorFrame = (index: number): boolean =>
    index === sequence.posterFrame || index === sequence.finalFrame;

  const isDesiredDecoded = (index: number): boolean => {
    if (isAnchorFrame(index) || index === pinnedFrame) return true;
    return Math.abs(index - targetFrame) <= windowRadius;
  };

  const evictIfNeeded = (protectIndex?: number) => {
    while (decodedCache.size > maxDecodedFrames) {
      let victimIndex: number | null = null;
      let worstScore = Number.NEGATIVE_INFINITY;

      for (const candidate of decodedCache.keys()) {
        if (candidate === protectIndex || candidate === pinnedFrame) continue;
        // Prefer keeping poster/final anchors unless everything else is already gone.
        const anchorPenalty = isAnchorFrame(candidate) ? -10000 : 0;
        const distance = Math.abs(candidate - targetFrame);
        const score = distance + anchorPenalty;
        if (score > worstScore) {
          worstScore = score;
          victimIndex = candidate;
        }
      }

      if (victimIndex === null) break;
      const victim = decodedCache.get(victimIndex);
      decodedCache.delete(victimIndex);
      if (victim) closeSource(victim);
    }
  };

  const pickNextFetchIndex = (): number | null => {
    let bestIndex: number | null = null;
    let bestScore = Number.POSITIVE_INFINITY;

    for (let i = 0; i < sequence.frameCount; i++) {
      if (blobCache.has(i) || failed.has(i) || inFlight.has(i)) continue;

      const distance = Math.abs(i - targetFrame);
      const isCoarse = coarseSet.has(i);
      const isPosterOrFinal = isAnchorFrame(i);

      let score = distance;
      if (isPosterOrFinal) {
        score -= 1000;
      } else if (isCoarse) {
        score -= 200;
      }
      if (i > targetFrame && distance <= windowRadius + 2) {
        score -= 1.5;
      }

      if (score < bestScore) {
        bestScore = score;
        bestIndex = i;
      }
    }

    return bestIndex;
  };

  const getVictimCandidate = (
    forIndex: number,
  ): { index: number; distance: number } | null => {
    let victimIndex: number | null = null;
    let worstScore = Number.NEGATIVE_INFINITY;
    let victimDistance = -1;

    for (const candidate of decodedCache.keys()) {
      if (candidate === pinnedFrame || candidate === targetFrame) continue;
      if (candidate === forIndex) continue;
      const anchorPenalty = isAnchorFrame(candidate) ? -10000 : 0;
      const distance = Math.abs(candidate - targetFrame);
      const score = distance + anchorPenalty;
      if (score > worstScore) {
        worstScore = score;
        victimIndex = candidate;
        victimDistance = distance;
      }
    }

    if (victimIndex === null) return null;
    return { index: victimIndex, distance: victimDistance };
  };

  const pickNextDecodeIndex = (): number | null => {
    let bestIndex: number | null = null;
    let bestScore = Number.POSITIVE_INFINITY;
    const effectiveFull =
      decodedCache.size + decoding.size >= maxDecodedFrames;
    const victim = effectiveFull ? getVictimCandidate(-1) : null;

    for (const index of blobCache.keys()) {
      if (decodedCache.has(index) || decoding.has(index)) continue;

      const distance = Math.abs(index - targetFrame);
      const isAnchor = isAnchorFrame(index);

      // Only decode frames that belong in the target neighborhood or anchors
      // (plus coarse frames only while the cache still has free headroom).
      if (index !== targetFrame && !isAnchor && distance > windowRadius) {
        if (effectiveFull || !coarseSet.has(index)) continue;
      }

      // When at budget, ONLY replace an existing frame if the candidate is
      // strictly closer (or is target/anchor replacing a non-anchor frame).
      if (effectiveFull) {
        if (!victim) continue;
        const replacingNonAnchor =
          (index === targetFrame || isAnchor) && !isAnchorFrame(victim.index);
        if (!replacingNonAnchor && distance >= victim.distance) continue;
        // Never evict an anchor to load another frame that is not targetFrame.
        if (isAnchorFrame(victim.index) && index !== targetFrame) continue;
      }

      let score = distance;
      if (index === targetFrame) {
        score -= 2000;
      } else if (isAnchor) {
        score -= 1000;
      } else if (distance <= windowRadius) {
        score -= 400;
      }

      // Bias slightly ahead of the active scrub position.
      if (index > targetFrame && distance <= windowRadius) {
        score -= 0.5;
      }

      if (score < bestScore) {
        bestScore = score;
        bestIndex = index;
      }
    }

    return bestIndex;
  };

  const pumpDecode = () => {
    if (disposed || status === "unavailable") return;

    while (decoding.size < DEFAULT_MAX_DECODE_CONCURRENCY) {
      const next = pickNextDecodeIndex();
      if (next === null) break;
      if (decodedCache.size + decoding.size >= maxDecodedFrames) {
        const victim = getVictimCandidate(next);
        if (!victim) break;
        const source = decodedCache.get(victim.index);
        decodedCache.delete(victim.index);
        if (source) closeSource(source);
      }
      void decodeCachedBlob(next);
    }
  };

  const pumpFetch = () => {
    if (disposed || status === "unavailable") return;

    while (inFlight.size < sequence.maxConcurrency) {
      const next = pickNextFetchIndex();
      if (next === null) break;
      void fetchFrame(next);
    }

    if (
      inFlight.size === 0 &&
      blobCache.size > 0 &&
      blobCache.size + failed.size >= sequence.frameCount
    ) {
      setStatus("ready");
    }
  };

  const decodeCachedBlob = async (index: number) => {
    const blob = blobCache.get(index);
    if (!blob || decodedCache.has(index) || decoding.has(index)) return;

    decoding.add(index);
    try {
      const decoded = await decodeFromBlob(blob);
      if (disposed) {
        closeSource(decoded);
        return;
      }

      // Discard stale decode results if user jumped far away before decode finished.
      if (
        decodedCache.size >= maxDecodedFrames &&
        !isDesiredDecoded(index) &&
        index !== targetFrame
      ) {
        closeSource(decoded);
        return;
      }

      const existing = decodedCache.get(index);
      if (existing) closeSource(existing);
      decodedCache.set(index, decoded);
      evictIfNeeded(index);

      if (
        status !== "ready" &&
        decodedCache.size >= Math.min(3, sequence.frameCount)
      ) {
        setStatus("ready");
      }

      callbacks.onFrameLoaded?.(index);
    } catch {
      if (disposed) return;
      // Drop corrupt blob so we do not loop decoding it.
      blobCache.delete(index);
      failed.add(index);
    } finally {
      decoding.delete(index);
      if (!disposed && status !== "unavailable") {
        pumpDecode();
      }
    }
  };

  const fetchFrame = async (index: number) => {
    const controller = new AbortController();
    inFlight.set(index, controller);

    try {
      const response = await fetch(formatFrameUrl(sequence, index), {
        signal: controller.signal,
        cache: "force-cache",
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const blob = await response.blob();
      if (disposed || controller.signal.aborted) return;

      blobCache.set(index, blob);
      consecutiveFailures = 0;

      if (
        isDesiredDecoded(index) ||
        decodedCache.size < maxDecodedFrames
      ) {
        pumpDecode();
      }
    } catch {
      if (disposed || controller.signal.aborted) return;

      failed.add(index);
      consecutiveFailures += 1;

      if (blobCache.size === 0 && consecutiveFailures >= MISSING_CIRCUIT_BREAKER) {
        // Avoid flooding requests when the frame sequence has not been rendered yet.
        setStatus("unavailable");
        for (const pending of inFlight.values()) {
          pending.abort();
        }
        inFlight.clear();
        return;
      }
    } finally {
      if (inFlight.get(index) === controller) {
        inFlight.delete(index);
      }
      if (!disposed && status !== "unavailable") {
        pumpFetch();
      }
    }
  };

  return {
    start(initialTarget = sequence.posterFrame) {
      if (disposed || started) return;
      started = true;
      targetFrame = clampDescentFrame(initialTarget, sequence.frameCount);
      setStatus("loading");
      pumpFetch();
    },

    setTargetFrame(index: number) {
      const next = clampDescentFrame(index, sequence.frameCount);
      if (next === targetFrame) return;
      targetFrame = next;
      if (started && !disposed && status !== "unavailable") {
        pumpFetch();
        pumpDecode();
      }
    },

    getNearestFrame(index: number) {
      if (decodedCache.size === 0) return null;
      const target = clampDescentFrame(index, sequence.frameCount);
      const exact = decodedCache.get(target);
      if (exact) {
        pinnedFrame = target;
        return { index: target, source: exact };
      }

      let bestIndex = -1;
      let bestDistance = Number.POSITIVE_INFINITY;
      for (const loadedIndex of decodedCache.keys()) {
        const distance = Math.abs(loadedIndex - target);
        if (distance < bestDistance) {
          bestDistance = distance;
          bestIndex = loadedIndex;
        }
      }

      if (bestIndex === -1) return null;
      const source = decodedCache.get(bestIndex);
      if (!source) return null;
      pinnedFrame = bestIndex;
      return { index: bestIndex, source };
    },

    getLoadedCount() {
      return decodedCache.size;
    },

    getStats() {
      return {
        blobCount: blobCache.size,
        decodedCount: decodedCache.size,
        failedCount: failed.size,
        maxDecodedFrames,
      };
    },

    getStatus() {
      return status;
    },

    dispose() {
      disposed = true;
      pinnedFrame = null;
      for (const controller of inFlight.values()) {
        controller.abort();
      }
      inFlight.clear();
      decoding.clear();
      for (const source of decodedCache.values()) {
        closeSource(source);
      }
      decodedCache.clear();
      blobCache.clear();
    },
  };
}
