#!/usr/bin/env node
/**
 * Upserts the tool-page fields from src/content/tools.json into Sanity --
 * as DRAFTS ONLY. It never writes a published document and never publishes:
 * every mutation targets a `drafts.*` id (asserted below), so nothing changes
 * on tools.mdostal.com until someone reviews and publishes in Studio.
 *
 *   node scripts/sync-tool-content.mjs                 # dry run: print the diff
 *   node scripts/sync-tool-content.mjs --out diff.md   # dry run, also save it (+ diff.json)
 *   node scripts/sync-tool-content.mjs --write         # create/patch the drafts
 *   node scripts/sync-tool-content.mjs --duplicates report.md   # duplicate-draft report only
 *
 * Fields written: tagline, category, features, quickstart, caseStudyUrl,
 * license -- plus description, but only when the current one is README
 * residue (a code fence, an <img>, a badge row). Also, only where the base doc
 * lacks them: repoUrl, and pagesUrl when it is a github.io project site (a
 * published pagesUrl on a non-live tool adds a /<mount> proxy, see the hub's
 * next.config.ts; github.io sites are built for that). A tool the hub lists
 * whose doc is hidden (a crawler suggestion) gets hidden: false, so publishing
 * the draft lists it. `live` is never set: a proxied live mount needs an
 * originUrl with a matching basePath, which only a person can confirm.
 * Video, vertical video, poster and gallery are left alone.
 *
 * For each tool in tools.json it finds the doc by mount (slug), preferring
 * the existing draft as the base, else copies the published doc into a new
 * draft first, so a draft always carries every field the published doc has.
 * A tool with no doc at all gets a new draft `drafts.tool-<mount>`.
 *
 * Env: NEXT_PUBLIC_SANITY_PROJECT_ID (default dafshiq1), NEXT_PUBLIC_SANITY_DATASET
 * (default production), and a token that can read drafts: SANITY_API_READ_TOKEN
 * for a dry run, SANITY_API_WRITE_TOKEN for --write. Never print the token.
 */
import { createClient } from "@sanity/client";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const argv = process.argv.slice(2);
const flag = (k) => argv.includes(`--${k}`);
const opt = (k) => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 ? argv[i + 1] : undefined;
};
const WRITE = flag("write");
const OUT = opt("out");
const DUPES = opt("duplicates");
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const content = JSON.parse(fs.readFileSync(path.join(ROOT, "src/content/tools.json"), "utf8"));

const token = WRITE ? process.env.SANITY_API_WRITE_TOKEN : process.env.SANITY_API_READ_TOKEN || process.env.SANITY_API_WRITE_TOKEN;
if (!token) {
  console.error(WRITE ? "--write needs SANITY_API_WRITE_TOKEN" : "a dry run needs SANITY_API_READ_TOKEN (drafts are not public)");
  process.exit(2);
}
const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "dafshiq1",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2025-02-19",
  token,
  useCdn: false,
  perspective: "raw",
});

const isJunk = (t) => !t || /^\s*(```|<|\[!\[|!\[)/.test(t) || /```|<img\b|\]\(https?:/.test(t);
const key = () => randomUUID().replace(/-/g, "").slice(0, 12);
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const strip = (v) => JSON.parse(JSON.stringify(v ?? null, (k, x) => (k === "_key" || k === "_type" ? undefined : x)));

/** The fields this script owns, from one tools.json entry. */
function desired(entry, base) {
  const out = {};
  if (entry.tagline) out.tagline = entry.tagline.slice(0, 80);
  if (entry.category) out.category = entry.category;
  if (entry.features?.length) out.features = entry.features.map((f) => ({ _key: key(), _type: "feature", title: f.title, body: f.body }));
  if (entry.quickstart?.install || entry.quickstart?.firstRun) {
    out.quickstart = { install: entry.quickstart.install || undefined, firstRun: entry.quickstart.firstRun || undefined };
  }
  if (entry.caseStudyUrl) out.caseStudyUrl = entry.caseStudyUrl;
  if (entry.license) out.license = entry.license;
  if (entry.description && isJunk(base?.description)) out.description = entry.description;
  if (entry.repoUrl && !base?.repoUrl) out.repoUrl = entry.repoUrl;
  if (entry.pagesUrl && !base?.pagesUrl && /^https:\/\/[a-z0-9-]+\.github\.io\//.test(entry.pagesUrl)) out.pagesUrl = entry.pagesUrl;
  if (base?.hidden) out.hidden = false;
  return out;
}

const docs = await client.fetch(`*[_type == "tool"]{..., "slug": mount.current}`);
const byMount = new Map();
for (const d of docs) {
  const list = byMount.get(d.slug) || [];
  list.push(d);
  byMount.set(d.slug, list);
}

// ---------- duplicate-draft report (read-only) ----------
if (DUPES) {
  const lines = ["# Sanity `tool` docs: duplicates and junk descriptions", "", `Generated ${new Date().toISOString()} from project dafshiq1 / production (read-only). Nothing was deleted or changed.`, ""];
  const fields = ["label", "description", "originUrl", "repoUrl", "pagesUrl", "live", "hidden", "sortOrder", "screenshot", "icon", "components"];
  for (const [mount, list] of [...byMount].sort()) {
    const published = list.filter((d) => !d._id.startsWith("drafts."));
    const drafts = list.filter((d) => d._id.startsWith("drafts."));
    const junk = list.filter((d) => isJunk(d.description));
    if (list.length < 2 && junk.length === 0) continue;
    lines.push(`## /${mount}`, "");
    for (const d of list) lines.push(`- \`${d._id}\` (updated ${d._updatedAt}${d.hidden ? ", hidden" : ""})${isJunk(d.description) ? " -- **junk description**: `" + String(d.description).slice(0, 70).replace(/`/g, "'") + "`" : ""}`);
    for (const dr of drafts) {
      const pub = published.find((p) => `drafts.${p._id}` === dr._id);
      if (!pub) continue;
      const diff = fields.filter((f) => !same(strip(dr[f]), strip(pub[f])));
      lines.push("", `Draft vs published \`${pub._id}\`: ${diff.length ? diff.map((f) => `\`${f}\``).join(", ") + " differ" : "identical"}.`);
      for (const f of diff) lines.push(`  - ${f}: published=\`${JSON.stringify(strip(pub[f]))?.slice(0, 90)}\` draft=\`${JSON.stringify(strip(dr[f]))?.slice(0, 90)}\``);
    }
    const pubIds = published.map((p) => p._id);
    if (published.length > 1) lines.push("", `**More than one published doc claims this mount** (${pubIds.join(", ")}): the landing page and rewrites would show it twice; keep one.`);
    lines.push("");
  }
  fs.writeFileSync(DUPES, lines.join("\n") + "\n");
  console.log(`wrote ${DUPES}`);
  process.exit(0);
}

// ---------- plan ----------
const plan = [];
for (const [mount, entry] of Object.entries(content).sort()) {
  if (entry.hidden) continue;
  const list = byMount.get(mount) || [];
  // Prefer the doc that is visible on the site: non-hidden, then the one with a draft.
  const published = list.filter((d) => !d._id.startsWith("drafts.")).sort((a, b) => Number(Boolean(a.hidden)) - Number(Boolean(b.hidden)));
  const pub = published[0];
  const draft = pub ? list.find((d) => d._id === `drafts.${pub._id}`) : list.find((d) => d._id.startsWith("drafts."));
  const base = draft || pub;
  const want = desired(entry, base);
  const changes = Object.entries(want)
    .filter(([f, v]) => !same(strip(v), strip(base?.[f])))
    .map(([f, v]) => ({ field: f, from: base?.[f] ?? null, to: v }));
  const action = !base ? "create-draft" : draft ? "patch-draft" : "copy-published-to-draft-then-patch";
  const id = draft?._id || (pub ? `drafts.${pub._id}` : `drafts.tool-${mount}`);
  plan.push({ mount, id, action, base: base?._id ?? null, changes, entry });
}

// ---------- report ----------
const md = [
  `# Sanity tool-page sync: ${WRITE ? "WRITE" : "dry run"}`,
  "",
  `Generated ${new Date().toISOString()}. Target: drafts only (never published docs, never publish).`,
  "",
  "| Tool | Draft id | Action | Fields changing |",
  "|---|---|---|---|",
  ...plan.map((p) => `| ${p.mount} | \`${p.id}\` | ${p.changes.length ? p.action : "no change"} | ${p.changes.map((c) => c.field).join(", ") || "-"} |`),
  "",
];
for (const p of plan.filter((x) => x.changes.length)) {
  md.push(`## ${p.mount} (\`${p.id}\`, base \`${p.base ?? "none"}\`)`, "");
  for (const c of p.changes) {
    const show = (v) => (v === null || v === undefined ? "_unset_" : "`" + JSON.stringify(strip(v)).slice(0, 160).replace(/`/g, "'") + "`");
    md.push(`- **${c.field}**: ${show(c.from)} → ${show(c.to)}`);
  }
  md.push("");
}
const report = md.join("\n");
console.log(report);
if (OUT) {
  fs.writeFileSync(OUT, report + "\n");
  fs.writeFileSync(OUT.replace(/\.md$/, "") + ".json", JSON.stringify(plan.map((p) => ({ ...p, entry: undefined })), null, 2) + "\n");
}

// ---------- write (drafts only) ----------
if (WRITE) {
  for (const p of plan.filter((x) => x.changes.length)) {
    if (!p.id.startsWith("drafts.")) throw new Error(`refusing to write non-draft id ${p.id}`);
    const set = Object.fromEntries(p.changes.map((c) => [c.field, c.to]));
    const tx = client.transaction();
    if (p.action === "copy-published-to-draft-then-patch") {
      const pub = docs.find((d) => d._id === p.base);
      const { _rev, _updatedAt, _createdAt, slug, ...rest } = pub;
      void _rev; void _updatedAt; void _createdAt; void slug;
      tx.createIfNotExists({ ...rest, _id: p.id });
    } else if (p.action === "create-draft") {
      const e = p.entry;
      tx.createIfNotExists({
        _id: p.id,
        _type: "tool",
        label: e.label,
        mount: { _type: "slug", current: p.mount },
        description: e.description,
        repoUrl: e.repoUrl || undefined,
        pagesUrl: e.pagesUrl || undefined,
        live: false,
        hidden: false,
      });
    }
    tx.patch(p.id, (patch) => patch.set(set));
    await tx.commit({ visibility: "sync" });
    console.log(`wrote ${p.id}: ${Object.keys(set).join(", ")}`);
  }
}
