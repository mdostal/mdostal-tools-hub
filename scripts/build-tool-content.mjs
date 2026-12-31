#!/usr/bin/env node
/**
 * Builds src/content/tools.json (+ optimized media under public/media/<mount>/)
 * from each tool's `tool-card.json`, its Ariadne UI-overhaul case and, when
 * given, its rendered demo video.
 *
 *   node scripts/build-tool-content.mjs --cards <dir> [--cases <dir>] [--videos <dir>] [--only a,b]
 *
 *   --cards   folder with one sub-folder per repo, each holding tool-card.json,
 *             optional logo.svg, before-*.png / after-*.png and case-study.json
 *   --cases   Ariadne case folders (<repo>/case.json + numbers.json); the
 *             before/after tiles shown on a tool page come only from here, so
 *             every number on the page resolves to a sourced figure.
 *   --videos  rendered demo videos: <dir>/<slug>/<slug>-brag-16x9.mp4 (+ .jpg
 *             poster). Each becomes a 720p H.264 mp4 (~1 MB) and a WebP poster.
 *             The transcode is skipped when the output is newer than its source.
 *
 * Needs ImageMagick 7 (`magick`) and, for --videos, `ffmpeg`. Re-running is
 * safe: it rewrites the entries of the tools it finds and keeps the others
 * (hand-written entries such as the Pantheon umbrella stay). A card with
 * `"hidden": true` removes that tool's entry and media.
 *
 * A tool's case-study link points at its page on the Ariadne site
 * (https://mdostal.github.io/ariadne/cases/<repo>/) and is set only when that
 * page answers 200 at build time, so the hub never links to a missing case.
 *
 * A card's logo comes from the card folder's logo.svg, else from the card's
 * `logo` path in its public repo; either way it must pass the SVG safety check.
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
const VIDEOS = arg("videos");
const ONLY = arg("only")?.split(",");
const OUT = path.join(ROOT, "src/content/tools.json");
const MEDIA = path.join(ROOT, "public/media");
const CASE_BASE = "https://mdostal.github.io/ariadne/cases/";
/** Video folder slugs that differ from the repo name. */
const VIDEO_SLUG = { gigradar: "gig-radar", "mapstack-us": "mapstack" };
if (!CARDS) {
  console.error("usage: build-tool-content.mjs --cards <dir> [--cases <dir>] [--videos <dir>] [--only a,b]");
  process.exit(2);
}

const readJson = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null);
const magick = (...a) => execFileSync("magick", a, { stdio: ["ignore", "ignore", "inherit"] });
const size = (f) => execFileSync("magick", ["identify", "-format", "%w %h", f + "[0]"]).toString().split(" ").map(Number);
const titleCase = (s) => s.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
const newer = (out, src) => fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs;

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
  return /<svg[\s>]/i.test(svg) && !/<script|\son\w+\s*=|<foreignObject|javascript:|xlink:href\s*=\s*["']https?:|href\s*=\s*["']https?:/i.test(svg);
}

async function fetchText(url) {
  try {
    const res = await fetch(url, { redirect: "follow" });
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}

async function urlOk(url) {
  try {
    return (await fetch(url, { method: "HEAD", redirect: "follow" })).ok;
  } catch {
    return false;
  }
}

/** The repo-relative logo from the tool's public GitHub repo, if any. */
async function repoLogo(card) {
  const m = card.links?.repo?.match(/^https:\/\/github\.com\/([^/]+\/[^/]+?)\/?$/);
  if (!m || !card.logo || !/\.svg$/i.test(card.logo)) return null;
  return fetchText(`https://raw.githubusercontent.com/${m[1]}/HEAD/${card.logo.replace(/^\/+/, "")}`);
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

/** 720p H.264 (+faststart, AAC 64k) and a 1280x720 WebP poster. */
function video(repo, media, url) {
  if (!VIDEOS) return {};
  const slug = VIDEO_SLUG[repo] || repo;
  const src = path.join(VIDEOS, slug, `${slug}-brag-16x9.mp4`);
  if (!fs.existsSync(src)) return {};
  const out = path.join(media, "demo-720.mp4");
  if (!newer(out, src)) {
    execFileSync(
      "ffmpeg",
      ["-v", "error", "-y", "-i", src, "-vf", "scale=-2:720", "-c:v", "libx264", "-preset", "slow", "-crf", "28",
        "-maxrate", "900k", "-bufsize", "1800k", "-pix_fmt", "yuv420p", "-profile:v", "high", "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "64k", "-ac", "2", out],
      { stdio: ["ignore", "ignore", "inherit"] },
    );
  }
  const jpg = src.replace(/\.mp4$/, ".jpg");
  const posterOut = path.join(media, "poster.webp");
  if (fs.existsSync(jpg)) magick(jpg, "-resize", "1280x720^", "-gravity", "center", "-extent", "1280x720", "-strip", "-quality", "78", posterOut);
  else execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", "2", "-i", out, "-frames:v", "1", "-vf", "scale=1280:720", posterOut]);
  return { video: url("demo-720.mp4"), poster: url("poster.webp") };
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
  if (card.hidden) {
    delete content[mount];
    fs.rmSync(media, { recursive: true, force: true });
    console.log(`${repo} -> ${mount}: hidden, removed`);
    continue;
  }
  // Keep the transcoded video (slow to redo); every other file is rebuilt.
  fs.mkdirSync(media, { recursive: true });
  for (const f of fs.readdirSync(media)) if (f !== "demo-720.mp4") fs.rmSync(path.join(media, f), { force: true });
  const url = (f) => `/media/${mount}/${f}`;
  const caseUrl = `${CASE_BASE}${repo}/`;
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
    liveUrl: card.links?.live ?? null,
    caseStudyUrl: (await urlOk(caseUrl)) ? caseUrl : null,
    prUrl: study.prUrl ?? card.prUrl ?? null,
    license: card.license,
  };
  // A private repo's PR link would 404 for visitors.
  if (!entry.repoUrl) entry.prUrl = null;

  const logoFile = path.join(dir, "logo.svg");
  const svg = fs.existsSync(logoFile) ? fs.readFileSync(logoFile, "utf8") : await repoLogo(card);
  if (svg && safeSvg(svg)) {
    fs.writeFileSync(path.join(media, "logo.svg"), svg);
    entry.logo = url("logo.svg");
  } else if (svg) console.warn(`${repo}: logo refused (script or external reference)`);

  // Hero screenshot + gallery: the card's screenshots, best first. Each is a
  // path, or { file, alt, caption } when the card writes its own words; a
  // path that does not resolve from here is tried inside the card folder.
  const shots = (card.screenshots || [])
    .map((s) => (typeof s === "string" ? { file: s } : s))
    .map((s) => ({ ...s, file: fs.existsSync(s.file) ? s.file : path.join(dir, s.file) }))
    .filter((s) => fs.existsSync(s.file));
  const gallery = [];
  shots.slice(0, 5).forEach((shot, i) => {
    const name = `shot-${i + 1}.webp`;
    const { width, height, phone } = toWebp(shot.file, path.join(media, name));
    const what = titleCase(path.basename(shot.file, ".png").replace(/^(after|live|motion|tool)-(\d+-)?/, ""));
    gallery.push({
      src: url(name),
      alt: shot.alt || `${card.label}: ${what}${phone ? " on a phone" : ""}`,
      caption: shot.caption || what,
      width,
      height,
    });
  });
  const hero = gallery.find((g) => g.width > g.height);
  if (hero) {
    entry.screenshot = hero.src;
    entry.screenshotAlt = hero.alt;
  }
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
  Object.assign(entry, video(repo, media, url));
  if (!entry.video) fs.rmSync(path.join(media, "demo-720.mp4"), { force: true });
  content[mount] = JSON.parse(JSON.stringify(entry)); // drops undefined
  console.log(
    `${repo} -> ${mount}: ${gallery.length} shots, pair=${Boolean(pair)}, logo=${Boolean(entry.logo)}, metrics=${entry.metrics?.length ?? 0}, case=${Boolean(entry.caseStudyUrl)}, video=${Boolean(entry.video)}`,
  );
}

fs.writeFileSync(OUT, JSON.stringify(Object.fromEntries(Object.entries(content).sort()), null, 2) + "\n");
console.log(`wrote ${OUT} (${Object.keys(content).length} tools)`);
