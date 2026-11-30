// Summarise Lighthouse JSONs: median per route+formfactor. Usage: node lh-summary.cjs <dir>
const fs = require("fs");
const d = process.argv[2];
const rows = {};
const errs = {};
for (const f of fs.readdirSync(d).filter((f) => f.endsWith(".json"))) {
  const m = f.match(/^(.*)-(mobile|desktop)-(\d)\.json$/);
  const k = `${m[1]} ${m[2]}`;
  let j;
  try { j = JSON.parse(fs.readFileSync(`${d}/${f}`)); } catch { (errs[k] = errs[k] || []).push("unparseable"); continue; }
  if (j.runtimeError || !j.categories || j.categories.performance.score === null) { (errs[k] = errs[k] || []).push(j.runtimeError?.code || "no-score"); continue; }
  const a = j.audits;
  const items = a["network-requests"]?.details?.items || [];
  const sum = (t) => items.filter((x) => x.resourceType === t).reduce((s, x) => s + (x.transferSize || 0), 0);
  (rows[k] = rows[k] || []).push({
    perf: Math.round(j.categories.performance.score * 100),
    a11y: Math.round(j.categories.accessibility.score * 100),
    lcp: a["largest-contentful-paint"].numericValue,
    cls: a["cumulative-layout-shift"].numericValue,
    tbt: a["total-blocking-time"].numericValue,
    fcp: a["first-contentful-paint"].numericValue,
    si: a["speed-index"].numericValue,
    js: sum("Script"), css: sum("Stylesheet"), img: sum("Image"), font: sum("Font"),
    total: a["total-byte-weight"].numericValue,
    lcpEl: (a["largest-contentful-paint-element"]?.details?.items?.[0]?.items?.[0]?.node?.snippet || "").replace(/\s+/g, " ").slice(0, 70),
  });
}
const med = (xs, k) => { const v = xs.map((x) => x[k]).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; };
const spread = (xs, k) => { const v = xs.map((x) => x[k]); return Math.round(Math.max(...v) - Math.min(...v)); };
console.log("| Route | Form | n | Perf | A11y | LCP ms (spread) | CLS | TBT ms | FCP ms | SI ms | JS KB | CSS KB | Img KB | Font KB | Total KB | LCP element |");
console.log("|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|");
for (const k of Object.keys(rows).sort()) {
  const xs = rows[k]; const [r, ff] = k.split(" ");
  const kb = (n) => (n / 1024).toFixed(1);
  console.log(`| ${r.replace(/_/g, "/").replace(/^\/home$/, "/")} | ${ff} | ${xs.length} | ${med(xs, "perf")} | ${med(xs, "a11y")} | ${Math.round(med(xs, "lcp"))} (${spread(xs, "lcp")}) | ${med(xs, "cls").toFixed(3)} | ${Math.round(med(xs, "tbt"))} | ${Math.round(med(xs, "fcp"))} | ${Math.round(med(xs, "si"))} | ${kb(med(xs, "js"))} | ${kb(med(xs, "css"))} | ${kb(med(xs, "img"))} | ${kb(med(xs, "font"))} | ${kb(med(xs, "total"))} | \`${xs[0].lcpEl.replace(/\|/g, "/")}\` |`);
}
for (const k of Object.keys(errs).sort()) console.log(`ERR ${k}: ${errs[k].join(",")}`);
