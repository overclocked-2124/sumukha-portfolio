import type { ReactNode } from "react";
import { ArrowUpRight, FileText } from "lucide-react";
import { profile, siteConfig } from "@/data/profile";
import { CopyEmailButton } from "@/components/copy-email-button";
import { InnerUniverseBackdrop } from "@/components/inner-universe-backdrop";
import { InnerUniverseExit } from "@/components/inner-universe-exit";
import styles from "@/components/inner-universe.module.css";

export interface InnerUniverseProps {
  children: ReactNode;
}

/**
 * Scrollable cosmic interior and white-hole exit wrapper.
 * Keeps the route server-rendered: children (HomeCatalogue) and the exit
 * contact composition render as RSCs while small client leaves drive the
 * reverse cosmic-history backdrop and the live WebGL2 white-hole finale.
 */
export function InnerUniverse({ children }: InnerUniverseProps) {
  return (
    <div data-inner-universe-root="true" className={styles.root}>
      <div data-inner-universe-interior="true" className={styles.interior}>
        <InnerUniverseBackdrop />
        <div className={styles.entryFeather} aria-hidden="true" />
        <div className={styles.content}>{children}</div>
        <div className={styles.exitTail} aria-hidden="true" />
        <div className={styles.exitFeather} aria-hidden="true" />
      </div>

      <InnerUniverseExit>
        <section
          id="contact"
          aria-labelledby="contact-exit-heading"
          className={styles.contactInner}
        >
          <h2 id="contact-exit-heading" className={styles.contactHeading}>
            Contact
          </h2>

          <p className={styles.contactSub}>
            {profile.name} · {profile.role}
          </p>

          <a
            href={`mailto:${profile.email}`}
            className={styles.contactEmailLink}
          >
            {profile.email}
          </a>

          <div className={styles.contactActions}>
            <a
              href={profile.resumePdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.resumeAction}
            >
              <FileText size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>Resume PDF</span>
            </a>
            <CopyEmailButton email={profile.email} />
          </div>

          <p className={styles.contactMeta}>
            {profile.location} · Updated {siteConfig.lastUpdated}
          </p>

          <nav
            aria-label="External profiles and source"
            className={styles.contactProfiles}
          >
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.profileLink}
            >
              <span>GitHub</span>
              <ArrowUpRight size={12} strokeWidth={1.5} aria-hidden="true" />
            </a>
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.profileLink}
            >
              <span>LinkedIn</span>
              <ArrowUpRight size={12} strokeWidth={1.5} aria-hidden="true" />
            </a>
            <a
              href={profile.kaggleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.profileLink}
            >
              <span>Kaggle</span>
              <ArrowUpRight size={12} strokeWidth={1.5} aria-hidden="true" />
            </a>
            <a
              href={profile.leetcodeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.profileLink}
            >
              <span>LeetCode</span>
              <ArrowUpRight size={12} strokeWidth={1.5} aria-hidden="true" />
            </a>
            <a
              href={siteConfig.portfolioRepoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.profileLink}
            >
              <span>Source</span>
              <ArrowUpRight size={12} strokeWidth={1.5} aria-hidden="true" />
            </a>
          </nav>
        </section>
      </InnerUniverseExit>
    </div>
  );
}
