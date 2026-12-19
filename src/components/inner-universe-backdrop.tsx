"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  type CosmicHistoryEngine,
  createCosmicHistoryEngine,
} from "@/components/cosmic-history-engine";
import { drawCosmicHistoryFallback } from "@/components/cosmic-history-fallback";
import {
  clamp01,
  evaluateTimeline,
} from "@/components/cosmic-history-timeline";
import styles from "@/components/cosmic-history.module.css";

function subscribeHeaderNode(): () => void {
  return () => {};
}

function getHeaderNodeSnapshot(): HTMLElement | null {
  if (typeof document === "undefined") return null;
  return document.querySelector<HTMLElement>("[data-home-header]");
}

function getServerHeaderNodeSnapshot(): HTMLElement | null {
  return null;
}

function isMotionPaused(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.dataset.motionPaused === "true";
}

function computeAdaptiveDpr(width: number, height: number): number {
  const nativeDpr = window.devicePixelRatio || 1;
  const maxDpr = width >= 1800 ? 1.5 : 2;
  let dpr = Math.min(nativeDpr, maxDpr);
  const maxPixels = 2_800_000;
  if (width * height * dpr * dpr > maxPixels) {
    dpr = Math.max(1, Math.sqrt(maxPixels / Math.max(1, width * height)));
  }
  return dpr;
}

/**
 * Procedural reverse cosmic timeline backdrop behind the portfolio catalogue.
 * - Replaces stamped galaxy.webp layers with an original live 2-pass WebGL2
 *   simulation (plus Canvas2D procedural fallback when WebGL2 is unavailable).
 * - Native scroll linearly controls reverse cosmic age from 13.8 Gyr today down
 *   to ~400 Myr (sparse primordial warm gas + first stars), handing off cleanly
 *   to the sibling early-universe exit (400 Myr -> CMB -> Big Bang).
 * - Runs subtle continuous drift & differential rotation when visible and not
 *   paused/reduced-motion; stops completely when offscreen, hidden, or paused.
 * - Coordinates SiteHeader's data-header-surface without mutating document theme.
 */
export function InnerUniverseBackdrop() {
  const headerNode = useSyncExternalStore(
    subscribeHeaderNode,
    getHeaderNodeSnapshot,
    getServerHeaderNodeSnapshot,
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const ageRef = useRef<HTMLSpanElement>(null);
  const epochRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const interior = stage?.parentElement;
    if (!stage || !canvas || !interior) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = reduceQuery.matches;
    let paused = isMotionPaused();
    let pageHidden = document.hidden;
    let isVisible = false;
    let ownedHeaderSurface = false;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let animTime = 0;
    let lastTimestamp = 0;
    let lastCaptionAge = "";
    let lastCaptionEpoch = "";
    let lastCaptionVisible = false;

    // Try WebGL2 engine first; fall back cleanly to procedural Canvas2D
    let glEngine: CosmicHistoryEngine | null = null;
    let fallbackCtx: CanvasRenderingContext2D | null = null;
    let usingFallback = false;

    try {
      glEngine = createCosmicHistoryEngine(canvas);
    } catch {
      glEngine = null;
    }

    if (!glEngine) {
      usingFallback = true;
      fallbackCtx = canvas.getContext("2d", { alpha: false });
    }

    const updateHeaderSurface = (): boolean => {
      const header = document.querySelector<HTMLElement>("[data-home-header]");
      if (!header) return false;

      const headerH = header.getBoundingClientRect().height || 64;
      const interiorRect = interior.getBoundingClientRect();
      const exitEl = document.querySelector<HTMLElement>(
        "[data-inner-universe-exit]",
      );
      const exitState = exitEl?.dataset.exitSurface;

      let showCaption = false;
      if (interiorRect.top <= headerH * 0.65) {
        if (exitState === "paper") {
          header.setAttribute("data-header-surface", "solid");
          ownedHeaderSurface = true;
        } else if (interiorRect.bottom > headerH * 0.4 || exitState === "void") {
          header.setAttribute("data-header-surface", "universe");
          ownedHeaderSurface = true;
          showCaption = interiorRect.bottom > headerH * 0.65;
        } else {
          header.setAttribute("data-header-surface", "solid");
          ownedHeaderSurface = true;
        }
      } else if (ownedHeaderSurface) {
        header.setAttribute("data-header-surface", "hero");
        ownedHeaderSurface = false;
      }

      if (showCaption !== lastCaptionVisible) {
        lastCaptionVisible = showCaption;
        if (captionRef.current) {
          captionRef.current.dataset.visible = showCaption ? "true" : "false";
        }
      }

      return showCaption;
    };

    const resizeCanvas = () => {
      const rect = stage.getBoundingClientRect();
      const nextW = Math.max(1, Math.round(rect.width));
      const nextH = Math.max(1, Math.round(rect.height));
      const nextDpr = computeAdaptiveDpr(nextW, nextH);

      if (nextW === width && nextH === height && nextDpr === dpr) return;

      width = nextW;
      height = nextH;
      dpr = nextDpr;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));

      if (usingFallback && fallbackCtx) {
        fallbackCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    const updateCaption = (ageFormatted: string, epochLabel: string) => {
      if (ageFormatted !== lastCaptionAge) {
        lastCaptionAge = ageFormatted;
        if (ageRef.current) {
          ageRef.current.textContent = ageFormatted;
        }
      }
      if (epochLabel !== lastCaptionEpoch) {
        lastCaptionEpoch = epochLabel;
        if (epochRef.current) {
          epochRef.current.textContent = epochLabel;
        }
      }
    };

    const shouldAnimate = () =>
      isVisible && !reducedMotion && !paused && !pageHidden;

    const renderFrame = (frameDeltaMs?: number) => {
      resizeCanvas();
      updateHeaderSurface();

      if (!isVisible && width > 0 && height > 0) return;

      const rect = interior.getBoundingClientRect();
      const scrollable = Math.max(rect.height - height, 1);
      const rawShiftPx = -rect.top;
      const p = clamp01(rawShiftPx / scrollable);
      const snap = evaluateTimeline(p);

      updateCaption(snap.ageFormatted, snap.epoch.label);

      if (glEngine) {
        glEngine.draw(
          p,
          rawShiftPx,
          animTime,
          snap.weights,
          reducedMotion,
          frameDeltaMs,
        );
      } else if (fallbackCtx && width > 0 && height > 0) {
        drawCosmicHistoryFallback(
          fallbackCtx,
          width,
          height,
          p,
          rawShiftPx,
          animTime,
          snap.weights,
          reducedMotion,
        );
      }
    };

    const tick = (now: number) => {
      rafId = 0;

      const dtMs = lastTimestamp > 0 ? now - lastTimestamp : 16.6;
      lastTimestamp = now;
      const clampedDtSec = Math.min(Math.max(dtMs / 1000, 0), 0.1);

      if (shouldAnimate()) {
        animTime += clampedDtSec;
      }

      renderFrame(dtMs);

      if (shouldAnimate()) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        lastTimestamp = 0;
      }
    };

    const scheduleFrame = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTimestamp = 0;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        if (isVisible) {
          scheduleFrame();
        } else {
          stopLoop();
          updateHeaderSurface();
        }
      },
      { rootMargin: "200px 0px 200px 0px" },
    );

    observer.observe(interior);

    const onScrollOrResize = () => {
      if (!isVisible) {
        updateHeaderSurface();
        return;
      }
      // Keep scroll response instant even when ambient motion is paused
      scheduleFrame();
    };

    const onReduceChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      if (reducedMotion) {
        stopLoop();
      }
      if (isVisible) {
        scheduleFrame();
      }
    };

    const onMotionEvent = () => {
      paused = isMotionPaused();
      if (paused) {
        stopLoop();
        if (isVisible) {
          renderFrame();
        }
      } else if (shouldAnimate()) {
        scheduleFrame();
      }
    };

    const onVisibilityChange = () => {
      pageHidden = document.hidden;
      if (pageHidden) {
        stopLoop();
      } else if (shouldAnimate()) {
        scheduleFrame();
      }
    };

    // Check initial intersection synchronously so reload/anchor jump paints cleanly
    const initRect = interior.getBoundingClientRect();
    const initVh = window.innerHeight || 1;
    isVisible = initRect.bottom >= -200 && initRect.top <= initVh + 200;

    reduceQuery.addEventListener("change", onReduceChange);
    window.addEventListener("portfolio-motion", onMotionEvent);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    // Initial synchronous paint
    renderFrame();
    if (shouldAnimate()) {
      scheduleFrame();
    }

    return () => {
      stopLoop();
      observer.disconnect();
      reduceQuery.removeEventListener("change", onReduceChange);
      window.removeEventListener("portfolio-motion", onMotionEvent);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      glEngine?.dispose();
      glEngine = null;
      if (ownedHeaderSurface) {
        const header = document.querySelector<HTMLElement>("[data-home-header]");
        header?.setAttribute("data-header-surface", "hero");
      }
    };
  }, []);

  const captionPortal =
    headerNode !== null
      ? createPortal(
          <div
            ref={captionRef}
            data-cosmic-caption="true"
            data-visible="false"
            aria-hidden="true"
            className={styles.timelineCaption}
          >
            <span ref={ageRef} className={styles.captionAge}>
              13.8 Gyr
            </span>
            <span className={styles.captionSep}>·</span>
            <span ref={epochRef} className={styles.captionEpoch}>
              Resolved spiral
            </span>
          </div>,
          headerNode,
        )
      : null;

  return (
    <>
      <div ref={stageRef} className={styles.backdropStage} aria-hidden="true">
        <canvas ref={canvasRef} className={styles.cosmosCanvas} />
        <div className={styles.corridorMask} />
      </div>
      {captionPortal}
    </>
  );
}
