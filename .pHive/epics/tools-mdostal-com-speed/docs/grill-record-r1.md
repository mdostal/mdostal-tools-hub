# Grill Record — tools-mdostal-com-speed

**Source draft:** `.pHive/epics/tools-mdostal-com-speed/docs/design-discussion.md` (draft r1)
**CONTEXT.md substrate:** present
**inconsistency_risk_signals:** present (research-brief.md, 6 signals)
**round_number:** 1
**unresolved_count:** 21
**Generated:** 2026-11-30T17:50:12Z

Checked against: worktree at `5990144` (source files cited by `file:line`), the operator's motion + speed brief, the motion epic's draft and research brief, and `curl -I` on https://tools.mdostal.com (2026-11-30). Not checked: Sanity CDN responses, Vercel project settings and env, any build, Lighthouse or Playwright run. Next.js 16 behavior is stated from the Next 16 release notes and docs as I know them; `node_modules` is not installed in the worktree, so none of it was confirmed against the installed 16.2.12 source. Those items are marked "not verified here".

## Summary

- Vocabulary mismatches: 2 findings
- Hidden assumptions: 11 findings
- Unresolved tensions: 5 findings
- Convention violations: 2 findings
- Posture mismatches: 1 finding

Signal coverage: signal 1 (lab proxy) -> H7, U1; signal 2 (every public route) -> U1; signal 3 (dead dependencies) -> U5; signal 4 (client router) -> addressed by the draft (line 22, not proposed); signal 5 (Sanity image path) -> H2, H9, C2; signal 6 (trailing-slash href) -> H8 (the mount links themselves check out live, see Notes).

## Vocabulary mismatches

- **V1** — "baseline" and "before" name two different measurements.
  - Draft location: line 3 ("the motion epic's `baseline.md` (Story 0)"), line 19 ("s0 Re-baseline after motion merges ... Output: `speed-baseline.md`"), line 48 ("Before/after table per route").
  - Reference: operator brief, EPIC 2: "Baseline from epic 1's numbers."
  - The draft never says which one is the "before" column: the pre-motion Story 0 numbers, or the post-motion s0 numbers. They differ by whatever the motion epic changed.
  - Question for planner: which measurement is "before" in the table the operator sees, and is the other one shown too?

- **V2** — The motion story ids the draft depends on do not match the motion draft.
  - Draft location: line 19 ("`scripts/perf/baseline.sh`, committed in motion m2"), line 38 ("Depends on the motion epic's harness (m1, m2)").
  - Reference: motion `design-discussion.md` §3.1 heading "Motion tokens (m1)"; m2 appears once, line 25 ("m2's axe/keyboard baseline"), with no section; the harness story that motion `research-brief.md` §6 calls for has no id; `scripts/perf/baseline.sh` is named nowhere in either motion document.
  - Question for planner: which motion stories are the harness and the perf script, by the ids the motion epic will really use, and does the motion draft need the script added so this dependency exists?

## Hidden assumptions

- **H1** — The draft's inputs and the script it reuses do not exist in the repo, and the draft carries no baseline numbers.
  - Draft location: line 3 (`baseline.md` as an input), line 19 (`scripts/perf/baseline.sh`).
  - Evidence: `.pHive/epics/tools-mdostal-com-motion/docs/` holds only `design-discussion.md` and `research-brief.md`; `scripts/` holds `crawl-github-repos.mjs`, `migrate-tools-to-sanity.mjs`, `readme-sync`; there is no `scripts/perf/`. `package.json:5-10` has no test, typecheck or perf script.
  - Why this matters: with no numbers in the draft, nobody can tell whether `/` already meets "Good" (line 11) today, which decides whether this is an improvement epic or a prove-and-guard epic, and which stories line 52 would drop.
  - Question for planner: where are the Story 0 numbers, and what do they say about LCP, CLS and TBT on mobile for `/` and the 404 today?

- **H2** — The proposed `sizes` value does not match the layout in code.
  - Draft location: line 21, s2(a) ("`(min-width: 896px) 432px, (min-width: 640px) 50vw, 100vw`").
  - Evidence: the container is `max-w-4xl px-6` (`src/app/page.tsx:39`), so the content width tops out at 896 - 48 = 848 px; the grid is two columns with `gap-5` (`src/app/GroupedToolSections.tsx:253`), so a card is (848 - 20) / 2 = 414 px, not 432. The same `ToolPreview` (`GroupedToolSections.tsx:37-58`, `sizes` at `:44`) also renders inside `FrameworkCard`, whose image slot is `sm:w-72` = 288 px at 640 px and up (`:187`). One `sizes` string cannot describe both slots.
  - Why this matters: s2(a) is the story's first measurable change; a wrong slot width picks the wrong srcset candidate and the "expected delta" (line 48) is computed from a wrong number.
  - Question for planner: what is the slot width per card type, and does `ToolPreview` take `sizes` from its caller?

- **H3** — "`/_next/image` ... emits AVIF/WebP" assumes AVIF is on. It is not.
  - Draft location: line 21, s2(b).
  - Evidence: `next.config.ts:22-24` sets only `remotePatterns`; the Next default for `images.formats` is WebP only (not verified against the installed source). Live check: `curl -I -H 'Accept: image/avif,image/webp,*/*' 'https://tools.mdostal.com/_next/image?url=%2Fscreenshots%2Fallergy-locator.png&w=640&q=75'` answers `content-type: image/webp`.
  - Why this matters: the brief asks for "modern formats"; the draft claims AVIF without a config change, and AVIF has its own cost (slower first encode, a second cache entry per image).
  - Question for planner: is AVIF in or out, and if in, which story sets `images.formats` and measures the encode cost?

- **H4** — "The first card image" is treated as a fixed element, and `priority`, `preload` and `fetchPriority` as one switch.
  - Draft location: line 21, s2(c) and (d).
  - Evidence: card order is Sanity `sortOrder` (`src/lib/sanity.ts:39`), changed by a Studio publish with no deploy; the first tool may be a `FrameworkCard` or a card with no screenshot (placeholder branch, `GroupedToolSections.tsx:49-57`). `ToolPreview` has no way to know its position (`:37`). Next 16 deprecates `priority` on `next/image` in favor of `preload`, and its docs treat `preload` (a `<link rel="preload">` in the head), `fetchPriority="high"` and `loading="eager"` as different tools (not verified here). On desktop both cards of the first row are above the fold and stay `loading="lazy"` under (d).
  - Why this matters: a hint decided from one Lighthouse run goes stale when the editor reorders tools; the brief's "priority on the LCP element" then points at the wrong image or at none.
  - Question for planner: what rule in code picks the hinted image, which of the three mechanisms is used, and what happens on desktop where two images share the first row?

- **H5** — s5(b) assumes screenshots are re-optimized every ISR window and that `minimumCacheTTL` fixes it.
  - Draft location: line 24 ("set `images.minimumCacheTTL` (for example 1 day) so screenshots are not re-optimized each ISR window").
  - Evidence: the optimizer cache is keyed by image URL, width and quality; an ISR regeneration of the HTML emits the same URLs (`src/lib/tools.ts:148`), so nothing ties re-optimization to the 300 s window. Next 16 raised the `minimumCacheTTL` default to 4 hours (not verified here). Live: the `/_next/image` response carries `cache-control: public, max-age=0, must-revalidate`, which is what the browser sees whatever the TTL is.
  - Why this matters: the story may change a setting that moves no measured number, while the header a returning visitor's browser obeys stays the same.
  - Question for planner: what is the measured problem here (CDN re-optimization, or browser revalidation on repeat visits), and which header or setting changes it?

- **H6** — `@next/bundle-analyzer` is assumed to work on this build.
  - Draft location: line 19 (s0 bundle report).
  - Evidence: `package.json:7` builds with plain `next build`; Next 16 builds with Turbopack by default, and `@next/bundle-analyzer` is a webpack plugin (not verified here against 16.2.12; Next 16.1 added its own analyzer command for Turbopack).
  - Why this matters: s0's bundle report, and the brief's "new dependencies with their bundle cost", depend on a tool that may print nothing, or report a webpack build that is not what ships.
  - Question for planner: which tool produces the per-chunk bytes for the bundler that production really uses?

- **H7** — The lab INP method does not measure INP as defined, and has no pass value.
  - Draft location: line 11 (no INP number in the "Good" definition), line 25 ("Tab through cards, press Open, hover a card ... reported as lab INP"), line 30.
  - Evidence: INP counts clicks, taps and key presses; hover is not an INP interaction. Pressing Open is a full navigation away (`GroupedToolSections.tsx:96-108`), so the page unloads before a `PerformanceObserver` on it can report the event. Research brief: "No client JS handlers" (CLS / INP section). Desktop Chromium on dragon with no CPU throttling is not a mobile proxy. Core Web Vitals "Good" is INP <= 200 ms; the draft's definition lists LCP, CLS and TBT only.
  - Why this matters: this is the draft's answer to signal 1 and to the brief's "INP on the main interactions"; as written it can only report a number that is not INP, against no threshold.
  - Question for planner: which interactions are measurable on a page with no handlers, under what CPU throttle, against what number, and is that number part of "Good" or only reported?

- **H8** — s5(a) covers the Open / View buttons but not the component chips, whose hrefs are Sanity data.
  - Draft location: line 24 ("card links point straight at `/<mount>/` ... e2e asserts zero redirects on every Open/View link").
  - Evidence: chips render `href={c.href}` (`GroupedToolSections.tsx:208`) from `components[]`, stored without a trailing slash in Sanity (`.pHive/CONTEXT.md:24`, `href: "/portunus"`) and in the fallback (`src/lib/tools.ts:121-131`). Live: `/framework/components/video-tour` answers 308 to `/framework/components/video-tour/`, same as `/portunus` -> `/portunus/`.
  - Why this matters: "the 308 disappears" (line 24) is false for up to 11 links on the featured card, and the e2e as worded would pass anyway.
  - Question for planner: are chip links in scope, and if so is the slash added in code at render time or by editing content in the personal-site Sanity project (which this repo does not own)?

- **H9** — The risk list for the GROQ change misses the silent-fallback path that also drives the rewrites.
  - Draft location: line 21 (s2(b), "the GROQ query can return via `screenshot.asset->metadata.dimensions`"), line 32, line 44.
  - Evidence: `getTools()` swallows every error and returns `FALLBACK_TOOLS` (`src/lib/tools.ts:164-177`); `next.config.ts:55` builds the rewrite table from the same call at build time. A query that errors, or a projection that changes `screenshot` so `sanityImageUrl` no longer accepts it (`src/lib/sanity.ts:32-35`, `SanityToolDoc` at `:52-63`), yields a green build whose rewrites cover only the fallback set, so mounts that exist only in Sanity start answering 404.
  - Why this matters: line 32 names only "a wrong width hides a screenshot"; the larger failure is a live tool's route disappearing with no build error, which is exactly what `multi-zone-routing-safety` guards.
  - Question for planner: what check proves, on the preview, that the tool list came from Sanity and that all 12 mounts still answer 200 after the query change?

- **H10** — Before and after are assumed to be measured on the same thing.
  - Draft location: line 11 ("Lighthouse mobile (dragon ...)"), line 19, line 26 (s7 preview), line 48.
  - Evidence: motion draft §7 measures "`next start` of the branch build and then the Vercel preview"; the research briefs' numbers and headers come from production. A `next start` on dragon has no Vercel CDN and a local image optimizer. A fresh preview has cold HTML and image caches. Motion `research-brief.md` §1 lists only `NEXT_PUBLIC_PAGE_TITLE` and `NEXT_PUBLIC_SITE_URL` in the production env; whether the Sanity variables (`src/lib/sanity.ts:14-15`) exist in the Preview environment, and on dragon, is not stated. Without them the page renders `FALLBACK_TOOLS` with local PNGs, a different page from production, and s2's Sanity path is never exercised. Not verified here: Preview env contents, and whether Deployment Protection lets Lighthouse reach a preview at all.
  - Why this matters: a before/after table across different hosts, caches or tool lists measures the environment, not the change.
  - Question for planner: what exact URL and cache state does each column come from, and how is it shown that the preview serves the Sanity tool list?

- **H11** — The 404 route is assumed to be measurable with the same Lighthouse run.
  - Draft location: lines 9, 11, 48 (404 in scope, in the "Good" target and in the table).
  - Evidence: `/nope-404/` answers status 404 (live check). Lighthouse treats a 4xx main document as a load error unless told to ignore the status code (not verified here on 12.8.2). No `not-found.tsx` exists (`src/app/` listing), so the page is the framework default; motion draft §3.6 hands a branded 404 to "the speed epic or a follow-up", and the speed draft does not mention it.
  - Question for planner: how is the 404 measured, and does this epic take or decline the branded 404 the motion draft passes to it?

## Unresolved tensions

- **U1** — The brief's target is "every public route"; the draft makes the 12 proxied mounts a guard column and does not ask the operator.
  - Draft location: line 9, line 42-44 (no scope question; the motion draft asks its own in its §6 Q1).
  - Tension: if a proxied mount is not "Good", the epic as drafted still finishes, while the brief's target is unmet. Line 9 also says the hub "must not make them slower" with no number or run count for that guard (motion §7 uses 1 run each, which the motion draft itself calls too noisy for native routes).
  - Question for planner: is the narrowed target an accepted deviation the operator signs, and what is the guard's pass rule for a mount?

- **U2** — "Motion e2e + probes ... must pass unchanged" against stories that change what those tests look at.
  - Draft location: line 48 and line 25 (rerun in s6) against line 34 ("runs in every speed story"), line 21 (image src and `sizes`), line 24 (hrefs).
  - Tension: motion §3.7 asserts a screenshot match against the still frame and that Enter on Open navigates; motion §3.5 designs the confirm state around "after a 308 today". s2 changes image bytes and s5 removes the 308 and changes every Open/View href. Either the motion tests are loose enough to miss these, or they must be edited, which is not "unchanged". Lines 25/48 and line 34 also disagree on when the suite runs.
  - Question for planner: which motion assertions may the speed epic update, who approves a changed snapshot, and does the suite run per story or once in s6?

- **U3** — s1's possible switch to static weights against s1's own assertion of exactly one font preload.
  - Draft location: line 20.
  - Tension: `src/app/layout.tsx:6-9` loads one variable Inter file. Three static weights mean up to three files and preloads, or, if the font service answers each weight with the same variable file, no saving at all (not verified here). The brief's "subset" item is then either a change that breaks the test or "no change".
  - Question for planner: what is the decision rule (bytes, request count, or both), and is "already latin subset, variable, no change" an acceptable outcome for the brief's fonts line?

- **U4** — s7's review page lists less than the brief's approval sample requires.
  - Draft location: line 26 ("before/after table, the motion re-probe proof, and the dependency/bytes list").
  - Tension: the brief makes the sample "a hard gate for both epics" and lists, per signature moment, a video or frame sequence on desktop and phone, the reduced-motion version, the gate score, and Lighthouse before/after. The draft does not say whether "motion re-probe proof" means re-captured sequences and a re-scored excellence gate after the speed changes, or a pass/fail line. "Keep iterating on the preview until then" is also not stated.
  - Question for planner: does the speed sample re-show and re-score each motion moment, or link the motion epic's sample, and is that the operator's call?

- **U5** — "Stories ... can be dropped if s0 shows nothing to gain" against the brief's list of areas to cover.
  - Draft location: line 52, line 31 ("counts as an improvement only beyond the motion epic's tolerances"), line 22.
  - Tension: the brief says "Cover" fonts, images, JS (server/client boundaries, route splitting, remove dead dependencies), third parties, caching. A dropped story leaves an area with no recorded finding. s3 names no output for route splitting or dead dependencies (signal 3; `package.json:11-17`). The motion tolerances (motion §7: 100 ms LCP, 20 ms TBT, 1 KB JS) were written as regression limits; used as the bar for "improvement" they would also discard a real 80 ms LCP gain.
  - Question for planner: does every brief area get a written result even when no code changes, and what is the rule for keeping a change whose gain is inside tolerance?

## Convention violations

- **C1** — The `documentation` cross-cutting concern is not planned for.
  - Draft location: lines 21 and 24 (no doc list).
  - Convention: `.pHive/cross-cutting-concerns.yaml:2-16` ("Which documentation files reference the behavior this story changes?").
  - Evidence: the link shape `/<mount>` is documented in `.pHive/CONTEXT.md:40,44`, in the comment block at `GroupedToolSections.tsx:77-91`, and the `1200` width and `sizes` rationale in the comment at `src/lib/tools.ts:145-147`; the trailing-slash rationale lives in `next.config.ts:25-52`.
  - Question for planner: which docs and comments does each of s2 and s5 update?

- **C2** — The `multi-zone-routing-safety` checklist is applied to s2's edits of `sanity.ts` and `tools.ts` only.
  - Draft location: line 21 (last sentence).
  - Convention: `.pHive/cross-cutting-concerns.yaml:36-52`, `applies_when` includes any change to `next.config.ts`.
  - Evidence: s2(e) (`images.imageSizes` / `deviceSizes`), any `images.formats` change (H3) and s5(b) (`images.minimumCacheTTL`) all edit `next.config.ts`, the file that holds `trailingSlash` (`:53`) and both rewrite tiers (`:56-105`).
  - Question for planner: do s2(e) and s5(b) carry the checklist too, with the live tools re-verified after each?

## Posture mismatches

- **P1** — Methodology `tdd` is declared for stories that have no test to write first.
  - Draft location: line 52 ("Methodology `tdd`"), against lines 19, 22, 25 (s0, s3, s6 are measure-and-report).
  - Posture reference: operator brief ("/execute --methodology tdd"); `hive.config.yaml` default `bdd` (motion `research-brief.md` §2).
  - Only s1, s4 and s5 name an assertion (font preload count, off-origin request guard, zero redirects). s2 names none, though it has checkable facts (srcset widths, `sizes`, the hinted image, the content type served).
  - Question for planner: what is the failing-first test for s2, and how are s0, s3 and s6 executed under `tdd` (a stated exception, or assertions on the report's contents)?

## Notes

- Verified live and consistent with the draft's s5(a) claim for mount links: `/portunus` 308 -> `/portunus/` 200 (pages tier, HTML, `cache-control: max-age=600`); `/allergy-locator` 308 -> `/allergy-locator/` 200 (live tier). Linking straight to the slash form lands on the same final URL the browser reaches today, so the 2026-09-14 relative-asset fix (`next.config.ts:25-53`) is not disturbed by the href change itself. This is two mounts, not all 12.
- s4's guard allows `cdn.sanity.io` (line 23), but the browser never contacts that host today: every image goes through same-origin `/_next/image` (`GroupedToolSections.tsx:40-46`, `next.config.ts:22-24`). The same applies to the motion probe that blocks `cdn.sanity.io` in the browser (motion §7), which blocks nothing.
- s2(e) restricts srcset widths "so the srcset does not advertise 3840w for an 824 px source". Whether an advertised width above the source costs anything depends on the optimizer not upscaling; no measured cost is cited.
- The research brief's claim that Sanity upscales the 824 px source at `w=1200` (Images section) is not shown with evidence, and I did not check it. s2(b) and open question 3 rest on it.
- Research brief citation `src/lib/tools.ts:111,170` for `revalidate: 300`: line 170 is correct; line 111 is an `originUrl` in the fallback list.
- The `→` glyph in "Open →" (`GroupedToolSections.tsx:100`) may sit outside the `latin` subset range of the font, in which case it renders from a fallback font. Not verified; relevant to s1 only if the subset is narrowed or the arrow is animated by the motion epic.
- Open question 1 (line 42) offers Speed Insights as the only route to field data and does not say whether CrUX has any data for this origin; the research brief says only that it "may have too little traffic".

## Out of scope (this pass)

Grill does NOT propose solutions, score quality, gate work, or prioritize findings. Each finding ends with a question for the planner; the planner's job is to revise the draft (or document accepted deviations) before stories are written.
