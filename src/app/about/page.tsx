import type { Metadata } from "next";
import { ArrowUpRight, FileText, Newspaper, Play } from "lucide-react";
import {
  educationList,
  experienceList,
  featuredTalk,
  offClockSpecs,
  profile,
  skillsMatrix,
} from "@/data/profile";
import { CopyEmailButton } from "@/components/copy-email-button";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { cn } from "@/lib/utils";
import styles from "@/components/observatory-plate.module.css";

export const metadata: Metadata = {
  title: "About & Experience",
  description:
    "Work experience across Auxia (2x) and FindInbox, Vice President at Coding Club RVCE, concurrent RVCE B.E. (9.69 CGPA) and IIT Madras BS (9.15 GPA), and verified toolchain.",
};

export default function AboutPage() {
  return (
    <div className="min-h-dvh flex flex-col">
      <SiteHeader currentPath="/about" />
      <div className={cn("flex-1 flex flex-col", styles.atlasSurface)}>
        <main id="main-content" className="flex-1 flex flex-col">
          <div className={styles.atlasOpeningBand}>
          <section
            aria-label="Profile overview"
            className="editorial-shell pt-12 sm:pt-16 lg:pt-20 pb-12 sm:pb-16"
          >
            <div
              className={cn(
                styles.doubleRuleBottom,
                "pb-12 sm:pb-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"
              )}
            >
              {/* Primary biography column */}
              <div className="lg:col-span-7 flex flex-col gap-6 min-w-0">
                <div className={cn(styles.folioMeta, "flex flex-col gap-0.5")}>
                  <span className="text-[var(--color-ink)] font-medium">
                    About me
                  </span>
                  <span>{profile.location}</span>
                </div>

                <div className="flex flex-col gap-2.5 editorial-enter">
                  <h1
                    className={cn(
                      styles.openingDisplay,
                      "text-4xl sm:text-5xl lg:text-[3.5rem]"
                    )}
                  >
                    {profile.name}
                  </h1>
                  <p className="text-lg sm:text-xl font-medium text-[var(--color-accent)]">
                    {profile.role}
                  </p>
                </div>

                <div className="space-y-4 text-[15px] sm:text-base text-[var(--color-ink)] leading-[1.68] max-w-[58ch] text-pretty editorial-enter editorial-enter-1">
                  {profile.bio.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={profile.resumePdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ui-interactive inline-flex items-center gap-1.5 min-h-9 px-3.5 py-1.5 rounded-md bg-[var(--color-accent)] text-[var(--color-accent-ink)] text-xs font-mono font-medium hover:opacity-90"
                  >
                    <FileText size={14} strokeWidth={1.5} aria-hidden="true" />
                    <span>Open Résumé PDF</span>
                  </a>
                  <CopyEmailButton email={profile.email} />
                </div>
              </div>

              {/* Right margin: hairline-ruled facts */}
              <div className="lg:col-span-5 lg:border-l lg:border-[var(--color-border)] lg:pl-10 min-w-0">
                <aside
                  aria-label="Contact and verified profiles"
                  className="border-t border-[var(--color-rule-strong)] lg:border-t-0 flex flex-col divide-y divide-[var(--color-border)] text-xs font-mono"
                >
                  <div className="py-3 flex justify-between gap-4">
                    <span className="text-[var(--color-muted)]">Location</span>
                    <span className="text-[var(--color-ink)] text-end">
                      {profile.location}
                    </span>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <span className="text-[var(--color-muted)]">RVCE USN</span>
                    <span className="text-[var(--color-ink)]">{profile.usn}</span>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <span className="text-[var(--color-muted)]">Phone</span>
                    <span className="text-[var(--color-ink)]">{profile.phone}</span>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <span className="text-[var(--color-muted)]">Email</span>
                    <a
                      href={`mailto:${profile.email}`}
                      className="text-[var(--color-ink)] hover:text-[var(--color-accent)] underline underline-offset-4 text-end break-all"
                    >
                      {profile.email}
                    </a>
                  </div>
                  <div className="py-3 flex flex-col gap-2">
                    <span className="text-[var(--color-muted)]">Profiles</span>
                    <div className="flex flex-wrap gap-x-5 gap-y-1.5">
                      <a
                        href={profile.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 w-fit text-[var(--color-ink)] hover:text-[var(--color-accent)] underline underline-offset-4"
                      >
                        <span>GitHub ({profile.githubHandle})</span>
                        <ArrowUpRight size={11} strokeWidth={1.5} aria-hidden="true" />
                      </a>
                      <a
                        href={profile.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 w-fit text-[var(--color-ink)] hover:text-[var(--color-accent)] underline underline-offset-4"
                      >
                        <span>LinkedIn</span>
                        <ArrowUpRight size={11} strokeWidth={1.5} aria-hidden="true" />
                      </a>
                      <a
                        href={profile.kaggleUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 w-fit text-[var(--color-ink)] hover:text-[var(--color-accent)] underline underline-offset-4"
                      >
                        <span>Kaggle</span>
                        <ArrowUpRight size={11} strokeWidth={1.5} aria-hidden="true" />
                      </a>
                      <a
                        href={profile.leetcodeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 w-fit text-[var(--color-ink)] hover:text-[var(--color-accent)] underline underline-offset-4"
                      >
                        <span>LeetCode ({profile.leetcodeSolved})</span>
                        <ArrowUpRight size={11} strokeWidth={1.5} aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </aside>
              </div>
            </div>
          </section>
        </div>

        <div className="editorial-shell flex flex-col gap-16 sm:gap-24 pb-8">
          {/* Experience & Campus Leadership ledger */}
          <section className="flex flex-col gap-2 editorial-enter editorial-enter-1">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[var(--color-rule-strong)] pb-3">
              <h2
                className={cn(styles.chapterTitle, "text-2xl sm:text-3xl")}
              >
                Experience &amp; Campus Leadership
              </h2>
              <span className={styles.folioMeta}>
                {experienceList.length} appointments
              </span>
            </div>
            <div className="divide-y divide-[var(--color-border)] border-b border-[var(--color-border)]">
              {experienceList.map((exp, idx) => (
                <article
                  key={`${exp.company}-${idx}`}
                  className="py-9 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-12"
                >
                  <div className="lg:col-span-3 flex flex-col gap-1.5 text-xs font-mono text-[var(--color-muted)] min-w-0">
                    <span className="text-[var(--color-ink)] font-medium">
                      {exp.timeline}
                    </span>
                    <span>{exp.location}</span>
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {exp.stack.map((tech) => (
                        <span
                          key={tech}
                          translate="no"
                          className="px-2 py-0.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-muted)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-9 flex flex-col gap-3 min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[var(--color-ink)] text-balance">
                        {exp.company}
                      </h3>
                      <span className="font-mono text-xs text-[var(--color-accent)] font-medium">
                        {exp.role}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--color-muted)] max-w-[60ch] leading-relaxed text-pretty">
                      {exp.summary}
                    </p>
                    <ul className="m-0 p-0 list-none flex flex-col gap-2.5 text-sm sm:text-base text-[var(--color-ink)] max-w-[60ch]">
                      {exp.bullets.map((b, i) => (
                        <li key={i} className="flex items-start gap-2.5 min-w-0">
                          <span
                            aria-hidden="true"
                            className="font-mono text-[var(--color-accent)] select-none shrink-0"
                          >
                            –
                          </span>
                          <span className="leading-relaxed text-pretty">{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Public Conversation cross-reference */}
          <section
            className={cn(
              styles.monographInset,
              "px-6 sm:px-8 lg:px-10 py-9 sm:py-11 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12"
            )}
          >
            <div className="lg:col-span-3 flex flex-col gap-1.5 text-xs font-mono text-[var(--color-muted)]">
              <span className="text-[var(--color-accent)] font-medium">
                {featuredTalk.role}
              </span>
              <span className="text-[var(--color-ink)] font-medium">
                Public Conversation
              </span>
              <span className="leading-relaxed text-pretty">{featuredTalk.venue}</span>
            </div>
            <div className="lg:col-span-9 lg:border-l lg:border-[var(--color-border)] lg:pl-10 flex flex-col gap-3">
              <h2 className={cn(styles.chapterTitle, "text-xl sm:text-2xl")}>
                {featuredTalk.title}
              </h2>
              <p className="font-mono text-xs text-[var(--color-muted)] max-w-[60ch] text-pretty">
                With {featuredTalk.speakers}
              </p>
              <p className="text-sm sm:text-base text-[var(--color-ink)] leading-relaxed max-w-[60ch] text-pretty">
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
                  <span>EdexLive Coverage</span>
                  <ArrowUpRight size={12} strokeWidth={1.5} aria-hidden="true" />
                </a>
                <a
                  href={featuredTalk.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 py-1 text-[var(--color-ink)] hover:text-[var(--color-accent)] underline underline-offset-4"
                >
                  <Play size={12} strokeWidth={1.5} aria-hidden="true" />
                  <span>YouTube Recording</span>
                  <ArrowUpRight size={12} strokeWidth={1.5} aria-hidden="true" />
                </a>
              </div>
            </div>
          </section>

          {/* Education ledger */}
          <section className="flex flex-col gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--color-rule-strong)] pb-3">
              <h2 className={cn(styles.chapterTitle, "text-2xl sm:text-3xl")}>
                Education
              </h2>
              <span className={styles.folioMeta}>
                Concurrent RVCE B.E. &amp; IIT Madras BS (2024 to present)
              </span>
            </div>
            <div className="divide-y divide-[var(--color-border)] border-b border-[var(--color-border)]">
              {educationList.map((edu) => (
                <div
                  key={edu.institution}
                  className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-12"
                >
                  <div className="lg:col-span-3 flex flex-col gap-1 font-mono text-xs">
                    <span className="text-[var(--color-ink)] font-medium">
                      {edu.timeline}
                    </span>
                    <span className="text-[var(--color-accent)] font-semibold">
                      {edu.grade}
                    </span>
                  </div>
                  <div className="lg:col-span-9 flex flex-col gap-2">
                    <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--color-ink)] text-balance">
                      {edu.institution}
                    </h3>
                    <p className="font-mono text-xs text-[var(--color-muted)] text-pretty">
                      {edu.degree}
                    </p>
                    <p className="text-sm sm:text-base text-[var(--color-ink)] leading-relaxed max-w-[60ch] text-pretty">
                      {edu.details}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Technical Toolchain */}
          <section id="stack" className="flex flex-col gap-2 scroll-mt-24">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--color-rule-strong)] pb-3">
              <h2 className={cn(styles.chapterTitle, "text-2xl sm:text-3xl")}>
                Technical Toolchain
              </h2>
              <span className={styles.folioMeta}>Verified production stack</span>
            </div>
            <div className="divide-y divide-[var(--color-border)] border-b border-[var(--color-border)]">
              {skillsMatrix.map((row) => (
                <div
                  key={row.group}
                  className="py-6 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-12 items-baseline"
                >
                  <h3 className="lg:col-span-3 font-mono text-xs font-semibold text-[var(--color-ink)] text-balance">
                    {row.group}
                  </h3>
                  <div className="lg:col-span-9 flex flex-wrap gap-2">
                    {row.items.map((item) => (
                      <span
                        key={item}
                        translate="no"
                        className="px-2.5 py-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-subtle)] font-mono text-xs text-[var(--color-ink)]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Off-clock colophon */}
          <section className="flex flex-col gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--color-rule-strong)] pb-3">
              <h2 className={cn(styles.chapterTitle, "text-2xl sm:text-3xl")}>
                Hardware &amp; Off-Clock Background
              </h2>
              <span className={styles.folioMeta}>Field notes</span>
            </div>
            <div className="divide-y divide-[var(--color-border)] border-b border-[var(--color-border)]">
              {offClockSpecs.map((spec) => (
                <div
                  key={spec.label}
                  className="py-6 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-12 items-baseline"
                >
                  <span className="lg:col-span-3 font-mono text-xs text-[var(--color-muted)]">
                    {spec.label}
                  </span>
                  <div className="lg:col-span-9 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <p className="text-sm sm:text-base text-[var(--color-ink)] leading-relaxed max-w-[54ch] text-pretty">
                      {spec.detail}
                    </p>
                    <span className="font-mono text-xs text-[var(--color-accent)] font-medium shrink-0">
                      {spec.value}
                    </span>
                  </div>
                </div>
              ))}
            </div>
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
