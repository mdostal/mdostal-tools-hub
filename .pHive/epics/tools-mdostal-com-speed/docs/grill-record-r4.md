# Grill Record — tools-mdostal-com-speed

**Source draft:** `.pHive/epics/tools-mdostal-com-speed/docs/design-discussion.md` (draft r4)
**CONTEXT.md substrate:** present
**inconsistency_risk_signals:** present (research-brief.md, 6 signals)
**round_number:** 4
**unresolved_count:** 1
**Generated:** 2026-11-30T18:17:42Z

Checked against: round 3's record (`grill-record-r3.md`, 3 findings); the motion epic's draft r3, `baseline.md` and `traceability.md`; the operator's brief (EPIC 2 and approval-sample sections); `src/app/GroupedToolSections.tsx`, `src/lib/sanity.ts`, `src/lib/tools.ts` (lines 100-177), `src/app/layout.tsx`, `next.config.ts`; the unpacked Next 16.2.12 package (`dist/shared/lib/get-img-props.js:50-70`, `dist/server/image-optimizer.js:610-628,861`); read-only requests to https://tools.mdostal.com (2026-11-30: `curl -I /portunus`, and the `/` HTML for the Sanity asset URLs). Not checked: any build, Lighthouse or Playwright run, Vercel project settings, Vercel's hosted image optimizer (only the Next source was read), `src/app/page.tsx`, `src/lib/site-config.ts`, `.pHive/CONTEXT.md` beyond lines 30-50.

Counting rule for this round: a finding is counted only if it is a concrete gap or contradiction a story writer would trip on, or a factual error. Operator decisions S-D1..S-D5 and motion D7/D8 are treated as resolved by deviation.

## Summary

- Vocabulary mismatches: clean
- Hidden assumptions: 1 finding
- Unresolved tensions: clean
- Convention violations: clean
- Posture mismatches: clean

Round 3 resolution, by id:

| r3 id | Resolved in r4? | Where, and what was checked |
|---|---|---|
| V1 env source for the D7-declined build | yes | line 48 now reads "`next build && next start` with the `NEXT_PUBLIC_*` values supplied at build time from `vercel env pull --environment=production` under `/pantheon/scratch`", the same text as motion r3 §3.8. |
| H1 srcset assertion and cap | partly | The contradiction is gone: line 30 pins the one emitted list for every screenshot and states that candidates above the intrinsic width are expected; line 27 caps the Sanity source at 1280, equal to the largest `deviceSizes` entry. The replacement byte check in line 30 cannot be run as written; see H1 below. |
| U1 two pairs vs. three columns | yes | line 23: s0 runs s0-prod (production, Story 0's settings) and s0-control; line 40 (s7) and line 67 (§7) both name the production pair and the change pair. The INP and 404 guards get their "before" on the control (line 23). Line 83 ("V1 three columns") is the round 1 note, superseded by §10 and §11. |

Signal coverage: 1 -> resolved (S-D2, s0 probe); 2 -> resolved (S-D1); 3 -> resolved (s3); 4 -> resolved (not pursued); 5 -> H1 (test wording only); 6 -> resolved (s5a).

## Vocabulary mismatches

Clean.

## Hidden assumptions

- **H1** — s2(e)'s byte check asks for a `/_next/image` response "at the intrinsic width", which the optimizer refuses for 8 of the 12 live screenshots.
  - Draft location: line 30 ("asserts, once per story on the target, that a `/_next/image` response at a width above the intrinsic width is not larger in bytes than the response at the intrinsic width").
  - Evidence: `/_next/image` accepts only a `w` that is in `deviceSizes` or `imageSizes`; any other value answers 400 `"w" parameter (width) of N is not allowed` (`image-optimizer.js:616-626`). With the lists proposed in the same line (32, 48, 64, 96, 128, 288, 384, 414, 640, 828, 1080, 1280) the live intrinsic widths are 792 (1), 824 (1), 1200 (4) and 1280 (6) (asset URLs in the production HTML, read today). Only 1280 is in the list, and for those six no candidate is above the intrinsic width, so the check has nothing to compare.
  - Why this matters: the assertion that replaced round 3's H1 fails with a 400 on every screenshot it applies to (the six narrower than 1280). The writer has to choose a different comparison, and the draft does not say which.
  - Question for planner: which two allowed widths does the check compare for a screenshot narrower than 1280 (for example the two smallest candidates at or above its intrinsic width, such as 828w and 1080w for the 824 px source)?

## Unresolved tensions

Clean.

## Convention violations

Clean. Docs per story (line 55) and the routing checklist on `next.config.ts` edits (line 31) stand.

## Posture mismatches

Clean.

## Notes

- Line 27, last sentence: "only the screenshots wider than 1200 keep a downscale" is left from the 1200 cap. With `min(1280, intrinsic width)` and a live maximum of 1280, no screenshot is downscaled by Sanity. Not counted: the `min` rule is the implementable one and the story's width table will show it.
- Line 27 says the widths range "792-1280 px"; confirmed live (792, 824, 4 x 1200, 6 x 1280). Line 19's "only two under 1200" also holds.
- Line 23 names motion's `perf/control` preview as the s0 control. Motion pushes that branch at the commit the motion epic branched from and deletes it after m8 (motion r3 §3.8), so s0 needs its own control branch at the post-motion `main` commit. Not counted, as in round 3: "motion §3.8" gives the method (a branch at the exact `main` commit this epic branched from).
- Verified, no finding: `getWidths` matches only a `vw` value at the start of the string or after whitespace (`/(^|\s)(1?\d?\d)vw/g`), so the `calc(50vw - 34px)` and `calc(100vw - 48px)` strings in line 26 yield the full candidate list, as line 30 says. The optimizer does not enlarge (`image-optimizer.js:861`). `/portunus` still answers 308 to `/portunus/`.
- Carried from round 3, still not counted: line 3 and §9 call the motion draft "r2" (it is r3; story ids unchanged); line 23 says s0 builds the 404 probe that motion m2 also builds; the 404 guard's "no worse than s0" has no stated tolerance; the "served type" test needs a browser `Accept` header.

## Out of scope (this pass)

Grill does NOT propose solutions, score quality, gate work, or prioritize findings. Each finding ends with a question for the planner; the planner's job is to revise the draft (or document accepted deviations) before stories are written.
