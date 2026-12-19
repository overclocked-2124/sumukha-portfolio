"use client";

import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const [announcement, setAnnouncement] = useState("");

  const toggleTheme = () => {
    const root = document.documentElement;
    const nextDark = !root.classList.contains("dark");
    root.classList.toggle("dark", nextDark);
    root.style.colorScheme = nextDark ? "dark" : "light";
    try {
      localStorage.setItem("theme", nextDark ? "dark" : "light");
    } catch {
      // Ignore storage failures in restricted browsing modes
    }
    setAnnouncement(
      nextDark ? "Switched to carbon dark theme." : "Switched to light theme."
    );
  };

  return (
    <>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={toggleTheme}
        aria-label="Toggle color theme"
        title="Toggle light or dark theme"
        className={cn(
          "hover:bg-[var(--color-surface)] hover:border-[var(--color-ink)]",
          className
        )}
      >
        <Sun size={16} strokeWidth={1.5} aria-hidden="true" className="hidden dark:block" />
        <Moon size={16} strokeWidth={1.5} aria-hidden="true" className="block dark:hidden" />
      </Button>
    </>
  );
}
