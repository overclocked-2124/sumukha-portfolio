"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import type { WritingNote } from "@/data/profile";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  "All",
  "Evaluation",
  "Systems",
  "Security",
  "Architecture",
] as const;

export function WritingFilter({ notes }: { notes: WritingNote[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const syncUrlParams = useCallback((cat: string, query: string) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (cat && cat !== "All") {
      url.searchParams.set("category", cat);
    } else {
      url.searchParams.delete("category");
    }
    if (query.trim()) {
      url.searchParams.set("q", query.trim());
    } else {
      url.searchParams.delete("q");
    }
    window.history.replaceState(null, "", `${url.pathname}${url.search}`);
  }, []);

  useEffect(() => {
    const readFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const catParam = params.get("category");
      const qParam = params.get("q") ?? "";
      if (
        catParam &&
        CATEGORIES.includes(catParam as (typeof CATEGORIES)[number])
      ) {
        setSelectedCategory(catParam);
      } else {
        setSelectedCategory("All");
      }
      setSearchQuery(qParam);
    };
    readFromUrl();
    window.addEventListener("popstate", readFromUrl);
    return () => window.removeEventListener("popstate", readFromUrl);
  }, []);

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    syncUrlParams(cat, searchQuery);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    syncUrlParams(selectedCategory, value);
  };

  const handleReset = () => {
    setSelectedCategory("All");
    setSearchQuery("");
    syncUrlParams("All", "");
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((note) => {
      const matchesCat =
        selectedCategory === "All" || note.category === selectedCategory;
      const matchesQuery =
        q === "" ||
        note.title.toLowerCase().includes(q) ||
        note.excerpt.toLowerCase().includes(q) ||
        note.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [notes, selectedCategory, searchQuery]);

  const hasFilters = selectedCategory !== "All" || searchQuery.trim() !== "";

  return (
    <div className="flex flex-col gap-0">
      <div className="pb-5 border-b border-[var(--color-rule-strong)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Filter notes by category"
          className="flex flex-wrap items-center gap-1.5"
        >
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleCategoryChange(cat)}
                className={cn(
                  "ui-interactive min-h-9 px-3 py-1.5 rounded-md text-xs font-mono border",
                  isSelected
                    ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-ink)] font-medium"
                    : "border-transparent bg-[var(--color-surface-subtle)] text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:border-[var(--color-rule-strong)]"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72 shrink-0">
          <label htmlFor="notes-search-input" className="sr-only">
            Search engineering notes and tags
          </label>
          <Search
            size={14}
            strokeWidth={1.5}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)]"
          />
          <input
            id="notes-search-input"
            type="search"
            autoComplete="off"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search notes & tags…"
            className="w-full min-h-9 pl-9 pr-3 rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] text-base sm:text-sm font-mono text-[var(--color-ink)] placeholder:text-[var(--color-muted)]"
          />
        </div>
      </div>

      <div className="py-3 border-b border-[var(--color-border)] flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[var(--color-muted)]">
        <div role="status" aria-live="polite">
          Showing {filtered.length} of {notes.length} engineering notes
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={handleReset}
            className="ui-interactive inline-flex items-center gap-1 py-0.5 text-[var(--color-accent)] hover:underline underline-offset-4"
          >
            <X size={12} strokeWidth={1.5} aria-hidden="true" />
            <span>Clear filters</span>
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="py-20 text-center flex flex-col items-center gap-3 border-b border-[var(--color-border)]">
          <p className="font-display text-lg font-bold text-[var(--color-ink)]">
            No matching engineering notes
          </p>
          <p className="text-sm text-[var(--color-muted)] max-w-md text-pretty">
            Reset the category filter or search query to browse all writeups.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="ui-interactive mt-1 min-h-9 px-3.5 py-1.5 rounded-md bg-[var(--color-accent)] text-[var(--color-accent-ink)] text-xs font-mono font-medium"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[var(--color-border)] border-b border-[var(--color-border)]">
          {filtered.map((note) => (
            <Link
              key={note.slug}
              href={`/writing/${note.slug}`}
              className="group py-7 sm:py-9 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-10 hover:bg-[var(--color-surface-subtle)]/50 transition-colors"
            >
              <div className="lg:col-span-3 flex flex-col gap-1 text-xs font-mono text-[var(--color-muted)] min-w-0">
                <span className="text-[var(--color-accent)] font-medium">
                  {note.category}
                </span>
                <span>{note.date}</span>
                <span>
                  {note.stage} · {note.readTime}
                </span>
              </div>

              <div className="lg:col-span-9 flex flex-col sm:flex-row sm:items-start justify-between gap-4 min-w-0">
                <div className="flex flex-col gap-2 max-w-[60ch] min-w-0">
                  <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[var(--color-ink)] group-hover:text-[var(--color-accent)] leading-snug text-balance">
                    {note.title}
                  </h2>

                  <p className="text-sm text-[var(--color-muted)] leading-relaxed text-pretty">
                    {note.excerpt}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {note.tags.map((tag) => (
                      <span
                        key={tag}
                        translate="no"
                        className="px-2 py-0.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-subtle)] font-mono text-xs text-[var(--color-muted)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--color-accent)] font-medium shrink-0 sm:pt-1">
                  <span>Read</span>
                  <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
