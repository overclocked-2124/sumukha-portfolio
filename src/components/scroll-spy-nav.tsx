"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "writing", label: "Writing & Talks" },
] as const;

export function ScrollSpyNav() {
  const [activeId, setActiveId] = useState<string>("overview");

  useEffect(() => {
    const elements = SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-15% 0px -65% 0px",
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <nav aria-label="Section Navigation" className="hidden lg:block">
      <ul className="m-0 p-0 list-none flex flex-col gap-1 border-l border-[var(--color-border)]">
        {SECTIONS.map((sec) => {
          const isActive = activeId === sec.id;
          return (
            <li key={sec.id}>
              <a
                href={`#${sec.id}`}
                aria-current={isActive ? "location" : undefined}
                onClick={() => setActiveId(sec.id)}
                className={cn(
                  "ui-interactive -ml-px flex items-center pl-4 min-h-9 py-2 text-sm border-l-2 transition-colors",
                  isActive
                    ? "border-[var(--color-accent)] text-[var(--color-ink)] font-semibold"
                    : "border-transparent text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:border-[var(--color-muted)]"
                )}
              >
                {sec.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
