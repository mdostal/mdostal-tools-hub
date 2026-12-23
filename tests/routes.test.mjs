// Route table tests: every tool has About (/t/<mount>/) and Open (/<mount>/),
// no catch-all, the hub's own paths are never shadowed. Plain Node (24+ strips
// the TypeScript types of src/lib/routes.ts): `pnpm test`.
// The last block checks the BUILT table (.next/routes-manifest.json) when a
// build exists, so run it after `next build` too.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { RESERVED_MOUNTS, buildRouting, githubPagesBase, openRoute, routingTools } from "../src/lib/routes.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const local = JSON.parse(readFileSync(join(root, "src/content/tools.json"), "utf8"));
// What Sanity routes today (read off the live hub on 2026-12-22): four live
// apps, eight Pages sites. Only the routing fields.
const sanity = JSON.parse(readFileSync(join(root, "tests/fixtures/sanity-routing.json"), "utf8"));

const firstSeg = (source) => source.split("/")[1];
const isCatchAll = (source) => /^\/:/.test(source) || source === "/" || /^\/\(/.test(source);

function checkTable({ routes, rewrites, redirects }) {
  const all = [...rewrites, ...redirects];
  for (const r of all) {
    assert.ok(!isCatchAll(r.source), `catch-all source ${r.source}`);
    assert.ok(!RESERVED_MOUNTS.has(firstSeg(r.source).toLowerCase()), `reserved path shadowed by ${r.source}`);
  }
  for (const r of routes) {
    const inRewrites = rewrites.some((x) => x.source === `/${r.mount}`);
    const inRedirects = redirects.some((x) => x.source === `/${r.mount}`);
    assert.ok(inRewrites !== inRedirects, `${r.mount}: exactly one of rewrite or redirect`);
    assert.ok(all.some((x) => x.source === `/${r.mount}/:path*`), `${r.mount}: sub-paths routed`);
    assert.equal(r.about, `/t/${r.mount}/`);
    assert.equal(r.open, `/${r.mount}/`);
  }
}

test("openRoute: precedence live app > off-hub app > Pages site > repo > About", () => {
  const base = { mount: "x", live: false };
  assert.deepEqual(
    [
      openRoute({ ...base, live: true, originUrl: "https://x.vercel.app/", pagesUrl: "https://u.github.io/x/" }),
      openRoute({ ...base, liveUrl: "https://app.example.com", pagesUrl: "https://u.github.io/x/" }),
      openRoute({ ...base, pagesUrl: "https://u.github.io/x", repoUrl: "https://github.com/u/x" }),
      openRoute({ ...base, repoUrl: "https://github.com/u/x" }),
      openRoute(base),
    ].map((r) => [r.kind, r.via, r.target]),
    [
      ["app", "rewrite", "https://x.vercel.app/x"],
      ["app", "redirect", "https://app.example.com"],
      ["site", "rewrite", "https://u.github.io/x/"],
      ["repo", "redirect", "https://github.com/u/x"],
      ["about", "redirect", "/t/x/"],
    ],
  );
});

test("openRoute: a hub URL is not an off-hub app; a non-Pages site is not proxied", () => {
  assert.equal(openRoute({ mount: "x", live: false, liveUrl: "https://tools.mdostal.com/x/" }).kind, "about");
  assert.equal(openRoute({ mount: "x", live: false, pagesUrl: "https://x-docs.vercel.app" }).kind, "about");
  assert.equal(openRoute({ mount: "x", live: true, originUrl: "" }).kind, "about");
});

test("githubPagesBase: project sites only, one trailing slash", () => {
  assert.equal(githubPagesBase("https://mdostal.github.io/ariadne"), "https://mdostal.github.io/ariadne/");
  assert.equal(githubPagesBase("https://mdostal.github.io/ariadne///"), "https://mdostal.github.io/ariadne/");
  assert.equal(githubPagesBase("https://mdostal.github.io"), undefined, "bare domain would be a catch-all");
  assert.equal(githubPagesBase("https://mdostal.github.io/a/b/"), undefined);
  assert.equal(githubPagesBase("http://mdostal.github.io/a/"), undefined);
  assert.equal(githubPagesBase(null), undefined);
});

test("buildRouting: reserved, malformed and duplicate mounts never route; no catch-all", () => {
  const tools = [
    ...[...RESERVED_MOUNTS].map((mount) => ({ mount, live: false, pagesUrl: "https://u.github.io/r/" })),
    { mount: "../etc", live: false, repoUrl: "https://github.com/u/x" },
    { mount: "Upper", live: false, repoUrl: "https://github.com/u/x" },
    { mount: "", live: false },
    { mount: "ok", live: false, pagesUrl: "https://u.github.io/ok/" },
    { mount: "ok", live: true, originUrl: "https://shadow.vercel.app" },
    { mount: "bare", live: false, pagesUrl: "https://u.github.io/" },
  ];
  const table = buildRouting(tools);
  assert.deepEqual(table.routes.map((r) => [r.mount, r.kind]), [["ok", "site"], ["bare", "about"]]);
  checkTable(table);
});

test("buildRouting: a mixed-case Pages repo gets its case-exact path, never another tool's", () => {
  const { rewrites } = buildRouting([
    { mount: "dice", live: false, pagesUrl: "https://u.github.io/iosDiceRoller/" },
    { mount: "mine", live: false, pagesUrl: "https://u.github.io/Mine/" },
    { mount: "other", live: false, pagesUrl: "https://u.github.io/dice/" },
    { mount: "sneaky", live: false, pagesUrl: "https://u.github.io/t/" },
  ]);
  const sources = rewrites.map((r) => r.source);
  assert.ok(sources.includes("/iosDiceRoller/:path*"));
  assert.ok(sources.includes("/Mine/:path*"));
  assert.ok(!sources.includes("/dice/:path*") || rewrites.find((r) => r.source === "/dice/:path*").destination.startsWith("https://u.github.io/iosDiceRoller/"));
  assert.ok(!sources.some((s) => s.startsWith("/t/")), "a Pages repo named t never shadows /t/");
});

test("the real table: every listed tool has both routes, and the owner's list opens what it should", () => {
  const tools = routingTools(sanity, local);
  const table = buildRouting(tools);
  checkTable(table);
  const listed = new Set([...sanity.map((t) => t.mount), ...Object.keys(local).filter((m) => !local[m].hidden)]);
  const routed = new Map(table.routes.map((r) => [r.mount, r]));
  for (const mount of listed) assert.ok(routed.has(mount), `${mount} has no /${mount}/ route`);
  const kinds = Object.fromEntries(table.routes.map((r) => [r.mount, `${r.kind}:${r.target}`]));
  for (const m of ["ariadne", "consus", "cleanup-tools", "dostal-tools", "dt-forge", "human-review", "model-forge", "oss-audit", "video-utils"]) {
    assert.equal(kinds[m], `site:https://mdostal.github.io/${m}/`);
  }
  assert.equal(kinds["pantheon"], "about:/t/pantheon/", "private source: back to its About page");
  assert.equal(kinds["fama"], "about:/t/fama/", "private source: back to its About page");
  assert.equal(kinds["mercatus-liber"], "app:https://commerce.mdostal.com", "its live app, off the hub");
  for (const m of ["allergy-locator", "mapstack", "study-tracker", "framework"]) assert.equal(kinds[m].split(":")[0], "app");
});

test("reserved mounts cover every top-level path the hub serves", () => {
  const appDir = readdirSync(join(root, "src/app"), { withFileTypes: true })
    .filter((d) => d.isDirectory() || /\.(ico|svg|png)$/.test(d.name))
    .map((d) => d.name.replace(/^\((.*)\)$/, ""));
  const fromApp = appDir.filter((n) => n && !n.startsWith("["));
  const fromPublic = readdirSync(join(root, "public"));
  for (const name of [...fromApp, ...fromPublic, "sitemap.xml", "robots.txt", "_next"]) {
    assert.ok(RESERVED_MOUNTS.has(name), `${name} is served by the hub but not reserved`);
  }
  for (const mount of Object.keys(local)) assert.ok(!RESERVED_MOUNTS.has(mount), `tool ${mount} uses a reserved path`);
});

const manifest = join(root, ".next/routes-manifest.json");
test("the built table (.next/routes-manifest.json): every page /t/<mount>/ has /<mount>/, no catch-all", { skip: !existsSync(manifest) && "no build yet" }, () => {
  const m = JSON.parse(readFileSync(manifest, "utf8"));
  const rw = Array.isArray(m.rewrites) ? m.rewrites : [...(m.rewrites.beforeFiles || []), ...(m.rewrites.afterFiles || []), ...(m.rewrites.fallback || [])];
  const custom = [...rw, ...m.redirects.filter((r) => !r.internal)];
  for (const r of custom) assert.ok(!isCatchAll(r.source), `catch-all ${r.source}`);
  for (const r of custom) assert.ok(!RESERVED_MOUNTS.has(firstSeg(r.source).toLowerCase()), `shadows ${r.source}`);
  const prerender = JSON.parse(readFileSync(join(root, ".next/prerender-manifest.json"), "utf8"));
  const pages = Object.keys(prerender.routes).map((p) => p.match(/^\/t\/([^/]+)\/?$/)?.[1]).filter(Boolean);
  assert.ok(pages.length > 0, "no /t/ pages in the build");
  for (const mount of pages) {
    const has = custom.some((r) => r.source.replace(/\/$/, "") === `/${mount}` || r.source.startsWith(`/${mount}/:path`));
    assert.ok(has, `/t/${mount}/ is built but /${mount}/ has no route`);
  }
});
