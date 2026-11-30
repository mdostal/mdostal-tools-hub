# Grill Record — tools-mdostal-com-motion

**Source draft:** `.pHive/epics/tools-mdostal-com-motion/docs/design-discussion.md` (draft r5, 179 lines)
**CONTEXT.md substrate:** present
**inconsistency_risk_signals:** present (`research-brief.md` §8, signals 1-8)
**round_number:** 5
**unresolved_count:** 3
**Generated:** 2026-11-30T18:24:33Z

Checked against: worktree `plan-motion-speed` at `5990144` (`src/app/page.tsx`, `layout.tsx`, `GroupedToolSections.tsx`, `globals.css`, `package.json` read directly), `epic.yaml`, the nine story files `stories/m0` to `m8`, `traceability.md`, `grill-record-r4.md`, `baseline/baseline.sh`, `baseline/lh-summary.cjs`, the operator brief, and the Tailwind 4.3.3 `dist/lib.js` installed at `tools-mdostal-com/node_modules/tailwindcss`. Nothing was built, installed or run in a browser.

Counting rule for this round: a finding counts only if it is a concrete gap or contradiction a story writer would trip on, or a factual error. A contradiction between a story file and the r5 draft counts. Operator decisions D1-D10 are treated as resolved by deviation. Style preferences and requests for more detail on an already implementable rule are not counted.

## Summary

- Vocabulary mismatches: 1 finding (V3, residue)
- Hidden assumptions: 2 findings (H17 residue, H18 new)
- Unresolved tensions: clean
- Convention violations: clean
- Posture mismatches: clean

Two of the three (V3, H17) are single lines where the r5 change reached the draft but not one sentence of a story. H18 is new: it comes from the Tailwind 4.3.3 source and affects what the reduced-motion assertions prove.

## Round 4 resolutions, checked per id

| Id | r5 answer | Holds? |
|---|---|---|
| V3 | Draft line 86 now reads "with m4's `TouchActivation`, one of the only two `"use client"` files". m6's acceptance criterion (story line 30) names both components. | Draft: yes. Story: no. `m6-opening-confirm.yaml` line 13 still says "`src/app/OpeningLink.tsx`, the only "use client" component". See V3 below. |
| H16 | Test (d) now checks `duration-reveal` and `ease-brand-out` (used by the migrated zoom) and that `motion-colors`/`motion-opacity` resolve `var(--motion-duration-fast)` (draft line 55). `m1` criterion (line 36) and its risk mitigation (line 119) say the same. | Yes. Resolved. |
| H17 | Draft line 156: m1 promotes the runner to `scripts/perf/baseline.sh` with `BASE_URL` and `SCHEMES` parameters. `m1` `files_to_modify` lists that file; `m2` says "extend baseline.sh (promoted and parameterised in m1)". | Partly. The parameterised runner now has an owner. m1's own acceptance criterion and draft §3.7 still name the old script and the old owner. See H17 below. |
| U15 | Draft line 158: JS and CSS are cumulative allowances against the fixed control (JS +0.2 KB before m4, +0.5 KB from m4, +2.0 KB from m6; CSS +2 KB for the epic), looked up by `compare.mjs --story <id>` in `scripts/perf/allowances.json`. `m2` (lines 20-22, 84, 121), `m4` (line 39) and `m6` (line 31) agree. `lh-summary.cjs` reports JS and CSS to 0.1 KB, enough for these limits. | Yes. Resolved. |
| U16 | `m4` criterion (line 33) now reads "scale(0.98) on buttons and chips and none on inline text links". Agrees with draft line 67 and the story description. | Yes. Resolved. (The §3.6 row at draft line 96 still describes only buttons and chips; the m4 criterion is the implementable rule, so not counted.) |
| C5 | `m5` implement step (line 45) says "update the GroupedToolSections comment (CONTEXT.md is m7)"; key-file note (line 63) says "reworded in m7, not here"; `files_to_modify` omits CONTEXT.md; `m7` owns the line. | Yes. Resolved. |

`epic.yaml` now exists and agrees with the draft on story order, dependencies, methodology, the branch deviation and D1-D10.

## Vocabulary mismatches

- **V3** — m6's description still calls `OpeningLink` "the only "use client" component".
  - Draft location: line 86 ("with m4's `TouchActivation`, one of the only two `"use client"` files"), line 24, line 136.
  - Reference: `stories/m6-opening-confirm.yaml` line 13 ("`src/app/OpeningLink.tsx`, the only "use client" component") against the same story's criterion at line 30 ("the only client components are TouchActivation (m4) and OpeningLink") and `m4-interaction-pattern.yaml` lines 25-26.
  - Question for planner: should m6 line 13 read as the draft does (one of two client components)?

## Hidden assumptions

- **H17** — m1's acceptance criterion still runs the unparameterised Story 0 script, and draft §3.7 still gives the runner's promotion to m2.
  - Draft location: line 156 ("Story 0's runner, which m1 promotes to `scripts/perf/baseline.sh` with `BASE_URL` and `SCHEMES` (dark, light) parameters") against line 104 ("m2 (before any moment): ... the Lighthouse runner and summariser promoted from `baseline/` into `scripts/perf/`").
  - Story: `m1-motion-tokens.yaml` line 38 ("m1 uses docs/baseline/baseline.sh on dragon against `next start` builds of the base commit and the branch") against the same story's lines 89-90 (`scripts/perf/baseline.sh`, "promoted from docs/baseline/baseline.sh with BASE_URL and SCHEMES ... used for m1's gate"). `m0-baseline.yaml` line 41 also says "m2 promotes it into scripts/perf/".
  - Evidence: `docs/baseline/baseline.sh` is unchanged: `BASE=https://tools.mdostal.com` (line 9), `colorScheme: 'dark'` (line 22), one fixed output folder (line 6). The script the criterion names cannot produce a light-scheme still or a base-vs-branch pair.
  - Still open from round 4's question: m1's criterion needs "build-time env per design §3.8" (a `vercel env pull` on dragon), and the first story whose research step checks that the pull works is m2 (`m2-proof-harness.yaml` line 46). m1's research step (line 43) does not mention it.
  - Question for planner: which script path does m1's criterion run, which story does draft line 104 credit with promoting the runner, and does m1's research step check `vercel env pull` on dragon?

- **H18** — The reduced-motion and peek assertions read computed `transform`, but Tailwind 4.3.3's `scale-*` and `translate-*` utilities set the `scale` and `translate` properties, which leave computed `transform` at `none`.
  - Draft location: line 80 ("no scale (asserted on computed `transform` at rest and while hovered, U3)"), §3.6 table lines 96, 97, 99, 100 (e2e asserts "transform `none`" for press, arrow, peek and confirm under reduced motion), line 55 (c) (animated-property allow-list "transform, opacity, color, background-color, border-color, box-shadow, background-size", with no `scale` or `translate`), line 53 (the m1 migration keeps the zoom as `duration-reveal ease-brand-out` on the existing class).
  - Stories: `m4` line 33 ("transform is scale(0.98) ... under reduced motion transform is none") and line 35 ("the arrow span translates 2px"); `m5` lines 30 and 34 ("image (or icon) transform reaches scale(1.04)", "image transform is none while hovered"); `m6` line 29; `m7` lines 12-14 and its injected regression at line 32 ("a transform left on under reduced motion"); `e2e/helpers` `computedMotion(el)` in `m2` line 18 ("transform, transition/animation durations").
  - Evidence (Tailwind 4.3.3 `dist/lib.js`, read): the scale utilities emit `scale: var(--tw-scale-x) var(--tw-scale-y)` (arbitrary values emit `scale: <value>`), the translate utilities emit `translate: var(--tw-translate-x) var(--tw-translate-y)`, and `transition-transform` sets `transition-property: transform, translate, scale, rotate`. The current zoom in `GroupedToolSections.tsx:45` (`group-hover:scale-[1.03]`) is therefore a `scale` property change, not a `transform` change.
  - Why this matters: if a moment is written with Tailwind's own `scale-*` or `translate-*` classes (the arrow nudge reads naturally as a `translate-x` class), every "transform is none" assertion under reduced motion passes whether or not the motion was removed, and m7's injected-regression fixture only proves the `transform` case. The positive checks stated as a transform value (`scale(0.98)`, `scale(1.04)`) would catch that implementation; the arrow's "translates 2px" check can be met by a bounding-box measurement and would not. The scan's allow-list does not say whether `scale` and `translate` are allowed, forbidden or simply not looked for (it reads source, where Tailwind's classes do not show a `transition-property`).
  - Question for planner: are motion utilities required to use the `transform` property (and the Tailwind `scale-*`/`translate-*` classes forbidden by the scan), or do `computedMotion` and the §3.6 assertions also read computed `scale` and `translate`?

## Unresolved tensions

Clean.

## Convention violations

Clean.

## Posture mismatches

Clean.

## Notes

- Story and draft agree on: every token value (m1 lines 13-15 vs. the §3.1 table), the hero mechanism and its 720 ms end (m3), the m4 element classes and pressed states, the peek trigger, origin, timings and variants (m5), the opening-state clears and the held-request e2e (m6), the keyboard order (m7 vs. `GroupedToolSections.tsx:204-218` and `page.tsx`), the cumulative byte allowances (m2, m4, m6), the route-score chain 36 -> 39 -> 42 -> 44 -> 45 (D9), proof storage and the m8 sample contents. `traceability.md` agrees with the story list and D1-D10.
- Line references in the stories were checked against the source: `page.tsx:24` (nav link), `:50` (support link, `text-accent hover:underline`), `:63` and `:67` (footer links); `GroupedToolSections.tsx` transitions at lines 45, 98, 105, 114, 141, 186, 209 (7); the static-layout comment at 242-243; `.pHive/CONTEXT.md` lines 110, 136, 137.
- `epic.yaml` line 38 lists grill records r1, r2, r3 and `grill-record.md`; `grill-record-r4.md` exists and is not listed. Not counted.
- Draft sections §9-§12 appear in reverse order after §8 (12, 11, 10, 9). Not counted.
- The promoted runner's parameters are named as `BASE_URL` and `SCHEMES`; a base-vs-branch pair also needs separate output folders (the script writes to one fixed `OUT`). Left to the m1 implementer, not counted.
- The per-component caps (TouchActivation 0.3 KB, OpeningLink 1.5 KB) are stated as "added to `/`" while the Lighthouse comparison is against the fixed control; the story criteria can be met by measuring the component's own chunk. Not counted.
- Carried from earlier rounds, still left to specs and not counted: the 404 probe's "must not change" has no tolerance; `stagger.list` maps to `--motion-stagger` by table, not by naming rule; an `animate-*` class cannot "reference" a variable (line 55 c); the `→` span inside an `inline-flex` button may lose its leading space; WebKit on dragon is unverified (m2's research step checks it); byte limits are written as gzip while a Vercel preview serves Brotli (the same-target rule keeps pairs comparable); m5's per-variant criteria need a live instance of each variant; line 157 opens "Per story from m2 on" and then lists m1.
- Risk signals: all eight remain resolved as recorded in round 3.
- The sibling folder `.pHive/epics/tools-mdostal-com-speed/` was not read.

## Out of scope (this pass)

Grill does NOT propose solutions, score quality, gate work, or prioritize findings. Each finding ends with a question for the planner; the planner's job is to revise the draft (or document accepted deviations) before stories are written.
