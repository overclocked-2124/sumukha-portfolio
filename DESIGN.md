---
name: "The Event Horizon — Sumukha Upadhyaya Portfolio"
description: "Editorial scientific-monograph portfolio for Sumukha Upadhyaya (overclocked-2124). Cinematic, turbulent, precise. The live opening pairs an ivory and copper accretion disk against cold starlight with a stationary left column of Bricolage Grotesque and Plus Jakarta Sans. Use the existing 8px spacing rhythm and native scroll through the shadow to the catalogue. The white hole mirrors this at contact. Earlier ink studies below are historical."
dial:
  energy: 2
  rhythm: 3
  motion: 2
colors:
  paper-canvas: "#FAF9F6"
  sheet-surface: "#FFFFFF"
  recessed-well: "#F3F2EE"
  carbon-ink: "#111315"
  graphite-muted: "#525866"
  hairline-border: "#E4E6EB"
  signal-cobalt: "#1456D1"
  signal-cobalt-ink: "#FFFFFF"
  cobalt-wash: "#EEF4FF"
  dark-canvas: "#0E1012"
  dark-surface: "#15181C"
  dark-well: "#1B1F25"
  dark-ink: "#F2F4F7"
  dark-muted: "#949BA6"
  dark-border: "#23272F"
  dark-cobalt: "#5B93FF"
  dark-cobalt-ink: "#0E1012"
  dark-cobalt-wash: "#14233D"
typography:
  display:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 4vw, 3.25rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  label:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
rounded:
  md: "6px"
  xl: "12px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "40px"
  2xl: "64px"
  3xl: "96px"
container:
  maxWidth: "1280px"
  readingMeasure: "60ch"
  compactMeasure: "54ch"
components:
  header:
    height: "56px"
    surface: "{colors.paper-canvas}"
    borderBottom: "1px solid {colors.hairline-border}"
  button-primary:
    backgroundColor: "{colors.signal-cobalt}"
    textColor: "{colors.signal-cobalt-ink}"
    rounded: "{rounded.md}"
    padding: "6px 14px"
    minHeight: "36px"
  button-secondary:
    backgroundColor: "{colors.sheet-surface}"
    textColor: "{colors.carbon-ink}"
    border: "1px solid {colors.hairline-border}"
    rounded: "{rounded.md}"
    padding: "6px 12px"
    minHeight: "36px"
  plate-frame:
    backgroundColor: "{colors.sheet-surface}"
    border: "1px solid {colors.hairline-border}"
    rounded: "{rounded.xl}"
  ledger-row:
    borderTop: "1px solid {colors.hairline-border}"
    paddingY: "24px–32px"
---

# The Event Horizon

## Homepage direction

Cinematic, turbulent, precise. A recruiter should be able to go straight to a project, an article or the résumé. A reader who scrolls should see the universe get younger from one section to the next.

- Keep the stationary name and live black hole as the visual reference. Set chapter headings in a large editorial serif, project names in bold Bricolage Grotesque and prose in Plus Jakarta Sans. Reserve IBM Plex Mono for dates and measurements.
- Give each color a reading task. Near-white text carries the story, cool starlight blue distinguishes supporting details and warm copper identifies actions. Let the name of each project and a short concrete result lead into its technical notes.
- Treat the chapter heading like the title of an astronomy journal. Use a generous serif scale and short italic supporting phrases to set it apart from the engineering work beneath it.
- Size the catalogue around the prose. Aim for 18–20px on desktop and 17–18px on phones for project summaries, résumé bullets and article excerpts. Give featured introductions more space at 24–28px on desktop and 19–21px on phones. Let lengthy entries wrap into a single column before the measure becomes cramped.
- On the homepage, a fine mouse pointer takes the shape of a telescope focusing ring. Ice blue shifts to copper over controls. Preserve native text selection, touch behavior, keyboard focus and system cursors in forced colors.
- Give each spread one focal point. Pair a large project name with a short hook and a clear invitation to try the example. Open the demonstration and supporting evidence in place. Leave the bright part of the sky free of small text and controls. Keep attribution, sources and technical detail available without repeating years, labels or technology lists across each spread.
- Remove the generated illustration plates throughout the portfolio. Let the live sky carry the astronomical setting. In the catalogue, give each featured project one specific question a reader can explore with a keyboard, mouse or touch. Distinguish measured results from illustrative sequences. Keep the main finding visible before interaction.
- In compact lists, lead with the title and a single disclosure control. Engineering Notes open in place and retain a direct link for sharing inside each article. Expanding and closing an article must leave the final horizon aligned with the bottom of the notes.
- Use one recognizable spiral near the present. Let gas, stellar nurseries, clusters and first light give earlier eras their own silhouettes. Keep moving highlights away from body copy.
- Top navigation stays on the homepage. Projects, Writing, About and Résumé lead to `#projects`, `#writing`, `#overview` and `#experience`. The PDF remains an explicit action. Keep direct URLs for individual case studies and notes.
- The last rule of Engineering Notes opens directly onto the luminous horizon. Pull away once to reveal the white hole on the right and Contact on the left. Reverse with scroll. Honor pause and reduced motion.

## Earlier print studies and internal pages

The paper and engraving specifications below describe the original design. The live homepage direction above supersedes any conflicting motion, layout or visual guidance.

## Colors & Verified Contrast

Exact existing token set in `src/app/globals.css`, preserved without hue drift.

| Token Pair | Light Ratio | Dark Ratio | Role |
| --- | --- | --- | --- |
| `--ink` on `--canvas` | `17.69:1` | `17.30:1` | Primary headings and body prose |
| `--muted` on `--canvas` | `6.77:1` | `6.81:1` | Quiet metadata, dates, captions, secondary labels |
| `--accent` on `--canvas` | `6.08:1` | `6.41:1` | Interactive links, active tab/nav indicator, focus rings |
| `--ink` on `--surface` | `18.62:1` | `16.16:1` | Plate labels, table cells, code specimens |
| `--muted` on `--surface-subtle` | `6.36:1` | `5.91:1` | Stack tags, table headers, subtle input placeholder |
| `--accent-ink` on `--accent` | `6.40:1` | `6.41:1` | Primary CTA fill (`#FFFFFF` light, `#0E1012` dark) |
| `--accent` on `--accent-subtle` | `5.80:1` | `5.28:1` | Active route pill, subtle stage/role callout |

**Rules:**
- **Single-Accent Discipline:** Keep Signal Cobalt strictly for interactive links, primary CTAs (`Résumé`), active navigation/tab indicators, key data-series emphasis inside technical plates, and keyboard `:focus-visible` outlines.
- **Dark-CTA Ink Rule:** Filled dark-mode `#5B93FF` controls always carry deep `#0E1012` ink (`6.41:1`), never white.
- **Structural Rules vs. Strong Rules:** Delicate `1px` `--border` separates ledger rows and plate margins; `--ink` at low-to-medium weight (`currentColor`) draws booktabs rules, diagram axes, and hover underlines so graphic structure reads like fine copperplate ink.

## Typography

Loaded via `next/font/google` with `display: "swap"`, no font synthesis:
- **Display & Headings (`--font-display`):** `Bricolage Grotesque` (`500`, `600`, `700`), tracking `-0.02em` to `-0.03em`, tight unitless line-height (`1.05`–`1.25`), `text-wrap: balance`.
- **Body & Interface (`--font-sans`):** `Plus Jakarta Sans` (`400`, `500`, `600`, `700`), `1rem` base (`0.875rem`–`1rem` dense metadata prose), unitless `line-height: 1.6`, `text-wrap: pretty`.
- **Metadata, Metrics & Code (`--font-mono`):** `IBM Plex Mono` (`400`, `500`, `600`), `0.75rem`–`0.8125rem` (`tabular-nums` strictly on dates, numeric tables, counters, and metrics, never forced onto prose).

**Measure Rule:** Prose lines cap between `52ch` and `60ch` so rendered line length lands cleanly in the 60–75 character reading window even on wide `1280px+` screens. Inputs use `16px` (`text-base sm:text-sm`) on mobile to prevent iOS Safari zoom.

## Layout & Editorial Composition

- **Container:** Wide editorial canvas capped at **`1280px`** (`max-w-[1280px]`) with responsive gutters (`px-5 sm:px-8 lg:px-12`).
- **12-Column Asymmetric Print Grid (`>= 1024px`):**
  - Left quiet rail (`lg:col-span-3` or `lg:col-span-4`): dates, category, ownership attribution, sticky table of contents / section jump, figure metadata.
  - Right reading & evidence column (`lg:col-span-8` or `lg:col-span-9`): headlines, prose capped at `54ch–60ch`, booktabs evaluation tables, technical engraving plates, and source links.
- **Hairline Ledgers over Nested Cards:** Avoid wrapping every list or section inside a bordered white card box. Place entries directly on `--canvas` divided by single `1px` horizontal hairlines, using `--surface` intentionally for **engraving plates**, **booktabs tables**, and **code specimens**.
- **Header (`SiteHeader`):** Compact single-row sticky bar (`~56px`, opaque `--canvas`, `1px` bottom rule, zero blur). Left side carries a minimal engraved horizon mark (`16px` SVG, single `currentColor` arc + rule) paired with a short home link (`Home` on `/`, `Sumukha` on inner routes) so the massive hero full name is never repeated on home. Right side carries plain single-line links: `Projects`, `Writing`, `About`, `Résumé` (external PDF), and `ThemeToggle`. On mobile (`< 640px`), the top bar keeps Home, `Résumé`, and `ThemeToggle` above a crisp 3-column single-row nav strip (`Projects`, `Writing`, `About`) with `>= 40px` tap targets.
- **Footer (`SiteFooter`):** Full-width hairline-ruled editorial colophon carrying email (direct `mailto:` + compact click-to-copy control), verified profile links (`GitHub`, `LinkedIn`, `Kaggle`, `LeetCode`), `Updated` stamp, and `Source` link.

## Technical Engraving Plates (Signature Element)

Inner routes carry the *Principia* motif strictly where a figure explains a real engineering decision or measured result from `src/data/profile.ts`:
- **Style:** Monochrome `currentColor` linework (`1px`–`1.25px` strokes, crisp orthogonal rules, subtle parallel hatching or hollow/solid markers for contrast without rainbow fills) with **Signal Cobalt** used solely to highlight the adaptive series or primary commit/fault path.
- **Captions & Truthfulness:** Every plate sits inside a `<figure>` with an explicit `<figcaption>` naming the data source, simulation caveat (for ChipCheck), or scope boundary (for VeloCell / Overwatch / Git-DSA). Zero invented numbers, zero decorative dots, zero fake scientific coordinates.
- **Implemented Plates:**
  1. `ChipCheckDiscoveryPlate`: Exact 30/50-episode discovery rates for `B1a`, `B1b`, `B1w`, and the negative `B2` cliff-reset finding (`p=0.004`).
  2. `VeloCellSequencePlate`: Write-First `@Transactional` PostgreSQL commit + UUID idempotency boundary before bounded Kotlin coroutine fan-out, alongside off-stream unary `GetRoomHistory`.
  3. `OverwatchPtracePlate`: 4-stage Linux userspace `ptrace` loop (`tracer`, `decoder`, `memory`, `enforcer`), x86_64 System V ABI register strip, and `PTRACE_PEEKDATA` memory boundary.
  4. `GitDsaMemoryPlate`: 4-structure C99 memory map (Singly Linked List, djb2 Hash Table, LIFO Stack, N-ary Tree) with documented complexities.
  5. `HorizonMark` / `Horizon404Plate`: Minimal geometric horizon arc echoing the homepage black hole motif as the compact site mark and calm `HTTP 404` plate.

## Shapes, Elevation & Motion

- **Radius Scale:** Strictly `rounded-md` (`6px`) for buttons, tabs, tags, inputs, and `rounded-xl` (`12px`) for technical plate frames, booktabs table wrappers, and code specimens.
- **Elevation:** Flat print plane (`box-shadow: none`). Separation uses whitespace, hairline `1px` rules, and controlled `--canvas` → `--surface` → `--surface-subtle` steps.
- **Interaction & Motion:**
  - Interactive controls transition only explicit properties (`background-color, border-color, color, transform, opacity`) over `150ms ease-out`; pressed buttons scale to `0.96` (`:not(:disabled):active`).
  - Subtle page entrance (`editorialEnter`, `<= 280ms`, `cubic-bezier(0.16, 1, 0.3, 1)`) strictly wrapped in `@media (prefers-reduced-motion: no-preference)` with instant rest state under `prefers-reduced-motion: reduce`.
  - Enabled interactive elements receive `cursor: pointer` in the base CSS layer; disabled elements receive `cursor: not-allowed`.
  - Homepage scroll descent (owned separately) uses native scrolling only with reduced-motion fallback.

## Homepage Inner Universe (Celestial Atlas Chapter)

Below the black-hole descent on `/`, `HomeCatalogue` sits inside the event horizon as a **scroll-through deep-space celestial atlas chapter in both light and dark site modes**, wrapped by `InnerUniverse` (scrolling starfield, subtle galaxies, and a white-hole exit).

- **Local Dark Scope (No Theme Persistence Mutation):** `HomeCatalogue` applies `className="dark"` and overrides semantic CSS custom properties (`--canvas`, `--surface`, `--ink`, `--muted`, `--border`, `--accent`, and matching `--color-*` aliases) locally on its root container. Site-wide theme state, header, inner routes, and user persistence stay untouched.
- **Transparent & Feathered Washes (No Opaque Black Void):** The catalogue root is `background-color: transparent`. Each chapter applies a subtle vertically feathered graphite or warm-umber wash (`rgba(16, 15, 14, 0.46)`, `rgba(26, 20, 15, 0.38)`, `rgba(15, 17, 20, 0.40)`, dissolving to `transparent` at top and bottom) so stars and galaxies drift visibly behind typography with zero `backdrop-blur` and zero boxed card walls.
- **Scoped Deep-Space Palette & Verified Contrast:**

| Token Pair | On Space `#070709` | On Graphite `#141311` | On Warm Wash `#1C1611` | On Bright Galaxy `#2E2924` | Role |
| --- | --- | --- | --- | --- | --- |
| `--atlas-ink` `#F2EFEA` | `17.55:1` | `16.19:1` | `15.62:1` | `12.55:1` | Primary headings, outcomes, body prose |
| `--atlas-muted` `#B9B2A6` | `9.57:1` | `8.83:1` | `8.52:1` | `6.84:1` | Captions, dates, summaries, stack notes |
| `--atlas-faint` `#9A9287` | `6.55:1` | `6.04:1` | `5.83:1` | `4.69:1` | Secondary plate index numerals |
| `--atlas-amber` `#F0B46C` | `10.97:1` | `10.12:1` | `9.77:1` | `7.85:1` | Chapter kickers, etched rules, active tabs, CTAs |
| `--atlas-amber-ink` `#0E0C0A` on `#F0B46C` | `10.64:1` | `10.64:1` | `10.64:1` | `10.64:1` | Text on filled amber `Resume PDF` button |

- **Etched Horizon Rules:** Opening, inter-chapter, and exit dividers use paired `1px` warm amber (`rgba(240, 180, 108, 0.36)`) and hairline ivory rules echoing the black hole accretion rim rather than thick card borders or neon glows.
- **Observatory Plates (8 Unique Monochrome Engravings, One Use Each):** Rendered via `ObservatoryPlate` (512×512 WebP, `mix-blend-mode: screen` inverted copperplate inside the local `.dark` scope with a restrained `6–8%` warm radial halo behind each stage):
  - Featured alternating spreads: `chip` (`ChipCheck`), `network` (`VeloCell`), `lens` (`Overwatch`), `bootkit` (`RVCE-Coding-Bootkit`).
  - Editorial margin plates: `telescope` (`#overview`), `dish` (`#experience`), `moon` (`#writing` featured talk), `journal` (`#writing` engineering notes header).
- **All 10 Systems Inline:** The 4 featured spreads render full `SpecInspector` tabs (`Problem`, `Architecture & Trade-off`, `Eval / Result`, `Limits`) in initial SSR HTML. Immediately beneath them inside `#projects`, `Additional Systems` lists the remaining 6 builds as accessible native `<details>`/`<summary>` hairline ledger rows showing title, year, category, and outcome summary at rest, expanding inline to reveal all 4 spec dimensions, stack, case-study link, demo, and source.

## Anti-Patterns (Zero-Tolerance)

- No em dashes (`—`) in agent-written UI copy (use commas, colons, periods, middle dots, or parentheses).
- No Inter, Roboto, Space Grotesk, purple/indigo/violet gradients, gradient text, neon glows, `backdrop-blur`, floating orbs, decorative dot grids, fake terminal headers, `//` prefixes, `01 / 02 / 03` sequence numbers, emojis, or `transition-all`.
- No nested bordered cards inside bordered cards, no rainbow tech badges, no fabricated metrics, and no hidden team/fork attribution.
- No white text on dark-mode `#5B93FF` fills.

## Accessibility & Performance Floor

- WCAG 2.2 AA contrast across light and dark themes, verified numerically above.
- Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<article>`, `<figure>`, `<footer>`), skip link to `#main-content`, single `<h1>` per page, descending heading outline.
- Visible `2px` `:focus-visible` outlines (`--accent`), `scroll-padding-block-start: 5rem` for sticky header clearance.
- `SpecInspector` emits all tab panel copy in initial SSR HTML (native `hidden` via Base UI `keepMounted`).
- Full keyboard navigation on tabs, filters, links, and theme toggle; `role="status"` live regions on filter counts and copy/theme feedback.
- Reflows cleanly at `320px`, `390px`, `768px`, `1280px`, `1440px`, and `1920px` with zero horizontal overflow.

## Verification Decisions (R-31 Rationale)

- **Why warm paper + carbon + single cobalt?** Preserves brand continuity with the existing verified palette and reads like physical drafting stock paired with carbon darkroom plates.
- **Why 1280px wide asymmetric 12-column grids?** Eliminates narrow center-tunnel dashboard feel while keeping reading measure at `54ch–60ch` and placing metadata in quiet left margins.
- **Why hairline ledgers instead of card boxes?** Matches *Principia* print discipline, reduces visual noise across 10-project and 5-note archives, and lets real technical plates carry focal weight.
- **Why inline monochrome SVG plates?** Delivers razor-sharp vector engraving in both light and dark modes with zero network fetches, zero CLS, exact data fidelity from `profile.ts`, and instant SSR rendering.
