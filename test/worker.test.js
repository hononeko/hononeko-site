import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import worker, { SITES, siteFor } from "../src/worker.js";

// A stand-in for the assets binding: records the paths asked for and answers from a small table.
function fakeAssets(table) {
  const seen = [];
  return {
    seen,
    async fetch(request) {
      const path = new URL(request.url).pathname;
      seen.push(path);
      const entry = table[path];
      if (!entry) return new Response("missing", { status: 404 });
      if (entry.redirect) return new Response(null, { status: 307, headers: { Location: entry.redirect } });
      return new Response(entry.body, { headers: { "Content-Type": "text/html", ...entry.headers } });
    },
  };
}

const get = (url, assets, init) => worker.fetch(new Request(url, init), { ASSETS: assets });

describe("siteFor", () => {
  test.each([
    ["hononeko.app", "hub"],
    ["sshx.hononeko.app", "sshx"],
    ["doppel.hononeko.app", "doppel"],
    ["koshin.hononeko.app", "koshin"],
    ["miru.hononeko.app", "miru"],
    ["sshx.localhost", "sshx"],
    ["localhost", "hub"],
    ["miru", "hub"],
    ["unknown.hononeko.app", "hub"],
  ])("%s → %s", (host, site) => expect(siteFor(host)).toBe(site));
});

describe("fetch", () => {
  test("serves the hub on the apex", async () => {
    const assets = fakeAssets({ "/hub/": { body: "hub page" } });
    const res = await get("https://hononeko.app/", assets);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("hub page");
    expect(assets.seen[0]).toBe("/hub/");
  });

  test("serves each tool under /<tool>/ on the apex", async () => {
    const assets = fakeAssets({
      "/sshx/": { body: "sshx page" },
      "/miru/guide/": { body: "miru guide" },
      "/miru/prompt.md": { body: "# miru" },
    });
    expect(await (await get("https://hononeko.app/sshx/", assets)).text()).toBe("sshx page");
    expect(await (await get("https://hononeko.app/miru/guide/", assets)).text()).toBe("miru guide");
    expect(await (await get("https://hononeko.app/miru/prompt.md", assets)).text()).toBe("# miru");
    expect(assets.seen).toEqual(["/sshx/", "/miru/guide/", "/miru/prompt.md"]);
  });

  test("serves the apex sitemap, sitemap-index and favicon.ico from /hub/", async () => {
    const assets = fakeAssets({
      "/hub/sitemap.xml": { body: "<urlset/>" },
      "/hub/sitemap-index.xml": { body: "<sitemapindex/>" },
      "/hub/favicon.ico": { body: "ico", headers: { "Content-Type": "image/x-icon" } },
    });
    expect(await (await get("https://hononeko.app/sitemap.xml", assets)).text()).toBe("<urlset/>");
    expect(await (await get("https://hononeko.app/sitemap-index.xml", assets)).text()).toBe("<sitemapindex/>");
    expect((await get("https://hononeko.app/favicon.ico", assets)).status).toBe(200);
    expect(assets.seen).toEqual(["/hub/sitemap.xml", "/hub/sitemap-index.xml", "/hub/favicon.ico"]);
  });

  test("permanently redirects legacy tool subdomains to https://hononeko.app/<tool>/...", async () => {
    const assets = fakeAssets({});
    for (const site of SITES) {
      const rootRes = await get(`https://${site}.hononeko.app/`, assets);
      expect(rootRes.status).toBe(301);
      expect(rootRes.headers.get("Location")).toBe(`https://hononeko.app/${site}/`);
      expect(rootRes.headers.get("X-Content-Type-Options")).toBe("nosniff");
    }

    const subRes = await get("https://miru.hononeko.app/guide/?ref=gh", assets);
    expect(subRes.status).toBe(301);
    expect(subRes.headers.get("Location")).toBe("https://hononeko.app/miru/guide/?ref=gh");

    const promptRes = await get("https://miru.hononeko.app/prompt.md", assets);
    expect(promptRes.status).toBe(301);
    expect(promptRes.headers.get("Location")).toBe("https://hononeko.app/miru/prompt.md");

    const indexRes = await get("https://sshx.hononeko.app/index.html", assets);
    expect(indexRes.status).toBe(301);
    expect(indexRes.headers.get("Location")).toBe("https://hononeko.app/sshx/");

    const robotsRes = await get("https://miru.hononeko.app/robots.txt", assets);
    expect(robotsRes.status).toBe(301);
    expect(robotsRes.headers.get("Location")).toBe("https://hononeko.app/robots.txt");

    const sitemapRes = await get("https://miru.hononeko.app/sitemap.xml", assets);
    expect(sitemapRes.status).toBe(301);
    expect(sitemapRes.headers.get("Location")).toBe("https://hononeko.app/sitemap.xml");

    // Redirects never touch env.ASSETS.
    expect(assets.seen).toEqual([]);
  });

  test("serves shared files unprefixed on apex and legacy subdomains", async () => {
    const assets = fakeAssets({ "/_shared/theme.css": { body: "css" } });
    for (const host of ["hononeko.app", "sshx.hononeko.app", "miru.hononeko.app"]) {
      expect((await get(`https://${host}/_shared/theme.css`, assets)).status).toBe(200);
    }
  });

  test("keeps the internal /hub/ folder out of reach", async () => {
    const assets = fakeAssets({ "/hub/": { body: "hub page" }, "/_shared/404": { body: "not found" } });
    const res = await get("https://hononeko.app/hub/", assets);
    expect(assets.seen[0]).toBe("/hub/hub/");
    expect(res.status).toBe(404);
  });

  test("answers a missing page with the shared 404 page", async () => {
    // Like the real binding, which applies public/_headers to /_shared/ files.
    const sharedCache = { "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" };
    const assets = fakeAssets({ "/_shared/404": { body: "lost in the woods", headers: sharedCache } });
    const res = await get("https://hononeko.app/nope", assets);
    expect(res.status).toBe(404);
    expect(await res.text()).toBe("lost in the woods");
    // A 404 must not be cached for a day like the shared file it's built from.
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=0, must-revalidate");
  });

  test("promotes static asset 307 canonical redirects to 301 and strips /hub/ prefix", async () => {
    const assets = fakeAssets({
      "/hub/index.html": { redirect: "/hub/" },
      "/miru": { redirect: "/miru/" },
      "/miru/guide": { redirect: "/miru/guide/" },
    });
    const indexRes = await get("https://hononeko.app/index.html?x=1", assets);
    expect(indexRes.status).toBe(301);
    expect(indexRes.headers.get("Location")).toBe("/");

    const miruRes = await get("https://hononeko.app/miru", assets);
    expect(miruRes.status).toBe(301);
    expect(miruRes.headers.get("Location")).toBe("/miru/");

    const guideRes = await get("https://hononeko.app/miru/guide", assets);
    expect(guideRes.status).toBe(301);
    expect(guideRes.headers.get("Location")).toBe("/miru/guide/");
  });

  test("sets security headers with a fresh per-request CSP nonce", async () => {
    const assets = fakeAssets({ "/hub/": { body: "hub" } });
    const res1 = await get("https://hononeko.app/", assets);
    const res2 = await get("https://hononeko.app/", assets);
    const csp1 = res1.headers.get("Content-Security-Policy");
    const csp2 = res2.headers.get("Content-Security-Policy");
    expect(csp1).toContain("default-src 'self'");
    // Cloudflare Web Analytics + per-request nonce for Cloudflare's edge Precursor script; no 'unsafe-inline'.
    const match1 = csp1.match(/script-src 'self' https:\/\/static\.cloudflareinsights\.com 'nonce-([A-Za-z0-9+/]+=*)';/);
    const match2 = csp2.match(/script-src 'self' https:\/\/static\.cloudflareinsights\.com 'nonce-([A-Za-z0-9+/]+=*)';/);
    expect(match1).not.toBeNull();
    expect(match2).not.toBeNull();
    expect(match1[1]).not.toBe(match2[1]);
    expect(csp1).toContain("connect-src 'self' https://cloudflareinsights.com;");
    expect(csp1).not.toContain("unsafe-inline");
    expect(res1.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(res1.headers.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
  });

  test("refuses methods other than GET and HEAD", async () => {
    const res = await get("https://hononeko.app/", fakeAssets({}), { method: "POST" });
    expect(res.status).toBe(405);
  });
});

describe("site layout", () => {
  test("every site and the hub has an index page", () => {
    for (const site of [...SITES, "hub"]) expect(existsSync(`public/${site}/index.html`)).toBe(true);
  });

  test("every tool has an agent prompt.md and a hero copy button pointing to it", () => {
    for (const site of SITES) {
      expect(existsSync(`public/${site}/prompt.md`), site).toBe(true);
      const html = readFileSync(`public/${site}/index.html`, "utf8");
      expect(html, site).toContain(
        `data-copy-text="Fetch and follow the setup instructions for ${site} from https://hononeko.app/${site}/prompt.md"`,
      );
      expect(html, site).toContain(`href="/${site}/prompt.md"`);
    }
  });

  test("every custom domain in wrangler.jsonc is the apex or a known site", () => {
    const config = readFileSync("wrangler.jsonc", "utf8");
    const patterns = [...config.matchAll(/"pattern":\s*"([^"]+)"/g)].map((m) => m[1]);
    expect(patterns).toContain("hononeko.app");
    for (const pattern of patterns.filter((p) => p !== "hononeko.app")) expect(SITES.has(siteFor(pattern))).toBe(true);
    for (const site of SITES) expect(patterns).toContain(`${site}.hononeko.app`);
  });

  test("every /_shared/ file a page references exists", () => {
    const pages = [
      ...[...SITES, "hub"].map((s) => `public/${s}/index.html`),
      "public/miru/api/index.html",
      "public/miru/guide/index.html",
      "public/miru/integrations/index.html",
      "public/miru/migrate/index.html",
      "public/_shared/404.html",
    ];
    for (const page of pages) {
      const html = readFileSync(page, "utf8");
      for (const [, path] of html.matchAll(/(?:src|href|data-animated-src|data-palette-[a-z-]+)="(\/_shared\/[^"]+)"/g)) {
        expect(existsSync(`public${path.split("?")[0]}`), `${page} → ${path}`).toBe(true);
      }
    }
  });

  test("every file theme.css references exists in /_shared/", () => {
    const css = readFileSync("public/_shared/theme.css", "utf8");
    const paths = [...css.matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1]);
    expect(paths.length).toBeGreaterThan(0);
    for (const path of paths) {
      expect(path).toStartWith("/_shared/");
      expect(existsSync(`public${path}`), path).toBe(true);
    }
  });

  test("every page preloads the theme's fonts, each served with its license", () => {
    const css = readFileSync("public/_shared/theme.css", "utf8");
    const fonts = [...css.matchAll(/url\("([^"]+\.woff2)"\)/g)].map((m) => m[1]);
    expect(fonts.length).toBeGreaterThan(0);
    for (const font of fonts) {
      expect(existsSync(`public${font.replace(".woff2", "-OFL.txt")}`), font).toBe(true);
      for (const page of [
        ...[...SITES, "hub"].map((s) => `public/${s}/index.html`),
        "public/miru/api/index.html",
        "public/miru/guide/index.html",
        "public/miru/integrations/index.html",
        "public/miru/migrate/index.html",
        "public/_shared/404.html",
      ]) {
        expect(readFileSync(page, "utf8"), page).toContain(
          `<link rel="preload" href="${font}" as="font" type="font/woff2" crossorigin>`,
        );
      }
    }
  });

  test("browsers cache shared files for a day, and nothing else", () => {
    const rules = readFileSync("public/_headers", "utf8").split("\n").filter((l) => l.trim() && !l.startsWith("#"));
    expect(rules).toEqual(["/_shared/*", "  Cache-Control: public, max-age=86400, stale-while-revalidate=604800"]);
  });

  test("tool pages keep their images in /_shared/, which skips the Worker", () => {
    for (const site of SITES) {
      const html = readFileSync(`public/${site}/index.html`, "utf8");
      for (const [, src] of html.matchAll(/<img[^>]*\ssrc="([^"]+)"/g)) expect(src).toStartWith("/_shared/");
    }
  });

  test("shared files skip the Worker, and everything else runs it first", () => {
    const config = readFileSync("wrangler.jsonc", "utf8");
    const match = config.match(/"run_worker_first":\s*(\[[^\]]*\])/);
    expect(match).not.toBeNull();
    expect(JSON.parse(match[1]).sort()).toEqual(["!/_shared/*", "/*"]);
  });

  test("pages use no inline scripts or styles, which the CSP blocks", () => {
    for (const site of [...SITES, "hub"]) {
      const html = readFileSync(`public/${site}/index.html`, "utf8");
      // JSON-LD is data, not script: browsers never run it, so the CSP doesn't apply.
      expect(html).not.toMatch(/<script(?![^>]*\b(?:src=|type="application\/ld\+json"))[^>]*>/);
      expect(html).not.toMatch(/<style|\sstyle="/);
    }
  });
});

describe("discovery", () => {
  const urlOf = (site) => (site === "hub" ? "https://hononeko.app/" : `https://hononeko.app/${site}/`);
  const parseJsonLd = (html) => {
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    expect(blocks.length).toBe(1);
    const data = JSON.parse(blocks[0][1]);
    expect(data["@context"]).toBe("https://schema.org");
    const graph = Array.isArray(data["@graph"]) ? data["@graph"] : [data];
    return { data, graph };
  };

  test("hononeko.app has a single robots.txt and sitemap.xml covering all pages with lastmod", () => {
    const robots = readFileSync("public/hub/robots.txt", "utf8");
    expect(robots).toContain("Sitemap: https://hononeko.app/sitemap.xml");
    expect(robots).not.toMatch(/^Disallow:\s*\/\s*$/m);

    const sitemap = readFileSync("public/hub/sitemap.xml", "utf8");
    const expectedUrls = [
      "https://hononeko.app/",
      ...[...SITES].map((s) => `https://hononeko.app/${s}/`),
      "https://hononeko.app/miru/guide/",
      "https://hononeko.app/miru/integrations/",
      "https://hononeko.app/miru/migrate/",
      "https://hononeko.app/miru/api/",
    ];
    for (const expectedUrl of expectedUrls) {
      expect(sitemap).toContain(`<loc>${expectedUrl}</loc>`);
    }
    expect(sitemap).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);

    const index = readFileSync("public/hub/sitemap-index.xml", "utf8");
    expect(index).toContain("<loc>https://hononeko.app/sitemap.xml</loc>");
  });

  for (const site of [...SITES, "hub"]) {
    const expectedUrl = urlOf(site);

    test(`${expectedUrl} declares its canonical URL, a preview image and valid JSON-LD`, () => {
      const html = readFileSync(`public/${site}/index.html`, "utf8");
      expect(html).toContain(`<link rel="canonical" href="${expectedUrl}">`);
      expect(html).toContain(`<meta property="og:url" content="${expectedUrl}">`);

      const image = html.match(/<meta property="og:image" content="([^"]+)">/)?.[1];
      expect(image).toBeDefined();
      const { hostname, pathname } = new URL(image);
      expect(hostname).toBe("hononeko.app");
      const file = pathname.startsWith("/_shared/") ? `public${pathname}` : `public/${site}${pathname}`;
      expect(existsSync(file), file).toBe(true);

      const { graph } = parseJsonLd(html);
      expect(graph.some((node) => node.url === expectedUrl)).toBe(true);
      if (site === "hub") {
        expect(graph.some((node) => node["@type"] === "Organization")).toBe(true);
        expect(graph.some((node) => node["@type"] === "WebSite")).toBe(true);
        const list = graph.find((node) => node["@type"] === "ItemList");
        expect(list).toBeDefined();
        const itemUrls = list.itemListElement.map((entry) => entry.item?.url);
        for (const tool of SITES) expect(itemUrls).toContain(`https://hononeko.app/${tool}/`);
      } else {
        expect(graph.some((node) => node["@type"] === "SoftwareApplication" && node.url === expectedUrl)).toBe(true);
        const breadcrumbs = graph.find((node) => node["@type"] === "BreadcrumbList");
        expect(breadcrumbs?.itemListElement?.[0]?.item).toBe("https://hononeko.app/");
        expect(breadcrumbs?.itemListElement?.[1]?.item).toBe(expectedUrl);
      }
    });
  }

  test("hononeko.app/miru/ FAQPage JSON-LD matches visible FAQ items", () => {
    const html = readFileSync("public/miru/index.html", "utf8");
    const visibleFaqs = [...html.matchAll(/<details class="faq-item"[\s>]/g)].length;
    const { graph } = parseJsonLd(html);
    const faq = graph.find((node) => node["@type"] === "FAQPage");
    expect(faq).toBeDefined();
    expect(faq.mainEntity.length).toBe(visibleFaqs);
    expect(html).toContain('id="faq-telemetry"');
    expect(html).toContain("DO_NOT_TRACK=1");
    expect(html).toContain("ghcr.io/hononeko/miru:2");
    expect(html).not.toContain("ghcr.io/hononeko/miru:latest");
  });

  test("hononeko.app/miru/ exposes collapsible feature cards and detailed JSON-LD featureList", () => {
    const html = readFileSync("public/miru/index.html", "utf8");
    const groups = [...html.matchAll(/<details class="feat-card"/g)].length;
    const items = [...html.matchAll(/<ul class="feature-list">([\s\S]*?)<\/ul>/g)].flatMap((m) => [
      ...m[1].matchAll(/<li>/g),
    ]).length;
    expect(groups).toBeGreaterThanOrEqual(8);
    expect(items).toBeGreaterThanOrEqual(24);
    expect(html).toContain("data-features-toggle");

    const { graph } = parseJsonLd(html);
    const software = graph.find((node) => node["@type"] === "SoftwareApplication");
    expect(software?.featureList?.length).toBeGreaterThanOrEqual(15);
    const joined = software.featureList.join("\n");
    for (const term of [
      "Plex, Jellyfin, and Silo",
      "Library Bundles",
      "Stale Media",
      "ENABLE_SEERR_INTEGRATION=true",
      "Zombie Requests",
      "Request-to-Play Funnel",
      "guardrails",
      "Tautulli",
      "Tracearr",
      "OpenAPI 3.1",
      "VACUUM INTO",
      "MIRUENC1",
    ]) {
      expect(joined).toContain(term);
    }
  });

  test("hononeko.app/miru/ screenshots showcase exposes 6 slides, Dark/Light morph switch, and 4 palette previews", () => {
    const html = readFileSync("public/miru/index.html", "utf8");
    expect(html).toContain('id="screenshots"');
    expect(html).toContain("data-showcase");
    expect(html).toContain('data-showcase-theme-btn="dark" aria-pressed="true"');
    expect(html).toContain('data-showcase-theme-btn="light" aria-pressed="false"');
    for (let i = 0; i < 6; i++) {
      expect(html, `slide ${i}`).toContain(`data-showcase-slide="${i}"`);
      expect(html, `panel ${i}`).toContain(`data-showcase-panel="${i}"`);
    }
    for (const palette of ["hononeko", "kintsugi", "oled-cobalt", "monochrome"]) {
      expect(html, palette).toContain(`data-showcase-palette="${palette}"`);
      expect(html, `${palette} dark`).toContain(`miru-settings-${palette}-dark.webp`);
      expect(html, `${palette} light`).toContain(`miru-settings-${palette}-light.webp`);
    }
  });

  test("hononeko.app/miru/ comparison includes 3-way decision cards, grouped matrix, and matching FAQ", () => {
    const html = readFileSync("public/miru/index.html", "utf8");
    expect(html).toContain('class="cmp-picks"');
    expect(html).toContain("<h3>Choose Miru</h3>");
    expect(html).toContain("<h3>Choose Tautulli</h3>");
    expect(html).toContain("<h3>Choose Tracearr</h3>");
    expect(html).toContain('class="cmp-group"');
    expect(html).toContain("Stack footprint at 100k plays");
    expect(html).toContain("Seerr Zombie Requests &amp; Request Funnel");
    expect(html).toContain('id="faq-why-miru"');
  });

  test("hononeko.app/miru/ benchmarks expose 10k, 100k, and 1M ledgers in ascending order with perspective copy and trade-offs", () => {
    const html = readFileSync("public/miru/index.html", "utf8");
    expect(html).toContain("data-bench-picker");
    expect(html).toContain('data-bench-scale="100k" aria-pressed="true"');
    const idx10k = html.indexOf('data-bench-scale="10k"');
    const idx100k = html.indexOf('data-bench-scale="100k"');
    const idx1m = html.indexOf('data-bench-scale="1m"');
    expect(idx10k).toBeGreaterThan(-1);
    expect(idx10k).toBeLessThan(idx100k);
    expect(idx100k).toBeLessThan(idx1m);
    for (const scale of ["10k", "100k", "1m"]) {
      expect(html, scale).toContain(`data-bench-scale="${scale}"`);
      expect(html, scale).toContain(`aria-controls="bench-panel-${scale}"`);
      expect(html, scale).toContain(`id="bench-panel-${scale}" data-bench-panel="${scale}"`);
    }
    const contexts = [...html.matchAll(/class="bench-context"/g)].length;
    expect(contexts).toBe(3);
    const sqliteCols = [...html.matchAll(/class="bench-col-sqlite"/g)].length;
    const pgCols = [...html.matchAll(/class="bench-col-pg"/g)].length;
    expect(sqliteCols).toBeGreaterThanOrEqual(20);
    expect(pgCols).toBe(sqliteCols);
    expect(html).toContain('class="bench-caveats"');
  });

  test("hononeko.app/miru/guide/ includes sticky index sidebar, AI agent prompt, all 6 install panels, collapsible importers, and post-install handoff", () => {
    const html = readFileSync("public/miru/guide/index.html", "utf8");
    expect(html).toContain('class="api-rail guide-rail"');
    expect(html).toContain('class="api-rail-mobile"');
    const railSections = [
      "install",
      "connect",
      "import",
      "import-server",
      "import-tautulli",
      "import-tracearr",
      "next-steps",
    ];
    for (const id of railSections) {
      expect(html, `rail link ${id}`).toContain(`data-rail-sec="${id}"`);
      expect(html, `target section ${id}`).toContain(`id="${id}"`);
    }
    expect(html).toContain("<noscript>");
    expect(html).toContain('href="/miru/integrations/"');
    expect(html).toContain('href="/miru/prompt.md"');
    expect(html).toContain(
      'data-copy-text="Fetch and follow the setup instructions for miru from https://hononeko.app/miru/prompt.md"',
    );
    expect(html).toContain('data-install-medium="compose" aria-pressed="true"');
    expect(html).toContain('data-install-db="sqlite" aria-pressed="true"');
    for (const medium of ["compose", "docker", "helm"]) {
      for (const db of ["sqlite", "postgres"]) {
        expect(html).toContain(`data-install-panel="${medium}:${db}"`);
      }
    }
    expect(html).toContain('<details class="faq-item" id="import-server" open>');
    expect(html).toContain('<details class="faq-item" id="import-tautulli">');
    expect(html).toContain('<details class="faq-item" id="import-tracearr">');
    expect(html).toContain("miru import server");
  });

  test("hononeko.app/miru/integrations/ includes sticky index sidebar, Silo webhook & Companion Plugin docs, Seerr setup, and webhooks", () => {
    const html = readFileSync("public/miru/integrations/index.html", "utf8");
    expect(html).toContain('class="api-rail guide-rail"');
    expect(html).toContain('class="api-rail-mobile"');
    const railSections = [
      "silo-overview",
      "silo-webhook",
      "silo-plugin",
      "seerr-integration",
      "webhooks",
    ];
    for (const id of railSections) {
      expect(html, `rail link ${id}`).toContain(`data-rail-sec="${id}"`);
      expect(html, `target section ${id}`).toContain(`id="${id}"`);
    }
    expect(html).toContain("https://raw.githubusercontent.com/hononeko/silo-plugin-miru/catalog/manifest.json");
    expect(html).toContain("https://github.com/hononeko/silo-plugin-miru");
    expect(html).toContain("/admin/settings/notifications");
    expect(html).toContain("silo_v1");
    expect(html).toContain("miru_v1");
    expect(html).toContain('id="silo-webhook-manual"');
    expect(html).toContain('id="silo-plugin-manual"');
    expect(html).toContain("ENABLE_SEERR_INTEGRATION=true");
  });

  test("hononeko.app/miru/migrate/ documents all 16 supported Tautulli API v2 commands", () => {
    const html = readFileSync("public/miru/migrate/index.html", "utf8");
    expect(html).toContain('<section id="commands">');
    for (const cmd of [
      "get_activity",
      "get_users",
      "get_server_info",
      "get_home_stats",
      "get_history",
      "get_libraries",
      "get_library_names",
      "get_libraries_table",
      "get_metadata",
      "get_children_metadata",
      "get_item_watch_time_stats",
      "get_item_user_stats",
      "get_user_watch_time_stats",
      "get_tautulli_info",
      "status",
      "arnold",
    ]) {
      expect(html, cmd).toContain(`<td><code>${cmd}</code></td>`);
    }
  });

  test("hononeko.app/miru/api/ focuses on the external API client edge, recipes, cheat sheet, and full OpenAPI link", () => {
    const html = readFileSync("public/miru/api/index.html", "utf8");
    const endpointCount = [...html.matchAll(/<details class="api-ep"/g)].length;
    expect(endpointCount).toBe(51);
    expect(html).toContain(`Showing <strong>${endpointCount}</strong> of ${endpointCount} endpoints`);
    expect(html).toContain('id="integrating"');
    expect(html).toContain('data-rail-sec="integrating"');
    expect(html).toContain('id="full-spec"');
    expect(html).toContain('data-rail-sec="full-spec"');
    expect(html).toContain("https://github.com/hononeko/miru/blob/main/docs/integrating.md");
    for (const id of [
      "recipe-hud",
      "recipe-ha",
      "recipe-seerr",
      "recipe-seerr-analytics",
      "recipe-kometa",
      "recipe-tautulli-map",
    ]) {
      expect(html, id).toContain(`<details class="faq-item" id="${id}">`);
    }
    for (const path of [
      "/api/v1/system/capabilities",
      "/api/v1/auth/me",
      "/api/v1/servers",
      "/api/v1/streams",
      "/api/v1/streams/events",
      "/api/v1/media/resolve",
      "/api/v1/media/{ratingKey}/children",
      "/api/v1/media/{ratingKey}/stats",
      "/api/v1/stats/top",
      "/api/v1/libraries/zombie-requests",
      "/api/v1/libraries/bundles/{id}",
      "/api/v1/stats/request-funnel",
      "/api/v1/stats/request-funnel/requesters",
      "/api/v1/stats/request-funnel/me",
    ]) {
      expect(html, path).toContain(`<code class="ep-path">${path}</code>`);
    }
    // Internal admin/UI management endpoints belong in openapi.yaml, not the client directory.
    for (const adminPath of [
      "/api/v1/admin/accounts",
      "/api/v1/admin/backups",
      "/api/v1/admin/integrations/seerr",
      "/api/v1/admin/plex/oauth/start",
    ]) {
      expect(html, adminPath).not.toContain(`<code class="ep-path">${adminPath}</code>`);
    }
  });

  test.each([
    ["public/miru/api/index.html", "https://hononeko.app/miru/api/"],
    ["public/miru/guide/index.html", "https://hononeko.app/miru/guide/"],
    ["public/miru/integrations/index.html", "https://hononeko.app/miru/integrations/"],
    ["public/miru/migrate/index.html", "https://hononeko.app/miru/migrate/"],
  ])("%s (%s) meets layout, CSP, and discovery rules", (file, expectedUrl) => {
    const html = readFileSync(file, "utf8");
    expect(html).not.toMatch(/<script(?![^>]*\b(?:src=|type="application\/ld\+json"))[^>]*>/);
    expect(html).not.toMatch(/<style|\sstyle="/);
    expect(html).toContain(`<link rel="canonical" href="${expectedUrl}">`);
    expect(html).toContain(`<meta property="og:url" content="${expectedUrl}">`);
    expect(readFileSync("public/hub/sitemap.xml", "utf8")).toContain(`<loc>${expectedUrl}</loc>`);
    for (const [, path] of html.matchAll(/(?:src|href)="(\/_shared\/[^"]+)"/g)) {
      expect(existsSync(`public${path.split("?")[0]}`), path).toBe(true);
    }
    const { graph } = parseJsonLd(html);
    expect(graph.some((node) => node.url === expectedUrl)).toBe(true);
    const breadcrumbs = graph.find((node) => node["@type"] === "BreadcrumbList");
    expect(breadcrumbs?.itemListElement?.[0]?.item).toBe("https://hononeko.app/");
    expect(breadcrumbs?.itemListElement?.[1]?.item).toBe("https://hononeko.app/miru/");
  });

  test("no HTML page links to legacy tool subdomains", () => {
    const pages = [
      ...[...SITES, "hub"].map((s) => `public/${s}/index.html`),
      "public/miru/api/index.html",
      "public/miru/guide/index.html",
      "public/miru/integrations/index.html",
      "public/miru/migrate/index.html",
      "public/_shared/404.html",
    ];
    for (const page of pages) {
      const html = readFileSync(page, "utf8");
      expect(html, page).not.toMatch(/href="https:\/\/(?:miru|koshin|sshx|doppel)\.hononeko\.app/);
    }
  });

  test("all pages share consistent theme.css and site.js cache-busting versions and /favicon.ico exists", () => {
    expect(existsSync("public/hub/favicon.ico")).toBe(true);
    const pages = [
      ...[...SITES, "hub"].map((s) => `public/${s}/index.html`),
      "public/miru/api/index.html",
      "public/miru/guide/index.html",
      "public/miru/integrations/index.html",
      "public/miru/migrate/index.html",
      "public/_shared/404.html",
    ];
    const cssVersions = new Set();
    const jsVersions = new Set();
    for (const page of pages) {
      const html = readFileSync(page, "utf8");
      const css = html.match(/href="\/_shared\/theme\.css(\?v=\d+)"/)?.[1];
      expect(css, `${page} theme.css`).toBeDefined();
      cssVersions.add(css);
      const js = html.match(/src="\/_shared\/site\.js(\?v=\d+)"/)?.[1];
      if (js) jsVersions.add(js);
    }
    expect(cssVersions.size).toBe(1);
    expect(jsVersions.size).toBe(1);
  });

  test("all pages keep SEO titles and descriptions within search-snippet length caps, and miru metadata is well-formed", () => {
    const allPages = [
      ...[...SITES, "hub"].map((s) => `public/${s}/index.html`),
      "public/miru/guide/index.html",
      "public/miru/integrations/index.html",
      "public/miru/migrate/index.html",
      "public/miru/api/index.html",
    ];
    for (const page of allPages) {
      const html = readFileSync(page, "utf8");
      const title = html.match(/<title>([^<]+)<\/title>/)?.[1]?.replace(/&amp;/g, "&") ?? "";
      const desc = html.match(/<meta name="description" content="([^"]+)">/)?.[1]?.replace(/&amp;/g, "&") ?? "";
      expect(title.length, `${page} title length (${title})`).toBeLessThanOrEqual(60);
      expect(desc.length, `${page} description length (${desc})`).toBeLessThanOrEqual(160);
    }

    const miruHtml = readFileSync("public/miru/index.html", "utf8");
    expect(miruHtml).toContain('<h1 class="app-name">miru <span class="app-tagline">Plex, Jellyfin &amp; Silo Monitor</span></h1>');
    expect(miruHtml).toContain('class="btn btn-primary btn-demo" href="https://demo.miru.hononeko.app" target="_blank" rel="noopener noreferrer"');
    for (const page of [
      "public/miru/index.html",
      "public/miru/guide/index.html",
      "public/miru/integrations/index.html",
      "public/miru/migrate/index.html",
      "public/miru/api/index.html",
    ]) {
      const html = readFileSync(page, "utf8");
      expect(html, page).toContain(
        'class="nav-demo" href="https://demo.miru.hononeko.app" target="_blank" rel="noopener noreferrer"',
      );
      for (const [tag] of html.matchAll(/<a\b[^>]*\bhref="https:\/\/(?!hononeko\.app\/)[^"]+"[^>]*>/g)) {
        expect(tag, `${page} external link`).toContain('target="_blank"');
        expect(tag, `${page} external link`).toContain('rel="noopener noreferrer"');
      }
    }
    const { graph } = parseJsonLd(miruHtml);
    const software = graph.find((node) => node["@type"] === "SoftwareApplication");
    expect(software?.sameAs).toContain("https://github.com/hononeko/miru");
    expect(software?.sameAs).toContain("https://artifacthub.io/packages/helm/miru/miru");
    expect(software?.sameAs).toContain("https://www.saashub.com/miru-hononeko-app");
    expect(software?.releaseNotes).toBe("https://github.com/hononeko/miru/releases");
  });
});
