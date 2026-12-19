import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Horizon404Plate } from "@/components/technical-plates";

export default function NotFound() {
  return (
    <div className="min-h-dvh flex flex-col">
      <SiteHeader />
      <main
        id="main-content"
        className="flex-1 editorial-shell py-20 sm:py-28 flex flex-col items-start justify-center gap-8"
      >
        <Horizon404Plate />

        <div className="flex flex-col gap-3 max-w-lg">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[var(--color-ink)] text-balance">
            Page not found
          </h1>
          <p className="text-base text-[var(--color-muted)] leading-relaxed text-pretty">
            The requested route does not exist on this site. Return to the homepage or browse the engineered systems archive.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="ui-interactive inline-flex items-center gap-1.5 min-h-9 px-3.5 py-1.5 rounded-md bg-[var(--color-accent)] text-[var(--color-accent-ink)] text-xs font-medium hover:opacity-90"
          >
            <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>Return Home</span>
          </Link>
          <Link
            href="/projects"
            className="ui-interactive inline-flex items-center min-h-9 px-3.5 py-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-ink)]"
          >
            Browse Systems
          </Link>
        </div>
      </main>
      <div className="editorial-shell">
        <SiteFooter />
      </div>
    </div>
  );
}
