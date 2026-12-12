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

<!-- impeccable:design-map -->
Name: hononeko
Colors: primary: tabby #e07a2c; secondary: pine #1f4d3a; tertiary: method-get-bg #e1ede6; neutral: stone #f5f7f5; primary: tabby-deep #a84b18; primary: tabby-soft #f4a259 (+30 more in the sidecar)
Fonts: Josefin Sans (brand); Montserrat (display, headline, title, label); system-ui (body); ui-monospace (mono)
Spacing: xs 6px, sm 10px, md 16px, lg 24px, xl 36px, page 1080px, page-wide 1280px
Radius: xs 5px, sm 6px, md 8px, input 10px, code 12px, card 14px, pill 999px
North Star: "The Dusk-and-Spruce Field Manual"
Rules:
- The One-Theme Rule. Every color lives as a CSS custom property on `:root` in `public/_shared/theme.css` with matching overrides in both `@media (prefers-color-scheme: dark)` and `:root[data-theme="dark"]`.
- The Tabby-on-Pine Rule. Pine green carries structure and primary light-mode actions; tabby orange is reserved for focus, links, active accents, and dark-mode primary buttons so its warmth never dilutes.
- The Brand-Face Reserve Rule. Josefin Sans is used only for the `hononeko` wordmark and hero app names (`.app-name`); every other heading uses Montserrat and body copy stays in the native system font stack.
- The Tabular Telemetry Rule. All counts, benchmark numbers, HTTP status codes, and step indexes use monospace or `font-variant-numeric: tabular-nums` so columns align cleanly.
- (+2 more)
Elevation:
- Card & Surface Lift: 0 1px 2px rgb(18 48 31 / 6%), 0 8px 24px rgb(18 48 31 / 8%)
- Logo Ring & Hub Emblem: 0 0 0 2px var(--pine-deep)
Don't:
- Don't add inline `<style>` blocks, inline `<script>` tags, or third-party font/CDN requests—the Cloudflare Worker enforces `default-src 'self'`.
- Don't hardcode raw hex colors in page markup or component rules outside `:root` tokens.
- Don't apply heavy shadows or rounded card frames to every row of a dense reference table or endpoint directory.
- Don't use tabby orange as a large page-body background; keep it focused on the dusk sky, accents, links, and dark-mode primary CTAs.
- Don't break cross-site separation with relative links between subdomains; link sibling tools by full `https://<tool>.hononeko.app/` URLs and serve shared assets from `/_shared/`.
Map: public/_shared/theme.css
Full: .impeccable/design-full.md (read a section when you need its detail)
