# Grill Record — tools-mdostal-com-motion

**Source draft:** `.pHive/epics/tools-mdostal-com-motion/docs/design-discussion.md` (draft r9, 197 lines)
**CONTEXT.md substrate:** present
**inconsistency_risk_signals:** present (`research-brief.md` §8)
**round_number:** 9
**unresolved_count:** 0
**Generated:** 2026-11-30T18:33:31Z

Checked against: worktree `plan-motion-speed` at `5990144` (`package.json`, the `@tailwindcss` entries of `pnpm-lock.yaml`, the transition classes in `src/app/GroupedToolSections.tsx`, the link classes in `src/app/page.tsx`, a `"use client"` search of `src/`, `.pHive/CONTEXT.md` lines 110 and 136-137), `epic.yaml`, the nine story files `stories/m0` to `m8`, `traceability.md` and `grill-record-r8.md`. Nothing was built, installed or run in a browser. The Tailwind 4.3.3 API facts (`compile().build()`, the theme namespaces) were not re-read this round; they rest on round 8's reading of the installed package.

Counting rule for this round: a finding counts only if it is a concrete gap, contradiction or factual error a story writer would trip on. A contradiction between a story file and the r9 draft counts. Operator decisions D1-D10 are treated as resolved by deviation. Style preferences, requests for more detail where an implementable rule exists, and items resolved in earlier rounds (unless r9 broke them) are not counted.

## Summary

- Vocabulary mismatches: clean
- Hidden assumptions: clean (H19 resolved)
- Unresolved tensions: clean
- Convention violations: clean
- Posture mismatches: clean

The draft is converged for this pass. The r9 change is confined to the `@tailwindcss/node` dependency wording and broke nothing else.

## Round 8 resolution, checked

| Id | r9 answer | Holds? |
|---|---|---|
| H19 | Draft line 55 (d): `@tailwindcss/node` is "declared by m1 as an explicit devDependency pinned to 4.3.3, since pnpm does not hoist it from `@tailwindcss/postcss`". Draft line 138: "vitest and `@tailwindcss/node` pinned to 4.3.3 ... in m1", 0 browser bytes. Draft line 169 (§16) records it. `m1-motion-tokens.yaml` lines 11-12 (description: "Dev deps: vitest and @tailwindcss/node pinned to 4.3.3"), line 39 (criterion names `@tailwindcss/node`), line 95 (`package.json`: "scripts + vitest + @tailwindcss/node@4.3.3 (devDependencies)") and line 122 (risk mitigation) agree. Checked in the repo: `package.json` devDependencies do not list `@tailwindcss/node` today; `pnpm-lock.yaml` line 758 has `/@tailwindcss/node@4.3.3` and line 906 shows it only as a dependency of `/@tailwindcss/postcss@4.3.3`; `tailwindcss` resolves to 4.3.3 (line 3523). So the pinned version equals the one already resolved, and the dependency is now declared where the test needs it. | Yes. Resolved. |

## Vocabulary mismatches

Clean.

## Hidden assumptions

Clean.

## Unresolved tensions

Clean.

## Convention violations

Clean.

## Posture mismatches

Clean.

## Notes

Non-blocking; none is counted.

- Stale wording left by the H19 fix: `m1-motion-tokens.yaml` line 77 (`key_files`, `package.json` purpose) still says "Add typecheck/test scripts and vitest dev dependency". The description (lines 11-12) and `files_to_modify` (line 95) name both packages and govern.
- `m5-screenshot-peek.yaml` line 28 says a mouse click does not produce the peek. With a fine pointer, a click happens while the card is hovered, so the peek is already showing through the hover trigger. Draft §3.4 (line 74) states the rule without this problem (hover inside the gate, or `:has(:focus-visible)`; a click or tap adds no focus-driven peek). The tester should read the criterion as "focus from a click or tap does not trigger or hold the peek" (for example: assert in the touch project, or after the pointer leaves the card).
- `epic.yaml` line 38 lists `grill-record-r1.md` to `grill-record-r8.md` plus `grill-record.md` (latest). This file is round 9; there is no `grill-record-r9.md` snapshot yet, and the list will need it if the planner keeps one per round.
- `m1`'s gate depends on `vercel env pull --environment=production` working on dragon; m1's research step checks it, and no fallback is written if it does not. Carried from round 5, where the research check was accepted as the answer.
- Story and draft agree on: every token value (m1 lines 13-16 vs. the §3.1 table), the three m1 migrations, the hero mechanism and its 720 ms end (m3), the m4 element classes, pressed states and block-only scale, the peek trigger, origin, timings and variants (m5), the opening-state clears and the held-request e2e (m6), the keyboard order (m7), the cumulative byte allowances (m2, m4, m6 vs. §7), the route-score chain 36 -> 39 -> 42 -> 44 -> 45 (D9), proof storage and the m8 sample contents. `epic.yaml` agrees with the draft on story order, dependencies, methodology, the branch deviation and D1-D10. `traceability.md` agrees with the story list and D1-D10.
- Repo facts the stories cite still hold at `5990144`: the seven transition class sites in `GroupedToolSections.tsx` (lines 45, 98, 105, 114, 141, 186, 209; m1's metric baseline 7), no `"use client"` file in `src/` today (m6's "only two client components"), the accent support link at `page.tsx:50`, and the CONTEXT.md lines m7 rewords (110, 136, 137).
- Carried from earlier rounds, left to the specs: the 404 probe's "must not change" has no tolerance; a positive "transform is scale(0.98)" check reads back as `matrix(...)`; `build()` emits only the candidates passed, so the test must pass `motion-colors`, `motion-opacity` and `motion-zoom` too; draft line 55 (c) does not repeat the scale/translate/rotate class ban that line 93 and m1's criterion state; `m1` and `m5` `files_to_modify` wording is narrower than their descriptions; `/pantheon` free space is "about 8 GB" in m2; WebKit on dragon is unverified until m2's research step.
- Draft sections §9-§16 appear in reverse order after §8.
- Risk signals: all eight remain resolved as recorded in round 3.
- The sibling folder `.pHive/epics/tools-mdostal-com-speed/` was not read.

## Out of scope (this pass)

Grill does NOT propose solutions, score quality, gate work, or prioritize findings. Each finding ends with a question for the planner; the planner's job is to revise the draft (or document accepted deviations) before stories are written.
