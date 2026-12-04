---
version: 1
slug: "public-miru-api-index-html"
primary_target: "public/miru/api/index.html"
related_targets: ["public/_shared/theme.css","public/_shared/site.js"]
---

# Surface Brief: Miru API Documentation (`miru.hononeko.app/api/`)

- **Scope:** Whole new documentation surface at `public/miru/api/index.html`, styled in `public/_shared/theme.css` with progressive filter/copy behavior in `public/_shared/site.js`, linked from `public/miru/index.html` and `public/miru/sitemap.xml`.
- **Mode:** Read
- **Audience & job:** Developers, homelab operators, and automation authors integrating with Miru's REST API, SSE stream, webhooks, or Tautulli compatibility endpoint.
- **Constraints:** Strict `hononeko-site` CSP (no inline scripts or styles except JSON-LD), zero third-party requests, self-hosted Josefin Sans + Montserrat + system sans/mono, tabby orange (`--tabby`) + pine green (`--pine`) with dusk sky and spruce ridges, light and dark `prefers-color-scheme`, responsive down to 320px, `prefers-reduced-motion`.

## Direction contract

THESIS: Treat Miru's API reference as a crisp, field-manual ledger inside hononeko's dusk-and-spruce world rather than a heavy Swagger UI shell or generic SaaS docs template.

OWN-WORLD: Hononeko's established tabby orange (`--tabby`), spruce pine (`--pine`, `--pine-deep`), stone (`--stone` light / `#030705` dark), dusk sky gradient with low sun and three spruce ridge silhouettes, Josefin Sans brand/title lettering, Montserrat section headings, system sans prose, and dark spruce (`--code-bg`) terminal code blocks.

STORY: A developer lands on `/api/`, sees immediately how authentication, RBAC scoping, RFC 7807 errors, and SSE events work, filters the 95-endpoint directory by path, HTTP method, or auth tier in real time, opens any endpoint's drawer for exact parameters and response schemas, and copies a working `curl` command.

FIRST VIEWPORT: Compact dusk-sky masthead over spruce ridges with hononeko nav, `miru` API title, concise lede, and primary action (`GET /api/v1/openapi.yaml` / Compatibility); immediately below the ridge, a two-column reading layout with a sticky left rail (Guide chapters + 15 endpoint domains with counts) beside the Authentication lookup order guide band, dark-spruce quick-start `curl` block, and the live filter toolbar opening into the pine-ruled endpoint ledger.

FORM: Guide-First Manual & Pine-Ruled Directory, position 5 on the grounded list (dealt lead), `seed:dfbaa7bed722bb77`. Signature interaction: instant zero-dependency client-side filtering across all 95 endpoints (search text + HTTP method pills + auth tier filter + live match count + one-click reset empty state) paired with accessible `<details>` endpoint drawers and clipboard-copyable `curl` commands.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
