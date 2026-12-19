# AGENTS.md — Portfolio Design & Engineering Rules (Sumukha Upadhyaya)

## 1. Aesthetic Direction & Anti-Slop Mandate
Build a distinctive, editorial-systems engineering portfolio inspired by typographic restraint paired with crisp hairline-grid discipline. Every visual choice must serve fast 10–60s scannability for technical recruiters and engineering managers, as well as clean semantic parsing by automated tools.

### Zero-Tolerance Banned Patterns
- **Fonts:** Never use Inter, Roboto, Arial, system default sans as the display font, or Space Grotesk.
- **Colors:** Never use purple, indigo, or violet gradients (`from-indigo-*`, `from-purple-*`, `from-violet-*`), gradient text (`bg-clip-text`), glowing neon drop shadows, rainbow tech badges, or "cream + terracotta" palettes.
- **Surfaces & Effects:** Never use glassmorphism (`backdrop-blur`), floating blobs, particle backgrounds, WebGL/3D scenes on landing pages, custom cursors, or scroll hijacking.
- **Layout & Copy:** Never use centered 3-card SaaS feature grids, skill progress bars (e.g., `"Python 90%"`), decorative all-caps eyebrows above every heading, `//` prefixes, fake `01 / 02 / 03` sequence markers, single-word italic/colored headline accents, emoji icons, or buzzword clichés.

## 2. Design Tokens (Single Source of Truth in `src/app/globals.css`)
High-contrast warm technical-paper light theme paired with a carbon dark theme toggled without FOUC:
- Light: `--canvas: #FAF9F6`, `--surface: #FFFFFF`, `--surface-subtle: #F3F2EE`, `--ink: #111315`, `--muted: #525866`, `--border: #E4E6EB`, `--accent: #1456D1`, `--accent-ink: #FFFFFF`, `--accent-subtle: #EEF4FF`.
- Dark: `--canvas: #0E1012`, `--surface: #15181C`, `--surface-subtle: #1B1F25`, `--ink: #F2F4F7`, `--muted: #949BA6`, `--border: #23272F`, `--accent: #5B93FF`, `--accent-ink: #0E1012`, `--accent-subtle: #14233D`.

### Typography (`next/font/google`, `display: "swap"`)
- **Display / Headings (`--font-display`):** `Bricolage Grotesque` (tight tracking `-0.03em`, crisp weight separation).
- **Body (`--font-sans`):** `Plus Jakarta Sans` (`15px–16px` base, `leading-relaxed`, `max-w-[65ch]`).
- **Metadata / Metrics / Code (`--font-mono`):** `IBM Plex Mono` (`12px–13px`, `tabular-nums` strictly for dates, latency/eval benchmarks, star counts, and code).

### Icons, Borders, & Motion
- **Icons:** `lucide-react` only, `strokeWidth={1.5}`, monochrome `currentColor`. Zero emojis in UI.
- **Radii & Borders:** Strictly two radius tokens (`rounded-md` / `6px` for buttons and tags, `rounded-xl` / `12px` for containers) with hairline `1px` borders; zero heavy blurred or hard offset shadows.
- **Motion:** One coordinated CSS entrance animation (`<= 300ms`, `ease-out`) gated behind `@media (prefers-reduced-motion: no-preference)`. Zero `animate-bounce`, zero `animate-pulse`, zero `transition-all`.

## 3. Performance, Accessibility & Truth Budgets
- **Core Web Vitals:** Target LCP `<= 1.5s`, INP `<= 100ms`, CLS `= 0.00`.
- **RSC Boundary:** Keep pages, layouts, hero, experience, credibility strip, and markdown/case-study renderers as React Server Components. Constrain `'use client'` strictly to small interactive leaves (`CopyEmailButton`, `ThemeToggle`, `LiveIstClock`, `ScrollSpyNav`, `SpecInspector`, `ProjectsFilter`, `WritingFilter`).
- **Accessibility (WCAG 2.2 AA):** `>= 4.5:1` normal text contrast, `>= 3:1` large text/UI contrast, visible `2px` `:focus-visible` outlines, semantic landmarks (`<header>`, `<nav>`, `<main>`, `<article>`, `<footer>`), full keyboard support.
- **Zero Hallucination & Attribution:** Centralize all verified data in `src/data/profile.ts`. Never invent metrics, job dates, company-wide claims, or hide team/fork ownership. Use `target="_blank" rel="noopener noreferrer"` on all external links.

## 4. Mandatory Component Libraries & MCP-First Policy
Do NOT hand-roll accessible primitives, dialogs, tabs, popovers, dropdowns, menus, selects, accordions, tooltips, command palettes, or custom variant engines from raw `<div>` / `<button>` elements. Reuse defined library components and adapt their styles to the tokens in `src/app/globals.css`.

### Configured Stack & Registries (`components.json`, style: `base-nova`)
- **Primary primitives:** `shadcn` (`base-nova` backed by `@base-ui/react`), `class-variance-authority`, `clsx`, and `tailwind-merge` via `src/lib/utils.ts`. Keep installed primitives in `src/components/ui/`.
- **Configured registries (verified against `ui.shadcn.com/r/registries.json`):**
  - `@coss` (`https://coss.com/ui/r/{name}.json`) — Base UI–native components matching `base-nova` (default choice after core `@shadcn`).
  - `@kibo-ui` (`https://www.kibo-ui.com/r/{name}.json`) — Composable, accessible UI primitives.
  - `@reui` (`https://reui.io/r/{style}/{name}.json`) — Production shadcn components and primitives.
  - `@diceui` (`https://diceui.com/r/{style}/{name}.json`) — Accessible interactive primitives.
  - `@motion-primitives` (`https://motion-primitives.com/c/{name}.json`) — Restrained motion components (use only when motion serves orientation/feedback).
  - `@svgl` (`https://svgl.app/r/{name}.json`) — Clean SVG brand logos.
  - `@magicui` (`https://magicui.design/r/{name}`) & `@aceternity` (`https://ui.aceternity.com/registry/{name}.json`) — **Use sparingly**: never import glowing beams, particle fields, neon borders, floating orbs, or 3D/gradient slop that violates Section 1.
- **How to add components:** Check installed components in `src/components/ui/` first. Otherwise query the MCP server (`shadcn`, `shadcn-ui`, `base-ui`, or `magicui`) or run `npx shadcn@latest add <item>` / `@coss/<item>`, then restyle strictly with our CSS variables (`--canvas`, `--surface`, `--ink`, `--muted`, `--border`, `--accent`).

### Project MCP Servers (`.mcp.json` & T3 Code project config)
- `shadcn`: `npx -y shadcn@latest mcp` (reads `components.json` and all registries above; zero auth).
- `shadcn-ui`: `npx -y @sherifbutt/shadcn-ui-mcp-server` (component source, demos, blocks; zero auth).
- `base-ui`: `npx -y @polvallverdu/base-ui-mcp` (Base UI docs and primitive APIs; zero auth).
- `magicui`: `npx -y @magicuidesign/mcp` (Magic UI registry search; zero auth, apply Section 1 restraint).
- Optional `21st` (`https://21st.dev/api/mcp`): Requires a free API key from `https://21st.dev/mcp` (or `npx @21st-dev/cli login`) before enabling so unauthenticated clients do not hit HTTP 401. Never commit API keys to `.mcp.json`.

## 5. Required Anti-Slop Skills Workflow (`.agents/skills/`)
Before creating, redesigning, or polishing UI, read the relevant `SKILL.md` files in `.agents/skills/` (mirrored in `.gemini/skills/`). Full provenance is documented in `.agents/skills/README.md`.

1. **System & Library First:** Read `src/app/globals.css`, `DESIGN.md`, and `components.json`. Use `pick-ui-library` and `ui-ux-pro-max` to select real components/patterns instead of inventing ad-hoc UI.
2. **One Art Director per Task:** Pick **one** of `frontend-design`, `design-taste-frontend`, or `minimalist-ui` (do not stack competing style directors on the same page). For this portfolio, `minimalist-ui` aligns best with the existing Editorial Systems aesthetic.
3. **Anti-Slop Gate:** Cross-check against `antislop` / `antislop-ui` (`miqdadbadjuber/anti-slop`), `anti-ui-slop` (UIZZE), `unslop`, and `impeccable` (`.codex/hooks.json` and `.gemini/settings.json` run `impeccable` hooks automatically).
4. **Hard Polish & Verification:** Before finishing substantive UI work, check with `better-interface`, `better-typography`, `better-layout`, `better-accessibility`, `better-colors`, `better-ui`, `web-design-guidelines`, and `vercel-react-best-practices` / `vercel-composition-patterns`. Verify `npx tsc --noEmit`, `npm run lint`, and `npm run build`, and visually inspect desktop (`1440px`) and mobile (`390px`) viewports (including dark mode and reduced motion) when UI layout changes.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
