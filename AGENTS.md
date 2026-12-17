# Agent & Contributor Guidelines (`AGENTS.md`)

Landing pages for hononeko tools on `hononeko.app` (with permanent `301` redirects from legacy `<tool>.hononeko.app` subdomains), served as static assets by one Cloudflare Worker.

All automated agents and human contributors must follow the rules in this document.

## 1. Quality Gates

Before committing, all of these must pass:

```bash
npx oxlint@1.90.0 --deny-warnings .
bun run test:coverage   # CI requires 80% coverage of a pull request's changed lines
bun run check
```

CI (`validate.yml`) also lints the workflows with actionlint and zizmor (`hononeko/actions/lint-actions`).

## 2. Rules

* **One theme:** colors, fonts and components come from `public/_shared/theme.css`. Pages add no colors of their own; a new color is a token on `:root`, with a dark-mode value in both dark blocks.
* **Fonts:** Josefin Sans (`--font-brand`) for the brand name and the app name in a hero (`<h1 class="app-name">`), Montserrat (`--font-display`) for every other heading, the system font for text. Fonts are self-hosted in `public/_shared/fonts/`, each with its license.
* **Tabby and pine:** orange (`--tabby`) is the accent, pine green (`--pine`) the structure. Keep the logo, the dusk sky and the spruce ridges on every page.
* **No inline scripts or styles:** the Worker's Content-Security-Policy only allows files from the site itself. Scripts go in `public/_shared/site.js`, styles in `theme.css`. The one exception is a page's JSON-LD block (`application/ld+json`), which is data that browsers never run.
* **Discoverable:** `hononeko.app` serves one unified `robots.txt` and `sitemap.xml` (`public/hub/`) listing every page, and each page declares its canonical URL (`https://hononeko.app/...`), Open Graph tags with an image, and JSON-LD.
* **No third-party requests:** no external fonts, scripts, analytics or images. The one exception is Cloudflare Web Analytics, which Cloudflare injects (cookieless) and the CSP allows: `static.cloudflareinsights.com` for the beacon script, `cloudflareinsights.com` for its reports.
* **Images in `/_shared/`:** pages reference images from `public/_shared/` only. Those requests skip the Worker (free, and not counted towards the Free plan's daily limit) and browsers cache them for a day.
* **Subdirectory routing + 301 subdomains:** tools live under `https://hononeko.app/<tool>/` and link internally via root-relative paths (`/`, `/miru/`, `/miru/guide/`, etc.). Legacy `<tool>.hononeko.app` subdomains permanently `301` redirect to `https://hononeko.app/<tool>/...`; shared files live in `public/_shared/`.
* **Accurate copy:** what a page says about a tool must match that tool's README. Check it when the tool changes.
* **Accessible:** real headings, alt text on images, visible focus, and it works at 320px wide and with reduced motion.
* **No secrets in code or logs:** the Cloudflare token comes from repository secrets.
* **Pinned dependencies:** third-party GitHub Actions are pinned by commit SHA with a version comment; `hononeko/actions` is used by its `v1` tag, which the Renovate preset `hononeko/actions//renovate/downstream` keeps.

## 3. Commits & Releases

[Conventional Commits](https://www.conventionalcommits.org/), enforced locally by the `commit-msg` hook (`git config core.hooksPath .githooks`). Every push to `main` deploys; there are no versioned releases.

## 4. Repository Structure

```
.
├── .githooks/commit-msg  # Conventional Commits check
├── .github/workflows/    # pr and deploy (main), both running validate
├── public/
│   ├── _headers          # browser caching for /_shared/
│   ├── _shared/          # theme.css, fonts/, logo.webp (hero) + logo-mark.webp (nav, footer), icons, ridge-*.svg, screenshots/, site.js, 404.html
│   ├── hub/              # hononeko.app/ (+ robots.txt, sitemap.xml)
│   ├── sshx/             # hononeko.app/sshx/
│   ├── doppel/           # hononeko.app/doppel/
│   ├── koshin/           # hononeko.app/koshin/
│   └── miru/             # hononeko.app/miru/
├── src/worker.js         # apex path routing, 301 subdomain redirects, security headers
├── test/                 # routing and layout tests
└── wrangler.jsonc        # Worker, assets and custom domains
```
