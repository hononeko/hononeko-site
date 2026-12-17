# hononeko-site

Landing pages for hononeko tools, served by one Cloudflare Worker:

| URL | Page |
| :--- | :--- |
| [hononeko.app](https://hononeko.app/) | The hub, listing every tool |
| [hononeko.app/sshx/](https://hononeko.app/sshx/) | [sshx](https://github.com/hononeko/sshx) |
| [hononeko.app/doppel/](https://hononeko.app/doppel/) | [doppel](https://github.com/hononeko/doppel) |
| [hononeko.app/koshin/](https://hononeko.app/koshin/) | [koshin](https://github.com/hononeko/koshin) |
| [hononeko.app/miru/](https://hononeko.app/miru/) | [miru](https://github.com/hononeko/miru) |

## How it works

`public/` holds `hub/` (the apex root, `robots.txt`, and `sitemap.xml`), one folder per tool (`sshx/`, `doppel/`, `koshin/`, `miru/`), and `_shared/`, the theme every page uses. The Worker (`src/worker.js`) serves `public/hub/` at `hononeko.app/`, serves `public/<tool>/` directly at `hononeko.app/<tool>/`, and permanently redirects (`301`) legacy `<tool>.hononeko.app/*` subdomains to `https://hononeko.app/<tool>/*`. Custom domains in `wrangler.jsonc` are proxied by Cloudflare, which keeps DNS records and certificates active for both the apex and the permanent subdomain redirects.

## The theme

Everything lives in `public/_shared/`:

* `logo.webp`: the painted logo, an orange tabby in front of forested mountains, cut to a circle with a transparent background. It is the hub's hero logo, and `apple-touch-icon.png` (on pine) is made from it.
* `og-hub.png`: the hub's link preview, a 1200×630 light-mode render of its hero without the nav. Render it again when the hero, the logo or the fonts change.
* `logo-mark.webp`: the two-colour line-art logo (tabby and pine) for the small marks in the nav and footer, where the painting turns to mush. `favicon-32.png` is made from it.
* `theme.css`: tabby orange (`#e07a2c`) and pine green (`#1f4d3a`) on cool stone, with deep spruce surfaces and a dusk sky for dark mode. The values follow the Hononeko core palette. Every color is a token on `:root`.
* `fonts/`: Josefin Sans for the brand name and the app names in the heroes (`--font-brand`), and Montserrat for headings (`--font-display`); body text uses the system font. Both are variable fonts from [google/fonts](https://github.com/google/fonts/tree/main/ofl), served from the site and preloaded by every page, each next to its SIL Open Font License. Montserrat is cut to Latin with `pyftsubset`. Josefin Sans has a Reserved Font Name, so a subset couldn't keep its name: it is the whole, unmodified font, only compressed with `woff2_compress`.
* `ridge-*.svg`: the mountain and spruce layers along the bottom of each hero, used as CSS masks, so their colors come from the theme.
* `screenshots/`: each tool page's screenshot, also its link preview image.

Files in `_shared/` skip the Worker, and `public/_headers` lets browsers cache them for a day. Pages always revalidate, so a deploy shows up straight away; a changed shared file can take a day to reach a returning visitor.

A new page should reuse the hero, `.card`, `.grid`, `.install` and `pre.term` blocks of an existing one rather than add styles.

## Adding a tool

1. Add `public/<tool>/index.html` and `public/<tool>/prompt.md`, starting from `public/sshx/index.html`, and put its images in `public/_shared/` (screenshots in `screenshots/<tool>.png`). Set the canonical URL, Open Graph tags, and JSON-LD to `https://hononeko.app/<tool>/`.
2. Add the tool to `SITES` in `src/worker.js`.
3. Add `<tool>.hononeko.app` to `routes` in `wrangler.jsonc` (for permanent `301` redirect support).
4. Add a card (and JSON-LD `ItemList` entry) to `public/hub/index.html`, add `https://hononeko.app/<tool>/` to `public/hub/sitemap.xml`, and add a link in the other pages' footers.

The tests check that every site has a page, prompt, sitemap entry, and custom domain.

## Development

```sh
git config core.hooksPath .githooks
bun install

bun run dev           # entire site at http://localhost:8787 (/, /miru/, /koshin/, /sshx/, /doppel/)
bun run test          # or test:coverage
bun run check         # builds the deploy bundle without uploading it
```

Run one `wrangler dev` at a time: they share local state. To test a legacy subdomain `301` redirect locally, pass `--host <tool>.hononeko.app` (e.g. `bun run dev:miru`).

## Deploying

Every push to `main` deploys through `.github/workflows/deploy.yml`, which needs these repository secrets:

* `CLOUDFLARE_API_TOKEN`: a token with **Workers Scripts: Edit** on the account, and **Workers Routes: Edit** and **DNS: Edit** on the `hononeko.app` zone.
* `CLOUDFLARE_ACCOUNT_ID`.

To deploy by hand: `bunx wrangler login`, then `bun run deploy`.
