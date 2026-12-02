# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Developers and self-hosters (homelab operators) who land on a tool's subdomain or the `hononeko.app` hub — typically from GitHub, search, or a link — to evaluate a project in ~30 seconds, verify what it does and that it is trustworthy, and either copy an install command or jump to its GitHub repository, releases, or documentation.

## Product Purpose

`hononeko-site` is the public web home and open-source project showcase for `hononeko`. It serves:

- **Hub (`hononeko.app`):** an index of hononeko's open-source homelab and everyday developer tools, linking each tool to its dedicated subdomain.
- **Tool landing pages (`<tool>.hononeko.app`):** focused pages for individual projects — currently `sshx` (SSH host manager TUI/CLI), `doppel` (per-folder Git account manager), `koshin` (scale-to-zero Kubernetes Renovate orchestrator), and `miru` (media server telemetry, live stream monitor, and library analytics).

Success means a first-time visitor immediately understands what a project does, sees accurate technical facts and quick-start install paths, and can move straight to installing it or reading the source/docs without friction.

## Positioning

A personal/organization showcase of open-source homelab and everyday developer projects. Rather than marketing hype, pages earn trust through concrete, README-verified technical details, real terminal commands, real screenshots, and transparent trade-offs (such as linking directly to source-verified benchmarks and security docs where a project provides them).

## Operating Context

- Visitors are technical users accustomed to evaluating open-source software via GitHub READMEs, CLI snippets, Docker/Helm commands, and release pages.
- Sites are hosted independently per subdomain (`hononeko.app`, `sshx.hononeko.app`, `doppel.hononeko.app`, `koshin.hononeko.app`, `miru.hononeko.app`) from a single Cloudflare Worker (`src/worker.js`) backed by static assets in `public/`.
- Each tool page links to other tools and the hub by full `https://<host>/` URLs; there is no cross-site SPA routing.
- Every push to `main` deploys directly to production via GitHub Actions; quality gates (`oxlint`, `bun run test:coverage` with 80% diff coverage, `bun run check`) must pass before commit.

## Capabilities and Constraints

- **Static assets via one Cloudflare Worker:** `public/<site>/` per host, with shared assets in `public/_shared/` bypassing the Worker (`run_worker_first: ["/*", "!/_shared/*"]`) to stay within Cloudflare's Free plan limits and cache for one day.
- **Strict Content-Security-Policy:** `default-src 'self'`, no inline scripts or inline styles (except `application/ld+json` structured data). All scripts live in `public/_shared/site.js` and shared styles in `public/_shared/theme.css`.
- **No third-party requests:** all fonts, scripts, and images are self-hosted. The sole exception is cookieless Cloudflare Web Analytics (`static.cloudflareinsights.com` and `cloudflareinsights.com`).
- **Discoverability:** every site maintains its own `robots.txt` and `sitemap.xml`, canonical URL, Open Graph tags with an image, and JSON-LD metadata.
- **Accurate, README-synced copy:** claims, install commands, requirements, and feature descriptions on each tool page must match that tool's upstream README and documentation.
- **Local dev:** `bun run dev` (hub) and `bun run dev:<tool>` (`wrangler dev --host <tool>.hononeko.app`, one instance at a time).

## Brand Commitments

- **Name:** `hononeko` (lowercase) across the hub and subdomain pages.
- **Binding identity elements** (from `AGENTS.md` and `README.md`): the painted orange tabby + forested mountains logo (`public/_shared/logo.webp`), the two-color line-art mark (`public/_shared/logo-mark.webp`), tabby orange (`--tabby`) and pine green (`--pine`), the dusk sky, and the spruce ridges (`public/_shared/ridge-*.svg`) present on every page.
- **Voice:** plain, direct, factual, and grounded in each tool's actual README.

## Evidence on Hand

- **Brand assets:** `public/_shared/logo.webp`, `public/_shared/logo-mark.webp`, `public/_shared/og-hub.png`, `public/_shared/favicon-32.png`, `public/_shared/apple-touch-icon.png`, `public/_shared/ridge-far.svg`, `public/_shared/ridge-near.svg`, `public/_shared/ridge-front.svg`.
- **Product screenshots:** `public/_shared/screenshots/sshx.webp` (`.png` for OG), `public/_shared/screenshots/doppel.webp` (`.png` for OG), `public/_shared/screenshots/miru-web.webp` (`.png` for OG), `public/_shared/screenshots/miru-mobile-dark.webp`, `public/_shared/screenshots/miru-mobile-light.webp`.
- **Verified product documentation & data:** upstream GitHub repositories under `https://github.com/hononeko/`, including `miru`'s source-verified `docs/benchmarks.md` and `docs/security.md`.
- **Known absences (do not fabricate):** `koshin` has no UI screenshot (currently uses `og-hub.png` for its Open Graph preview); there are no user testimonials, customer logos, or usage counts.

## Product Principles

1. **Clarity in 30 seconds:** Lead every tool page with what it does, who/what environment it runs in, and a copyable install or quick-start command.
2. **README-truth over marketing:** Every feature claim, requirement, and benchmark must trace directly to the tool's actual repository and documentation; never invent testimonials, metrics, or capabilities.
3. **Zero bloat, zero third-party baggage:** Stay static, self-hosted, and CSP-strict so pages load fast and respect visitor privacy.
4. **One family, separate homes:** Keep each tool self-contained on its own subdomain while preserving the shared `hononeko` identity across the suite.

## Accessibility & Inclusion

- Semantic heading hierarchy and skip-to-content links on every page.
- Meaningful `alt` text on all content images (and empty `alt=""` on decorative marks/ridges).
- Visible keyboard focus indicators.
- Responsive layout verified down to 320px viewport width.
- Support for `prefers-reduced-motion` and light/dark `prefers-color-scheme`.
