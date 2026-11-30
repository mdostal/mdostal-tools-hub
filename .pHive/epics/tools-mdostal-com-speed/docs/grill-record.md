# Grill Record — tools-mdostal-com-speed

**Source draft:** `.pHive/epics/tools-mdostal-com-speed/docs/design-discussion.md` (draft r8)
**CONTEXT.md substrate:** present
**inconsistency_risk_signals:** present (research-brief.md, 6 signals)
**round_number:** 8
**unresolved_count:** 0
**Generated:** 2026-11-30T18:30:09Z

Checked against: round 7's record (`grill-record-r7.md`, U1 and its notes); `epic.yaml` and the eight story files `stories/s0..s7` (read in full); the motion story `m2-proof-harness.yaml` (in full) and the lines of the motion draft and of m4 and m6 that name `compare.mjs`, `allowances.json`, the tolerance, the control branch and D7; `research-brief.md:25-45`; `src/lib/sanity.ts` and `next.config.ts` (in full), `src/lib/tools.ts:130-160`, `src/app/GroupedToolSections.tsx:75-108,200-212`, `.pHive/CONTEXT.md:36-46`; read-only `curl -I` to https://tools.mdostal.com on 2026-11-30 (`/portunus` and `/portunus/`).

Not checked: any build, Lighthouse or Playwright run; Vercel project settings; `src/lib/site-config.ts`; `src/app/layout.tsx` and `src/app/page.tsx` (round 7 read them; this round did not); the Next 16.2.12 package source (round 7 read it; nothing in r8 touches those claims); the motion stories m0, m1, m3, m5, m7, m8.

Counting rule for this round: a finding is counted only if it is a concrete gap, contradiction or factual error a story writer or executor would trip on. A story that disagrees with the draft counts. Operator decisions S-D1..S-D5 and motion D3/D7/D8 are treated as resolved by deviation. Style and requests for more detail are not counted. Resolved items are not re-raised unless r8 broke them.

## Summary

- Vocabulary mismatches: clean
- Hidden assumptions: clean
- Unresolved tensions: clean
- Convention violations: clean
- Posture mismatches: clean

Round 7 resolution, by id:

| r7 item | Resolved in r8? | Where, and what was checked |
|---|---|---|
| U1 no story owned the speed entries in `allowances.json` or the check script's file | yes | Draft line 67: "s0 adds one entry per speed story id (`s1-fonts` .. `s7-approval-sample`) with a 0 KB JS/CSS allowance against s0-control, and `scripts/perf/check-budget.mjs` (new in s0) checks a summary against `perf-budget.json`". `s0-rebaseline.yaml:41` (test-spec step) writes the budget, `scripts/perf/check-budget.mjs` and the speed entries before any run; `s0-rebaseline.yaml:72-75` lists both files with their change. The seven ids in the draft equal the ids in `epic.yaml` and in each story file. `m2-proof-harness.yaml:20-22,84` creates `compare.mjs` and `allowances.json` with a `--story <id>` lookup, so a speed id now resolves to an entry. §15 records it. |

What r8 changed, checked for breakage: only line 67 and §15 in the draft, and the two s0 lines above. The draft's other statements read the same as in r7, and the story files s1..s7 were not changed after round 6 or 7's checks (file times 12:19-12:26, before r7's record).

Signal coverage: 1 -> resolved (S-D2, s0 probe); 2 -> resolved (S-D1); 3 -> resolved (s3); 4 -> resolved (not pursued); 5 -> resolved (s2b, checklist on line 31); 6 -> resolved (s5a; `/portunus` answers 308 and `/portunus/` answers 200 today).

## Vocabulary mismatches

Clean.

## Hidden assumptions

Clean.

## Unresolved tensions

Clean. Round 7's U1 is resolved (table above).

## Convention violations

Clean. Docs per story (line 55) and the routing checklist on `next.config.ts` edits (line 31) stand; s2, s5 and s7 carry them.

## Posture mismatches

Clean.

## Notes

- Verified, no finding: the code line references the draft and stories cite still point at the right text: `next.config.ts:25-53` (trailingSlash comment and option), `src/lib/tools.ts:145-147` (the 1200 px width comment), `src/lib/sanity.ts:32-35,39-50` (`sanityImageUrl`, `allToolsQuery`), `GroupedToolSections.tsx:77-91,97,104,208` (the `OpenAndSourceLinks` comment, the Open/View hrefs, the chip href).
- Not counted: the speed allowance is 0 KB for JS and CSS. s1's switch to static weights would add `@font-face` rules to the CSS, which a 0 KB CSS allowance refuses. The switch rule (line 24) also needs the request count to drop, and three static files cannot be fewer requests than one variable file, so the expected result is "no change" and the two rules do not meet in practice.
- Not counted: m2 defines `compare.mjs` allowances as cumulative against the motion control. For speed the comparison is s0-control vs branch, and the script takes whichever two summaries it is given, so the speed entries work as plain per-story limits. How exact a 0 KB limit is depends on the summary's byte rounding, which m2 fixes when it writes the script.
- Not counted, carried from round 7: production serves the optimizer at `/_next/image/` (with the slash), while the draft writes `/_next/image`; `s2-images.yaml:35` names two first-row images at 1440 px, which holds for today's order; `s2-images.yaml:37` says "the preview" where the D7-declined target is the dragon build; the "served type" test needs a browser `Accept` header; §9's "V1 three columns" is the round 1 note, superseded by §10 and §11.

## Out of scope (this pass)

Grill does NOT propose solutions, score quality, gate work, or prioritize findings. Each finding ends with a question for the planner; the planner's job is to revise the draft (or document accepted deviations) before stories are written.
