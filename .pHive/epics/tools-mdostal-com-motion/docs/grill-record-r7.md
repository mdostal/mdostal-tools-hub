# Grill Record — tools-mdostal-com-motion

**Source draft:** `.pHive/epics/tools-mdostal-com-motion/docs/design-discussion.md` (draft r7, 189 lines)
**CONTEXT.md substrate:** present
**inconsistency_risk_signals:** present (`research-brief.md` §8, signals 1-8)
**round_number:** 7
**unresolved_count:** 1
**Generated:** 2026-11-30T18:40:00Z

Checked against: worktree `plan-motion-speed` at `5990144` (`src/app/page.tsx`, `layout.tsx`, `GroupedToolSections.tsx`, `globals.css` read directly), `epic.yaml`, the nine story files `stories/m0` to `m8`, `traceability.md`, `grill-record-r6.md`, the operator brief, and the Tailwind 4.3.3 `dist/lib.js` installed at `tools-mdostal-com/node_modules/tailwindcss`. Nothing was built, installed or run in a browser.

Counting rule for this round: a finding counts only if it is a concrete gap, contradiction or factual error a story writer would trip on. A contradiction between a story file and the r7 draft counts. Operator decisions D1-D10 are treated as resolved by deviation. Style preferences, requests for more detail where an implementable rule exists, and items resolved in earlier rounds (unless r7 broke them) are not counted.

## Summary

- Vocabulary mismatches: clean
- Hidden assumptions: clean
- Unresolved tensions: 1 finding (U18, created by the r7 answer to U17)
- Convention violations: clean
- Posture mismatches: clean

U17 and the round 6 notes are resolved. The one open item is a side effect of the U17 fix: the zoom no longer uses the `duration-reveal` and `ease-brand-out` classes, but m1's built-CSS test still expects Tailwind to emit them.

## Round 6 resolutions, checked per id

| Id | r7 answer | Holds? |
|---|---|---|
| U17 | Draft line 53: m1 rewrites `transition-transform duration-300 group-hover:scale-[1.03]` as a `motion-zoom` @utility (`transform: scale(1.03)` on `.group:hover` inside the hover gate, `--motion-duration-reveal`, `--motion-ease-out`), "so no Tailwind `scale-*` class remains after m1"; m5 swaps it for `motion-peek`. `m1-motion-tokens.yaml` lines 30-32 say the same; `m5-screenshot-peek.yaml` lines 45, 67 and 79 now replace `motion-zoom` instead of removing the Tailwind class. `src/app/GroupedToolSections.tsx:45` holds the only `scale-`/`translate-`/`rotate-` class in `src/` (grep), so the scan ban at m1 line 37 is green on the code m1 leaves. | Yes. Resolved. The rewrite leaves m1's built-CSS test stale; see U18. |
| Note: m0/m2 runner wording | `m0-baseline.yaml` line 41 and `m2-proof-harness.yaml` lines 20, 69 and 85 now give the promotion of `baseline.sh` to m1 and the extension to m2. Agrees with draft lines 106 and 158 and m1 lines 40 and 91-92. | Yes. |
| Note: epic.yaml grill records | `epic.yaml` line 38 lists r1 to r6 and `grill-record.md` (latest). | Yes. |

## Vocabulary mismatches

Clean.

## Hidden assumptions

Clean.

## Unresolved tensions

- **U18** — m1's built-CSS test expects Tailwind to emit the `duration-reveal` and `ease-brand-out` rules "used by the migrated zoom", but since r7 the migrated zoom is the `motion-zoom` @utility, which reads `--motion-duration-reveal` and `--motion-ease-out` directly, so no source file uses either class after m1.
  - Draft location: line 55 (d) ("the built CSS contains the `duration-reveal` and `ease-brand-out` rules (used by the migrated zoom) ... aliases no source uses are not expected in the output") against line 53 ("a `motion-zoom` @utility (`transform: scale(1.03)` on `.group:hover` inside the hover gate, `--motion-duration-reveal`, `--motion-ease-out`, 320 ms)").
  - Stories: `m1-motion-tokens.yaml` line 38 (criterion: "the emitted CSS contains the duration-reveal and ease-brand-out rules (used by the migrated zoom)") and line 121 (risk mitigation: "The check targets only what the migrated code uses (duration-reveal, ease-brand-out, motion-colors, motion-opacity)") against the same story's lines 26-32 (all three migrations become `motion-*` utilities on `--motion-*` variables).
  - Evidence: after m1's migration the classes in `src/` are `motion-colors`, `motion-opacity` and `motion-zoom` (today's seven sites: `GroupedToolSections.tsx` lines 45, 98, 105, 114, 141, 186, 209). Tailwind emits a `duration-*` or `ease-*` rule only for a class it finds in a source file, which the draft itself states in the same sentence. Round 6 named this expectation as one that changes if the zoom became a `transform:` utility; r7 changed the zoom and kept the expectation.
  - Tension: the U17 fix (zoom as a variable-reading utility) and the H16 fix (the built-CSS test checks only what the migrated code uses) now disagree about what the migrated code uses. As written, the m1 criterion at line 38 cannot pass, and after m1 no source uses any `--transition-duration-*`, `--transition-delay-*` or `--ease-brand-*` alias, so the test's stated purpose ("proves the aliases ... on the installed Tailwind 4.3.3") has nothing to check.
  - Question for planner: does test (d) check `motion-zoom` resolving `var(--motion-duration-reveal)` and `var(--motion-ease-out)` in place of the two class rules (and if so, what proves the `@theme` aliases, or are they kept unproven until a story uses one), or does some migrated code keep a `duration-<token>`/`ease-brand-*` class so the alias check stays real?

## Convention violations

Clean.

## Posture mismatches

Clean.

## Notes

- Story and draft agree on: every token value (m1 lines 13-15 vs. the §3.1 table), the hero mechanism and its 720 ms end (m3), the m4 element classes, pressed states and the block-only scale, the peek trigger, origin, timings and variants (m5), the opening-state clears and the held-request e2e (m6), the keyboard order (m7 vs. `GroupedToolSections.tsx:204-218` and `page.tsx`), the cumulative byte allowances (m2, m4, m6), the route-score chain 36 -> 39 -> 42 -> 44 -> 45 (D9), proof storage and the m8 sample contents. `epic.yaml` agrees with the draft on story order, dependencies, methodology, the branch deviation and D1-D10. `traceability.md` agrees with the story list and D1-D10.
- Stale wording left by the U17 fix, not counted (the description and criteria govern): `m1` `files_to_modify` line 86 says "tokenised transition classes only" for `GroupedToolSections.tsx` (the change is now three `motion-*` utility classes) and line 84 lists only "generated motion block, state colour tokens" for `globals.css` (the three utilities also land there); `m5` `files_to_modify` does not say the `motion-zoom` utility definition leaves `globals.css`.
- m1's `motion-zoom` moves the zoom from Tailwind's `hover` gate (`@media (hover: hover)`, read in the 4.3.3 source) to the draft's `(hover: hover) and (pointer: fine)` gate. At rest nothing changes, so m1's pixel-identical criterion holds; the changed trigger on a coarse pointer with hover is a second visible delta of m1 beside the timing and ease named at draft line 53. Not counted.
- Carried from round 6, still not counted: draft line 55 (c) does not list the scale/translate/rotate class ban that line 93 and m1's criterion state; draft line 80 and the §3.6 table cells say "transform `none`" and rely on the rule above the table; `m4` line 33, `m5` line 31 and `m6` line 29 say "transform is none" and rely on `computedMotion` reading all three properties; a positive check written as "transform is scale(0.98)" reads back as a `matrix(...)` computed value.
- Draft sections §9-§14 appear in reverse order after §8. Not counted.
- Carried from earlier rounds, still left to specs and not counted: the 404 probe's "must not change" has no tolerance; the promoted runner needs separate output folders for a base-vs-branch pair; per-component byte caps are stated as "added to `/`" while Lighthouse compares against the fixed control; `stagger.list` maps to `--motion-stagger` by table, not by naming rule; an `animate-*` class cannot "reference" a variable (line 55 c); the `→` span inside an `inline-flex` button may lose its leading space; WebKit on dragon is unverified (m2's research step checks it); byte limits are written as gzip while a Vercel preview serves Brotli; m5's per-variant criteria need a live instance of each variant; the contrast test must evaluate `color-mix(in oklab, ...)` values itself; `/pantheon` free space is "about 11 GB" in the brief and "about 8 GB" in m2 line 110.
- Risk signals: all eight remain resolved as recorded in round 3.
- The sibling folder `.pHive/epics/tools-mdostal-com-speed/` was not read.

## Out of scope (this pass)

Grill does NOT propose solutions, score quality, gate work, or prioritize findings. Each finding ends with a question for the planner; the planner's job is to revise the draft (or document accepted deviations) before stories are written.
