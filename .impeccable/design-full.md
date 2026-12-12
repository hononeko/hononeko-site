---
name: hononeko
description: Tabby orange and spruce green field-manual design system for hononeko's open-source homelab showcase and API documentation.
colors:
  tabby: "#e07a2c"
  tabby-deep: "#a84b18"
  tabby-soft: "#f4a259"
  tabby-dark-accent: "#f08a3c"
  pine: "#1f4d3a"
  pine-deep: "#12301f"
  pine-near: "#2a5a43"
  pine-mist: "#8fb09c"
  stone: "#f5f7f5"
  surface: "#ffffff"
  surface-tinted: "#e9eee9"
  ink: "#16302a"
  ink-muted: "#4d6359"
  border-light: "#d6dcd6"
  night-bg: "#030705"
  night-surface: "#08130d"
  night-surface-2: "#112019"
  night-text: "#e7ebe4"
  night-muted: "#a9bbaf"
  night-border: "#1e3026"
  sky-bottom-light: "#fce3c2"
  sun-light: "#fff1dc"
  sky-top-dark: "#3b2a22"
  sky-bottom-dark: "#7a4a2a"
  code-bg: "#112019"
  code-text: "#e7ebe4"
  method-get-bg: "#e1ede6"
  method-get-fg: "#14402e"
  method-post-bg: "#fae4ce"
  method-post-fg: "#8c3c10"
  method-put-bg: "#e2ecf4"
  method-put-fg: "#1b496b"
  method-patch-bg: "#f3ead4"
  method-patch-fg: "#6b4a0d"
  method-delete-bg: "#f7e1df"
  method-delete-fg: "#8c241c"
typography:
  brand:
    fontFamily: "Josefin Sans, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"
    fontSize: "clamp(3.1rem, 8.4vw, 5.1rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.01em"
  display:
    fontFamily: "Montserrat, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"
    fontSize: "clamp(2.6rem, 7vw, 4.25rem)"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Montserrat, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"
    fontSize: "clamp(1.6rem, 3.5vw, 2.1rem)"
    fontWeight: 750
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Montserrat, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"
    fontSize: "1.15rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  body:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0em"
  label:
    fontFamily: "Montserrat, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"
    fontSize: "0.78rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.06em"
  mono:
    fontFamily: "ui-monospace, 'JetBrains Mono', 'SF Mono', 'Cascadia Code', Menlo, Consolas, monospace"
    fontSize: "0.9rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
rounded:
  xs: "5px"
  sm: "6px"
  md: "8px"
  input: "10px"
  code: "12px"
  card: "14px"
  pill: "999px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "16px"
  lg: "24px"
  xl: "36px"
  page: "1080px"
  page-wide: "1280px"
components:
  button-primary:
    backgroundColor: "{colors.pine}"
    textColor: "{colors.surface}"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    padding: "12px 20px"
  button-primary-hover:
    backgroundColor: "{colors.pine-deep}"
    textColor: "{colors.surface}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "12px 20px"
  button-copy:
    backgroundColor: "rgb(255 255 255 / 8%)"
    textColor: "{colors.code-text}"
    rounded: "{rounded.md}"
    padding: "10px 14px"
  card-default:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "22px 22px 18px"
  input-search:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.input}"
    padding: "9px 14px"
    height: "42px"
  chip-filter:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.mono}"
    rounded: "{rounded.md}"
    padding: "6px 11px"
    height: "36px"
  chip-filter-active:
    backgroundColor: "{colors.pine}"
    textColor: "{colors.surface}"
  badge-method-get:
    backgroundColor: "{colors.method-get-bg}"
    textColor: "{colors.method-get-fg}"
    typography: "{typography.mono}"
    rounded: "{rounded.sm}"
    padding: "4px 8px"
  code-terminal:
    backgroundColor: "{colors.code-bg}"
    textColor: "{colors.code-text}"
    typography: "{typography.mono}"
    rounded: "{rounded.card}"
    padding: "20px 22px"
  ledger-row:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    padding: "11px 14px"
  comparison-table:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "12px 16px"
  faq-disclosure:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "18px 22px"
---

# Design System: hononeko

## Overview

**Creative North Star: "The Dusk-and-Spruce Field Manual"**

`hononeko` pairs the warmth of an orange tabby at sunset with the calm utility of a forest ranger's technical notebook. Every page opens with a dusk sky gradient, a low sun disc, and three silhouetted spruce ridges before stepping onto clean stone-tinted paper (or deep pine night in dark mode). The visual tone is direct, factual, and zero-bloat: real terminal commands, verifiable screenshots, and dense technical ledgers take center stage without marketing chrome or third-party frameworks.

Across the hub, tool landing pages, and API reference surfaces, structure is carried by pine green (`--pine`, `--pine-deep`) while tabby orange (`--tabby`, `--tabby-deep`, `--tabby-soft`) is reserved for focus, selection, active highlights, and semantic emphasis. Dark spruce terminal surfaces (`--code-bg`) anchor shell commands, curl examples, and code blocks across both light and dark themes so technical snippets stay immediately recognizable.

**Key Characteristics:**
- Warm dusk-to-spruce masthead with three layered ridge silhouettes on every page.
- Single shared stylesheet (`public/_shared/theme.css`) with strict light and dark token parity and zero inline styles.
- Geometric brand lettering (Josefin Sans) and sturdy display headings (Montserrat) paired with native system prose and monospace technical telemetry.
- Crisp tonal layering and pine-ruled ledgers for dense reference surfaces like the Miru REST API directory.
- Accessible by default: 3px tabby focus outlines, 44px touch targets on primary interactive links/buttons, 320px responsive support, and `prefers-reduced-motion` fallbacks.

## Colors

A nature-grounded palette of tabby orange accents over deep spruce pine structure and pale stone surfaces, mirrored into a nocturnal forest dark mode.

### Primary
- **Tabby Orange** (`#e07a2c` / `--tabby`, dark accent `#f08a3c`): Primary brand accent used for focus rings, text selection tint, diamond feature markers, active hover borders, and benchmark highlight bars.
- **Deep Tabby** (`#a84b18` / `--tabby-deep`, dark link `#f4a259`): Accessible inline link color, required-field asterisks, numbered auth-step counters, and benchmark headline figures.
- **Soft Tabby** (`#f4a259` / `--tabby-soft`): Light-mode dusk sky top, dark-mode primary button hover, terminal `$ ` prompt prefix, copied-button confirmation fill, and footer link color.

### Secondary
- **Spruce Pine** (`#1f4d3a` / `--pine`): Structural accent used for light-mode primary CTA buttons, active API filter pills, and the 2px top rules anchoring API guide bands and endpoint ledgers.
- **Deep Pine** (`#12301f` / `--pine-deep`): Forest-floor footer background, light-mode primary button hover, and the 2px/4px ring separating the circular logo from the orange sky.
- **Near Pine** (`#2a5a43` / `--ridge-near`) & **Pine Mist** (`#8fb09c` / `--pine-mist`): Mid-ground and distant spruce ridges, muted terminal comments (`--code-muted`), comparison benchmark bars, and soft tag-pill tints.

### Tertiary (Semantic API & Status Badges)
Used strictly for HTTP method chips, access-tier badges, and HTTP status codes on API documentation surfaces, each paired with a dark-mode surface/foreground counterpart:
- **GET / 2xx Success** (`#e1ede6` bg / `#14402e` fg; dark `#163326` / `#9cd4b5`): Safe read operations and `2xx` status badges.
- **POST / 4xx Client Error / Admin Tier** (`#fae4ce` bg / `#8c3c10` fg; dark `#3b2210` / `#f4b276`): Mutating create operations, `4xx` errors, and Admin-only access badges.
- **PUT / 3xx Redirect** (`#e2ecf4` bg / `#1b496b` fg; dark `#162a3a` / `#9ac6e8`): Full-replacement operations and `3xx` redirect codes.
- **PATCH / Leader-Only Tier** (`#f3ead4` bg / `#6b4a0d` fg; dark `#332912` / `#e8c97d`): Partial-update operations and PostgreSQL HA leader-only badges.
- **DELETE / 5xx Server Error** (`#f7e1df` bg / `#8c241c` fg; dark `#3a1917` / `#f2a19b`): Destructive operations and `5xx` error codes.

### Neutral
- **Stone Canvas** (`#f5f7f5` / `--bg`, dark `#030705`): Page background and foreground spruce ridge mask fill.
- **Paper Surface** (`#ffffff` / `--surface`, dark `#08130d`): Cards, API search inputs, endpoint ledger rows, and mobile drawer panels.
- **Tinted Surface** (`#e9eee9` / `--surface-2`, dark `#112019`): Inline `<code>` chips, hover/active states for rail links and endpoint rows, and benchmark bar tracks.
- **Spruce Ink** (`#16302a` / `--text`, dark `#e7ebe4`): Primary body copy, headings, and hero text.
- **Sage Muted** (`#4d6359` / `--muted`, dark `#a9bbaf`): Secondary prose, section descriptions, metadata counts, and table headers.
- **Stone Border** (`#d6dcd6` / `--border`, dark `#1e3026`): 1px structural borders on cards, tables, ledgers, inputs, and dividers.
- **Dark Spruce Terminal** (`#112019` / `--code-bg`, text `#e7ebe4`): Persistent dark terminal surface for install bars, `<pre class="term">` blocks, and API cURL examples in both light and dark modes.

### Named Rules
**The One-Theme Rule.** Every color lives as a CSS custom property on `:root` in `public/_shared/theme.css` with matching overrides in both `@media (prefers-color-scheme: dark)` and `:root[data-theme="dark"]`. Individual pages never declare local colors.
**The Tabby-on-Pine Rule.** Pine green carries structure and primary light-mode actions; tabby orange is reserved for focus, links, active accents, and dark-mode primary buttons so its warmth never dilutes.

## Typography

**Display Font:** Montserrat (self-hosted variable WOFF2, fallback system sans-serif)
**Brand Font:** Josefin Sans (self-hosted variable WOFF2, fallback system sans-serif)
**Body Font:** System UI sans-serif (`system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", sans-serif`)
**Label/Mono Font:** System monospace (`ui-monospace, "JetBrains Mono", "SF Mono", "Cascadia Code", Menlo, Consolas, monospace`)

**Character:** Geometric, friendly brand lettering (Josefin Sans) and bold, sturdy editorial headings (Montserrat) frame fast-loading system prose and crisp monospace technical data.

### Hierarchy
- **Brand** (Josefin Sans, 700, `clamp(3.1rem, 8.4vw, 5.1rem)` landing / `clamp(2.35rem, 5.2vw, 3.4rem)` docs / `1.35rem` nav, line-height `1`): Exclusively for the `hononeko` brand mark and the primary hero `<h1 class="app-name">`. Padded down (`padding-top: 0.16em–0.2em`) to compensate for Josefin Sans's high-sitting lowercase metrics.
- **Display** (Montserrat, 800, `clamp(2.6rem, 7vw, 4.25rem)`, line-height `1.15`, tracking `-0.01em`): Standard `<h1>` headlines and benchmark hero figures (`clamp(2rem, 3.6vw, 2.5rem)`).
- **Headline** (Montserrat, 750, `clamp(1.6rem, 3.5vw, 2.1rem)` landing / `clamp(1.35rem, 2.2vw, 1.65rem)` docs, line-height `1.15`): Major section titles (`<h2>`), balanced with `text-wrap: balance`.
- **Title** (Montserrat, 700, `1.15rem`–`1.75rem`, line-height `1.15`): Card headings, project titles, and API domain group headings (`1.18rem`).
- **Body** (System UI, 400, `1.0625rem` / 17px base, line-height `1.65`): Main prose, ledes (`clamp(1.1rem, 2.2vw, 1.3rem)`, max `60ch`), guide paragraphs (`0.96rem`, max `68ch`–`72ch`), and muted follow-up notes (`0.92rem`, max `70ch`). Uses `text-wrap: pretty`.
- **Label** (Montserrat, 700, `0.72rem`–`0.8rem`, uppercase, tracking `0.04em`–`0.06em`): Rail group headings, endpoint specification subheadings (`<h4>`), and API table column headers.
- **Mono** (System monospace, 400/600/700, `0.72rem`–`0.95rem`, `tabular-nums` for counts/metrics): Terminal commands, inline code (`overflow-wrap: anywhere` outside `<pre>` so long paths and env vars wrap inside cards), endpoint paths, HTTP method/status badges, parameter types, and benchmark metrics.

### Named Rules
**The Brand-Face Reserve Rule.** Josefin Sans is used only for the `hononeko` wordmark and hero app names (`.app-name`); every other heading uses Montserrat and body copy stays in the native system font stack.
**The Tabular Telemetry Rule.** All counts, benchmark numbers, HTTP status codes, and step indexes use monospace or `font-variant-numeric: tabular-nums` so columns align cleanly.

## Layout

Two centered container widths govern the system: a standard showcase container (`--page: 1080px`) for the hub and tool landing pages, and a wide documentation container (`--page-wide: 1280px`) for dense reference surfaces, both inset by `16px` per side (`width: min(var(--page), 100% - 32px)`).

- **Landing & guide rhythm:** Full-bleed dusk-sky hero (`padding-bottom: clamp(148px, 18vw, 200px)`) with overlapping top screenshot (`margin-top: clamp(-64px, -4vw, -24px)`), followed by generous vertical bands (`padding-block: clamp(40px, 7vw, 80px)`), responsive 3-up auto-fit card grids (`minmax(min(100%, 290px), 1fr)`, `18px` gap), and wider 2-up config grids (`minmax(min(100%, 420px), 1fr)`) for cards containing YAML snippets or tables.
- **Documentation shell:** Compact dusk masthead (`padding-bottom: clamp(92px, 11vw, 132px)`) opening into a two-column reading grid (`248px minmax(0, 1fr)`, gap `clamp(24px, 3.5vw, 44px)`). The left rail sticks at `top: 20px` with independent scroll (`max-height: calc(100vh - 40px)`) and a `1px` right border; the main column pairs a two-column guide band (`1.15fr 1fr`) above a sticky filter toolbar (`top: 0`) and pine-ruled endpoint ledgers.
- **Responsive breakpoints:**
  - `<= 1020px`: API shell collapses to one column; sticky rail becomes a collapsible `<details>` disclosure box ("Jump to section"); guide band and endpoint drawers stack vertically.
  - `<= 820px`: Hub project cards collapse from 2-column split to single column.
  - `<= 760px`: Docs masthead and ridges tighten (`60px` ridge height); filter toolbar unsticks; endpoint ledger headers reflow from 4 columns to 2 columns with summary and badges wrapping full-width.
  - `<= 600px`: Navbar brand text visually hides (kept for screen readers) to preserve link breathing room.
  - `<= 560px`: Mobile PWA screenshot pair stacks into a single column (`320px` max).

## Elevation & Depth

`hononeko` uses a **hybrid tonal-and-ambient depth model**. Structural hierarchy is established first through surface contrast (`--bg` -> `--surface` -> `--surface-2` -> `--code-bg`) and crisp `1px` stone borders (`--border`), reinforced on standalone cards, screenshots, and terminal blocks by a soft pine-tinted elevation shadow (`--shadow`). Dense reference containers—such as the API endpoint ledger, filter controls, and inline code blocks—remain flat and border-ruled so high information density stays calm.

### Shadow Vocabulary
- **Card & Surface Lift** (`box-shadow: 0 1px 2px rgb(18 48 31 / 6%), 0 8px 24px rgb(18 48 31 / 8%)` light; `0 1px 2px rgb(0 0 0 / 30%), 0 8px 24px rgb(0 0 0 / 25%)` dark): Used on standalone cards, stat tiles, screenshot frames, install bars, and standalone terminal blocks.
- **Logo Ring & Hub Emblem** (`box-shadow: 0 0 0 2px var(--pine-deep)` in nav; `0 0 0 4px var(--pine-deep), 0 12px 28px rgb(18 48 31 / 30%)` on hub hero): Crisp pine outline separating the circular tabby artwork from the warm dusk sky.

### Named Rules
**The Flat-Ledger Rule.** Standalone marketing cards and screenshots carry `--shadow`, while dense reference tables, API ledgers, filter pills, and nested drawer code blocks stay flat with `1px` borders and `2px` pine top rules.
**The Calm-Motion Rule.** Interactive lift is subtle (`translateY(-1px)` on buttons, `-3px` on hub project cards, `0.15s ease`) and disabled completely under `prefers-reduced-motion: reduce`.

## Shapes

The form language balances soft, approachable rounded rectangles (`14px` cards, `12px` code containers, `10px` inputs, `8px` compact controls, `6px` method/code chips) with full-pill interactive CTAs and navigation highlights (`999px`). Three recurring geometric motifs unify the brand:

- **Spruce Ridge Horizon:** Three tiled SVG ridge masks (`ridge-far.svg`, `ridge-near.svg`, `ridge-front.svg`) layered over a circular dusk sun (`border-radius: 50%`) along the bottom of every header.
- **Pine-Ringed Circular Mark:** The tabby logo always sits inside a `50%` circle framed by a solid `--pine-deep` ring.
- **Rotated Tabby Diamond:** Feature card headings (`<h3>`) are punctuated by a `10px × 10px` tabby-orange square (`border-radius: 3px`) rotated `45deg`.

## Components

### Buttons
Confident pill CTAs for navigation and external actions, paired with compact rectangular utility buttons inside dark code surfaces.
- **Shape:** Full pill (`999px`) for primary and ghost buttons; softly rounded (`8px`) for copy and agent-prompt buttons.
- **Primary:** Pine fill (`--btn-bg`: `#1f4d3a` light / `#f08a3c` dark) with crisp contrast text (`--btn-text`: `#ffffff` light / `#1a0e05` dark), `12px 20px` padding, `700` weight.
- **Hover / Focus:** Transitions `0.15s ease` to `--btn-bg-hover` (`#12301f` light / `#f4a259` dark) with `-1px` vertical lift; `3px solid var(--accent)` focus ring with `3px` offset.
- **Ghost:** Transparent fill with `2px solid currentColor` border and subtle translucent hover (`--btn-ghost-hover`).
- **Copy Action:** `min-height: 44px` (`32px` for `.copy-sm` inside dense code bars), subtle translucent surface (`rgb(255 255 255 / 8%)`) over `--code-bg`, flipping to `--tabby-soft` with dark text on `[data-copied]`.

### Chips, Filter Pills & Badges
Monospace-forward micro-controls and status indicators built for fast scanning.
- **Filter Pills:** `8px` radius, `36px` min-height, `6px 11px` padding, `1px solid var(--border)` on `--surface` (`0.78rem` monospace `600`). Selected state (`aria-pressed="true"`) switches to `--pine` fill with high-contrast white text.
- **HTTP Method & Status Badges:** `6px` (`5px` for status codes) radius, bold `0.74rem` monospace, paired semantic background/foreground tokens (`--method-get-*`, `--method-post-*`, `--method-put-*`, `--method-patch-*`, `--method-delete-*`).
- **Auth Tier & Topic Tags:** Full-pill (`999px`) chips. Topic tags use a 30% `--pine-mist` tint with `--tag-text`; auth badges use `--surface-2` (Public/Auth), `--method-post-*` (Admin), and `--method-patch-*` (Leader).

### Cards / Containers
Clean, border-framed surfaces that let copy, metrics, or screenshots lead.
- **Corner Style:** `14px` (`--radius`); nested media and inner frames step down to `10px` (`calc(var(--radius) - 4px)`).
- **Background:** `--surface` (`#ffffff` light / `#08130d` dark).
- **Shadow Strategy:** Standard `--shadow`; hub project cards lift `-3px` and shift border to `--accent` on hover or keyboard focus.
- **Border:** `1px solid var(--border)`.
- **Internal Padding:** `22px 22px 18px` for feature and guide cards (`min-width: 0` with `14px` top spacing above embedded code bars and `12px` vertical spacing around embedded tables), `22px` for benchmark stat tiles, `26px` for hub project showcases.

### Inputs / Fields
Direct, unadorned search controls integrated into sticky toolbars.
- **Style:** `42px` min-height, `9px 14px` padding, `10px` radius, `1px solid var(--border)` on `--surface`, `0.94rem` system sans text with `--muted` placeholder.
- **Focus:** Inherits global `3px solid var(--accent)` focus-visible outline (`3px` offset) and `--accent` caret color.

### Navigation
Uncluttered horizontal top navigation over the dusk sky, paired with a sticky left directory rail on documentation surfaces and a dark pine footer.
- **Top Bar:** Flex row (`padding-block: 20px`) with circular brand mark + Josefin Sans wordmark on the left and pill-hover (`999px`) links (`0.95rem`, `600`) on the right. Active docs route carries `--nav-hover` fill via `aria-current="page"`.
- **Sticky Docs Rail:** `248px` column with uppercase Montserrat group headings (`0.78rem`), `8px`-radius links (`0.88rem`) with right-aligned monospace counts, and `--surface-2` bold active state. Collapses to a `<details>` drawer at `<= 1020px`.
- **Footer:** Full-width `--pine-deep` forest floor (`padding-block: 36px`), muted sage text (`--foot-text`), soft-tabby links with `44px` minimum touch height.

### Code & Terminal Blocks
Persistent dark-spruce code containers that stand apart from prose in both themes.
- **Install Bar:** Flex row (`12px` radius, `--code-bg`, `--shadow`) with horizontally scrollable monospace command, unselectable `--tabby-soft` `$ ` prefix, and integrated Copy button.
- **Code Bar + Terminal:** Paired header strip (`12px 12px 0 0`, `--code-muted` monospace label + `.copy-sm` button) joined to `<pre class="term term-sm">` (`0 0 12px 12px`, `0.82rem` monospace) for API quick-start, cURL, and JSON error samples.

### API Endpoint Ledger, Comparison Tables & FAQs
Flat, pine-ruled disclosure rows and bordered comparison tables designed for scanning 102+ endpoints, feature matrices, and Q&A without card bloat.
- **Endpoint Ledger:** Grouped under a `2px solid var(--pine)` top rule inside `--surface`, with `1px solid var(--border)` row dividers. Native `<details>` and `<summary>` grid (`74px minmax(0, 1.05fr) minmax(0, 1fr) auto`) aligns method chip, monospace path, muted summary, and right-aligned access badges; hover and `[open]` tint to `--surface-2`, opening a two-column (`1.2fr 1fr`) drawer body on `--bg`.
- **Feature Comparison Table:** Rounded scroll container (`--surface`, `1px solid var(--border)`, `--shadow`) with a full-bleed `--surface-2` header row (`2px solid var(--pine)` bottom rule) and `12px 16px` body cells.
- **FAQ Disclosures:** Stacked `14px`-radius `--surface` disclosure items (`1px solid var(--border)`) using plain-text flex `<summary>` headers (`18px 20px` padding) and a rotating chevron indicator.

## Do's and Don'ts

### Do:
- **Do** define every new color as a `:root` token in `public/_shared/theme.css` with matching dark-mode values in both `@media (prefers-color-scheme: dark)` and `:root[data-theme="dark"]`.
- **Do** keep the dusk sky gradient, low sun, three spruce ridges, and pine-ringed logo on every page masthead.
- **Do** reserve Josefin Sans for the `hononeko` brand mark and hero `.app-name`, using Montserrat for all other headings and system fonts for body and monospace code.
- **Do** use native HTML disclosures (`<details>` and `<summary>`), semantic tables, and flat `2px` pine-ruled ledgers for dense reference documentation instead of nested shadowed cards.
- **Do** preserve `44px` minimum touch targets on primary navigation/footer links and copy actions, `3px` tabby focus outlines, and `prefers-reduced-motion` fallbacks.

### Don't:
- **Don't** add inline `<style>` blocks, inline `<script>` tags, or third-party font/CDN requests—the Cloudflare Worker enforces `default-src 'self'`.
- **Don't** hardcode raw hex colors in page markup or component rules outside `:root` tokens.
- **Don't** apply heavy shadows or rounded card frames to every row of a dense reference table or endpoint directory.
- **Don't** use tabby orange as a large page-body background; keep it focused on the dusk sky, accents, links, and dark-mode primary CTAs.
- **Don't** break cross-site separation with relative links between subdomains; link sibling tools by full `https://<tool>.hononeko.app/` URLs and serve shared assets from `/_shared/`.
