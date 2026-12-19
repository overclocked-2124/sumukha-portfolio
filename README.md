# Sumukha Upadhyaya — Engineering Portfolio (`sumukhaupadhyaya.dev`)

Production Next.js App Router portfolio built as a fast, server-rendered Editorial Systems site designed for rapid recruiter triage and technical case-study evaluation.

The [portfolio backlog](PORTFOLIO-BACKLOG.md) tracks the main journey, deferred polish and verification evidence.

## Architecture & Component Boundaries

- **Framework:** Next.js 16 (App Router, React 19, TypeScript strict mode, Tailwind CSS v4).
- **RSC-First:** All routes (`/`, `/projects`, `/projects/[slug]`, `/writing`, `/writing/[slug]`, `/about`), layouts, experience timelines, case-study pages, and markdown renderers run as React Server Components. All content—including every `SpecInspector` tab (`Problem`, `Architecture & Trade-off`, `Eval / Result`, `Limits`)—is emitted in initial HTML for instant readability, zero layout shift, and clean automated parsing.
- **Small `'use client'` Leaves Only:**
  - `src/components/copy-email-button.tsx` — Click-to-copy email with `aria-live` status confirmation.
  - `src/components/theme-toggle.tsx` — Light / carbon-dark switcher paired with an inline no-FOUC `<head>` script.
  - `src/components/live-ist-clock.tsx` — Client-hydrated `Asia/Kolkata` clock display.
  - `src/components/scroll-spy-nav.tsx` — `IntersectionObserver` section indicator for desktop left rail.
  - `src/components/spec-inspector.tsx` — Accessible `role="tablist"` spec inspector (`ArrowLeft` / `ArrowRight` / `Home` / `End`).
  - `src/components/projects-filter.tsx` & `src/components/writing-filter.tsx` — Archive filters on `/projects` and `/writing` with URL query sync.
- **Discoverability & SEO:** Includes `Person` JSON-LD structured data, dynamic Open Graph PNG generation (`src/app/opengraph-image.tsx`), `src/app/robots.ts`, `src/app/sitemap.ts`, and permanent redirects from legacy `/blogs` routes to `/writing`.

## Updating Profile Data & Resume

1. Edit [`src/data/profile.ts`](src/data/profile.ts) to update experience bullets, project case studies, evaluation tables, or engineering notes.
2. Replace [`public/resume/Sumukha_Upadhyaya_Resume.pdf`](public/resume/Sumukha_Upadhyaya_Resume.pdf) when updating your 1-page resume so dates, metrics, and titles remain in sync.
3. Set `NEXT_PUBLIC_SITE_URL` in production if deploying under a custom domain other than `https://sumukhaupadhyaya.dev`.

## UI Component Libraries, MCP Servers & Anti-Slop Skills

- **Component primitives (`components.json`, style: `base-nova`):** Uses `shadcn` (`@base-ui/react`), `class-variance-authority`, `clsx`, and `tailwind-merge` under `src/components/ui/` (`button`, `badge`, `tabs`, `separator`), styled strictly with tokens in `src/app/globals.css`. Configured registries: `@coss`, `@kibo-ui`, `@reui`, `@diceui`, `@motion-primitives`, `@magicui`, `@aceternity`, and `@svgl`.
- **Project MCP servers (`.mcp.json` & T3 Code project config):** `shadcn`, `shadcn-ui`, `base-ui`, and `magicui` (all zero-auth). Optional `21st` MCP (`https://21st.dev/api/mcp`) can be added once you set a free key from `https://21st.dev/mcp` (or `npx @21st-dev/cli login`).
- **Agent rules & skills:** [`AGENTS.md`](AGENTS.md) is the single source of truth (referenced by [`CLAUDE.md`](CLAUDE.md)). Project-local anti-slop, design, component-selection, motion, and security skills live in `.agents/skills/` (mirrored in `.gemini/skills/`, indexed in `.agents/skills/README.md`).

## Local Development & Verification

```bash
npm install
npx tsc --noEmit && npm run lint && npm run build
npm run start
```
