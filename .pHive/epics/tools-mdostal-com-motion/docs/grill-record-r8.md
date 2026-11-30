# Grill Record — tools-mdostal-com-motion

**Source draft:** `.pHive/epics/tools-mdostal-com-motion/docs/design-discussion.md` (draft r8, 193 lines)
**CONTEXT.md substrate:** present
**inconsistency_risk_signals:** present (`research-brief.md` §8, signals 1-8)
**round_number:** 8
**unresolved_count:** 1
**Generated:** 2026-11-30T18:32:00Z

Checked against: worktree `plan-motion-speed` at `5990144` (`src/app/page.tsx`, `layout.tsx`, `GroupedToolSections.tsx`, `globals.css`, `package.json`, `pnpm-lock.yaml` read directly), `epic.yaml`, the nine story files `stories/m0` to `m8`, `traceability.md`, `grill-record-r7.md`, and the Tailwind 4.3.3 packages installed at `tools-mdostal-com/node_modules` (`tailwindcss/dist/lib.mjs`, `.pnpm/@tailwindcss+node@4.3.3/.../dist/index.d.ts`). Nothing was built, installed or run in a browser.

Counting rule for this round: a finding counts only if it is a concrete gap, contradiction or factual error a story writer would trip on. A contradiction between a story file and the r8 draft counts. Operator decisions D1-D10 are treated as resolved by deviation. Style preferences, requests for more detail where an implementable rule exists, and items resolved in earlier rounds (unless r8 broke them) are not counted.

## Summary

- Vocabulary mismatches: clean
- Hidden assumptions: 1 finding (H19, created by the r8 answer to U18)
- Unresolved tensions: clean
- Convention violations: clean
- Posture mismatches: clean

U18 is resolved: the alias test no longer depends on source usage. The one open item is a side effect of that fix: the test imports `@tailwindcss/node`, which this repo does not list as a dependency, while m1 and §5 say the only new dev dependency in m1 is vitest.

## Round 7 resolutions, checked per id

| Id | r8 answer | Holds? |
|---|---|---|
| U18 | Draft line 55 (d): the test compiles `globals.css` with `compile(...).build(candidates)` from `@tailwindcss/node` and builds `duration-fast duration-press duration-ui duration-reveal duration-hero delay-hero ease-brand-out ease-brand-press`, asserting each rule reads the matching `--motion-*` value, plus `motion-colors`/`motion-opacity`/`motion-zoom` resolving `var(--motion-*)`. `m1-motion-tokens.yaml` line 38 (criterion) and line 121 (risk mitigation) say the same; the "used by the migrated zoom" wording is gone from both. Verified in `@tailwindcss/node@4.3.3` `dist/index.d.ts`: `compile(css: string, options: CompileOptions): Promise<{ ... build(candidates: string[]): string; ... }>`, with `CompileOptions { base: string; onDependency: (path) => void; ... }`. The namespaces `--transition-duration`, `--transition-delay` and `--ease` are in `tailwindcss/dist/lib.mjs`. | Yes. Resolved. The package the test imports is not a declared dependency; see H19. |

## Vocabulary mismatches

Clean.

## Hidden assumptions

- **H19** — the alias test imports `@tailwindcss/node`, described as "installed with `@tailwindcss/postcss`", but the repo does not declare it and pnpm does not make an undeclared transitive package importable from project code; m1 and §5 say m1 adds vitest only.
  - Draft location: line 55 (d) ("Tailwind's own `compile()` API (via `@tailwindcss/node`, installed with `@tailwindcss/postcss` ...)") against line 138 ("New dev dependencies only (vitest, @playwright/test, @axe-core/playwright)").
  - Stories: `m1-motion-tokens.yaml` line 38 (criterion names `@tailwindcss/node`) and line 121 against line 11 ("Dev deps: vitest only"), line 76 and `files_to_modify` `package.json` ("scripts + vitest").
  - Evidence: `package.json` devDependencies are `@tailwindcss/postcss`, `tailwindcss`, types, eslint, typescript. `pnpm-lock.yaml` (lockfileVersion 6.0) lists `@tailwindcss/node` only as a dependency of `/@tailwindcss/postcss@4.3.3`, not under the project's `devDependencies`. The worktree has no `.npmrc` or `pnpm-workspace.yaml` (no hoist setting). In the sibling pnpm install that was read, `node_modules/@tailwindcss/` holds only the `postcss` link; `node` exists only under `node_modules/.pnpm/`. Not verified by an install in this repo (none allowed this pass).
  - Assumption: "installed with" means "importable from `test/motion-tokens.test.ts`". As written, the tester's import of `@tailwindcss/node` fails to resolve on a default pnpm install, and the implement step may add only vitest and may not modify the tests.
  - Question for planner: is `@tailwindcss/node` added as a declared dev dependency in m1 (then line 138, m1 line 11 and the `package.json` change need it listed, with 0 browser bytes), or does the test reach `compile()` through a package the repo already declares?

## Unresolved tensions

Clean.

## Convention violations

Clean.

## Posture mismatches

Clean.

## Notes

- Story and draft agree on: every token value (m1 lines 13-15 vs. the §3.1 table), the three m1 migrations as `motion-*` utilities, the hero mechanism and its 720 ms end (m3), the m4 element classes, pressed states and the block-only scale, the peek trigger, origin, timings and variants (m5), the opening-state clears and the held-request e2e (m6), the keyboard order (m7), the cumulative byte allowances (m2, m4, m6), the route-score chain 36 -> 39 -> 42 -> 44 -> 45 (D9), proof storage and the m8 sample contents. `epic.yaml` lists r1 to r7 and `grill-record.md` (latest) and agrees with the draft on story order, dependencies, methodology, the branch deviation and D1-D10. `traceability.md` agrees with the story list and D1-D10.
- The `@theme inline` aliases compile to `var(--motion-*)` references, so "each rule reads the matching `--motion-*` value" is checkable on the string `build()` returns. `build()` emits only the candidates passed to it, so the test must pass `motion-colors`, `motion-opacity` and `motion-zoom` as candidates too; the draft's wording allows that. Not counted.
- Stale wording carried from round 7, not counted (the description and criteria govern): `m1` `files_to_modify` says "tokenised transition classes only" for `GroupedToolSections.tsx` and lists only "generated motion block, state colour tokens" for `globals.css` (the three utilities also land there); `m5` `files_to_modify` does not say the `motion-zoom` definition leaves `globals.css`.
- Carried, not counted: m1's `motion-zoom` moves the zoom from Tailwind's `hover` gate to the `(hover: hover) and (pointer: fine)` gate, a second visible delta of m1 beside timing and ease; draft line 55 (c) does not list the scale/translate/rotate class ban that line 93 and m1's criterion state; "transform `none`" cells rely on the rule above the §3.6 table and on `computedMotion` reading all three properties; a positive "transform is scale(0.98)" check reads back as `matrix(...)`.
- Carried from earlier rounds, left to specs and not counted: the 404 probe's "must not change" has no tolerance; the promoted runner needs separate output folders for a base-vs-branch pair; per-component byte caps are "added to `/`" while Lighthouse compares against the fixed control; `stagger.list` maps to `--motion-stagger` by table, not by naming rule; an `animate-*` class cannot "reference" a variable; the `→` span inside an `inline-flex` button may lose its leading space; WebKit on dragon is unverified (m2's research step checks it); byte limits are gzip while a Vercel preview serves Brotli; m5's per-variant criteria need a live instance of each variant; the contrast test must evaluate `color-mix(in oklab, ...)` itself; `/pantheon` free space is "about 11 GB" in the brief and "about 8 GB" in m2.
- Draft sections §9-§15 appear in reverse order after §8. Not counted.
- Risk signals: all eight remain resolved as recorded in round 3.
- The sibling folder `.pHive/epics/tools-mdostal-com-speed/` was not read.

## Out of scope (this pass)

Grill does NOT propose solutions, score quality, gate work, or prioritize findings. Each finding ends with a question for the planner; the planner's job is to revise the draft (or document accepted deviations) before stories are written.
