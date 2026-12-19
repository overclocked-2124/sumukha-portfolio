"use client";

import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import { createWhiteHoleEngine } from "@/components/white-hole-engine";
import { WhiteHoleFallback } from "@/components/white-hole-fallback";
import {
  clamp01,
  evaluateWhiteHoleCamera,
  formatExitAge,
  getExitEpochLabel,
  type WhiteHoleCameraState,
} from "@/components/white-hole-timeline";
import styles from "@/components/inner-universe.module.css";

interface InnerUniverseExitProps {
  children: ReactNode;
}

/** The interior's final epoch, restored when the viewer scrolls back out. */
const INTERIOR_END_AGE = "400 Myr";
const INTERIOR_END_EPOCH = "First stars & primordial gas";
/** Fallback SVG is authored for this resting radius (uv). */
const FALLBACK_BASE_RADIUS = 0.235;
/** Progress where focus / hash navigation parks the viewer (settled). */
const SETTLED_PARK = 0.96;

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getServerReducedMotionSnapshot(): boolean {
  return false;
}

function isMotionPausedInDom(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.dataset.motionPaused === "true";
}

/**
 * Scroll-driven live 3D Schwarzschild WebGL2 white-hole finale.
 *
 * - Single direct emergence from Engineering Notes' bottom rule to settled Contact:
 *   at pin (p = 0), the luminous rule sits in place with zero dark box obscuring
 *   Engineering Notes above it; immediately past pin, that exact line unseals into
 *   an already immense blazing white-hole horizon and pulls away monotonically
 *   to the right on desktop (upper half on mobile) while Contact resolves.
 * - Zero approach phase, zero white flash, zero extra zoom, zero growth-then-shrink,
 *   zero dead scroll.
 * - Preserves reverse scroll, cosmic age readout (400 Myr -> t = 0), keyboard
 *   focus parking, global pause, prefers-reduced-motion, and SVG fallback.
 */
export function InnerUniverseExit({ children }: InnerUniverseExitProps) {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getServerReducedMotionSnapshot,
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);
  const fallbackLineRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);

  const scrollToSettled = useCallback(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;
    const rect = track.getBoundingClientRect();
    const scrollable = Math.max(rect.height - stage.getBoundingClientRect().height, 1);
    const p = clamp01(-rect.top / scrollable);
    if (p < 0.85) {
      const target = window.scrollY + rect.top + scrollable * SETTLED_PARK;
      window.scrollTo({ top: target, behavior: "smooth" });
    }
  }, []);

  const handleContactFocus = useCallback(() => {
    if (getReducedMotionSnapshot()) return;
    scrollToSettled();
  }, [scrollToSettled]);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!root || !track || !stage) return;

    const rule = document.querySelector<HTMLElement>("[data-exit-horizon-rule]");
    let engine: ReturnType<typeof createWhiteHoleEngine> = null;

    const stopAndFallback = () => {
      root.dataset.renderer = "fallback";
    };

    if (canvas) {
      engine = createWhiteHoleEngine(canvas, {
        onContextLost: () => {
          stopAndFallback();
          stopLoop();
        },
        onContextRestored: () => {
          root.dataset.renderer = "webgl2";
          lastFrameMs = 0;
          renderOnce(0);
          ensureLoop();
        },
      });
    }

    root.dataset.renderer = engine ? "webgl2" : "fallback";

    let rafId = 0;
    let isVisible = false;
    let isPageHidden = document.visibilityState === "hidden";
    let isMotionPaused = isMotionPausedInDom();
    let simTime = 0;
    let lastFrameMs = 0;
    let stageW = 1;
    let stageH = 1;
    let captionOwned = false;
    const last = {
      age: "",
      epoch: "",
      contactOpacity: "",
      phase: "",
      interactive: "",
    };

    const claimRule = !reducedMotion;
    if (rule) {
      if (claimRule) rule.dataset.claimed = "true";
      else delete rule.dataset.claimed;
    }

    const syncSize = () => {
      const rect = stage.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        stageW = rect.width;
        stageH = rect.height;
        engine?.resize(stageW, stageH);
      }
    };

    const readScrollState = () => {
      const rect = track.getBoundingClientRect();
      if (reducedMotion) {
        return {
          p: 1,
          approach: 1,
          onScreen: rect.bottom > 0 && rect.top < window.innerHeight,
        };
      }
      const scrollable = Math.max(rect.height - stageH, 1);
      const p = clamp01(-rect.top / scrollable);
      const ruleY = rect.top + stageH / 2;
      const approach = clamp01((stageH - ruleY) / (stageH * 0.5));
      return { p, approach, onScreen: true };
    };

    const writeCaption = (cam: WhiteHoleCameraState, p: number) => {
      const wants = !reducedMotion && p > 0.0005 && cam.captionVisible;
      const caption = document.querySelector<HTMLElement>("[data-cosmic-caption]");
      root.dataset.exitCaption = wants ? "true" : "false";
      if (!caption) return;
      if (!wants) {
        if (captionOwned) {
          captionOwned = false;
          if (p <= 0.0005) {
            const spans = caption.querySelectorAll("span");
            if (spans[0]) spans[0].textContent = INTERIOR_END_AGE;
            if (spans[2]) spans[2].textContent = INTERIOR_END_EPOCH;
            last.age = "";
            last.epoch = "";
          } else {
            caption.dataset.visible = "false";
          }
        } else if (p > 0.0005) {
          caption.dataset.visible = "false";
        }
        return;
      }
      captionOwned = true;
      caption.dataset.visible = "true";
      const spans = caption.querySelectorAll("span");
      const ageText = formatExitAge(cam.ageYears);
      const epochText = getExitEpochLabel(cam.ageYears);
      if (spans[0] && ageText !== last.age) {
        spans[0].textContent = ageText;
        last.age = ageText;
      }
      if (spans[2] && epochText !== last.epoch) {
        spans[2].textContent = epochText;
        last.epoch = epochText;
      }
    };

    const applyFallbackLayers = (cam: WhiteHoleCameraState) => {
      const veil = veilRef.current;
      if (veil) veil.style.opacity = cam.veil.toFixed(3);

      const line = fallbackLineRef.current;
      if (line) {
        const fbLineOpacity = Math.max(0, cam.lineGlow * (1 - cam.coreIgnite * 1.8));
        line.style.opacity = Math.min(1, fbLineOpacity).toFixed(3);
      }

      const fb = fallbackRef.current;
      if (fb) {
        const scale = Math.min(Math.max(cam.radiusUv / FALLBACK_BASE_RADIUS, 0.25), 14);
        const px = stageW / 2 + (cam.centerX * stageH) / 2;
        const py = stageH / 2 - (cam.centerY * stageH) / 2;
        const bodyOpacity = cam.coreIgnite;
        fb.style.opacity = bodyOpacity.toFixed(3);
        fb.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      }
    };

    const renderOnce = (deltaMs: number) => {
      const { p, approach } = readScrollState();
      const bufW = canvas && canvas.width > 0 ? canvas.width : stageW;
      const bufH = canvas && canvas.height > 0 ? canvas.height : stageH;
      const camera = evaluateWhiteHoleCamera(p, approach, stageW, stageH, bufW, bufH);

      if (engine && !engine.isContextLost()) {
        engine.draw(
          { timeSeconds: simTime, camera },
          deltaMs > 0 ? deltaMs : undefined,
        );
      }
      if (root.dataset.renderer === "fallback") applyFallbackLayers(camera);

      writeCaption(camera, p);

      const contact = contactRef.current;
      if (contact) {
        const reveal = reducedMotion ? 1 : camera.contactReveal;
        const opacityText = reveal.toFixed(3);
        if (opacityText !== last.contactOpacity) {
          last.contactOpacity = opacityText;
          contact.style.opacity = opacityText;
          contact.style.transform = reducedMotion
            ? ""
            : camera.isMobile
              ? `translate3d(0, ${((1 - reveal) * 14).toFixed(2)}px, 0)`
              : `translate3d(${((1 - reveal) * -14).toFixed(2)}px, 0, 0)`;
        }
        const interactive = reveal > 0.55 ? "true" : "false";
        if (interactive !== last.interactive) {
          last.interactive = interactive;
          contact.dataset.interactive = interactive;
        }
      }

      const phase = reducedMotion
        ? "rest"
        : p <= 0.0005
          ? "horizon"
          : p < 0.88
            ? "emerge"
            : "rest";
      if (phase !== last.phase) {
        last.phase = phase;
        root.dataset.exitPhase = phase;
      }
    };

    const shouldAnimate = () =>
      Boolean(
        !reducedMotion &&
          isVisible &&
          !isPageHidden &&
          !isMotionPaused &&
          (engine ? !engine.isContextLost() : true),
      );

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastFrameMs = 0;
    };

    const tick = (nowMs: number) => {
      rafId = 0;
      if (!shouldAnimate()) {
        lastFrameMs = 0;
        return;
      }
      const rawDt = lastFrameMs > 0 ? nowMs - lastFrameMs : 16.6;
      lastFrameMs = nowMs;
      simTime += Math.min(Math.max(rawDt, 0), 50) * 0.001;
      renderOnce(rawDt);
      if (shouldAnimate()) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        lastFrameMs = 0;
      }
    };

    const ensureLoop = () => {
      if (rafId !== 0 || !shouldAnimate()) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const scheduleRender = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame((nowMs) => {
        rafId = 0;
        if (!isVisible && !reducedMotion) return;
        renderOnce(0);
        if (shouldAnimate()) {
          lastFrameMs = nowMs;
          rafId = window.requestAnimationFrame(tick);
        }
      });
    };

    const onScroll = () => {
      if (!isVisible) {
        const rect = track.getBoundingClientRect();
        if (rect.bottom >= 0 && rect.top <= (window.innerHeight || stageH)) {
          isVisible = true;
          syncSize();
        }
      }
      if (isVisible) scheduleRender();
    };

    const onResize = () => {
      syncSize();
      if (isVisible || reducedMotion) {
        renderOnce(0);
        ensureLoop();
      }
    };

    const onMotionEvent = () => {
      isMotionPaused = isMotionPausedInDom();
      if (isMotionPaused) {
        stopLoop();
        renderOnce(0);
      } else {
        lastFrameMs = 0;
        renderOnce(0);
        ensureLoop();
      }
    };

    const onVisibilityChange = () => {
      isPageHidden = document.visibilityState === "hidden";
      if (isPageHidden) {
        stopLoop();
      } else if (isVisible) {
        lastFrameMs = 0;
        renderOnce(0);
        ensureLoop();
      }
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        if (isVisible) {
          syncSize();
          renderOnce(0);
          ensureLoop();
        } else {
          stopLoop();
          if (captionOwned) {
            const bufW = canvas && canvas.width > 0 ? canvas.width : stageW;
            const bufH = canvas && canvas.height > 0 ? canvas.height : stageH;
            writeCaption(evaluateWhiteHoleCamera(0, 0, stageW, stageH, bufW, bufH), 0);
          }
        }
      },
      { rootMargin: "0px" },
    );

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            syncSize();
            if (isVisible || reducedMotion) renderOnce(0);
          })
        : null;

    const htmlObserver = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.attributeName === "data-motion-paused") {
          const nextPaused = isMotionPausedInDom();
          if (nextPaused !== isMotionPaused) {
            isMotionPaused = nextPaused;
            if (isMotionPaused) stopLoop();
            if (isVisible) {
              renderOnce(0);
              ensureLoop();
            }
          }
        }
      }
    });

    const onHash = () => {
      if (window.location.hash !== "#contact" || reducedMotion) return;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(rect.height - stageH, 1);
      window.scrollTo({
        top: window.scrollY + rect.top + scrollable * SETTLED_PARK,
        behavior: "auto",
      });
    };

    intersectionObserver.observe(track);
    resizeObserver?.observe(stage);
    htmlObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-motion-paused"],
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("portfolio-motion", onMotionEvent);
    window.addEventListener("hashchange", onHash);
    document.addEventListener("visibilitychange", onVisibilityChange);

    syncSize();
    const initialRect = track.getBoundingClientRect();
    isVisible =
      initialRect.bottom >= 0 && initialRect.top <= (window.innerHeight || 0);
    renderOnce(0);
    if (isVisible) ensureLoop();
    if (window.location.hash === "#contact") {
      window.requestAnimationFrame(() => window.requestAnimationFrame(onHash));
    }

    return () => {
      stopLoop();
      intersectionObserver.disconnect();
      resizeObserver?.disconnect();
      htmlObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("portfolio-motion", onMotionEvent);
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (rule) delete rule.dataset.claimed;
      if (captionOwned) {
        const caption = document.querySelector<HTMLElement>("[data-cosmic-caption]");
        const spans = caption?.querySelectorAll("span");
        if (spans?.[0]) spans[0].textContent = INTERIOR_END_AGE;
        if (spans?.[2]) spans[2].textContent = INTERIOR_END_EPOCH;
      }
      root.dataset.exitCaption = "false";
      engine?.dispose();
    };
  }, [reducedMotion]);

  return (
    <div
      ref={rootRef}
      data-inner-universe-exit="true"
      data-exit-surface="void"
      data-exit-caption="false"
      data-exit-phase="horizon"
      data-renderer="fallback"
      className={styles.exitRoot}
    >
      <div ref={trackRef} className={styles.exitTrack}>
        <div ref={stageRef} className={styles.exitSticky}>
          <div className={styles.exitVisualStage} aria-hidden="true">
            <div ref={veilRef} className={styles.fallbackVeil} />
            <canvas ref={canvasRef} className={styles.whiteHoleCanvas} />
            <div ref={fallbackLineRef} className={styles.fallbackLine} />
            <div ref={fallbackRef} className={styles.fallbackBody}>
              <WhiteHoleFallback className={styles.whiteHoleFallback} />
            </div>
          </div>

          <div
            ref={contactRef}
            data-interactive="true"
            onFocusCapture={handleContactFocus}
            className={styles.contactShell}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
