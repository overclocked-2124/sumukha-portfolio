"use client";

import { useEffect, useRef } from "react";
import {
  type InkMote,
  type InkRibbonCurve,
  type RectBox,
  buildInkMotes,
  buildInkRibbonCurve,
  drawInkMoteStream,
  resolveHorizonStageGeometry,
  stepInkMotes,
} from "@/components/ink-transfer-geometry";

interface InkTransferOverlayProps {
  stageRef: React.RefObject<HTMLDivElement | null>;
  lastNameRef: React.RefObject<HTMLSpanElement | null>;
  roleRef: React.RefObject<HTMLParagraphElement | null>;
  actionsRef: React.RefObject<HTMLDivElement | null>;
  active: boolean;
  paused: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  wakeRef: React.MutableRefObject<(() => void) | null>;
  className?: string;
}

const QUENCH_FADE_END = 0.09;
const SPAWN_CUTOFF = 0.03;

function toStageRect(elRect: DOMRect, stageRect: DOMRect): RectBox {
  const left = elRect.left - stageRect.left;
  const top = elRect.top - stageRect.top;
  return {
    left,
    top,
    right: left + elRect.width,
    bottom: top + elRect.height,
    width: elRect.width,
    height: elRect.height,
  };
}

function measureTextRangeBox(el: HTMLElement, stageRect: DOMRect): RectBox {
  const fallback = toStageRect(el.getBoundingClientRect(), stageRect);
  if (typeof document.createRange !== "function") return fallback;
  const range = document.createRange();
  range.selectNodeContents(el);
  const rect = range.getBoundingClientRect();
  if (!rect || rect.width < 1 || rect.height < 1) return fallback;
  return toStageRect(rect, stageRect);
}

function mergeRects(rects: RectBox[]): RectBox | null {
  const valid = rects.filter((r) => r.width > 1 && r.height > 1);
  if (valid.length === 0) return null;
  let left = Number.POSITIVE_INFINITY;
  let top = Number.POSITIVE_INFINITY;
  let right = Number.NEGATIVE_INFINITY;
  let bottom = Number.NEGATIVE_INFINITY;
  for (const r of valid) {
    if (r.left < left) left = r.left;
    if (r.top < top) top = r.top;
    if (r.right > right) right = r.right;
    if (r.bottom > bottom) bottom = r.bottom;
  }
  return {
    left,
    top,
    right,
    bottom,
    width: right - left,
    height: bottom - top,
  };
}

function computeQuenchOpacity(progress: number): number {
  if (progress <= 0) return 1;
  if (progress >= QUENCH_FADE_END) return 0;
  const t = progress / QUENCH_FADE_END;
  return 1 - t * t;
}

export function InkTransferOverlay({
  stageRef,
  lastNameRef,
  roleRef,
  actionsRef,
  active,
  paused,
  scrollProgressRef,
  wakeRef,
  className,
}: InkTransferOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvasEl = canvasRef.current;
    const stageEl = stageRef.current;
    const lastEl = lastNameRef.current;

    if (!canvasEl || !stageEl || !lastEl) {
      return undefined;
    }

    const ctx = canvasEl.getContext("2d");
    if (!ctx) return undefined;

    if (!active) {
      ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
      wakeRef.current = null;
      return undefined;
    }

    let disposed = false;
    let rafId: number | null = null;
    let lastTimestamp = 0;
    let isVisible = !document.hidden;
    let isInView = true;
    let isDark = document.documentElement.classList.contains("dark");

    let stageWidth = 0;
    let stageHeight = 0;
    let curve: InkRibbonCurve | null = null;
    let motes: InkMote[] = [];

    const paintNow = () => {
      if (stageWidth <= 0 || stageHeight <= 0) return;
      const quench = computeQuenchOpacity(scrollProgressRef.current);
      drawInkMoteStream(ctx, stageWidth, stageHeight, curve, motes, isDark, quench);
    };

    const shouldRunLoop = (): boolean => {
      if (disposed || !curve || pausedRef.current || !isVisible || !isInView) {
        return false;
      }
      return scrollProgressRef.current < QUENCH_FADE_END + 0.01;
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTimestamp = 0;
    };

    const tick = (timestamp: number) => {
      rafId = null;
      if (!shouldRunLoop()) {
        paintNow();
        lastTimestamp = 0;
        return;
      }

      if (lastTimestamp === 0) {
        lastTimestamp = timestamp;
      }
      const dtSec = Math.min(0.05, Math.max(0, (timestamp - lastTimestamp) / 1000));
      lastTimestamp = timestamp;

      stepInkMotes(motes, dtSec, scrollProgressRef.current < SPAWN_CUTOFF);
      paintNow();

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoopIfNeeded = () => {
      if (rafId !== null || !shouldRunLoop()) return;
      lastTimestamp = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    const measureAndRebuild = () => {
      if (disposed) return;

      const stageRect = stageEl.getBoundingClientRect();
      const width = Math.max(1, Math.round(stageRect.width));
      const height = Math.max(1, Math.round(stageRect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (
        width !== stageWidth ||
        height !== stageHeight ||
        canvasEl.width !== Math.round(width * dpr)
      ) {
        stageWidth = width;
        stageHeight = height;
        canvasEl.style.width = `${width}px`;
        canvasEl.style.height = `${height}px`;
        canvasEl.width = Math.round(width * dpr);
        canvasEl.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      isDark = document.documentElement.classList.contains("dark");
      const geom = resolveHorizonStageGeometry(width, height, isDark);
      if (!geom) {
        curve = null;
        motes = [];
        paintNow();
        stopLoop();
        return;
      }

      const terminalRect = measureTextRangeBox(lastEl, stageRect);
      const copyRects: RectBox[] = [];
      if (roleRef.current) {
        copyRects.push(toStageRect(roleRef.current.getBoundingClientRect(), stageRect));
      }
      if (actionsRef.current) {
        copyRects.push(toStageRect(actionsRef.current.getBoundingClientRect(), stageRect));
      }
      const exclusionBox = mergeRects(copyRects);

      curve = buildInkRibbonCurve(terminalRect, geom, width, height, exclusionBox);
      motes = curve ? buildInkMotes(curve, isDark) : [];

      paintNow();
      if (shouldRunLoop()) {
        startLoopIfNeeded();
      } else {
        stopLoop();
      }
    };

    const wake = () => {
      if (disposed) return;
      paintNow();
      if (shouldRunLoop()) {
        startLoopIfNeeded();
      } else {
        stopLoop();
      }
    };
    wakeRef.current = wake;

    let rebuildRaf: number | null = null;
    const scheduleRebuild = () => {
      if (rebuildRaf !== null) return;
      rebuildRaf = window.requestAnimationFrame(() => {
        rebuildRaf = null;
        measureAndRebuild();
      });
    };

    measureAndRebuild();
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!disposed) measureAndRebuild();
      });
    }

    const resizeObserver =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(scheduleRebuild)
        : null;
    resizeObserver?.observe(stageEl);

    const intersectionObserver =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(
            (entries) => {
              isInView = entries[0]?.isIntersecting ?? true;
              wake();
            },
            { threshold: 0.01 },
          )
        : null;
    intersectionObserver?.observe(stageEl);

    const themeObserver = new MutationObserver(() => {
      const nextDark = document.documentElement.classList.contains("dark");
      if (nextDark !== isDark) {
        isDark = nextDark;
        // Rebuild so geometry & curve target re-anchor cleanly on theme switch.
        scheduleRebuild();
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const onVisibilityChange = () => {
      isVisible = !document.hidden;
      wake();
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      wakeRef.current = null;
      stopLoop();
      if (rebuildRaf !== null) window.cancelAnimationFrame(rebuildRaf);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [active, stageRef, lastNameRef, roleRef, actionsRef, scrollProgressRef, wakeRef]);

  useEffect(() => {
    wakeRef.current?.();
  }, [paused, wakeRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      data-ink-transfer="true"
      data-ink-paused={paused ? "true" : "false"}
    />
  );
}
