"use client";

import { useEffect, useRef, type ReactNode } from "react";

export interface CatalogueMotionProps {
  className?: string;
  children: ReactNode;
}

/**
 * Restrained motion controller for the homepage catalogue.
 * - One-time editorial settle on [data-reveal] via IntersectionObserver
 *
 * Strictly GPU-composited transforms, zero scroll hijacking, never hides SSR
 * content at opacity 0, and immediately halts when prefers-reduced-motion is
 * active or the global pause button sets html[data-motion-paused="true"].
 */
export function CatalogueMotion({ className, children }: CatalogueMotionProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const isPaused = () =>
      reducedQuery.matches ||
      document.documentElement.dataset.motionPaused === "true";

    const revealNodes = Array.from(
      root.querySelectorAll<HTMLElement>("[data-reveal]")
    );

    const revealAll = () => {
      for (const el of revealNodes) {
        el.dataset.inview = "true";
      }
    };

    const syncMotionState = () => {
      const paused = isPaused();
      root.dataset.motionPaused = paused ? "true" : "false";
      if (paused) {
        revealAll();
      }
    };

    let observer: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window && !reducedQuery.matches) {
      root.dataset.revealReady = "true";
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const target = entry.target as HTMLElement;
              target.dataset.inview = "true";
              observer?.unobserve(target);
            }
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
      );
      for (const el of revealNodes) {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.96) {
          el.dataset.inview = "true";
        } else {
          observer.observe(el);
        }
      }
    } else {
      revealAll();
    }

    syncMotionState();

    const onReducedChange = () => syncMotionState();
    reducedQuery.addEventListener("change", onReducedChange);

    const mutationObserver = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.attributeName === "data-motion-paused") {
          syncMotionState();
          break;
        }
      }
    });
    mutationObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-motion-paused"],
    });

    return () => {
      observer?.disconnect();
      mutationObserver.disconnect();
      reducedQuery.removeEventListener("change", onReducedChange);
    };
  }, []);

  return (
    <div ref={rootRef} className={`dark ${className ?? ""}`}>
      {children}
    </div>
  );
}
