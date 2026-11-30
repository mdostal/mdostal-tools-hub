# Grill Record — tools-mdostal-com-speed

**Source draft:** `.pHive/epics/tools-mdostal-com-speed/docs/design-discussion.md` (draft r5)
**CONTEXT.md substrate:** present
**inconsistency_risk_signals:** present (research-brief.md, 6 signals)
**round_number:** 5
**unresolved_count:** 2
**Generated:** 2026-11-30T18:19:46Z

Checked against: round 4's record (`grill-record-r4.md`, 1 finding, 3 notes on lines 27 and 23); the motion epic's draft r4 and `traceability.md`; `research-brief.md`; `src/lib/sanity.ts`, `src/lib/tools.ts` (lines 95-177), `next.config.ts`, the class names in `src/app/GroupedToolSections.tsx` and `src/app/page.tsx`; the unpacked Next 16.2.12 package (`dist/shared/lib/get-img-props.js:51-92,148,269,390-405,584`, `dist/server/image-optimizer.js:610-628`); read-only requests to https://tools.mdostal.com (2026-11-30: `curl -I /portunus`, and the `/` HTML for the Sanity asset URLs). Not checked: any build, Lighthouse or Playwright run, Vercel project settings, Vercel's hosted image optimizer (only the Next source was read), `src/lib/site-config.ts`, `src/app/layout.tsx`, motion `baseline.md`.

Counting rule for this round: a finding is counted only if it is a concrete gap or contradiction a story writer would trip on, or a factual error. Operator decisions S-D1..S-D5 and motion D3/D7/D8 are treated as resolved by deviation.

## Summary

- Vocabulary mismatches: clean
- Hidden assumptions: 1 finding
- Unresolved tensions: 1 finding
- Convention violations: clean
- Posture mismatches: clean

Round 4 resolution, by id:

| r4 id | Resolved in r5? | Where, and what was checked |
|---|---|---|
| H1 byte check at a refused width | partly | Line 30 now compares "the two smallest allowed candidates at or above its intrinsic width", both in the proposed lists, so no request answers 400. It works for the 792 and 824 px sources (828 and 1080). For the four 1200 px sources only one such candidate exists; see H1 below. |
| Note: line 27 "wider than 1200 keep a downscale" | yes | Line 27 now reads "with the 1280 cap Sanity resizes none of today's screenshots and only a future wider upload". Live widths re-read today: 792, 824, 4 x 1200, 6 x 1280. |
| Note: s0 control branch | yes | Line 23: "a fresh `perf/control` branch at the post-motion `main` commit, since motion's control sits on the pre-motion commit and is deleted after m8". Agrees with motion r4 §3.8. |

Signal coverage: 1 -> resolved (S-D2, s0 probe); 2 -> resolved (S-D1); 3 -> resolved (s3, but see U1 on its client-component sentence); 4 -> resolved (not pursued); 5 -> H1 (test wording only); 6 -> resolved (s5a; `/portunus` still answers 308 to `/portunus/`).

## Vocabulary mismatches

Clean.

## Hidden assumptions

- **H1** — s2(e)'s byte check assumes every screenshot narrower than 1280 px has two allowed candidates at or above its intrinsic width; the four 1200 px screenshots have one.
  - Draft location: line 30 ("for each screenshot narrower than 1280 px: the two smallest allowed candidates at or above its intrinsic width (e.g. 828 and 1080 for an 824 px source ...) differ in bytes by no more than 5 %").
  - Evidence: the proposed `deviceSizes` are 414, 640, 828, 1080, 1280. Live intrinsic widths (asset URLs in the production HTML, read today): 792 (1), 824 (1), 1200 (4), 1280 (6). For a 1200 px source the only allowed width at or above 1200 is 1280. So the rule has a pair for 2 of the 6 screenshots it names and nothing to compare for the other 4.
  - Why this matters: the test as worded cannot be written for 4 of its 6 subjects, and the draft does not say whether those are skipped or compared some other way.
  - Question for planner: for a screenshot with only one allowed candidate at or above its intrinsic width, is the check skipped (and recorded as such), or is a different pair compared?

## Unresolved tensions

- **U1** — s3 states one client component; motion r4 ships two.
  - Draft location: line 32 ("the m6 island stays the only client component"); also line 3 ("the motion epic's ... design discussion r2") and line 55 ("island m6").
  - Evidence: motion r4 §3 line 24 ("two tiny client components (m4 `TouchActivation` <= 0.3 KB ..., m6 `OpeningLink` <= 1.5 KB ...; D3)"), §3.3 line 67 (`src/app/TouchActivation.tsx`, mounted in `layout.tsx`), §5 line 136, D3 line 144 (either or both may be declined). The speed draft was written against motion r2, where the island was the only one.
  - Tension: s3's recorded result and any assertion built from it ("only client component = m6") is false on the post-motion `main` this epic starts from, unless the operator declines `TouchActivation` under D3. s3's chunk report and the s6 tap interactions (line 39) run on a page that has m4's `touchstart` listener as well.
  - Question for planner: should s3 read "the client components are whatever motion shipped under D3 (m4 `TouchActivation` and/or m6 `OpeningLink`); none is added", and should line 3 cite motion r4?

## Convention violations

Clean. Docs per story (line 55) and the routing checklist on `next.config.ts` edits (line 31) stand.

## Posture mismatches

Clean.

## Notes

- s4 (line 33) makes no statement about client components; its "no request to any origin other than the site itself" guard is unaffected by motion r4 (both components are own code, no package, no network call).
- Verified, no finding: in Next 16.2.12 `getWidths` the `vw` pattern is `/(^|\s)(1?\d?\d)vw/g`, so `calc(50vw - 34px)` and `calc(100vw - 48px)` do not match (the number follows a parenthesis) and both slots get every `deviceSizes` + `imageSizes` entry, 288 included, as line 30 says. `preload` and `priority` together throw; `preload` with `loading="lazy"` throws, and line 28 pairs `preload` with `loading="eager"`. The optimizer refuses a `w` outside the two lists (`image-optimizer.js:616-626`).
- Motion r4 line 86 still calls `OpeningLink` "the only `\"use client\"`" while its lines 24, 67 and 136 name two components. That is the motion draft's own leftover, listed here because U1 traces to it.
- Carried from rounds 3 and 4, still not counted: line 23 says s0 builds the 404 probe that motion m2 also builds; the 404 guard's "no worse than s0" has no stated tolerance; the "served type" test needs a browser `Accept` header; line 87 ("V1 three columns") is the round 1 note, superseded by §10 and §11.

## Out of scope (this pass)

Grill does NOT propose solutions, score quality, gate work, or prioritize findings. Each finding ends with a question for the planner; the planner's job is to revise the draft (or document accepted deviations) before stories are written.
