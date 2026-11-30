# Grill Record — tools-mdostal-com-speed

**Source draft:** `.pHive/epics/tools-mdostal-com-speed/docs/design-discussion.md` (draft r7)
**CONTEXT.md substrate:** present
**inconsistency_risk_signals:** present (research-brief.md, 6 signals)
**round_number:** 7
**unresolved_count:** 1
**Generated:** 2026-11-30T18:28:34Z

Checked against: round 6's record (`grill-record-r6.md`, U1 and its notes); `epic.yaml` and the eight story files `stories/s0..s7`; the motion epic's draft r6 and `traceability.md`, plus `baseline.md:10-23,45-66` and the lines of motion stories m1, m2, m4, m6, m8 that name `scripts/perf/` files; `research-brief.md`; `src/lib/sanity.ts`, `src/lib/tools.ts`, `src/lib/site-config.ts`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/GroupedToolSections.tsx`, `next.config.ts`; the unpacked Next 16.2.12 package (`dist/shared/lib/get-img-props.js:51-92,148,269,397-405,569,584`, `dist/client/image-component.js:219`); read-only requests to https://tools.mdostal.com on 2026-11-30 (`/` HTML, `curl -I` on `/portunus` and `/portunus/`, `curl -I` on one Sanity screenshot through `/_next/image/` at w=828, 1080 and 500).

Not checked: any build, Lighthouse or Playwright run; Vercel project settings; Vercel's hosted image optimizer's resize behaviour (only the Next source was read); `.pHive/CONTEXT.md` beyond lines 30-50; `globals.css`; the motion stories m3, m5, m7; the 22 other same-origin links (round 6 checked all 23).

Counting rule for this round: a finding is counted only if it is a concrete gap, contradiction or factual error a story writer or executor would trip on. A story that disagrees with the draft counts. Operator decisions S-D1..S-D5 and motion D3/D7/D8 are treated as resolved by deviation. Style and requests for more detail are not counted.

## Summary

- Vocabulary mismatches: clean
- Hidden assumptions: clean
- Unresolved tensions: 1 finding
- Convention violations: clean
- Posture mismatches: clean

Round 6 resolution, by id:

| r6 item | Resolved in r7? | Where, and what was checked |
|---|---|---|
| U1 s2's LCP criterion had no form factor | yes | `s2-images.yaml:35` now reads: at 400 px the LCP element is the first screenshot-bearing card's image with fetchpriority=high, not lazy, with a matching preload link; at 1440 px the LCP element is one of the two first-row screenshot images and neither is lazy. This matches the draft's rule on line 28 (first card hinted, second eager) and `baseline.md:21-22,45` (first card on mobile, second on desktop). §14 records it. |
| Note: line 23 said s0 builds the 404 probe | yes | Line 23 now says s0 "reuses motion m2's 404 probe (`scripts/perf/probe-404.mjs`)"; `s0-rebaseline.yaml:23,62-63` agrees; `m2-proof-harness.yaml:24,84` creates the file. |
| Note: expected deltas "from `perf-budget.json`" | yes | Line 67: expected delta "from the story's `metric` block, checked against `perf-budget.json`". Each of s1..s6 has a metric block; `s0-rebaseline.yaml:31` puts the thresholds and tolerance in the budget file. |
| Note: s4 and s7 did not repeat the motion-suite criterion | yes | `s4-third-parties.yaml:20` and `s7-approval-sample.yaml:21` now carry it. |
| Note: 404 guard had no stated tolerance | yes | Line 67 gives it (LCP/FCP +100 ms, long-task sum +20 ms, CLS +0.01); `s6-cls-inp-reprobe.yaml:21` says "no worse than s0-control" and the budget file holds the tolerance. |
| Note: speed story ids and `allowances.json` | partly | Line 67 now states the mechanism. No story owns the file change: see U1 below. |

Signal coverage: 1 -> resolved (S-D2, s0 probe); 2 -> resolved (S-D1); 3 -> resolved (s3); 4 -> resolved (not pursued); 5 -> resolved (s2b, checklist on line 31); 6 -> resolved (s5a; `/portunus` answers 308 to `/portunus/`, which answers 200, today).

## Vocabulary mismatches

Clean.

## Hidden assumptions

Clean. Facts re-checked this round are listed in Notes.

## Unresolved tensions

- **U1** — The draft now says byte comparisons run through `scripts/perf/allowances.json` "with a speed table"; no speed story creates that table, and s0's check script has no file either.
  - Draft location: line 67 ("Byte comparisons use motion's `scripts/perf/allowances.json` mechanism with a speed table (no story may add bytes beyond the s0-control value)"). New in r7.
  - Story location: `s0-rebaseline.yaml:65-71` lists three files to change (`perf-budget.json`, `speed-baseline.md`, `scripts/perf/probe-inp.mjs`). Its test-spec step (line 41) writes "a check script that compares a summary against" the budget, with no path. No file list in s1..s7 names `scripts/perf/allowances.json`, `compare.mjs` or a check script.
  - Evidence: `m2-proof-harness.yaml:20-22` defines `compare.mjs --story <id>` as the lookup into `allowances.json`, whose entries are motion story ids with positive cumulative allowances against the motion control (JS +0.2, +0.5, +2.0 KB; CSS +2 KB). The speed control is a new branch at post-motion `main`, so those entries do not apply. s1, s2, s3, s4 and s5 each carry "Lighthouse vs s0-control within tolerance", which is that script's job.
  - Tension: the first speed story to run the comparison (s1) passes a story id the file does not hold, and what `compare.mjs` does with an unknown id is not defined in m2. The rule itself is clear (zero allowance against s0-control); the owner of the entries and of the check script is not.
  - Question for planner: does s0 add the speed entries to `scripts/perf/allowances.json` and commit its check script under `scripts/perf/` (both in its file list), or do the speed stories compare bytes with s0's check script alone and line 67 drops the allowances mechanism?

## Convention violations

Clean. Docs per story (line 55) and the routing checklist on `next.config.ts` edits (line 31) stand; `s2`, `s5` and `s7` carry them.

## Posture mismatches

Clean.

## Notes

- Verified, no finding (Next 16.2.12 source): `preload` with `loading="lazy"` throws and `preload` with `priority` throws; `loading="eager"` with `preload` is accepted; `fetchPriority` is passed through as given; `getWidths` matches `vw` only at the start of a token, so both `calc(...)` slots get every `deviceSizes` + `imageSizes` entry.
- Verified, no finding (production, today): the 12 screenshots are 792, 824, 4 x 1200 and 6 x 1280 px wide; a Sanity screenshot through `/_next/image/` answers `image/webp` with `cache-control: public, max-age=2592000, must-revalidate`; w=500 (outside the configured sizes) answers 400; all 36 images are `loading="lazy"` and none has `fetchPriority="high"`; one font preload; 23 same-origin links on `/`.
- Measured today, not a finding: the 824 px screenshot at w=828 is 13,306 bytes and at w=1080 is 18,002 bytes. Today's source is the Sanity upscale to 1200 px, so this difference is the upscale cost s2(b) removes. The 5 % check in s2(e) rests on Vercel's hosted optimizer not enlarging a source, which I could not check from the Next source alone. The check itself will show it on the target.
- Not counted: production serves the optimizer at `/_next/image/` (with the slash, from `trailingSlash: true`). The draft and stories write `/_next/image`. A test that matches on the path prefix works for both.
- Not counted: `s2-images.yaml:35` names "the two first-row screenshot images" at 1440 px. That holds for today's order (two ToolCards first). If a FrameworkCard (full width) ever renders first, the first row has one image; the rule on line 28 still applies as written.
- Not counted: `s2-images.yaml:37` says "the preview". If motion D7 is declined the target is the dragon build with production env (line 48), and the same check applies there.
- Not counted, carried: the "served type" test needs a browser `Accept` header; §9's "V1 three columns" is the round 1 note, superseded by §10 and §11.

## Out of scope (this pass)

Grill does NOT propose solutions, score quality, gate work, or prioritize findings. Each finding ends with a question for the planner; the planner's job is to revise the draft (or document accepted deviations) before stories are written.
