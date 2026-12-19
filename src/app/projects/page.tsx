import type { Metadata } from "next";
import { projects } from "@/data/profile";
import { ProjectsFilter } from "@/components/projects-filter";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { cn } from "@/lib/utils";
import styles from "@/components/observatory-plate.module.css";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Full archive of 10 engineered systems covering adaptive hardware fuzzing, stateful gRPC backends, Linux userspace ptrace security, acoustic ML, and campus infrastructure.",
};

export default function ProjectsPage() {
  return (
    <div className="min-h-dvh flex flex-col">
      <SiteHeader currentPath="/projects" />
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
                  Projects
                </h1>

                <p className="text-[15px] sm:text-base text-[var(--color-muted)] max-w-[58ch] leading-[1.68] text-pretty editorial-enter editorial-enter-1">
                  I build tools for testing hardware, tracing Linux processes and keeping messages in sync. These case studies cover what I built, who I worked with and what I learned.
                </p>
              </div>

              <div
                className={cn(
                  styles.folioMeta,
                  "lg:col-span-4 lg:text-right lg:pb-1"
                )}
              >
                <span>{projects.length} case studies</span>
              </div>
            </div>
          </header>
        </div>

        <div className="flex-1 editorial-shell pt-4 pb-8 flex flex-col gap-10">
          <div className="editorial-enter editorial-enter-1">
            <ProjectsFilter projects={projects} />
          </div>
        </div>
        </main>

        <div className="editorial-shell">
          <SiteFooter />
        </div>
      </div>
    </div>
  );
}
