import type { NextConfig } from "next";
import { getRoutingTools } from "@/lib/tools";
import { buildRouting } from "@/lib/routes";

/**
 * Multi-zone router: each LIVE tool's mount path is proxied to its own
 * independently-deployed Vercel project (see lib/tools.ts). A tool only
 * gets the app rewrite once its origin app actually ships basePath support
 * matching its mount; until then /<mount>/ opens its GitHub Pages site, its
 * repo or its hub page instead (see rewrites()/redirects() below), never a
 * route that 404s or renders broken assets.
 *
 * getTools() fetches the tool list from Sanity (personal-site's "tool"
 * document type) at BUILD time, falling back to a static snapshot if
 * Sanity is unreachable -- this is what makes "publish a new tool in
 * Sanity" alone enough to wire up its live route, no code change needed.
 * See that function's own comment for the exact fallback contract.
 */
const nextConfig: NextConfig = {
  // A Sanity-sourced tool's screenshot resolves to a cdn.sanity.io URL
  // (see lib/sanity.ts's sanityImageUrl) -- next/image refuses to optimize
  // any remote host that isn't explicitly allow-listed here. The local
  // /screenshots/*.png fallback path needs no entry (same-origin).
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
  // BUG FIX (2026-09-14, confirmed live): a pagesRewrites-tier tool's real
  // GitHub Pages site is a plain static site with RELATIVE asset paths
  // (e.g. `assets/hero-key.png`). Next.js `rewrites()` is an internal,
  // server-side proxy -- it does NOT change the URL the browser shows or
  // resolves relative paths against. Visiting `/portunus` (no trailing
  // slash) served the real HTML fine, but the browser then resolved every
  // relative asset against `https://tools.mdostal.com/` (treating
  // `/portunus` as a FILE, not a directory) instead of
  // `https://tools.mdostal.com/portunus/` -- every icon/asset 404'd even
  // though the page itself "loaded". Confirmed live: the real Portunus
  // landing page's hero image and favicons were all broken through this
  // proxy for exactly this reason, with the page fetched directly from
  // GitHub Pages (which always has real directory-style URLs) unaffected.
  //
  // Fix: `trailingSlash: true` makes Next's OWN canonical-URL redirect
  // always send `/portunus` -> `/portunus/` for every route on this site,
  // so the browser's address bar (and therefore every relative path in the
  // fetched HTML) always ends up directory-style before the rewrite's
  // response is resolved. A hand-rolled `redirects()` entry doing the same
  // /mount -> /mount/ redirect was tried first and rejected: Next's default
  // trailingSlash:false behavior ALSO auto-redirects any non-page path the
  // other way (slash -> no-slash), and a custom redirect fighting that
  // default on the exact same path pair is a real 308 redirect-loop risk,
  // not just redundant. Setting the global option is the documented way to
  // change which direction that canonicalization goes, with no competing
  // rule left in place. Applies to every route on the site (its own native
  // pages included), which is fine here -- the app has no page that itself
  // depends on a no-slash URL.
  trailingSlash: true,
  // Every listed tool has /t/<mount>/ (About, the hub's page) and /<mount>/
  // (Open). src/lib/routes.ts decides what Open is -- proxied live app,
  // redirect to an off-hub app, proxied GitHub Pages site, redirect to the
  // public repo, or back to /t/<mount>/ -- and tests/routes.test.mjs checks
  // the table: both routes for every tool, no catch-all, reserved hub paths
  // never shadowed, each mount in exactly one of the two lists.
  //
  // What the old two-tier comments here recorded still holds, now in
  // routes.ts: pagesUrl is normalised to exactly one trailing slash; a Pages
  // repo whose case differs from the mount gets its own case-exact entry; a
  // bare github.io domain never becomes a /:path* catch-all (it is not a
  // project site, so it gets no rewrite at all); live and Pages are mutually
  // exclusive (one route per mount). Redirects are temporary (307) so a tool
  // can move up a tier -- e.g. gain a Pages site -- without stale caches.
  async rewrites() {
    return buildRouting(await getRoutingTools()).rewrites;
  },
  async redirects() {
    return buildRouting(await getRoutingTools()).redirects;
  },
};

export default nextConfig;
