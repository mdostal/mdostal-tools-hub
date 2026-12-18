#!/usr/bin/env node
/**
 * Builds src/content/tools.json (+ optimized images under public/media/<mount>/)
 * from each tool's `tool-card.json` and its Ariadne UI-overhaul case.
 *
 *   node scripts/build-tool-content.mjs --cards <dir> [--cases <dir>] [--only a,b]
 *
 *   --cards  folder with one sub-folder per repo, each holding tool-card.json,
 *            optional logo.svg, before-*.png / after-*.png and case-study.json
 *   --cases  Ariadne case folders (<repo>/case.json + numbers.json); the
 *            before/after tiles shown on a tool page come only from here, so
 *            every number on the page resolves to a sourced figure.
 *
 * Needs ImageMagick 7 (`magick`) for the WebP conversion. Re-running is safe:
 * it rewrites the JSON and the images of the tools it finds and keeps entries
 * for tools it doesn't (so a tool's content can be refreshed on its own).
 *
 * src/content/tools.json is a per-field fallback under Sanity (see
 * src/lib/tools.ts) and the input of scripts/sync-tool-content.mjs, which
 * upserts the same fields into Sanity as drafts.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1] : d;
};
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const CARDS = arg("cards");
const CASES = arg("cases");
const ONLY = arg("only")?.split(",");
const OUT = path.join(ROOT, "src/content/tools.json");
const MEDIA = path.join(ROOT, "public/media");
if (!CARDS) {
  console.error("usage: build-tool-content.mjs --cards <dir> [--cases <dir>] [--only a,b]");
  process.exit(2);
}

const readJson = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null);
const magick = (...a) => execFileSync("magick", a, { stdio: ["ignore", "ignore", "inherit"] });
const size = (f) => execFileSync("magick", ["identify", "-format", "%w %h", f + "[0]"]).toString().split(" ").map(Number);
const titleCase = (s) => s.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

/** Desktop shots become 1600x1000 (16:10, cropped from the top); phone shots 390x844. */
function toWebp(src, dest) {
  const [w] = size(src);
  const phone = w < 700;
  const [cw, ch] = phone ? [w, Math.round((w * 844) / 390)] : [w, Math.round((w * 10) / 16)];
  const [ow, oh] = phone ? [390, 844] : [1600, 1000];
  magick(src, "-gravity", "North", "-crop", `${cw}x${ch}+0+0`, "+repage", "-resize", `${ow}x${oh}^`, "-extent", `${ow}x${oh}`, "-strip", "-quality", "80", dest);
  return { width: ow, height: oh, phone };
}

/** An SVG served from our own origin must not carry script: refuse anything
 *  that could run code if someone opened the file directly. */
function safeSvg(svg) {
  return !/<script|\son\w+\s*=|<foreignObject|javascript:|xlink:href\s*=\s*["']https?:|href\s*=\s*["']https?:/i.test(svg);
}

function caseMetrics(repo) {
  if (!CASES) return undefined;
  const c = readJson(path.join(CASES, repo, "case.json"));
  const n = readJson(path.join(CASES, repo, "numbers.json"));
  if (!c || !n) return undefined;
  const fig = Object.fromEntries(n.figures.map((f) => [f.id, f.value]));
  const out = [];
  for (const t of c.metrics || []) {
    const before = fig[t.before];
    const after = fig[t.after];
    if (typeof before !== "number" || typeof after !== "number") continue;
    const panel = /^panel\./.test(t.before);
    out.push({
      label: t.label,
      before,
      after,
      // The kit labelled the panel scale "1 to 7"; judges score 1-10 (panel/PROMPT.md).
      note: panel ? "30 simulated personas, 1 to 10" : t.note,
      better: panel ? "higher" : "lower",
    });
  }
  return out.length ? out.slice(0, 4) : undefined;
}

const content = readJson(OUT) || {};
const repos = fs
  .readdirSync(CARDS)
  .filter((r) => fs.existsSync(path.join(CARDS, r, "tool-card.json")))
  .filter((r) => !ONLY || ONLY.includes(r))
  .sort();

for (const repo of repos) {
  const dir = path.join(CARDS, repo);
  const card = readJson(path.join(dir, "tool-card.json"));
  const study = readJson(path.join(dir, "case-study.json")) || {};
  const mount = card.mount;
  const media = path.join(MEDIA, mount);
  fs.rmSync(media, { recursive: true, force: true });
  fs.mkdirSync(media, { recursive: true });
  const url = (f) => `/media/${mount}/${f}`;
  const entry = {
    label: card.label,
    tagline: card.tagline,
    description: card.description,
    category: card.category,
    status: card.status,
    features: card.features,
    quickstart: card.quickstart,
    repoUrl: card.links?.repo ?? null,
    pagesUrl: card.links?.pages ?? null,
    caseStudyUrl: card.caseStudyUrl ?? null,
    prUrl: study.prUrl ?? card.prUrl ?? null,
    license: card.license,
  };

  const logo = path.join(dir, "logo.svg");
  if (fs.existsSync(logo)) {
    const svg = fs.readFileSync(logo, "utf8");
    if (safeSvg(svg)) {
      fs.copyFileSync(logo, path.join(media, "logo.svg"));
      entry.logo = url("logo.svg");
    } else console.warn(`${repo}: logo.svg refused (script or external reference)`);
  }

  // Hero screenshot + gallery: the card's screenshots, best first.
  const shots = (card.screenshots || []).filter((f) => fs.existsSync(f));
  const gallery = [];
  shots.slice(0, 5).forEach((src, i) => {
    const name = `shot-${i + 1}.webp`;
    const { width, height, phone } = toWebp(src, path.join(media, name));
    const what = titleCase(path.basename(src, ".png").replace(/^after-/, ""));
    gallery.push({ src: url(name), alt: `${card.label}: ${what}${phone ? " on a phone" : ""}`, caption: what, width, height });
  });
  const hero = gallery.find((g) => g.width > g.height);
  if (hero) entry.screenshot = hero.src;
  if (gallery.length > 1) entry.gallery = gallery.filter((g) => g !== hero).slice(0, 4);

  // Before/after: the first desktop pair with both halves present.
  const pair = fs
    .readdirSync(dir)
    .filter((f) => /^after-.*\.png$/.test(f) && !/mobile|phone/.test(f))
    .map((f) => f.slice("after-".length))
    .find((f) => fs.existsSync(path.join(dir, `before-${f}`)));
  if (pair) {
    const b = toWebp(path.join(dir, `before-${pair}`), path.join(media, "before.webp"));
    const a = toWebp(path.join(dir, `after-${pair}`), path.join(media, "after.webp"));
    const what = titleCase(pair.replace(/\.png$/, "").replace(/-desktop$/, ""));
    entry.beforeAfter = {
      label: `${card.label}, ${what} screen`,
      before: { src: url("before.webp"), alt: `${card.label} ${what} before the overhaul`, ...b, phone: undefined },
      after: { src: url("after.webp"), alt: `${card.label} ${what} after the overhaul`, ...a, phone: undefined },
    };
  }

  entry.highlights = (card.highlights || []).slice(0, 4);
  entry.metrics = caseMetrics(repo);
  content[mount] = JSON.parse(JSON.stringify(entry)); // drops undefined
  console.log(`${repo} -> ${mount}: ${gallery.length} shots, pair=${Boolean(pair)}, logo=${Boolean(entry.logo)}, metrics=${entry.metrics?.length ?? 0}`);
}

fs.writeFileSync(OUT, JSON.stringify(Object.fromEntries(Object.entries(content).sort()), null, 2) + "\n");
console.log(`wrote ${OUT} (${Object.keys(content).length} tools)`);
