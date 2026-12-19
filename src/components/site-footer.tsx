import Link from "next/link";
import { profile, siteConfig } from "@/data/profile";
import { CopyEmailButton } from "@/components/copy-email-button";
import { cn } from "@/lib/utils";
import styles from "@/components/observatory-plate.module.css";

export function SiteFooter() {
  return (
    <footer
      className={cn(
        styles.doubleRuleTop,
        "mt-20 pt-10 pb-12 text-xs font-mono text-[var(--color-muted)]"
      )}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start lg:items-center">
        <div className="lg:col-span-6 flex flex-col gap-1.5 min-w-0">
          <Link
            href="/"
            className="w-fit font-display text-sm font-bold tracking-[-0.02em] text-[var(--color-ink)] hover:text-[var(--color-accent)]"
          >
            {profile.name}
          </Link>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center py-0.5 text-[var(--color-ink)] hover:text-[var(--color-accent)] underline underline-offset-4 break-all"
            >
              {profile.email}
            </a>
            <CopyEmailButton email={profile.email} compact />
          </div>
          <p className="text-[11px] text-[var(--color-muted)]">
            {profile.location} · Updated {siteConfig.lastUpdated}
          </p>
        </div>

        <nav
          aria-label="Footer links"
          className="lg:col-span-6 flex flex-wrap lg:justify-end items-center gap-x-6 gap-y-2"
        >
          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center py-1 text-[var(--color-ink)] hover:text-[var(--color-accent)] underline underline-offset-4"
          >
            GitHub
          </a>
          <a
            href={profile.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center py-1 text-[var(--color-ink)] hover:text-[var(--color-accent)] underline underline-offset-4"
          >
            LinkedIn
          </a>
          <a
            href={profile.kaggleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center py-1 text-[var(--color-ink)] hover:text-[var(--color-accent)] underline underline-offset-4"
          >
            Kaggle
          </a>
          <a
            href={profile.leetcodeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center py-1 text-[var(--color-ink)] hover:text-[var(--color-accent)] underline underline-offset-4"
          >
            LeetCode
          </a>
          <span aria-hidden="true" className="hidden sm:inline text-[var(--color-rule-strong)]">
            ·
          </span>
          <a
            href={siteConfig.portfolioRepoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center py-1 hover:text-[var(--color-ink)] underline underline-offset-4"
          >
            Source
          </a>
        </nav>
      </div>
    </footer>
  );
}
