/**
 * The route table: every listed tool has two routes with one meaning each.
 *
 *   /t/<mount>/  "About": the hub's own page for the tool (src/app/t/[mount]).
 *   /<mount>/    "Open": the tool itself, decided here in this order:
 *     1. app, rewrite   Sanity says live: proxied to its own Vercel project
 *                       (multi-zone; the app is built with basePath /<mount>).
 *     2. app, redirect  an off-hub live app (e.g. Mercatus Liber's own domain):
 *                       it has no /<mount> basePath, so it is a redirect.
 *     3. site, rewrite  a GitHub Pages project site (https://<user>.github.io/<repo>/),
 *                       proxied: you read about it and download it there.
 *     4. repo, redirect a public GitHub repo, for a tool with nothing above.
 *     5. about, redirect nothing to open (private source): back to /t/<mount>/,
 *                       so the route still never 404s.
 *
 * Pure and dependency-free on purpose: next.config.ts builds its rewrites and
 * redirects from buildRouting(), the cards and tool pages label their Open
 * link from openRoute(), and tests/routes.test.mjs runs both under plain
 * Node. Keep it that way (type-only imports, no path aliases).
 */

/** Mount segments the hub itself serves (src/app, public/ and framework
 *  files); a tool can never take one, or its route would shadow the hub's
 *  own pages. tests/routes.test.mjs checks this against the real folders. */
export const RESERVED_MOUNTS = new Set([
  "t",
  "media",
  "brand",
  "screenshots",
  "api",
  "_next",
  "sitemap.xml",
  "robots.txt",
  "favicon.ico",
  "icon.svg",
  "apple-icon.png",
  "og-image.png",
]);

/** The fields routing reads; ToolEntry (src/lib/tools.ts) has all of them. */
export interface RoutableTool {
  mount: string;
  live: boolean;
  originUrl?: string;
  pagesUrl?: string;
  /** Proxied /<mount>/ for a live mount, or an off-hub app URL. */
  liveUrl?: string;
  repoUrl?: string;
}

/** One local-content entry, as src/content/tools.json holds it. */
export interface RoutableLocal {
  pagesUrl?: string | null;
  repoUrl?: string | null;
  liveUrl?: string | null;
  hidden?: boolean;
}

export type OpenKind = "app" | "site" | "repo" | "about";

export interface OpenRoute {
  mount: string;
  /** /t/<mount>/ */
  about: string;
  /** /<mount>/ */
  open: string;
  kind: OpenKind;
  via: "rewrite" | "redirect";
  /** Where /<mount>/ ends up: the proxied origin, or the redirect target. */
  target: string;
}

export interface Rewrite {
  source: string;
  destination: string;
}
export interface Redirect extends Rewrite {
  permanent: false;
}

const MOUNT = /^[a-z0-9][a-z0-9-]*$/;
const PAGES = /^https:\/\/[a-z0-9-]+\.github\.io\/[^/?#]+\/$/i;
const REPO = /^https:\/\/github\.com\/[^/?#]+\/[^/?#]+\/?$/;
const HUB = /^https:\/\/tools\.mdostal\.com(\/|$)/;

/** A tool mount the hub can route: a lowercase slug that isn't the hub's own. */
export const isRoutableMount = (mount: string) => MOUNT.test(mount) && !RESERVED_MOUNTS.has(mount);

/** The Pages project base with exactly one trailing slash, or undefined when
 *  the URL is not a GitHub Pages *project* site. A bare github.io domain or
 *  any other host (whose root-relative assets would break under /<mount>/)
 *  does not qualify. */
export function githubPagesBase(url?: string | null): string | undefined {
  if (!url) return undefined;
  const base = url.trim().replace(/\/+$/, "") + "/";
  return PAGES.test(base) ? base : undefined;
}

/** An app URL that lives off this hub (https, not tools.mdostal.com, not a path). */
export function offHubUrl(url?: string | null): string | undefined {
  return url && /^https:\/\//.test(url) && !HUB.test(url) ? url : undefined;
}

const set = (v?: string | null) => (v ? v : undefined);

export function openRoute(tool: RoutableTool): OpenRoute {
  const about = `/t/${tool.mount}/`;
  const base = { mount: tool.mount, about, open: `/${tool.mount}/` };
  const origin = set(tool.originUrl)?.replace(/\/+$/, "");
  if (tool.live && origin && /^https:\/\//.test(origin)) {
    return { ...base, kind: "app", via: "rewrite", target: `${origin}/${tool.mount}` };
  }
  const app = offHubUrl(tool.liveUrl);
  if (app) return { ...base, kind: "app", via: "redirect", target: app };
  const pages = githubPagesBase(tool.pagesUrl);
  if (pages) return { ...base, kind: "site", via: "rewrite", target: pages };
  const repo = set(tool.repoUrl);
  if (repo && REPO.test(repo)) return { ...base, kind: "repo", via: "redirect", target: repo };
  return { ...base, kind: "about", via: "redirect", target: about };
}

/** The routing view: every Sanity tool (local content fills only the fields
 *  Sanity leaves empty, and can never make a tool live), plus every visible
 *  local-only tool. A Sanity tool keeps its route even when local content
 *  hides its card, as before. Reserved or malformed mounts are dropped. */
export function routingTools(source: RoutableTool[], local: Record<string, RoutableLocal>): RoutableTool[] {
  const known = new Set(source.map((t) => t.mount));
  const merged = source.map((t) => {
    const l = local[t.mount];
    if (!l) return t;
    return {
      ...t,
      pagesUrl: set(t.pagesUrl) ?? set(l.pagesUrl),
      repoUrl: set(t.repoUrl) ?? set(l.repoUrl),
      liveUrl: t.live ? `/${t.mount}/` : (set(t.liveUrl) ?? offHubUrl(l.liveUrl)),
    };
  });
  const extra = Object.entries(local)
    .filter(([mount, l]) => !known.has(mount) && !l.hidden)
    .map(([mount, l]) => ({ mount, live: false, pagesUrl: set(l.pagesUrl), repoUrl: set(l.repoUrl), liveUrl: offHubUrl(l.liveUrl) }));
  return [...merged, ...extra].filter((t) => isRoutableMount(t.mount));
}

/** next.config.ts's rewrites and redirects. Every route is keyed on its own
 *  mount (never a pattern that could match another path), so there is no
 *  catch-all; each mount appears in exactly one of the two lists. */
export function buildRouting(tools: RoutableTool[]): { routes: OpenRoute[]; rewrites: Rewrite[]; redirects: Redirect[] } {
  const seen = new Set<string>();
  const list = tools.filter((t) => isRoutableMount(t.mount) && !seen.has(t.mount) && seen.add(t.mount));
  const mounts = new Set(list.map((t) => t.mount));
  const routes = list.map(openRoute);
  const rewrites: Rewrite[] = [];
  const redirects: Redirect[] = [];
  for (const r of routes) {
    if (r.via === "redirect") {
      redirects.push(
        { source: `/${r.mount}`, destination: r.target, permanent: false },
        { source: `/${r.mount}/:path*`, destination: r.target, permanent: false },
      );
      continue;
    }
    const dest = r.kind === "site" ? r.target : `${r.target}/`;
    rewrites.push(
      { source: `/${r.mount}`, destination: r.target },
      { source: `/${r.mount}/:path*`, destination: `${dest}:path*` },
    );
    // A Pages site keeps its repo's exact case in its own asset URLs
    // (mdostal.github.io/MyRepo/x.css), so a repo path that differs from the
    // mount gets its own entry too -- only when that segment is not the
    // hub's or another tool's.
    if (r.kind === "site") {
      const seg = new URL(r.target).pathname.split("/")[1];
      const lower = seg?.toLowerCase();
      if (seg && seg !== r.mount && !RESERVED_MOUNTS.has(lower) && (lower === r.mount || !mounts.has(lower))) {
        rewrites.push({ source: `/${seg}/:path*`, destination: `${r.target}:path*` });
      }
    }
  }
  return { routes, rewrites, redirects };
}
