import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { projects } from "@/data/profile";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import {
  ChipCheckDiscoveryPlate,
  GitDsaMemoryPlate,
  OverwatchPtracePlate,
  VeloCellSequencePlate,
} from "@/components/technical-plates";
import { cn } from "@/lib/utils";
import styles from "@/components/observatory-plate.module.css";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) {
    return { title: "System Not Found" };
  }
  return {
    title: `${project.title}: Case Study`,
    description: `${project.subtitle}. ${project.outcome}`,
  };
}

const PLATE_META: Record<string, { label: string; scope: string }> = {
  chipcheck: {
    label: "Plate I · Simulation",
    scope: "1,220-point OLED/LED suite",
  },
  velocell: {
    label: "Plate I · Sequence",
    scope: "velocell.proto · single-node",
  },
  "overwatch-userspace-edr": {
    label: "Plate I · Syscall Loop",
    scope: "x86_64 ptrace · single-PID",
  },
  "git-clone-with-dsa": {
    label: "Plate I · Memory Map",
    scope: "C99 · 13 in-memory commands",
  },
};

function renderProjectPlate(slug: string) {
  switch (slug) {
    case "chipcheck":
      return <ChipCheckDiscoveryPlate />;
    case "velocell":
      return <VeloCellSequencePlate />;
    case "overwatch-userspace-edr":
      return <OverwatchPtracePlate />;
    case "git-clone-with-dsa":
      return <GitDsaMemoryPlate />;
    default:
      return null;
  }
}

export default async function ProjectCaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);

  if (index === -1) {
    notFound();
  }

  const project = projects[index];
  const nextProject = projects[(index + 1) % projects.length];
  const plate = renderProjectPlate(project.slug);
  const plateMeta = PLATE_META[project.slug];

  return (
    <div className="min-h-dvh flex flex-col">
      <SiteHeader currentPath="/projects" />
      <div className={cn("flex-1 flex flex-col", styles.atlasSurface)}>
        <main id="main-content" className="flex-1 flex flex-col">
          <article className="flex-1 flex flex-col">
          {/* Opening sheet band */}
          <div className={styles.atlasOpeningBand}>
            <div className="editorial-shell pt-10 sm:pt-12 pb-10 sm:pb-12 flex flex-col gap-10">
              {/* Quiet breadcrumb bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3 text-xs font-mono">
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-1.5 py-1 text-[var(--color-ink)] font-medium hover:text-[var(--color-accent)] underline underline-offset-4"
                >
                  <ArrowLeft size={13} strokeWidth={1.5} aria-hidden="true" />
                  <span>All Systems</span>
                </Link>
                <span className="text-[var(--color-muted)]">
                  {project.category} · {project.year}
                </span>
              </div>

              {/* Asymmetric opening sheet */}
              <header
                className={cn(
                  styles.doubleRuleBottom,
                  "pb-10 sm:pb-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
                )}
              >
                <div className="lg:col-span-8 flex flex-col gap-5 min-w-0">
                  <div className="flex flex-col gap-3 min-w-0 editorial-enter">
                    <h1
                      className={cn(
                        styles.openingDisplay,
                        "text-4xl sm:text-5xl leading-[1.05]"
                      )}
                    >
                      {project.title}
                    </h1>
                    <p className="text-lg sm:text-xl text-[var(--color-muted)] leading-relaxed max-w-[54ch] text-pretty">
                      {project.subtitle}
                    </p>
                  </div>

                  <p className="border-y border-[var(--color-border)] py-4 text-base text-[var(--color-ink)] font-medium leading-relaxed max-w-[60ch] text-pretty">
                    {project.outcome}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-mono">
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ui-interactive inline-flex items-center gap-1.5 min-h-9 px-3.5 py-1.5 rounded-md bg-[var(--color-accent)] text-[var(--color-accent-ink)] font-medium hover:opacity-90"
                    >
                      <span>View Source Repository</span>
                      <ExternalLink size={12} strokeWidth={1.5} aria-hidden="true" />
                    </a>
                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ui-interactive inline-flex items-center gap-1.5 min-h-9 px-3.5 py-1.5 rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-[var(--color-ink)]"
                      >
                        <span>Live Deployment</span>
                        <ExternalLink size={12} strokeWidth={1.5} aria-hidden="true" />
                      </a>
                    )}
                    {project.referenceUrl && (
                      <a
                        href={project.referenceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ui-interactive inline-flex items-center gap-1.5 min-h-9 px-3.5 py-1.5 rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-[var(--color-ink)]"
                      >
                        <span>{project.referenceLabel ?? "Event Reference"}</span>
                        <ExternalLink size={12} strokeWidth={1.5} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>

                <aside
                  aria-label="Case study specification metadata"
                  className="lg:col-span-4 lg:border-l lg:border-[var(--color-border)] lg:pl-8 flex flex-col min-w-0"
                >
                  <div className="flex flex-col divide-y divide-[var(--color-border)] border-t border-[var(--color-border)] lg:border-t-0 text-xs font-mono">
                    <div className="py-3 flex flex-col gap-1">
                      <span className="text-[var(--color-muted)]">Ownership</span>
                      <span className="text-[var(--color-accent)] font-medium leading-relaxed text-pretty">
                        {project.ownership}
                      </span>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <span className="text-[var(--color-muted)]">Domain</span>
                      <span className="text-[var(--color-ink)] text-end">
                        {project.category}
                      </span>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <span className="text-[var(--color-muted)]">Year</span>
                      <span className="text-[var(--color-ink)]">{project.year}</span>
                    </div>
                    <div className="py-3 flex flex-col gap-2">
                      <span className="text-[var(--color-muted)]">Full Stack</span>
                      <div className="flex flex-wrap gap-1.5">
                        {project.fullStack.map((tech) => (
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
                  </div>
                </aside>
              </header>
            </div>
          </div>

          <div className="flex-1 editorial-shell pt-4 pb-8 flex flex-col gap-12 sm:gap-16">
            {/* Technical plate when project has a verified diagram/data figure */}
            {plate && (
              <section
                aria-label="Technical figure plate"
                className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-12 pt-4 editorial-enter editorial-enter-1"
              >
                <div className="lg:col-span-3 flex flex-col gap-1 text-xs font-mono text-[var(--color-muted)] lg:pt-2">
                  <span className="text-[var(--color-ink)] font-medium">
                    {plateMeta?.label ?? "Plate I"}
                  </span>
                  {plateMeta?.scope && (
                    <span className="leading-relaxed text-pretty">
                      {plateMeta.scope}
                    </span>
                  )}
                </div>
                <div className="lg:col-span-9 min-w-0">{plate}</div>
              </section>
            )}

            {/* Narrative & Evidence Sections */}
            <div className="flex flex-col divide-y divide-[var(--color-border)]">
              <section className="py-8 sm:py-10 first:pt-2 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-12">
                <h2 className="lg:col-span-3 font-display text-lg font-bold tracking-[-0.02em] text-[var(--color-ink)] text-balance">
                  Problem &amp; Overview
                </h2>
                <p className="lg:col-span-9 text-base text-[var(--color-ink)] leading-[1.7] max-w-[60ch] text-pretty">
                  {project.caseStudy.overview}
                </p>
              </section>

              <section className="py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-12">
                <h2 className="lg:col-span-3 font-display text-lg font-bold tracking-[-0.02em] text-[var(--color-ink)] text-balance">
                  My Role &amp; Ownership
                </h2>
                <p className="lg:col-span-9 text-base text-[var(--color-ink)] leading-[1.7] max-w-[60ch] text-pretty">
                  {project.caseStudy.myRole}
                </p>
              </section>

              <section className="py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-12">
                <h2 className="lg:col-span-3 font-display text-lg font-bold tracking-[-0.02em] text-[var(--color-ink)] text-balance">
                  Architecture &amp; Trade-Off
                </h2>
                <p className="lg:col-span-9 text-base text-[var(--color-ink)] leading-[1.7] max-w-[60ch] text-pretty">
                  {project.caseStudy.tradeOff}
                </p>
              </section>

              <section className="py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-12">
                <h2 className="lg:col-span-3 font-display text-lg font-bold tracking-[-0.02em] text-[var(--color-ink)] text-balance">
                  Evaluation &amp; Evidence
                </h2>
                <div className="lg:col-span-9 flex flex-col gap-6 min-w-0">
                  <p className="text-base text-[var(--color-ink)] leading-[1.7] max-w-[60ch] text-pretty">
                    {project.spec.evaluation}
                  </p>

                  {project.caseStudy.evalTable && (
                    <div className="overflow-x-auto">
                      <table className="booktabs-table text-left text-xs sm:text-sm">
                        <caption className="pb-3 text-left font-mono text-xs text-[var(--color-muted)] text-pretty">
                          {project.caseStudy.evalTable.caption}
                        </caption>
                        <thead>
                          <tr className="font-mono text-xs text-[var(--color-muted)]">
                            {project.caseStudy.evalTable.columns.map((col) => (
                              <th
                                key={col}
                                scope="col"
                                className="py-2.5 pr-3 sm:pr-4 font-semibold sm:whitespace-nowrap"
                              >
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {project.caseStudy.evalTable.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={
                                    cIdx === 0
                                      ? "py-3 pr-3 sm:pr-4 font-mono font-medium text-[var(--color-ink)] break-words sm:break-normal sm:whitespace-nowrap align-top"
                                      : "py-3 pr-3 sm:pr-4 font-mono text-[var(--color-ink)] align-top"
                                  }
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </section>

              <section className="py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-12">
                <h2 className="lg:col-span-3 font-display text-lg font-bold tracking-[-0.02em] text-[var(--color-ink)] text-balance">
                  Known Limitations
                </h2>
                <ul className="lg:col-span-9 m-0 p-0 list-none flex flex-col gap-2.5 text-sm sm:text-base text-[var(--color-ink)] max-w-[60ch]">
                  {project.caseStudy.limitationsList.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className="font-mono text-[var(--color-accent)] select-none shrink-0"
                      >
                        –
                      </span>
                      <span className="leading-relaxed text-pretty">{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-12">
                <h2 className="lg:col-span-3 font-display text-lg font-bold tracking-[-0.02em] text-[var(--color-ink)] text-balance">
                  Next Steps
                </h2>
                <ul className="lg:col-span-9 m-0 p-0 list-none flex flex-col gap-2.5 text-sm sm:text-base text-[var(--color-muted)] max-w-[60ch]">
                  {project.caseStudy.nextSteps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className="font-mono text-[var(--color-accent)] select-none shrink-0"
                      >
                        →
                      </span>
                      <span className="leading-relaxed text-pretty">{step}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <nav
              aria-label="Next case study"
              className="pt-8 border-t border-[var(--color-rule-strong)] flex flex-wrap items-center justify-between gap-4"
            >
              <Link
                href="/projects"
                className="font-mono text-xs text-[var(--color-muted)] hover:text-[var(--color-ink)] underline underline-offset-4 py-1"
              >
                Back to System Archive
              </Link>

              <Link
                href={`/projects/${nextProject.slug}`}
                className="group flex flex-col items-end gap-0.5 py-1"
              >
                <span className="font-mono text-xs text-[var(--color-muted)]">
                  Next Case Study
                </span>
                <span className="inline-flex items-center gap-1.5 font-display text-lg font-bold text-[var(--color-ink)] group-hover:text-[var(--color-accent)]">
                  <span>{nextProject.title}</span>
                  <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
                </span>
              </Link>
            </nav>
          </div>
        </article>
        </main>

        <div className="editorial-shell">
          <SiteFooter />
        </div>
      </div>
    </div>
  );
}
