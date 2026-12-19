"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, Search, X } from "lucide-react";
import type { ProjectCaseStudy } from "@/data/profile";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  "All",
  "Applied AI & ML",
  "Distributed Systems",
  "Low-Level & Security",
  "Community & Full-Stack",
] as const;

const ILLUSTRATED_SLUGS = new Set([
  "chipcheck",
  "velocell",
  "overwatch-userspace-edr",
  "git-clone-with-dsa",
]);

export function ProjectsFilter({
  projects,
}: {
  projects: ProjectCaseStudy[];
}) {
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
    return projects.filter((project) => {
      const matchesCat =
        selectedCategory === "All" || project.category === selectedCategory;
      const matchesQuery =
        q === "" ||
        project.title.toLowerCase().includes(q) ||
        project.subtitle.toLowerCase().includes(q) ||
        project.outcome.toLowerCase().includes(q) ||
        project.ownership.toLowerCase().includes(q) ||
        project.fullStack.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [projects, selectedCategory, searchQuery]);

  const hasFilters = selectedCategory !== "All" || searchQuery.trim() !== "";

  return (
    <div className="flex flex-col gap-0">
      {/* Hairline-ruled archive filter bar */}
      <div className="pb-5 border-b border-[var(--color-rule-strong)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Filter systems by domain"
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

        <div className="relative w-full lg:w-72 shrink-0">
          <label htmlFor="systems-search-input" className="sr-only">
            Filter systems by stack or keyword
          </label>
          <Search
            size={14}
            strokeWidth={1.5}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)]"
          />
          <input
            id="systems-search-input"
            type="search"
            autoComplete="off"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Filter by stack or keyword…"
            className="w-full min-h-9 pl-9 pr-3 rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] text-base sm:text-sm font-mono text-[var(--color-ink)] placeholder:text-[var(--color-muted)]"
          />
        </div>
      </div>

      {/* Live status row */}
      <div className="py-3 border-b border-[var(--color-border)] flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[var(--color-muted)]">
        <div role="status" aria-live="polite">
          Showing {filtered.length} of {projects.length} systems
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
            No matching systems found
          </p>
          <p className="text-sm text-[var(--color-muted)] max-w-md text-pretty">
            No repositories matched the current category or query filter.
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
          {filtered.map((project) => {
            const hasPlate = ILLUSTRATED_SLUGS.has(project.slug);
            return (
              <article
                key={project.slug}
                className="py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10"
              >
                {/* Left quiet metadata rail */}
                <div className="lg:col-span-3 flex flex-col gap-1.5 text-xs font-mono text-[var(--color-muted)] min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="text-[var(--color-ink)] font-medium">
                      {project.year}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{project.category}</span>
                  </div>
                  <p className="leading-relaxed text-pretty">
                    {project.ownership}
                  </p>
                  {(hasPlate || project.caseStudy.evalTable) && (
                    <div className="pt-1 flex flex-wrap gap-2 text-[11px] text-[var(--color-accent)]">
                      {hasPlate && <span>Technical plate</span>}
                      {hasPlate && project.caseStudy.evalTable && (
                        <span aria-hidden="true" className="text-[var(--color-muted)]">
                          ·
                        </span>
                      )}
                      {project.caseStudy.evalTable && <span>Data table</span>}
                    </div>
                  )}
                </div>

                {/* Right editorial entry */}
                <div className="lg:col-span-9 flex flex-col gap-3 min-w-0">
                  <div className="flex flex-col gap-1">
                    <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] leading-snug text-[var(--color-ink)] text-balance">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="hover:text-[var(--color-accent)] transition-colors"
                      >
                        {project.title}
                      </Link>
                    </h2>
                    <p className="text-sm text-[var(--color-muted)] text-pretty">
                      {project.subtitle}
                    </p>
                  </div>

                  <p className="text-sm sm:text-base text-[var(--color-ink)] font-medium leading-relaxed max-w-[60ch] text-pretty">
                    {project.outcome}
                  </p>

                  <p className="text-sm text-[var(--color-muted)] leading-relaxed max-w-[60ch] text-pretty">
                    {project.spec.problem}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          translate="no"
                          className="px-2 py-0.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-subtle)] font-mono text-xs text-[var(--color-muted)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs font-mono shrink-0">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-1 py-1 text-[var(--color-accent)] font-semibold hover:underline underline-offset-4"
                      >
                        <span>Case Study</span>
                        <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
                      </Link>
                      {project.demoUrl && (
                        <a
                          href={project.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 py-1 text-[var(--color-ink)] hover:text-[var(--color-accent)] underline underline-offset-4"
                        >
                          <span>Live Demo</span>
                          <ExternalLink size={12} strokeWidth={1.5} aria-hidden="true" />
                        </a>
                      )}
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 py-1 text-[var(--color-muted)] hover:text-[var(--color-ink)] underline underline-offset-4"
                      >
                        <span>Source</span>
                        <ExternalLink size={12} strokeWidth={1.5} aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
