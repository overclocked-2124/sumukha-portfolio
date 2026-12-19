import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { writingNotes } from "@/data/profile";
import { NoteContentRenderer } from "@/components/note-content-renderer";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import {
  ChipCheckDiscoveryPlate,
  OverwatchPtracePlate,
  VeloCellSequencePlate,
} from "@/components/technical-plates";
import { cn } from "@/lib/utils";
import styles from "@/components/observatory-plate.module.css";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const RELATED_PROJECT_MAP: Record<string, { slug: string; label: string }> = {
  "adaptive-search-vs-cliff-faults": {
    slug: "chipcheck",
    label: "ChipCheck (ActiveQual)",
  },
  "userspace-edr-ptrace-internals": {
    slug: "overwatch-userspace-edr",
    label: "Overwatch Userspace EDR",
  },
  "cloud-first-grpc-chat-velocell": {
    slug: "velocell",
    label: "VeloCell",
  },
  "edge-acoustic-ml-project-bagh": {
    slug: "project-bagh",
    label: "Project BAGH (SentinelSound)",
  },
};

function renderNotePlate(slug: string) {
  switch (slug) {
    case "adaptive-search-vs-cliff-faults":
      return <ChipCheckDiscoveryPlate />;
    case "userspace-edr-ptrace-internals":
      return <OverwatchPtracePlate />;
    case "cloud-first-grpc-chat-velocell":
      return <VeloCellSequencePlate />;
    default:
      return null;
  }
}

export async function generateStaticParams() {
  return writingNotes.map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const note = writingNotes.find((n) => n.slug === slug);
  if (!note) {
    return { title: "Note Not Found" };
  }
  return {
    title: note.title,
    description: note.excerpt,
  };
}

export default async function WritingArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const note = writingNotes.find((n) => n.slug === slug);

  if (!note) {
    notFound();
  }

  const relatedNotes = writingNotes
    .filter((n) => n.slug !== note.slug)
    .slice(0, 2);
  const relatedProject = RELATED_PROJECT_MAP[note.slug];
  const plate = renderNotePlate(note.slug);

  return (
    <div className="min-h-dvh flex flex-col">
      <SiteHeader currentPath="/writing" />
      <div className={cn("flex-1 flex flex-col", styles.atlasSurface)}>
        <main id="main-content" className="flex-1 flex flex-col">
          <article className="flex-1 flex flex-col">
          <div className={styles.atlasOpeningBand}>
            <div className="editorial-shell pt-10 sm:pt-12 pb-6 sm:pb-8 flex flex-col gap-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3 text-xs font-mono">
                <Link
                  href="/writing"
                  className="inline-flex items-center gap-1.5 py-1 text-[var(--color-ink)] font-medium hover:text-[var(--color-accent)] underline underline-offset-4"
                >
                  <ArrowLeft size={13} strokeWidth={1.5} aria-hidden="true" />
                  <span>All Engineering Notes</span>
                </Link>
                <span className="text-[var(--color-muted)]">{note.category}</span>
              </div>
            </div>
          </div>

          <div className="flex-1 editorial-shell pt-2 pb-8 flex flex-col gap-12 sm:gap-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
              {/* Quiet left sticky monograph margin */}
              <aside
                aria-label="Note metadata"
                className="lg:col-span-3 lg:sticky lg:top-24 lg:self-start flex flex-col divide-y divide-[var(--color-border)] text-xs font-mono"
              >
                <div className="pb-4 flex flex-col gap-1.5">
                  <span className="inline-flex w-fit px-2 py-0.5 rounded-md bg-[var(--color-accent-subtle)] text-[var(--color-accent)] font-medium">
                    {note.stage}
                  </span>
                  <span className="text-[var(--color-ink)]">{note.date}</span>
                  <span className="text-[var(--color-muted)]">{note.readTime}</span>
                </div>

                {relatedProject && (
                  <div className="py-4 flex flex-col gap-1.5">
                    <span className="text-[var(--color-muted)]">
                      Companion Case Study
                    </span>
                    <Link
                      href={`/projects/${relatedProject.slug}`}
                      className="inline-flex items-center gap-1 text-[var(--color-accent)] font-medium hover:underline underline-offset-4"
                    >
                      <span>{relatedProject.label}</span>
                      <ArrowUpRight size={12} strokeWidth={1.5} aria-hidden="true" />
                    </Link>
                  </div>
                )}

                <div className="py-4 flex flex-col gap-2">
                  <span className="text-[var(--color-muted)]">Topics</span>
                  <div className="flex flex-wrap gap-1.5">
                    {note.tags.map((t) => (
                      <span
                        key={t}
                        translate="no"
                        className="px-2 py-0.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-muted)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </aside>

              {/* Primary reading column */}
              <div className="lg:col-span-9 flex flex-col gap-6 min-w-0">
                <header className="pb-2 flex flex-col gap-4 min-w-0 editorial-enter">
                  <h1
                    className={cn(
                      styles.openingDisplay,
                      "text-3xl sm:text-4xl lg:text-[2.85rem] leading-[1.08] max-w-[26ch]"
                    )}
                  >
                    {note.title}
                  </h1>
                  <p className="text-base sm:text-lg text-[var(--color-muted)] leading-relaxed max-w-[58ch] text-pretty">
                    {note.excerpt}
                  </p>
                </header>

                <div className="editorial-enter editorial-enter-1">
                  <NoteContentRenderer content={note.content} />
                </div>

                {plate && (
                  <section
                    aria-label="Companion technical plate"
                    className="pt-4 max-w-[820px]"
                  >
                    {plate}
                  </section>
                )}
              </div>
            </div>

            {relatedNotes.length > 0 && (
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 pt-8 border-t border-[var(--color-rule-strong)]">
                <h2 className="lg:col-span-3 font-display text-lg font-bold text-[var(--color-ink)] text-balance">
                  More Notes
                </h2>
                <div className="lg:col-span-9 divide-y divide-[var(--color-border)] border-b border-[var(--color-border)]">
                  {relatedNotes.map((rel) => (
                    <Link
                      key={rel.slug}
                      href={`/writing/${rel.slug}`}
                      className="group py-5 first:pt-0 flex items-center justify-between gap-4"
                    >
                      <div className="flex flex-col gap-1 min-w-0">
                        <span className="font-mono text-xs text-[var(--color-accent)] font-medium">
                          {rel.category} · {rel.readTime}
                        </span>
                        <h3 className="font-display text-base sm:text-lg font-bold text-[var(--color-ink)] group-hover:text-[var(--color-accent)] text-balance">
                          {rel.title}
                        </h3>
                      </div>
                      <ArrowRight
                        size={14}
                        strokeWidth={1.5}
                        aria-hidden="true"
                        className="text-[var(--color-muted)] group-hover:text-[var(--color-accent)] shrink-0"
                      />
                    </Link>
                  ))}
                </div>
              </section>
            )}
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
