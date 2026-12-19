"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { ArrowDown, Pause, Play } from "lucide-react";
import { createHorizonEngine, type HorizonEngine } from "./horizon-engine";
import styles from "@/components/descent-stage.module.css";

interface DescentStageProps {
  firstName: string;
  lastName: string;
  role: string;
  targetSectionId?: string;
}

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

function getConnection(): NetworkInformationLike | undefined {
  if (typeof navigator === "undefined") return undefined;
  return (navigator as Navigator & { connection?: NetworkInformationLike })
    .connection;
}

function getStaticSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return true;
  }
  const connection = getConnection();
  if (connection?.saveData) return true;
  if (
    connection?.effectiveType === "2g" ||
    connection?.effectiveType === "slow-2g"
  ) {
    return true;
  }
  return false;
}

function getServerStaticSnapshot(): boolean {
  return false;
}

function subscribeStaticMode(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const connection = getConnection();
  mediaQuery.addEventListener("change", callback);
  connection?.addEventListener?.("change", callback);
  return () => {
    mediaQuery.removeEventListener("change", callback);
    connection?.removeEventListener?.("change", callback);
  };
}

function subscribeHeaderSlot(): () => void {
  return () => {};
}

function getHeaderSlotSnapshot(): HTMLElement | null {
  if (typeof document === "undefined") return null;
  return document.getElementById("home-horizon-controls");
}

function getServerHeaderSlotSnapshot(): HTMLElement | null {
  return null;
}

function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(1e-5, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function computeAdaptiveDpr(width: number, height: number): number {
  const nativeDpr = window.devicePixelRatio || 1;
  // Cap fragment work even on large 1× displays. Text stays at native resolution.
  const maxPixels = 1_440_000;
  return Math.min(nativeDpr, 2, Math.sqrt(maxPixels / Math.max(1, width * height)));
}

export function DescentStage({
  firstName,
  lastName,
  role,
  targetSectionId = "projects",
}: DescentStageProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const mediaRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const headerBlockRef = useRef<HTMLDivElement | null>(null);
  const actionsRef = useRef<HTMLDivElement | null>(null);

  const pausedRef = useRef(false);
  const wakeEngineRef = useRef<(() => void) | null>(null);

  const staticMode = useSyncExternalStore(
    subscribeStaticMode,
    getStaticSnapshot,
    getServerStaticSnapshot,
  );

  const headerSlot = useSyncExternalStore(
    subscribeHeaderSlot,
    getHeaderSlotSnapshot,
    getServerHeaderSlotSnapshot,
  );

  const [paused, setPaused] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [motionAnnouncement, setMotionAnnouncement] = useState("");

  useEffect(() => {
    document.documentElement.dataset.motionPaused = paused ? "true" : "false";
    pausedRef.current = paused;
    window.dispatchEvent(
      new CustomEvent("portfolio-motion", { detail: { paused } }),
    );
    wakeEngineRef.current?.();
  }, [paused]);

  const toggleMotion = () => {
    setPaused((prev) => {
      const next = !prev;
      setMotionAnnouncement(
        next ? "Motion paused." : "Motion resumed.",
      );
      return next;
    });
  };

  useEffect(() => {
    const rootEl = rootRef.current;
    const trackEl = trackRef.current;
    const stageEl = stageRef.current;
    const mediaEl = mediaRef.current;
    const canvasEl = canvasRef.current;
    const headerBlockEl = headerBlockRef.current;

    if (!rootEl || !trackEl || !stageEl || !mediaEl || !canvasEl) {
      return undefined;
    }

    const headerEl = document.querySelector<HTMLElement>(
      "header[data-home-header='true']",
    );
    const catalogueEl = document.querySelector<HTMLElement>(
      "[data-horizon-catalogue='true']",
    );
    const interiorEl = document.querySelector<HTMLElement>(
      "[data-inner-universe-interior='true']",
    );
    const desktopMq = window.matchMedia("(min-width: 800px)");

    if (staticMode) {
      if (headerBlockEl) {
        headerBlockEl.style.opacity = "1";
        headerBlockEl.style.transform = "";
      }
      if (catalogueEl) {
        catalogueEl.style.opacity = "1";
        catalogueEl.style.pointerEvents = "auto";
      }
      return undefined;
    }

    let engine: HorizonEngine | null = null;
    try {
      engine = createHorizonEngine(canvasEl);
    } catch {
      engine = null;
    }

    if (!engine) {
      // Defer state update to next frame to avoid cascading effect warning.
      const fallbackRaf = window.requestAnimationFrame(() =>
        setWebglUnavailable(true),
      );
      if (catalogueEl) {
        catalogueEl.style.opacity = "1";
        catalogueEl.style.pointerEvents = "auto";
      }
      return () => window.cancelAnimationFrame(fallbackRaf);
    }

    let disposed = false;
    let rafId: number | null = null;
    let isVisible = !document.hidden;
    let isInView = true;
    let lastTimestamp = 0;
    let elapsedTimeSec = 0;
    let targetProgress = 0;
    let smoothedProgress = 0;
    let lastCssW = 0;
    let lastCssH = 0;
    let lastBackW = 0;
    let lastBackH = 0;
    let dirty = true;

    // Cached layout metrics updated strictly on resize / ResizeObserver (zero per-frame reflow)
    let trackTopDoc = 0;
    let trackBottomDoc = 0;
    let totalScrollable = 1;
    let headerHeight = 64;
    let interiorTopDoc: number | null = null;
    let viewportH = window.innerHeight || 1;
    let isDesktop = desktopMq.matches;

    let lastHeaderOpacity = "";
    let lastHeaderTransform = "";
    let lastActionsPointer = "";
    let lastCatOpacity = "";
    let lastCatPointer = "";

    const measureLayout = (): boolean => {
      const scrollY = window.scrollY;
      viewportH = window.innerHeight || 1;
      isDesktop = desktopMq.matches;

      const trackRect = trackEl.getBoundingClientRect();
      const stageRect = stageEl.getBoundingClientRect();
      trackTopDoc = trackRect.top + scrollY;
      trackBottomDoc = trackRect.bottom + scrollY;
      totalScrollable = Math.max(1, trackRect.height - stageRect.height);

      if (headerEl) {
        headerHeight = headerEl.getBoundingClientRect().height || 64;
      }
      if (interiorEl) {
        interiorTopDoc = interiorEl.getBoundingClientRect().top + scrollY;
      } else {
        interiorTopDoc = null;
      }

      const rect = mediaEl.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const dpr = computeAdaptiveDpr(width, height);
      const backW = Math.max(1, Math.round(width * dpr));
      const backH = Math.max(1, Math.round(height * dpr));

      const resized =
        width !== lastCssW ||
        height !== lastCssH ||
        backW !== lastBackW ||
        backH !== lastBackH;

      if (resized) {
        lastCssW = width;
        lastCssH = height;
        lastBackW = backW;
        lastBackH = backH;
        canvasEl.style.width = `${width}px`;
        canvasEl.style.height = `${height}px`;
        canvasEl.width = backW;
        canvasEl.height = backH;
        dirty = true;
      }
      return resized;
    };

    const computeScrollProgress = (scrollY: number): number => {
      return clamp01((scrollY - trackTopDoc) / totalScrollable);
    };

    const syncHeaderSurface = (scrollY: number) => {
      if (!headerEl) return;
      const interiorTop =
        interiorTopDoc !== null ? interiorTopDoc - scrollY : undefined;
      // Hand off header ownership cleanly to InnerUniverseBackdrop once interior reaches the header.
      if (interiorTop === undefined || interiorTop > headerHeight * 0.65) {
        if (headerEl.dataset.headerSurface !== "hero") {
          headerEl.dataset.headerSurface = "hero";
        }
      }
    };

    const applyOverlayAndCatalogue = (progress: number, scrollY: number) => {
      if (headerBlockEl) {
        const fade = clamp01((progress - 0.04) / 0.2);
        const opacity = 1 - fade;
        const opacityStr = opacity.toFixed(3);
        const liftY = -22 * fade;
        const transformStr = isDesktop
          ? `translate3d(0, calc(-46% + ${liftY.toFixed(1)}px), 0)`
          : `translate3d(0, ${liftY.toFixed(1)}px, 0)`;

        if (opacityStr !== lastHeaderOpacity) {
          lastHeaderOpacity = opacityStr;
          headerBlockEl.style.opacity = opacityStr;
        }
        if (transformStr !== lastHeaderTransform) {
          lastHeaderTransform = transformStr;
          headerBlockEl.style.transform = transformStr;
        }
        if (actionsRef.current) {
          const ptr = opacity > 0.2 ? "auto" : "none";
          if (ptr !== lastActionsPointer) {
            lastActionsPointer = ptr;
            actionsRef.current.style.pointerEvents = ptr;
          }
        }
      }

      if (catalogueEl) {
        // Reveal Selected Work directly below the forming center horizon line.
        // Mobile begins slightly earlier so the rising content meets the flattening
        // curved limb with zero empty dark pause.
        const pastTrack = trackBottomDoc - scrollY <= viewportH + 2;
        const reveal = pastTrack
          ? 1
          : isDesktop
            ? smoothstep(0.84, 0.99, progress)
            : smoothstep(0.76, 0.95, progress);
        const opacityStr = reveal.toFixed(3);
        const ptr = reveal > 0.08 ? "auto" : "none";
        if (opacityStr !== lastCatOpacity) {
          lastCatOpacity = opacityStr;
          catalogueEl.style.opacity = opacityStr;
        }
        if (ptr !== lastCatPointer) {
          lastCatPointer = ptr;
          catalogueEl.style.pointerEvents = ptr;
        }
      }
    };

    const drawEngineNow = () => {
      if (!engine) return;
      try {
        // Always realistic dark mode from first paint onward.
        engine.draw(smoothedProgress, elapsedTimeSec, true);
      } catch {
        engine = null;
        setWebglUnavailable(true);
      }
    };

    const shouldKeepRunning = (): boolean => {
      if (disposed || !engine || !isVisible || !isInView) return false;
      const settling = Math.abs(targetProgress - smoothedProgress) > 0.0005;
      return !pausedRef.current || settling || dirty;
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
      if (disposed || !isVisible) {
        lastTimestamp = 0;
        return;
      }

      if (lastTimestamp === 0) lastTimestamp = timestamp;
      const dtSec = Math.min(0.05, Math.max(0, (timestamp - lastTimestamp) / 1000));
      lastTimestamp = timestamp;

      const scrollY = window.scrollY;
      targetProgress = computeScrollProgress(scrollY);
      const diff = targetProgress - smoothedProgress;
      const snapThreshold = isDesktop ? 0.25 : 0.18;
      const smoothTau = isDesktop ? 0.075 : 0.036;
      // Anchor jumps and the two endpoints must settle on the same frame as the page.
      if (targetProgress === 0 || targetProgress === 1 || Math.abs(diff) > snapThreshold) {
        smoothedProgress = targetProgress;
      } else if (Math.abs(diff) > 0.0005) {
        const k = 1 - Math.exp(-dtSec / smoothTau);
        smoothedProgress += diff * k;
      } else {
        smoothedProgress = targetProgress;
      }

      if (!pausedRef.current) {
        elapsedTimeSec += dtSec;
      }

      // Lock overlay/catalogue reveal to the same progress drawn on the WebGL canvas
      // so fast flings never show Selected Work over an unflattened limb.
      const overlayProgress = isDesktop ? targetProgress : smoothedProgress;
      applyOverlayAndCatalogue(overlayProgress, scrollY);
      syncHeaderSurface(scrollY);

      if (engine && isInView) {
        drawEngineNow();
        dirty = false;
      }

      if (shouldKeepRunning()) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        lastTimestamp = 0;
      }
    };

    const scheduleTick = () => {
      if (rafId !== null || disposed || !isVisible) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const wake = () => {
      dirty = true;
      const scrollY = window.scrollY;
      targetProgress = computeScrollProgress(scrollY);
      syncHeaderSurface(scrollY);
      scheduleTick();
    };
    wakeEngineRef.current = wake;

    const onScroll = () => {
      if (isInView) {
        scheduleTick();
      } else {
        syncHeaderSurface(window.scrollY);
      }
    };

    const onResize = () => {
      const resized = measureLayout();
      const scrollY = window.scrollY;
      targetProgress = computeScrollProgress(scrollY);
      if (resized && !isDesktop) {
        smoothedProgress = targetProgress;
      }
      applyOverlayAndCatalogue(isDesktop ? targetProgress : smoothedProgress, scrollY);
      syncHeaderSurface(scrollY);
      // Redraw synchronously when canvas backing dimensions change so toolbar
      // collapse/expand never shows a 1-frame cleared black buffer.
      if (resized && engine && isInView) {
        drawEngineNow();
        dirty = false;
      }
      wake();
    };

    const onVisibilityChange = () => {
      isVisible = !document.hidden;
      if (isVisible) {
        wake();
      } else {
        stopLoop();
      }
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      stopLoop();
      engine = null;
      setWebglUnavailable(true);
      if (catalogueEl) {
        catalogueEl.style.opacity = "1";
        catalogueEl.style.pointerEvents = "auto";
      }
    };

    const resizeObserver =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(() => {
            const resized = measureLayout();
            if (resized && engine && isInView) {
              const scrollY = window.scrollY;
              targetProgress = computeScrollProgress(scrollY);
              if (!isDesktop) {
                smoothedProgress = targetProgress;
              }
              applyOverlayAndCatalogue(
                isDesktop ? targetProgress : smoothedProgress,
                scrollY,
              );
              drawEngineNow();
              dirty = false;
            }
            scheduleTick();
          })
        : null;
    resizeObserver?.observe(trackEl);
    resizeObserver?.observe(mediaEl);
    if (headerEl) resizeObserver?.observe(headerEl);

    const intersectionObserver =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(
            (entries) => {
              isInView = entries[0]?.isIntersecting ?? true;
              if (isInView) {
                wake();
              } else {
                stopLoop();
              }
            },
            { threshold: 0.01 },
          )
        : null;
    intersectionObserver?.observe(trackEl);

    canvasEl.addEventListener("webglcontextlost", onContextLost);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    desktopMq.addEventListener("change", onResize);
    document.addEventListener("visibilitychange", onVisibilityChange);

    // Measure once and draw p=0 immediately on first paint so the live moving realistic black hole is visible right away.
    measureLayout();
    const initScrollY = window.scrollY;
    targetProgress = computeScrollProgress(initScrollY);
    smoothedProgress = targetProgress;
    applyOverlayAndCatalogue(smoothedProgress, initScrollY);
    syncHeaderSurface(initScrollY);
    drawEngineNow();
    dirty = false;
    if (shouldKeepRunning()) {
      scheduleTick();
    }

    return () => {
      disposed = true;
      wakeEngineRef.current = null;
      stopLoop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      canvasEl.removeEventListener("webglcontextlost", onContextLost);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      desktopMq.removeEventListener("change", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (catalogueEl) {
        catalogueEl.style.opacity = "";
        catalogueEl.style.pointerEvents = "";
      }
      engine?.dispose();
    };
  }, [staticMode]);

  const showStillFallback = staticMode || webglUnavailable;
  const skipHref = `#${targetSectionId}`;

  return (
    <section
      ref={rootRef}
      aria-label="Opening horizon"
      className={styles.root}
      data-static={showStillFallback ? "true" : "false"}
    >
      <div ref={trackRef} className={styles.track}>
        <div ref={stageRef} className={styles.stage}>
          <div ref={mediaRef} className={styles.mediaViewport}>
            {showStillFallback ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src="/horizon/dark.webp"
                alt=""
                width={1254}
                height={619}
                fetchPriority="high"
                decoding="async"
                aria-hidden="true"
                className={styles.fallbackImg}
              />
            ) : (
              <canvas
                ref={canvasRef}
                aria-hidden="true"
                className={styles.canvas}
              />
            )}

            <noscript>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/horizon/dark.webp"
                alt=""
                width={1254}
                height={619}
                aria-hidden="true"
                className={styles.fallbackImg}
              />
            </noscript>
          </div>

          <div className={styles.overlayLayer}>
            <div ref={headerBlockRef} className={styles.headerBlock}>
              <h1 className={styles.name}>
                <span className={styles.nameLine}>{firstName}</span>
                <span className={styles.nameLine}>{lastName}</span>
              </h1>
              <p className={styles.role}>{role}</p>
              <div ref={actionsRef} className={styles.actions}>
                <a href={skipHref} className={styles.skipLink}>
                  <span>Skip to work</span>
                  <ArrowDown size={14} strokeWidth={1.75} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <span role="status" aria-live="polite" className="sr-only">
            {motionAnnouncement}
          </span>
        </div>
      </div>

      {headerSlot && !showStillFallback
        ? createPortal(
            <button
              type="button"
              onClick={toggleMotion}
              aria-pressed={paused}
              aria-label={paused ? "Resume motion" : "Pause motion"}
              title={paused ? "Resume motion" : "Pause motion"}
              className="ui-interactive inline-flex items-center justify-center size-8 sm:size-9 rounded-md text-current hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5B93FF]"
            >
              {paused ? (
                <Play size={15} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Pause size={15} strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>,
            headerSlot,
          )
        : null}
    </section>
  );
}
