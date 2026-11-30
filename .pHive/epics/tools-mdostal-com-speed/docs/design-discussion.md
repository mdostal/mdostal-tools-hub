# Design Discussion: tools-mdostal-com-speed

Status: **r8, converged** (grill round 8: unresolved_count 0; 2026-11-30), revised against grill rounds 1-7 (records `grill-record-r1.md`..`grill-record-r7.md`, resolutions §9-§15). Inputs: this folder's `research-brief.md`, the motion epic's `baseline.md` (Story 0, captured) and design discussion (r4+), the operator's brief. Starts only after `tools-mdostal-com-motion` merges.

## 1. What are we doing?

Make the hub's routes "Good" on Core Web Vitals on mobile and keep them there, with a before/after table per route and no motion regression. Every brief area (fonts, images, JS, third parties, caching/CDN, CLS from late content and fonts, INP on main interactions) gets a written result even when the right answer is "no change".

**Where we start (Story 0, production, mobile median of 3):** `/` perf 99, LCP 2002 ms, CLS 0, TBT 75 ms, JS 153 KB. `/` is already "Good" in lab terms with 0.5 s LCP headroom; the LCP element is a **lazy-loaded** screenshot. So this is a "widen the margin and guard it" epic for `/`, not a rescue.

**Route scope (operator decision S-D1):** "Good" target = `/`. The 404 (framework default, about 10 KB, no LCP image) is a guard: Lighthouse refuses a 404 document, so it is measured with the Playwright probe (navigation timing, `PerformanceObserver` LCP/CLS, long tasks summed as a TBT proxy, same CDP 4x CPU throttle) and must be no worse than s0. The 12 proxied mounts are other repos; four of them are not "Good" today (`/portunus/` LCP 5.3 s, `/rolodex/` 3.2 s, `/minerva/` 2.8 s, `/mapstack/` TBT 2.5 s). The hub can only (a) remove the 308 in front of them and (b) prove its proxy adds no measurable cost. Recommendation: a guard column here plus one follow-up speed epic per failing tool repo (operator call).

**"Good", lab definition (S-D2):** Lighthouse 12.8.2 mobile (simulated Moto G Power, 4x CPU, slow 4G), 3-run median: LCP <= 2500 ms, CLS <= 0.1, TBT <= 200 ms; plus **lab INP proxy** (§3 s6) <= 200 ms. Field data: CrUX for the origin checked in s0 (likely too little traffic); Vercel Speed Insights only if the operator turns it on (it adds a script, so it is a decision, not a default).

**Columns in the before/after table (V1, U1):** two same-target pairs, never mixed. Production pair: Story 0 (production, pre-motion: the brief's "baseline from epic 1's numbers") | s0-prod (production after the motion merge, same runner), which shows the motion epic's effect. Change pair: s0-control (control target, see §4) | after (branch on the same target), which is the speed claim. After the operator merges, a closing production run is appended as a record.

## 2. What I found

Research brief, plus (verified 2026-11-30): Next 16.2.12 defaults `images.formats: ['image/webp']`, `minimumCacheTTL: 14400`, `deviceSizes` up to 3840, `imageSizes` up to 384; `next/image` has a `preload` prop and `priority` maps to it (setting both throws); `next experimental-analyze` exists (Turbopack bundle UI); `next/font/google` defaults `display: 'swap'`, `preload: true`. Sanity serves the 824x515 Allergy Locator screenshot upscaled to 1200x750 at `?w=1200` (checked); the 12 screenshots range 792-1280 px wide, only two under 1200 (grill r2). Production `/_next/image` answers `image/webp`; for Sanity-sourced screenshots `cache-control: public, max-age=2592000` (30 days), for the local fallback PNGs `max-age=0, must-revalidate` (grill r2, live `curl -I`). Browser repeat-visit caching of the real screenshots is therefore already long. Previews have no env vars and sit behind SSO (motion D7).

## 3. Proposed approach (one story per area; each writes a result)

- **s0 Re-baseline (measure only):** after motion merges. Two runs with the same runner as motion m2 (`scripts/perf/`): **s0-prod** = production `https://tools.mdostal.com` with Story 0's exact settings (pairs with Story 0, shows the motion effect); **s0-control** = the control target (a fresh `perf/control` branch at the post-motion `main` commit, since motion's control sits on the pre-motion commit and is deleted after m8; or a dragon build if D7 is declined), 3 runs, mobile + desktop, `/` + 404 (method from m2) + the 12 mounts (1 run). Also: third-party request inventory, `next build` route table + `next experimental-analyze` chunk bytes (Turbopack, matches what ships; H6), CrUX lookup. Also builds the **lab INP probe** (moved here from s6, r2 U2; method in s6), reuses motion m2's 404 probe (`scripts/perf/probe-404.mjs`), and measures both on the control so INP and 404 have a "before". Writes `speed-baseline.md` and `perf-budget.json` (the expected values each later story must meet, written first: the tdd form for measure stories, P1).
- **s1 Fonts:** keep `next/font` (self-hosted, latin subset, swap, preload, size-adjusted fallback). Decision rule (U3): switch from the variable file to static weights 400/500/600 only if total above-the-fold font bytes **and** request count both drop; otherwise "no change" is the recorded result. Also fix the `→` fallback glyph cost only if it causes a measured swap shift (not expected). e2e: one font preload, no third-party font host, CLS from font swap = 0 at 400 px.
- **s2 Images:** failing-first tests (P1) assert srcset, `sizes`, the hinted image and the served type. Changes:
  (a) `ToolPreview` takes `sizes` from its caller: ToolCard `(min-width: 896px) 414px, (min-width: 640px) calc(50vw - 34px), calc(100vw - 48px)`; FrameworkCard `(min-width: 640px) 288px, calc(100vw - 48px)` (H2, from `max-w-4xl px-6`, `gap-5`, `sm:w-72`).
  (b) stop the Sanity upscale: GROQ also reads `screenshot.asset->metadata.dimensions`; `sanityImageUrl` width = min(1280, intrinsic width) (1280 = the largest srcset candidate, so the source is never upscaled and never narrower than the top candidate needs) so `/_next/image` is the only resizer (S-D4). The story's first step tabulates the 12 real widths (792, 824, 4 x 1200, 6 x 1280 px on 2026-11-30); with the 1280 cap Sanity resizes none of today's screenshots and only a future wider upload.
  (c) LCP hint rule in code (H4, r2 H2): in render order, the **first card whose preview renders a real screenshot** (ToolCard or FrameworkCard alike; placeholder cards are skipped) gets `preload` (Next 16.2.12 prop: emits `<link rel="preload">`, does not set `fetchPriority`) **plus** explicit `fetchPriority="high"` and `loading="eager"`. The second screenshot-bearing card gets `loading="eager"` only (desktop first row). Everything else stays lazy. If no card has a screenshot, no hint. The rule is position-based, so a Studio reorder keeps it right; unit-tested on fixtures for: first card placeholder, first card FrameworkCard, no screenshots.
  (d) `images.formats: ['image/avif', 'image/webp']` only if s2's measurement shows smaller bytes at equal quality for these screenshots and the first-encode latency on a cold Vercel deployment is under 1 s (H3, S-D5); else WebP stays and the result is recorded. Needs a Vercel target (control/branch preview); if motion D7 is declined, (d) is not changed and recorded "not measurable".
  (e) srcset (r2 H3): Next emits `deviceSizes` + `imageSizes` candidates for `sizes` strings using `vw`/`calc`. Proposed config: `imageSizes: [32, 48, 64, 96, 128, 288, 384]` (icons + FrameworkCard slot) and `deviceSizes: [414, 640, 828, 1080, 1280]`; the failing-first test pins the exact emitted srcset for each slot (Next 16.2.12 `getWidths` emits the same candidate list for every screenshot whatever its own width; candidates above an image's intrinsic width are expected) and asserts, once per story on the target, for each screenshot with at least two allowed candidates at or above its intrinsic width (today the 792 and 824 px sources: 828 and 1080): those two responses differ in bytes by no more than 5 % (no upscale cost; `/_next/image` answers 400 for a width outside `deviceSizes`/`imageSizes`). The 1200 and 1280 px sources have at most one candidate above their width, so no check applies and none is claimed. Icons (fixed `width`, `1x/2x` from `imageSizes`) are checked unchanged.
  Cross-cutting: `multi-zone-routing-safety` applies to (b) and to every `next.config.ts` edit in (d)/(e) (C2): ToolEntry shape unchanged, rewrites unchanged, fallback still works, and a preview check that the tool list came from Sanity (H9, below).
- **s3 JS (result required, U5):** report bytes per chunk from `experimental-analyze`; confirm `@sanity/*` are absent from client chunks; route splitting: one route, nothing to split (recorded); dead dependencies: `depcheck`-style scan run once on dragon (not added), result recorded; the only client components are the motion epic's `TouchActivation` (m4) and `OpeningLink` (m6), as kept by motion decision D3; a test asserts that list. The App Router runtime is not removed (high risk, small gain). Expected result: "no change" unless the scan finds something.
- **s4 Third parties:** inventory (expected none) with cost; guard e2e: the browser makes no request to any origin other than the site itself (`cdn.sanity.io` is server-side only through `/_next/image`; corrected from r1). On previews the Vercel toolbar is suppressed with `x-vercel-skip-toolbar: 1` (motion §3.8); if it still injects, `vercel.live` is allow-listed on preview hosts only and listed in the inventory as "preview-only, not in production" (r2 H5).
- **s5 Redirects and caching:**
  (a) render-time href normalisation (`src/lib/href.ts`): only root-relative paths (`/x...`, not `//x`) get a trailing slash, and only when the last segment has no dot and the path does not start with `/.well-known/` (mirrors when Next's `trailingSlash` itself redirects); `?query` and `#hash` preserved; absolute URLs (same-origin or not), protocol-relative `//` and `target=_blank` links untouched; unit tests cover each case (r2 H4). Applies to Open/View and component chips, which are Sanity data (H8); Sanity content is not edited. Verified live by the grill: the slash form is the 308 target, so the final URL and the pages-tier relative-asset behaviour (`next.config.ts:25-53`) are unchanged. e2e: zero redirects on every same-origin link on `/`, and each of the 12 mounts' slash URL answers 200 on the preview.
  (b) proxy overhead check: for the pages-tier mounts, compare TTFB through the hub vs. the GitHub Pages origin (3 runs) and record it; no change planned unless the hub adds a measurable cost.
  (c) image caching (r2 H1): Sanity-sourced screenshots already carry `max-age=2592000` through `/_next/image`; only the fallback PNGs (Sanity unreachable) are `max-age=0`. Expected result: "no change", recorded with the header evidence; no `minimumCacheTTL` edit. HTML stays ISR 300 s.
  (b) and (c) need a Vercel target; if motion D7 is declined they are measured on production after the operator merges and recorded only (r2 H5).
- **s6 CLS + INP + motion re-probe:** CLS at 400 px with slow font and slow images. Lab INP proxy (H7; probe built in s0, rerun here): Playwright on dragon, Chromium CPU throttling 4x via CDP, `PerformanceObserver('event', {durationThreshold: 16})`, interactions = keyboard Tab x10 through the cards, tap on a chip and on Open with the target navigation intercepted (route held open, so the page does not unload), measured as the worst event duration; pass <= 200 ms. Motion: rerun motion m7's suite and probes; allowed updates (U2): only assertions on hrefs/redirects (s5) and image `src`/`sizes`/byte snapshots (s2) may change, each listed in the PR and shown in the sample; the suite runs in **every** speed story's gate, and s6 re-captures each motion moment and re-scores the gate.
- **s7 Approval sample (U4):** the same review page shape as motion m8, refreshed: per motion moment the frame sequences (desktop + phone), reduced-motion still and re-scored gate after the speed changes; the before/after table (production pair Story 0 | s0-prod, change pair s0-control | after) per route incl. guard columns; third-party list; dependencies with bytes; preview link. Iterate on the preview until the operator says yes.

Keep/drop rule (U5): bytes and request counts are deterministic: keep any change that reduces them without a timing regression beyond motion's tolerance. A timing-only change is kept if its median gain exceeds the run spread measured in s0; otherwise reverted and recorded.

## 4. What could go wrong

- Lab vs field: answered with the lab INP proxy and CrUX lookup; stated as lab.
- s2(b) GROQ change silently falling back (H9): `getTools()` swallows errors and `next.config.ts` builds rewrites from the same call. Mitigation: the e2e compares the preview's rendered mount list with production's (12 mounts) and requests all 12 slash URLs; a build with the fallback set fails the story.
- Preview env (H10): until motion D7 is done, all measurement is dragon `next build && next start` with the `NEXT_PUBLIC_*` values supplied at build time from `vercel env pull --environment=production` under `/pantheon/scratch` (motion §3.8); once done, control and branch previews. Never mix targets in one comparison.
- 404 (H11): measured by m2's method; branded 404 declined here unless the operator says otherwise (motion D4).
- AVIF encode cost on cold caches: measured before enabling.
- Href normalisation must not touch absolute URLs or new-tab links; unit-tested.

## 5. Dependencies and constraints

Motion epic merged (harness m1/m2, scripts in `scripts/perf/`, island m6). Same branch policy (`feat/tools-mdostal-com-speed`, PR to `main` left open), dragon for all browser runs, no `vercel --prod`, no secrets in the repo, no copy change, no paid model runs. Docs (C1): s2 updates `src/lib/tools.ts:145-147` comment and CONTEXT.md if ToolEntry docs change; s5 updates the `OpenAndSourceLinks` comment (`GroupedToolSections.tsx:77-91`), `.pHive/CONTEXT.md:40,44` (link shape) and the trailingSlash comment in `next.config.ts`; s7 adds a README "Performance" section (how to run `scripts/perf/`).

## 6. Operator decisions

- S-D1 Route scope: hub routes targeted; proxied mounts guarded, with follow-up speed epics in `portunus`, `rolodex`, `minerva`, `mapstack` repos (recommended).
- S-D2 Lab definition of "Good" (incl. lab INP proxy); Speed Insights on or off.
- S-D3 Security headers (out of scope; separate tiny PR recommended).
- S-D4 GROQ reads image dimensions (read-only, no schema change).
- S-D5 AVIF, if s2's measurement favours it.

## 7. Verification strategy

Table per route, two same-target pairs (production: Story 0 | s0-prod; change: s0-control | after) for LCP, CLS, TBT, FCP, JS KB, CSS KB, image KB, total KB, perf score (mobile and desktop), lab INP for `/`, 404 via m2's method, 12 mounts as guard (1 run; 3 if any moves beyond tolerance). Each story's PR text states its expected delta (from the story's `metric` block, checked against `perf-budget.json`) and the measured one. Byte comparisons use motion's `scripts/perf/allowances.json` mechanism: s0 adds one entry per speed story id (`s1-fonts` .. `s7-approval-sample`) with a 0 KB JS/CSS allowance against s0-control, and `scripts/perf/check-budget.mjs` (new in s0) checks a summary against `perf-budget.json`. The 404 guard uses the motion tolerance (LCP/FCP +100 ms, long-task sum +20 ms, CLS +0.01). Motion suite and probes green in every story.

## 8. Scale assessment

Small-to-medium; independent areas in order s0 -> s1 -> s2 -> s3 -> s4 -> s5 -> s6 -> s7 (s1/s3/s4 are small and may share a commit series). Methodology `tdd`: code stories write failing tests first; measure stories (s0, s3, s6) write `perf-budget.json` / expected-result assertions first.

## 15. Grill round 7 resolution

U1 s0 owns the speed entries in `allowances.json` (0 KB against s0-control) and `scripts/perf/check-budget.mjs`.

## 14. Grill round 6 resolution

U1 s2's hint criterion is per form factor: mobile LCP element carries preload + fetchpriority high; desktop LCP element is one of the two eager first-row cards. Notes: s0 reuses m2's 404 probe; expected deltas from metric blocks; allowances and 404 tolerance stated (§7); s4 and s7 repeat the motion-suite criterion.

## 13. Grill round 5 resolution

H1 byte check scoped to sources with two candidates above intrinsic width (s2e). U1 s3 names both client components; input line cites motion r4+.

## 12. Grill round 4 resolution

H1 the byte check compares two allowed candidates at or above the intrinsic width (s2e); notes: 1280 cap leaves today's screenshots unresized (s2b); s0 creates its own post-motion control (s0).

## 11. Grill round 3 resolution

H1 srcset test pins the emitted list and checks for no upscale cost; Sanity cap 1280 (s2b, s2e). U1 s0 runs s0-prod and s0-control; every table reference uses the two pairs (s0, s7, §7). V1 build-time env from `vercel env pull`, same as motion (§4).

## 10. Grill round 2 resolution

H1 image cache premise corrected; s5(c) expects "no change" (§2, s5c). H2 hint rule covers FrameworkCard and placeholders, explicit `fetchPriority` (s2c). H3 real widths, srcset config and pinned test (s2b, s2e). H4 normalisation mirrors Next's redirect rule (s5a). H5 Vercel-only items have a D7-declined path; toolbar suppressed (s2d, s5, s4). H6 404 is a guard measured by the Playwright probe (§1). U1 two same-target pairs (§1). U2 INP probe built in s0 (s0).

## 9. Grill round 1 resolution

V1 three columns, "before" = s0 (§1). V2 ids match motion r2 (m1 tokens + unit harness, m2 browser/perf harness + `scripts/perf/`, m6 island). H1 Story 0 numbers in §1 and motion `baseline.md`. H2 per-slot `sizes` (§3 s2a). H3 AVIF measured, a decision (s2d, S-D5). H4 position rule + `preload` prop, desktop second card eager (s2c). H5 repeat-visit measured first (s5c). H6 `next experimental-analyze` (verified present in 16.2.12). H7 lab INP proxy defined with throttle, interactions and 200 ms (s6). H8 chips normalised at render time (s5a). H9 mount-list comparison + 12-mount check (§4). H10 one target kind per comparison (§4). H11 404 via m2 method (§4). U1 S-D1 + guard rule (§1, §7). U2 allowed assertion updates, suite in every story (s6). U3 bytes + requests rule (s1). U4 s7 matches the brief's sample. U5 every area writes a result; keep/drop rule (§3). C1 docs per story (§5). C2 checklist on all `next.config.ts` edits (s2). P1 `perf-budget.json` first for measure stories (§8).
