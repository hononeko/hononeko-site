---
version: 1
slug: "public-miru-index-html"
primary_target: "public/miru/index.html"
related_targets: ["public/_shared/theme.css","public/_shared/site.js"]
---

# Surface Brief: miru.hononeko.app (`#screenshots` showcase carousel + `#benchmarks` ledger)

- **Scope:** Replace `#mobile` on `public/miru/index.html` with `#screenshots` — an interactive Screenshots Showcase Carousel featuring pixel-aligned Dark ↔ Light optical morphing across 6 real Miru views (Live Activity, History & Analytics, Libraries & Storage ROI, Year in Review, Settings & Themes with 4 Miru Originals palette previews, and Mobile PWA), while keeping the hero animated Live Activity shot above and the `#benchmarks` telemetry ledger intact (`public/miru/index.html`, `public/_shared/theme.css`, `public/_shared/site.js`, `public/_shared/screenshots/`).
- **Mode:** Persuade (extending an established landing page inside `hononeko`'s Dusk-and-Spruce Field Manual).
- **Audience:** Self-hosters and homelab operators evaluating Miru in ~30 seconds who want proof that Miru's desktop & mobile UI, analytics, library hygiene, and curated dark/light theme engine look as refined as its backend benchmarks.
- **Proof & Constraints:** Real pixel-aligned Dark & Light captures from Miru `main` (zero fake UI mocks); images served solely from `public/_shared/screenshots/` as compact WebPs; zero inline `style=""` attributes or inline scripts (strict Cloudflare Worker CSP); all new tokens defined in `:root` + both dark blocks in `public/_shared/theme.css`; full keyboard navigation (Arrow/Home/End), touch swipe, `320px` responsive layout, and `prefers-reduced-motion` compliance.

## Direction contract

- **THESIS:** Replace the static two-card mobile pair with an interactive Field-Manual Showcase Stage where the exact same Miru view morphs optically between Dark and Light via a clip-path wipe switch, paired with a 6-slide carousel covering desktop analytics, library hygiene, Year in Review, the 8-preset theme engine, and mobile PWA.
- **OWN-WORLD:** Inherits `hononeko`'s Dusk-and-Spruce Field Manual (`DESIGN.md`): `--surface` ledger container bordered by `--border`, Montserrat headings, system-ui body, monospace `tabular-nums` slide counter (`01 / 06`), shared `.seg-track` sliding controls (`--seg-active-*`) for the Dark ↔ Light morph switch and slide/palette pickers, tabby orange (`--accent`) focus and wipe sheen, and pine green (`--pine`) structure.
- **STORY:** Visitor sees the animated hero stream first, then steps through 6 real Miru screens in one fixed-height showcase frame, flips Dark ↔ Light to watch the exact UI morph cleanly in place (and previews 4 Miru Originals palettes on the Settings & Themes slide), trusts Miru's visual craft on both desktop and mobile, and moves straight to Quick Start or the Guide.
- **FIRST VIEWPORT:** Section header paired with a Field-Manual Showcase Control Bar (slide selector tabs on the left, sliding `Dark` / `Light` morph switch on the right) atop a single bordered `16:10` optical stage containing pixel-aligned Dark & Light layers separated by a sweeping clip-path seam, anchored by a slide caption strip with previous/next controls, contextual palette preview pills on the Settings slide, and a `01 / 06` tabular readout.
- **FORM:** Field-Manual Optical Showcase Stage (tabbed 6-slide carousel + sliding Dark/Light clip-path morph switch + contextual Miru Originals palette switcher on Settings slide + fixed-ratio dual-phone framing for Mobile PWA); `seed: none (pinned)` — "Same screenshot, morphing into light/dark theme with a switch. Multiple screenshots on a carousel" and "Replace the #mobile section right below the hero animated Live Activity shot... Dark ↔ Light switch with an optical clip-path wipe/morph reveal (plus optional subtle palette preview on the Settings/Themes slide)" within the established `DESIGN.md` surface.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
