"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import styles from "@/components/home-header-nav.module.css";

export interface HomeNavItem {
  id: "projects" | "writing" | "overview" | "experience";
  label: string;
}

const HOME_NAV_ITEMS: readonly HomeNavItem[] = [
  { id: "projects", label: "Projects" },
  { id: "writing", label: "Writing" },
  { id: "overview", label: "About" },
  { id: "experience", label: "Résumé" },
];

const NAV_SECTION_IDS = HOME_NAV_ITEMS.map((item) => item.id);

function isModifiedClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  );
}

function shouldScrollInstantly(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return true;
  }
  return document.documentElement.dataset.motionPaused === "true";
}

function focusSectionHeading(targetId: string) {
  const section = document.getElementById(targetId);
  if (!section) return;

  const heading = section.querySelector<HTMLElement>("h2, h3") ?? section;
  const rect = heading.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > window.innerHeight) return;

  const hadTabIndex = heading.hasAttribute("tabindex");
  const prevTabIndex = heading.getAttribute("tabindex");
  const prevMarker = heading.getAttribute("data-nav-focus-target");

  if (!hadTabIndex) {
    heading.setAttribute("tabindex", "-1");
  }
  heading.setAttribute("data-nav-focus-target", "true");

  const cleanup = () => {
    if (!hadTabIndex) {
      heading.removeAttribute("tabindex");
    } else if (prevTabIndex !== null) {
      heading.setAttribute("tabindex", prevTabIndex);
    }
    if (prevMarker === null) {
      heading.removeAttribute("data-nav-focus-target");
    } else {
      heading.setAttribute("data-nav-focus-target", prevMarker);
    }
  };

  heading.addEventListener("blur", cleanup, { once: true });
  heading.focus({ preventScroll: true });
}

export function HomeHeaderNav() {
  const [activeId, setActiveId] = useState<HomeNavItem["id"] | null>(null);
  const cancelPendingFocusRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const sections = NAV_SECTION_IDS.map((id) =>
      document.getElementById(id),
    ).filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0 || typeof IntersectionObserver !== "function") {
      return undefined;
    }

    const visibleIds = new Set<string>();

    const updateActiveFromVisible = () => {
      let bestId: HomeNavItem["id"] | null = null;
      let bestDistance = Number.POSITIVE_INFINITY;
      const anchorY = Math.max(88, window.innerHeight * 0.22);

      for (const el of sections) {
        if (!visibleIds.has(el.id)) continue;
        const rect = el.getBoundingClientRect();
        const distance =
          rect.top <= anchorY && rect.bottom >= anchorY
            ? 0
            : Math.min(Math.abs(rect.top - anchorY), Math.abs(rect.bottom - anchorY));
        if (distance < bestDistance) {
          bestDistance = distance;
          bestId = el.id as HomeNavItem["id"];
        }
      }

      setActiveId((prev) => (prev === bestId ? prev : bestId));
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleIds.add(entry.target.id);
          } else {
            visibleIds.delete(entry.target.id);
          }
        }
        updateActiveFromVisible();
      },
      {
        rootMargin: "-80px 0px -55% 0px",
        threshold: [0, 0.01],
      },
    );

    for (const el of sections) {
      observer.observe(el);
    }

    return () => {
      observer.disconnect();
      cancelPendingFocusRef.current?.();
      cancelPendingFocusRef.current = null;
    };
  }, []);

  const handleAnchorClick = (
    event: MouseEvent<HTMLAnchorElement>,
    id: HomeNavItem["id"],
  ) => {
    if (isModifiedClick(event)) return;

    // Cancel any earlier pending focus transfer so rapid clicks always follow the latest target.
    cancelPendingFocusRef.current?.();
    cancelPendingFocusRef.current = null;

    // Pure mouse clicks keep native hash navigation intact without triggering
    // :focus-within on the catalogue while scrolling smoothly over the opening.
    if (event.detail !== 0) return;

    const instant = shouldScrollInstantly();
    let cancelled = false;
    let rafId: number | null = null;
    let fallbackTimer: number | null = null;

    const cleanup = () => {
      if (cancelled) return;
      cancelled = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (fallbackTimer !== null) window.clearTimeout(fallbackTimer);
      window.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("wheel", cleanup);
      window.removeEventListener("touchstart", cleanup);
      window.removeEventListener("pointerdown", cleanup);
      window.removeEventListener("keydown", onInterruptKey);
      if (cancelPendingFocusRef.current === cleanup) {
        cancelPendingFocusRef.current = null;
      }
    };

    const onInterruptKey = (keyEvent: KeyboardEvent) => {
      if (
        keyEvent.key === "Tab" ||
        keyEvent.key === "ArrowDown" ||
        keyEvent.key === "ArrowUp" ||
        keyEvent.key === "PageDown" ||
        keyEvent.key === "PageUp" ||
        keyEvent.key === "Home" ||
        keyEvent.key === "End" ||
        keyEvent.key === " "
      ) {
        cleanup();
      }
    };

    const onScrollEnd = () => {
      if (cancelled) return;
      cleanup();
      focusSectionHeading(id);
    };

    cancelPendingFocusRef.current = cleanup;

    if (instant) {
      // Wait for the browser's native instant hash jump to finish on this tick.
      rafId = window.requestAnimationFrame(() => {
        rafId = window.requestAnimationFrame(() => {
          if (cancelled) return;
          cleanup();
          focusSectionHeading(id);
        });
      });
      return;
    }

    // Smooth native hash scroll: transfer focus only once scroll lands uninterrupted.
    if (Reflect.has(window, "onscrollend")) {
      window.addEventListener("scrollend", onScrollEnd, { once: true });
    } else {
      // Fallback for browsers without scrollend support.
      fallbackTimer = window.setTimeout(() => {
        if (cancelled) return;
        cleanup();
        focusSectionHeading(id);
      }, 900);
    }
    window.addEventListener("wheel", cleanup, { passive: true, once: true });
    window.addEventListener("touchstart", cleanup, {
      passive: true,
      once: true,
    });
    window.addEventListener("pointerdown", cleanup, {
      passive: true,
      once: true,
    });
    window.addEventListener("keydown", onInterruptKey, { passive: true });
  };

  return (
    <nav aria-label="Primary navigation" className={styles.nav}>
      {HOME_NAV_ITEMS.map((item) => {
        const isCurrent = activeId === item.id;
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            aria-current={isCurrent ? "location" : undefined}
            onClick={(event) => handleAnchorClick(event, item.id)}
            className={styles.link}
          >
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}
