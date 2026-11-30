# Grill Record — tools-mdostal-com-speed

**Source draft:** `.pHive/epics/tools-mdostal-com-speed/docs/design-discussion.md` (draft r6)
**CONTEXT.md substrate:** present
**inconsistency_risk_signals:** present (research-brief.md, 6 signals)
**round_number:** 6
**unresolved_count:** 1
**Generated:** 2026-11-30T18:24:34Z

Checked against: round 5's record (`grill-record-r5.md`, H1 and U1); the eight speed story files `stories/s0..s7` and `epic.yaml`; the motion epic's draft r4, `traceability.md`, `baseline.md` and its stories m2, m6, m8 (the lines the speed stories lean on); `research-brief.md`; `src/lib/sanity.ts`, `src/lib/tools.ts`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/GroupedToolSections.tsx`, `next.config.ts`, `package.json`, `.pHive/CONTEXT.md:30-50`; the unpacked Next 16.2.12 package (`dist/shared/lib/get-img-props.js:51-92,148,269,390-405,569,584`, `dist/shared/lib/image-config.js`, `dist/lib/load-custom-routes.js:529-552`, `dist/server/config-schema.js:611,618`, `dist/server/image-optimizer.js:861`, `dist/bin/next:88,117`, the `next/font/google` argument defaults); read-only requests to https://tools.mdostal.com on 2026-11-30 (the `/` HTML, `curl -I` on all 23 same-origin links with and without the slash, `curl -I` on one `/_next/image` URL). Not checked: any build, Lighthouse or Playwright run, Vercel project settings, Vercel's hosted image optimizer (only the Next source was read), `src/lib/site-config.ts`, the motion stories m1, m3, m4, m5 and m7 beyond their file lists.

Counting rule for this round: a finding is counted only if it is a concrete gap or contradiction a story writer or executor would trip on, or a factual error. A story that contradicts the draft counts. Operator decisions S-D1..S-D5 and motion D3/D7/D8 are treated as resolved by deviation.

## Summary

- Vocabulary mismatches: clean
- Hidden assumptions: clean
- Unresolved tensions: 1 finding
- Convention violations: clean
- Posture mismatches: clean

Round 5 resolution, by id:

| r5 id | Resolved in r6? | Where, and what was checked |
|---|---|---|
| H1 byte check has no pair for the 1200 px sources | yes | Line 30 now scopes the check to "each screenshot with at least two allowed candidates at or above its intrinsic width (today the 792 and 824 px sources: 828 and 1080)" and says the 1200 and 1280 px sources get no check and none is claimed. `s2-images.yaml:23-27` says the same. Live widths re-read today: 792, 824, 4 x 1200, 6 x 1280. Both candidates are in the proposed `deviceSizes`, so neither request is refused. |
| U1 s3 named one client component | yes | Line 32 names `TouchActivation` (m4) and `OpeningLink` (m6) "as kept by motion decision D3" with a test on that list; line 3 cites motion r4+. `s3-js.yaml:11-12,21` agrees. Motion r4 lines 24, 67, 86, 136 and D3 agree. |

Signal coverage: 1 -> resolved (S-D2, s0 probe); 2 -> resolved (S-D1); 3 -> resolved (s3); 4 -> resolved (not pursued); 5 -> resolved (s2b, checklist on line 31); 6 -> resolved (s5a; all 12 mounts and all 11 chips answer 308 without the slash and 200 with it, today).

## Vocabulary mismatches

Clean.

## Hidden assumptions

Clean. Facts re-verified in the Next 16.2.12 source and on production are listed in Notes.

## Unresolved tensions

- **U1** — s2's third acceptance criterion requires the LCP element to carry the hint on every form factor; the draft's hint rule gives the desktop LCP element no hint.
  - Draft location: line 28 ("the first card whose preview renders a real screenshot ... gets `preload` ... plus explicit `fetchPriority="high"` and `loading="eager"`. The second screenshot-bearing card gets `loading="eager"` only (desktop first row)").
  - Story location: `s2-images.yaml:35` ("Given `/` on the branch target, then the LCP element has fetchpriority=high and is not lazy, and a matching <link rel=preload> exists."), with no form factor stated.
  - Evidence: motion `baseline.md:21-22,45`: the LCP element is the first card (Allergy Locator) on mobile and the second card (Mapstack) on desktop. On a 1440 px viewport both first-row screenshots fill equal 414 px slots, so which one is reported as LCP depends on which paints first. Under the draft's rule the second card has no `fetchPriority` and no preload link. Motion m2's Playwright projects include `chromium-desktop 1440x900`, and s0 and s6 run Lighthouse on mobile and desktop.
  - Tension: an e2e written from the criterion as worded can fail or flake on the desktop project while the code follows the draft's rule exactly. The draft never states this criterion; the story added it.
  - Question for planner: is the criterion meant for the phone project only (where the first screenshot card is the LCP element), or should it assert the rule's own outcome on every project (first screenshot card hinted, second eager, rest lazy) instead of naming the LCP element?

## Convention violations

Clean. Docs per story (line 55; `s2`, `s5`, `s7` cross_cutting) and the routing checklist on `next.config.ts` edits (line 31; `s2`, `s5` cross_cutting) stand. File and line references in the stories match the current source (`GroupedToolSections.tsx:37-58,77-91,97,104,208`; `tools.ts:145-148`; `sanity.ts:32-35,39-50`; `.pHive/CONTEXT.md:40,44`).

## Posture mismatches

Clean.

## Notes

- Verified, no finding (Next 16.2.12 source): image defaults are `formats: ['image/webp']`, `minimumCacheTTL: 14400`, `deviceSizes` up to 3840, `imageSizes` up to 384; `preload || priority` drives the preload link, `fetchPriority` is passed through as given, `preload` with `priority` throws and `preload` with `loading="lazy"` throws; `getWidths` matches `vw` only at the start of a token, so both `calc(...)` slots get every `deviceSizes` + `imageSizes` entry; the config schema accepts the proposed lists (integers 1..10000, at most 25 entries, no ordering rule between the two lists); the optimizer resizes with `withoutEnlargement: true`; the trailing-slash redirect adds a slash only when the last segment has no dot and the path does not start with `.well-known`; `next experimental-analyze` exists and is Turbopack-only; `next/font/google` defaults are `display: 'swap'`, `preload: true`, `adjustFontFallback: true`.
- Verified, no finding (production, today): `/_next/image` for a Sanity screenshot answers `image/webp` with `cache-control: public, max-age=2592000, must-revalidate` (the draft omits `must-revalidate`; the conclusion in s5(c) is unchanged); the page has one font preload; the 12 screenshots and their widths match line 27; the per-slot `sizes` arithmetic on line 26 matches `max-w-4xl px-6`, `gap-5` and `sm:w-72` in the source.
- Draft and story differ in wording, not counted because the story settles it the way §1 and §4 of the draft already say: line 23 says s0 "builds the lab INP probe ... and the 404 probe"; `s0-rebaseline.yaml:23,70-71` reuses motion m2's `scripts/perf/probe-404.mjs` (which `m2-proof-harness.yaml:24,84` creates) and adds only `probe-inp.mjs`.
- Not counted (an implementable reading exists): line 67 says each story's PR states its expected delta "from `perf-budget.json`", while `s0-rebaseline.yaml:31` puts only the "Good" thresholds and the motion tolerance in that file; the per-story expected values live in each story's `metric` block (s1 47.6 KB, s2 s0-control minus 200 ms, s3 no rise, s4 0, s5 1 to 0, s6 at most 200 ms).
- Not counted: line 39 and line 67 say the motion suite runs in every speed story's gate. `s1`, `s2`, `s3`, `s5` and `s6` carry it as an acceptance criterion; `s4` (adds a guard e2e and a results row, no shipped code) and `s7` do not repeat it; `epic.yaml:5` states it for the epic.
- Not counted, carried from rounds 3-5: the 404 guard's "no worse than s0-control" (`s6-cls-inp-reprobe.yaml:21`) has no stated tolerance of its own; the "served type" test needs a browser `Accept` header; §9's "V1 three columns" is the round 1 note, superseded by §10 and §11.
- Motion side, listed for the motion epic's own pass: `m6-opening-confirm.yaml:13` still calls `OpeningLink` "the only \"use client\" component" while its own line 30 and motion r4 name two. The speed draft and `s3` follow the two-component reading.
- The speed stories add the story ids s1..s6 to runs of motion's `scripts/perf/compare.mjs`, whose JS and CSS allowances come from `allowances.json` keyed by `--story`. No speed story lists that file. The speed criteria state the rule directly ("JS KB does not rise"), so the rule is implementable; noted for the s0 check script.

## Out of scope (this pass)

Grill does NOT propose solutions, score quality, gate work, or prioritize findings. Each finding ends with a question for the planner; the planner's job is to revise the draft (or document accepted deviations) before stories are written.
