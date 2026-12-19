import type { Metadata } from "next";
import { ArrowUpRight, Newspaper, Play } from "lucide-react";
import { featuredTalk, writingNotes } from "@/data/profile";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WritingFilter } from "@/components/writing-filter";
import { cn } from "@/lib/utils";
import styles from "@/components/observatory-plate.module.css";

export const metadata: Metadata = {
  title: "Talks, Press & Writing",
  description:
    "Fireside Chat co-moderated with Turing Award Laureate Jeffrey D. Ullman, plus technical writeups on Bayesian search evaluation, Linux ptrace, BigQuery RPCs, and stateful gRPC streams.",
};

export default function WritingPage() {
  return (
    <div className="min-h-dvh flex flex-col">
      <SiteHeader currentPath="/writing" />
      <div className={cn("flex-1 flex flex-col", styles.atlasSurface)}>
        <main id="main-content" className="flex-1 flex flex-col">
          <div className={styles.atlasOpeningBand}>
          <header className="editorial-shell pt-12 sm:pt-16 lg:pt-20 pb-10 sm:pb-12">
            <div
              className={cn(
                styles.doubleRuleBottom,
                "pb-10 sm:pb-12 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-12 lg:items-end"
              )}
            >
              <div className="lg:col-span-8 flex flex-col gap-4 min-w-0">
                <h1
                  className={cn(
                    styles.openingDisplay,
                    "text-4xl sm:text-5xl lg:text-[3.5rem] editorial-enter"
                  )}
                >
                  Writing &amp; talks
                </h1>

                <p className="text-[15px] sm:text-base text-[var(--color-muted)] max-w-[58ch] leading-[1.68] text-pretty editorial-enter editorial-enter-1">
                  Notes from my projects and a conversation with Jeffrey D. Ullman about how AI is changing programming careers.
                </p>
              </div>

              <div
                className={cn(
                  styles.folioMeta,
                  "lg:col-span-4 lg:text-right lg:pb-1"
                )}
              >
                <span>{writingNotes.length} notes · 1 conversation</span>
              </div>
            </div>
          </header>
        </div>

        <div className="flex-1 editorial-shell pt-4 pb-8 flex flex-col gap-12 sm:gap-14">
          {/* Featured Fireside Chat as a ruled monograph broadsheet extract */}
          <article
            className={cn(
              styles.monographInset,
              "px-6 sm:px-8 lg:px-10 py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 editorial-enter editorial-enter-1"
            )}
          >
            <div className="lg:col-span-3 flex flex-col justify-between gap-4 text-xs font-mono text-[var(--color-muted)]">
              <div className="flex flex-col gap-1.5">
                <span className="inline-flex w-fit px-2 py-0.5 rounded-md bg-[var(--color-accent-subtle)] text-[var(--color-accent)] font-medium">
                  {featuredTalk.role}
                </span>
                <span className="text-[var(--color-ink)] font-medium">
                  Featured Conversation
                </span>
              </div>
              <span className="leading-relaxed text-pretty">
                {featuredTalk.venue}
              </span>
            </div>

            <div className="lg:col-span-9 lg:border-l lg:border-[var(--color-border)] lg:pl-10 flex flex-col gap-4">
              <h2 className={cn(styles.chapterTitle, "text-2xl sm:text-3xl")}>
                {featuredTalk.title}
              </h2>
              <p className="font-mono text-xs text-[var(--color-muted)] max-w-[60ch] text-pretty">
                With {featuredTalk.speakers}
              </p>
              <p className="text-sm sm:text-base text-[var(--color-ink)] leading-[1.68] max-w-[60ch] text-pretty">
                {featuredTalk.summary}
              </p>
              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-mono">
                <a
                  href={featuredTalk.pressUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 py-1 text-[var(--color-accent)] font-semibold hover:underline underline-offset-4"
                >
                  <Newspaper size={13} strokeWidth={1.5} aria-hidden="true" />
                  <span>EdexLive Article</span>
                  <ArrowUpRight size={12} strokeWidth={1.5} aria-hidden="true" />
                </a>
                <a
                  href={featuredTalk.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 py-1 text-[var(--color-ink)] hover:text-[var(--color-accent)] underline underline-offset-4"
                >
                  <Play size={12} strokeWidth={1.5} aria-hidden="true" />
                  <span>YouTube Video</span>
                  <ArrowUpRight size={12} strokeWidth={1.5} aria-hidden="true" />
                </a>
              </div>
            </div>
          </article>

          <section
            aria-label="Engineering notes archive"
            className="editorial-enter editorial-enter-2"
          >
            <WritingFilter notes={writingNotes} />
          </section>
        </div>
        </main>

        <div className="editorial-shell">
          <SiteFooter />
        </div>
      </div>
    </div>
  );
}
