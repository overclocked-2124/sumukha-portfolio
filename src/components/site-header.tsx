import Link from "next/link";
import { FileText } from "lucide-react";
import { HomeHeaderNav } from "@/components/home-header-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { HorizonMark } from "@/components/technical-plates";

interface SiteHeaderProps {
  currentPath?: "/" | "/projects" | "/about" | "/writing";
}

const navLinks: Array<{
  href: "/#projects" | "/#writing" | "/#overview";
  label: string;
}> = [
  { href: "/#projects", label: "Projects" },
  { href: "/#writing", label: "Writing" },
  { href: "/#overview", label: "About" },
];

export function SiteHeader({ currentPath }: SiteHeaderProps) {
  const isHome = currentPath === "/";

  if (isHome) {
    return (
      <header
        data-home-header="true"
        data-header-surface="hero"
        className="fixed inset-x-0 top-0 z-50 transition-colors duration-200 ease-out data-[header-surface=hero]:bg-transparent data-[header-surface=hero]:text-[#F4F5F7] data-[header-surface=universe]:bg-[#050608] data-[header-surface=universe]:border-b data-[header-surface=universe]:border-white/10 data-[header-surface=universe]:text-[#F4F5F7] data-[header-surface=solid]:bg-[var(--color-canvas)] data-[header-surface=solid]:border-b data-[header-surface=solid]:border-[var(--color-border)] data-[header-surface=solid]:text-[var(--color-ink)]"
      >
        <div className="w-full px-4 sm:px-[4vw] h-14 sm:h-[4.25rem] flex items-center justify-end gap-3.5 sm:gap-7">
          <HomeHeaderNav />

          <div
            id="home-horizon-controls"
            className="flex items-center pl-2 sm:pl-3 border-l border-current/20 shrink-0 empty:hidden"
          />
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-canvas)]">
      <div className="editorial-shell min-h-14 py-2 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="ui-interactive inline-flex items-center gap-2 min-h-9 pr-2 text-sm font-display font-semibold tracking-[-0.02em] text-[var(--color-ink)] hover:text-[var(--color-accent)] shrink-0 whitespace-nowrap"
        >
          <HorizonMark className="shrink-0" />
          <span>Sumukha</span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <nav
            aria-label="Primary navigation"
            className="hidden sm:flex items-center gap-1"
          >
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="ui-interactive inline-flex items-center min-h-9 px-3 rounded-md text-sm text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <span
            aria-hidden="true"
            className="hidden sm:block h-4 w-px bg-[var(--color-border)]"
          />

          <div className="flex items-center gap-2">
            <Link
              href="/#experience"
              className="ui-interactive inline-flex items-center gap-1.5 min-h-9 px-3 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] text-sm font-medium text-[var(--color-ink)] hover:border-[var(--color-ink)] whitespace-nowrap"
            >
              <FileText size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>Résumé</span>
            </Link>
            <ThemeToggle className="size-9 focus-visible:outline-solid" />
          </div>
        </div>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="sm:hidden border-t border-[var(--color-border)] grid grid-cols-3 text-center"
      >
        {navLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="inline-flex items-center justify-center min-h-11 px-2 text-xs font-mono text-[var(--color-muted)] hover:text-[var(--color-ink)]"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
