// Serves every hononeko.app page from one set of static assets under the apex domain:
//   - hononeko.app/            → public/hub/
//   - hononeko.app/<site>/...  → public/<site>/... (sshx, doppel, koshin, miru)
//   - hononeko.app/_shared/... → public/_shared/... (normally served without the Worker via run_worker_first)
// Legacy tool subdomains (<site>.hononeko.app/...) permanently redirect (301) to hononeko.app/<site>/... so existing
// external links and search engines consolidate onto the apex host.

export const SITES = new Set(["sshx", "doppel", "koshin", "miru"]);
const HUB = "hub";
const SHARED = "/_shared/";
const APEX_META_PATHS = new Set(["/robots.txt", "/sitemap.xml"]);

// Cloudflare Web Analytics injects its beacon from static.cloudflareinsights.com; with automatic setup it reports to
// this host's /cdn-cgi/rum, and cloudflareinsights.com covers a manually installed beacon.
const ANALYTICS_SCRIPT = "https://static.cloudflareinsights.com";
const ANALYTICS_REPORT = "https://cloudflareinsights.com";

// Per-request cryptographic nonce lets Cloudflare's edge parser stamp `nonce="..."` onto its injected Precursor
// script without relaxing script-src to 'unsafe-inline'.
function cspNonce() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes));
}

function securityHeaders() {
  return {
    "Content-Security-Policy":
      `default-src 'self'; img-src 'self' data:; style-src 'self'; ` +
      `script-src 'self' ${ANALYTICS_SCRIPT} 'nonce-${cspNonce()}'; ` +
      `connect-src 'self' ${ANALYTICS_REPORT}; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  };
}

export function siteFor(hostname) {
  const dot = hostname.indexOf(".");
  if (dot < 0) return HUB;
  const label = hostname.slice(0, dot);
  return SITES.has(label) ? label : HUB;
}

function redirectFromSubdomain(url, site) {
  const target = new URL(url);
  target.hostname = url.hostname.slice(site.length + 1);
  if (APEX_META_PATHS.has(url.pathname)) {
    target.pathname = url.pathname;
  } else if (url.pathname === "/index.html") {
    target.pathname = `/${site}/`;
  } else {
    target.pathname = `/${site}${url.pathname}`;
  }
  const headers = new Headers({ Location: target.toString(), ...securityHeaders() });
  return new Response(null, { status: 301, headers });
}

export default {
  async fetch(request, env) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
    }

    const url = new URL(request.url);
    const subdomainSite = siteFor(url.hostname);
    const shared = url.pathname.startsWith(SHARED);

    // Permanently redirect legacy tool subdomains (<tool>.hononeko.app/* → hononeko.app/<tool>/*).
    // /_shared/* remains served directly so cached social/OG images on old subdomain URLs never break.
    if (subdomainSite !== HUB && !shared) {
      return redirectFromSubdomain(url, subdomainSite);
    }

    const firstSegment = url.pathname.split("/")[1];
    const isToolPath = SITES.has(firstSegment);
    const prefix = `/${HUB}`;

    const assetURL = new URL(url);
    if (!shared && !isToolPath) assetURL.pathname = prefix + url.pathname;

    let response = await env.ASSETS.fetch(new Request(assetURL, request));

    if (response.status === 404) {
      // Without the .html: the assets binding redirects /x.html to /x.
      const page = await env.ASSETS.fetch(new Request(new URL(`${SHARED}404`, url), request));
      response = new Response(page.body, { status: 404, headers: page.headers });
      // The page comes from /_shared/, which browsers may cache for a day (public/_headers); a 404 must not be, or a
      // page added at this URL later would stay hidden.
      response.headers.set("Cache-Control", "public, max-age=0, must-revalidate");
    } else {
      // Promote Cloudflare Assets' temporary 307 canonicalization redirects (/miru → /miru/, /index.html → /) to 301.
      const status = response.status === 307 && response.headers.has("Location") ? 301 : response.status;
      response = new Response(response.body, { status, headers: response.headers });
    }

    // Hub asset redirects (e.g. /hub/index.html → /hub/) point at the folder path; map them back to apex root paths.
    const location = response.headers.get("Location");
    if (location && !shared && !isToolPath) {
      const target = new URL(location, assetURL);
      if (target.pathname.startsWith(prefix + "/")) {
        response.headers.set("Location", target.pathname.slice(prefix.length) + target.search);
      }
    }

    for (const [name, value] of Object.entries(securityHeaders())) response.headers.set(name, value);
    return response;
  },
};
