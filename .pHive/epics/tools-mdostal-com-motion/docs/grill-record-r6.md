# Grill Record — tools-mdostal-com-motion

**Source draft:** `.pHive/epics/tools-mdostal-com-motion/docs/design-discussion.md` (draft r6, 185 lines)
**CONTEXT.md substrate:** present
**inconsistency_risk_signals:** present (`research-brief.md` §8, signals 1-8)
**round_number:** 6
**unresolved_count:** 1
**Generated:** 2026-11-30T18:31:00Z

Checked against: worktree `plan-motion-speed` at `5990144` (`src/app/page.tsx`, `layout.tsx`, `GroupedToolSections.tsx`, `globals.css`, `package.json` read directly), `epic.yaml`, the nine story files `stories/m0` to `m8`, `traceability.md`, `grill-record-r5.md`, the operator brief, and the Tailwind 4.3.3 `dist/lib.js` installed at `tools-mdostal-com/node_modules/tailwindcss`. Nothing was built, installed or run in a browser.

Counting rule for this round: a finding counts only if it is a concrete gap, contradiction or factual error a story writer would trip on. A contradiction between a story file and the r6 draft counts. Operator decisions D1-D10 are treated as resolved by deviation. Style preferences, requests for more detail where an implementable rule exists, and items resolved in earlier rounds (unless r6 broke them) are not counted.

## Summary

- Vocabulary mismatches: clean
- Hidden assumptions: clean
- Unresolved tensions: 1 finding (U17, created by the r6 answer to H18)
- Convention violations: clean
- Posture mismatches: clean

All three round 5 findings are resolved. The one open item is a side effect of the H18 fix: the new ban on Tailwind `scale-*` classes lands in m1, and m1 leaves one such class in the source until m5.

## Round 5 resolutions, checked per id

| Id | r6 answer | Holds? |
|---|---|---|
| V3 | `m6-opening-confirm.yaml` line 13 now reads "with m4's TouchActivation, one of the only two "use client" components". Agrees with draft lines 24, 86, 138 and m6's criterion at line 30. | Yes. Resolved. |
| H17 | `m1-motion-tokens.yaml` line 38 runs `scripts/perf/baseline.sh` ("promoted here with BASE_URL and SCHEMES"); m1's research step (line 43) checks `vercel env pull --environment=production` on dragon; draft line 106 credits m2 only with promoting the summariser "next to m1's parameterised `baseline.sh`"; draft line 158, `m1` `files_to_modify` (lines 89-90) and `m2` (lines 20, 85) agree. | Yes. Resolved. (Two stale purpose lines remain in `m0` line 41 and `m2` line 69; see Notes.) |
| H18 | Draft line 93: motion transforms are written only as `transform:` inside `motion-*` utilities; the m1 scan forbids Tailwind `scale-*`/`translate-*`/`rotate-*` classes in `src/`; every "transform none" assertion also reads computed `scale` and `translate`. `m1` criterion (line 35), `m2` `computedMotion` (line 18) and `m7` (line 12) say the same. Tailwind 4.3.3 source re-read: `scale` utilities emit the `scale` property, `translate` the `translate` property, `rotate` the `rotate` property. | Yes for the question asked. The ban itself now contradicts m1's own migration; see U17. |

## Vocabulary mismatches

Clean.

## Hidden assumptions

Clean.

## Unresolved tensions

- **U17** — m1's scan forbids Tailwind `scale-*` classes in `src/`, but m1's migration keeps `group-hover:scale-[1.03]` in `GroupedToolSections.tsx` until m5 removes it, so m1's scan fails on the code m1 leaves.
  - Draft location: line 93 ("the m1 scan forbids those Tailwind classes in `src/`") against line 53 ("m1 migrates today's three un-tokened transitions so its own tests are green on the code it leaves (U9) ... the 300 ms zoom -> `duration-reveal ease-brand-out` (320 ms)") and line 55 (d) ("the `duration-reveal` and `ease-brand-out` rules (used by the migrated zoom)").
  - Stories: `m1-motion-tokens.yaml` line 35 (the scan fails on "a Tailwind `scale-*`/`translate-*`/`rotate-*` class") against the same story's line 30 ("screenshot zoom `duration-300` -> `duration-reveal ease-brand-out`"), line 84 (`GroupedToolSections.tsx`: "tokenised transition classes only"), line 110 ("The scan must be green on the code m1 leaves") and the metric target of 0 (line 130). `m5-screenshot-peek.yaml` lines 45 and 67 own "remove group-hover:scale-[1.03]", and its code example (line 79) shows the class still present when m5 starts.
  - Evidence: `src/app/GroupedToolSections.tsx:45` is `transition-transform duration-300 group-hover:scale-[1.03]`, the only `scale-`/`translate-`/`rotate-` class in `src/`. Tailwind 4.3.3 emits `scale: 1.03` for it (the case H18 was raised about). m2 and m3 run the same vitest gate with the class still in place.
  - Tension: the H18 rule (no Tailwind scale classes from m1 on) and the U9 rule (m1 green on the code it leaves, zoom rewritten only in m5) cannot both hold for line 45 between m1 and m5.
  - Question for planner: does m1 rewrite the existing zoom as a `transform:`-based `motion-*` utility (then m1's "transition classes only" file note, test (d)'s `duration-reveal`/`ease-brand-out` expectation and m5's "remove `group-hover:scale-[1.03]`" all change), does the scan carry a named exemption for that one class until m5, or does the scale/translate/rotate ban start in m5?

## Convention violations

Clean.

## Posture mismatches

Clean.

## Notes

- Story and draft agree on: every token value (m1 lines 13-15 vs. the §3.1 table), the hero mechanism and its 720 ms end (m3), the m4 element classes, pressed states and the block-only scale, the peek trigger, origin, timings and variants (m5), the opening-state clears and the held-request e2e (m6), the keyboard order (m7 vs. `GroupedToolSections.tsx:204-218` and `page.tsx`), the cumulative byte allowances (m2, m4, m6), the route-score chain 36 -> 39 -> 42 -> 44 -> 45 (D9), proof storage and the m8 sample contents. `epic.yaml` agrees with the draft on story order, dependencies, methodology, the branch deviation and D1-D10. `traceability.md` agrees with the story list and D1-D10.
- Stale wording, not counted (the governing criteria are correct): `m0-baseline.yaml` line 41 ("m2 promotes it into scripts/perf/") and `m2-proof-harness.yaml` line 69 ("Script to promote") still describe the runner's promotion as m2's, while m1's criterion and both `files_to_modify` lists give it to m1; draft line 80 says the peek is "asserted on computed `transform`" without the `scale`/`translate` reading that line 93 adds; the §3.6 table cells say "transform `none`" and rely on the rule above the table; draft line 55 (c) does not list the scale/translate/rotate class ban that line 93 and m1's criterion state; `m4` line 33, `m5` line 31 and `m6` line 29 say "transform is none" and rely on `computedMotion` reading all three properties.
- `epic.yaml` line 38 lists grill records r1, r2, r3 and `grill-record.md`; r4 and r5 exist and are not listed. Not counted.
- Draft sections §9-§13 appear in reverse order after §8. Not counted.
- A positive check written as "transform is scale(0.98)" or "reaches scale(1.04)" will read back as a `matrix(...)` computed value. Left to the test author, not counted.
- Carried from earlier rounds, still left to specs and not counted: the 404 probe's "must not change" has no tolerance; the promoted runner needs separate output folders for a base-vs-branch pair; per-component byte caps are stated as "added to `/`" while Lighthouse compares against the fixed control; `stagger.list` maps to `--motion-stagger` by table, not by naming rule; an `animate-*` class cannot "reference" a variable (line 55 c); the `→` span inside an `inline-flex` button may lose its leading space; WebKit on dragon is unverified (m2's research step checks it); byte limits are written as gzip while a Vercel preview serves Brotli; m5's per-variant criteria need a live instance of each variant; the contrast test must evaluate `color-mix(in oklab, ...)` values itself.
- Risk signals: all eight remain resolved as recorded in round 3.
- The sibling folder `.pHive/epics/tools-mdostal-com-speed/` was not read.

## Out of scope (this pass)

Grill does NOT propose solutions, score quality, gate work, or prioritize findings. Each finding ends with a question for the planner; the planner's job is to revise the draft (or document accepted deviations) before stories are written.
