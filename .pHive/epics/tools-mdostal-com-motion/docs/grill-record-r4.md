# Grill Record — tools-mdostal-com-motion

**Source draft:** `.pHive/epics/tools-mdostal-com-motion/docs/design-discussion.md` (draft r4, 175 lines)
**CONTEXT.md substrate:** present
**inconsistency_risk_signals:** present (`research-brief.md` §8, signals 1-8)
**round_number:** 4
**unresolved_count:** 6
**Generated:** 2026-11-30T18:20:42Z

Checked against: worktree `plan-motion-speed` at `5990144` (`src/app/page.tsx`, `layout.tsx`, `GroupedToolSections.tsx`, `globals.css`, `package.json` read directly), `baseline.md`, `baseline/baseline.sh`, `traceability.md`, `grill-record-r3.md`, the nine story files `stories/m0` to `m8`, the operator brief, and the Tailwind 4.3.3 `dist/lib.js` installed at `tools-mdostal-com/node_modules/tailwindcss`. Nothing was built, installed or run in a browser. Statements about browser or build behaviour are from specification knowledge and are marked "not checked by a build" where a finding depends on them.

Counting rule for this round: a finding counts only if it is a concrete gap or contradiction a story writer would trip on, or a factual error. A contradiction between a story file and the r4 draft counts. Operator decisions D1-D10 are treated as resolved by deviation. Style preferences and requests for more detail on an already implementable rule are not counted.

## Summary

- Vocabulary mismatches: 1 finding (V3)
- Hidden assumptions: 2 findings (H16, H17)
- Unresolved tensions: 2 findings (U15, U16)
- Convention violations: 1 finding (C5)
- Posture mismatches: clean

Four of the six (V3, H16, U16, C5) are places where an r4 change was not carried into every line of the draft or a story. H17 and U15 are gaps in the measurement rules.

## Round 3 resolutions, checked per id

| Id | r4 answer | Holds? |
|---|---|---|
| H14 | The iOS `touchstart` listener is m4's `TouchActivation` (line 67); D3 names both client pieces and the consequence of declining either (line 144); m7 owns the CONTEXT.md wording (line 138). `m4-interaction-pattern.yaml` adds the component, its mount in `layout.tsx` and a 0.3 KB check. | Yes for ownership and D3. Three leftovers from the move: V3 (line 86 and m6 still say "the only use client"), C5 (m5's implement step still edits CONTEXT.md), U15 (the 0.3 KB allowance is missing from m2's comparator). |
| H15 | Support links are in the pattern as accent text links with a pressed state (underline + `--accent-hover`); scale only on block elements (lines 65, 67). `m4` description and `files_to_modify` (`page.tsx` nav/support/footer) agree. | Yes in the draft and the m4 description. m4's own acceptance criterion contradicts it: U16. |
| U13 | m1 is exempt from e2e and axe; its gate is typecheck, lint, vitest plus Story 0's runner on dragon `next start` builds; m2's first full run covers m1; m1 owns `typecheck` and `test` (lines 104, 156). `m1` and `m2` story files agree on the scripts and the re-gate. | The rule is stated and the stories agree with it. The runner it names cannot do what m1's criteria ask: H17. |
| U14 | `transition-colors` is replaced by a `motion-colors` @utility with an explicit three-property list; broad transition utilities are forbidden by scan (c) (lines 53, 55). Tailwind 4.3.3 source confirms the wider list for `transition-colors`. m1 story and m7's injected "150 ms outline transition" fixture agree. | Yes. The replacement removed the only users of the `duration-fast` class, which test (d) still expects: H16. |

## Vocabulary mismatches

- **V3** — "the only `"use client"`" is said of `OpeningLink` after r4 added a second client component.
  - Draft location: line 86 ("a ~1 KB client component (`src/app/OpeningLink.tsx`, the only `"use client"`)") against line 24 ("two tiny client components (m4 `TouchActivation` ... m6 `OpeningLink`)"), line 67 and line 136.
  - Reference: `stories/m6-opening-confirm.yaml` line 13 ("`src/app/OpeningLink.tsx`, the only "use client" component") against the same story's criterion at line 30 ("the only client components are TouchActivation (m4) and OpeningLink"); `stories/m4-interaction-pattern.yaml` lines 25-26 (`TouchActivation.tsx` is "use client").
  - Question for planner: which statement does the m6 test assert, one client component or two (and how does it read when D3 keeps only one of them)?

## Hidden assumptions

- **H16** — Test (d) assumes the built CSS contains a `duration-fast` rule, but after the U14 change no source uses that class.
  - Draft location: line 55 (d) ("the built CSS contains the `duration-fast`/`duration-reveal`/`ease-brand-out` rules (proves the aliases on the installed Tailwind 4.3.3)"), line 53 (`motion-colors` and `motion-opacity` read `--motion-duration-fast` and `--motion-ease-out` directly; only the zoom uses `duration-reveal ease-brand-out`).
  - Story: `m1-motion-tokens.yaml` line 36 (criterion: "the emitted CSS contains rules for duration-fast, duration-reveal and ease-brand-out") and lines 116-117 (risk mitigation: "The migration uses duration-fast, duration-reveal and ease-brand-out, so the built-CSS check has real usages").
  - Why this matters: Tailwind emits a utility only when a scanned file contains the class name. With r4's migration no component carries `duration-fast`, so the criterion either fails or passes only because the string appears in a scanned non-component file such as the test or `MOTION.md` (the vacuous pass the story's own risk names; not checked by a build). The mitigation sentence is no longer true. The same applies to `duration-press`, `duration-ui`, `duration-hero`, `delay-hero` and `ease-brand-press` if m4 and m5 write their timings inside `@utility` rules with variables.
  - Question for planner: which alias classes must test (d) find, and which real usage in `src/` guarantees each one is emitted?

- **H17** — m1's gate assumes Story 0's runner can measure a local build in both colour schemes; the script is fixed to production and dark.
  - Draft location: line 156 ("Story 0's runner (`docs/baseline/baseline.sh`) on dragon `next start` builds of the base commit and the branch (stills identical at rest, Lighthouse within tolerance)").
  - Story: `m1-motion-tokens.yaml` line 38 ("Given `/` at 1440 and 400 px, dark and light, then still screenshots at rest are pixel-identical ... m1 uses docs/baseline/baseline.sh on dragon against `next start` builds ... (build-time env per design §3.8)") and line 39 (Lighthouse base vs branch on the same target).
  - Evidence: `baseline/baseline.sh` sets `BASE=https://tools.mdostal.com` (line 9) and `const base = 'https://tools.mdostal.com'` (line 17), captures `colorScheme: 'dark'` only (line 22), writes to one fixed output folder (line 6), and takes the full-page shot without waiting for lazy images (the caveat `baseline.md` records). m1's `files_to_modify` does not list the script; m2 is the story that promotes and changes it. The build-time env for those builds comes from `vercel env pull` on dragon, which is first checked in m2's research step.
  - Why this matters: as written m1 cannot produce its light-scheme stills or a base-vs-branch pair with the named script, and the story that would change the script comes after it.
  - Question for planner: does m1 change (or copy) the runner so it takes a target origin, an output folder and a colour scheme, or do m1's criteria shrink to what the script does today? Which story first confirms `vercel env pull` works on dragon?

## Unresolved tensions

- **U15** — The per-story JS and CSS byte allowances do not fit a comparison whose "before" is fixed at the epic's base commit, and m2's comparator lacks m4's allowance.
  - Draft location: line 158 ("control vs. branch ... JS not up by more than 0.3 KB gzip in m4, 1.5 KB in m6, 0.2 KB in any other story, CSS not up by more than 2 KB"), line 112 ("**Control:** ... `perf/control` at the exact `main` commit the epic branched from"), line 115 ("before and after on the same target kind").
  - Story: `m2-proof-harness.yaml` lines 20-22 and 121 (`compare.mjs`: "JS +0.2 KB gzip (+1.5 KB only in m6)", no m4 case); `m4` line 39 ("JS +0.3 KB allowed in this story"); `m5` line 33, `m7` line 34 and `m8` line 28 ("no metric worse beyond tolerance" on control vs branch).
  - Tension: the branch is cumulative. After m4 it carries up to 0.3 KB more JS than control, so m5's control-vs-branch run exceeds its 0.2 KB limit with no m5 change; after m6 the difference is up to 1.8 KB, so m7 and m8 fail the same way. CSS has the same shape: five stories add CSS (m1, m3, m4, m5, m6) against one 2 KB limit that reads as per story. Separately, a comparator built to m2's text fails m4 at 0.25 KB.
  - Question for planner: is each story's byte allowance measured against control (then what are the cumulative limits for m5, m7 and m8, and for CSS) or against the previous story's build (then what is the "before" target for that run)? Does `compare.mjs` take the allowance as a per-story argument including m4's 0.3 KB?

- **U16** — m4's acceptance criterion requires `scale(0.98)` on text links; the draft and the same story's description say inline links do not scale.
  - Draft location: line 67 ("on block-level elements only (buttons, chips), `scale(var(--motion-scale-press))` (inline links cannot scale)"), line 96 (§3.6 m4 press row asserts "pressed background/border while `:active`", which describes buttons and chips; a text link's pressed state is its text colour or underline).
  - Story: `m4-interaction-pattern.yaml` line 33 ("Given each element class (button, chip, text link) under :active, then the pressed colour is present and (default motion) transform is scale(0.98)") against lines 16-18 of the same file.
  - Tension: under tdd the m4 test is written from the criterion, and it fails on every muted and accent text link by design.
  - Question for planner: what does the m4 criterion (and the §3.6 row m7 asserts) expect per element class: transform and which pressed property for buttons, chips, muted text links and accent text links?

## Convention violations

- **C5** — m5's implement step still edits `.pHive/CONTEXT.md`, which r4 assigns to m7.
  - Draft location: line 138 ("m5 `GroupedToolSections.tsx` header comment; m7 the `.pHive/CONTEXT.md` "deliberately static" line (reworded once the client components are final ...)").
  - Convention: the per-story doc owners in §5 (grill r1 C2, r3 H14).
  - Story: `m5-screenshot-peek.yaml` line 45 (implement: "update the comment and CONTEXT.md line") and lines 62-63 (key file `.pHive/CONTEXT.md`, "line to reword") against the same story's lines 22-24 and 89 ("the .pHive/CONTEXT.md line is reworded in m7") and its `files_to_modify`, which omits CONTEXT.md.
  - Question for planner: does m5 touch CONTEXT.md at all, or only the component comment?

## Posture mismatches

Clean.

## Notes

- Verified in the Tailwind 4.3.3 source: `duration-*` reads `--transition-duration`, `delay-*` reads `--transition-delay`, `ease-*` reads `--ease`, and `transition-colors` includes `outline-color`, `text-decoration-color`, `fill`, `stroke` and the gradient stops. Lines 20 and 53 are correct.
- Story and draft agree on: every token value (m1 lines 13-15 vs. the §3.1 table), the hero mechanism and its 720 ms end (m3), the peek trigger, origin, timings and variants (m5), the opening-state clears and the held-request e2e (m6), the keyboard order (m7 vs. `GroupedToolSections.tsx:204-218` and `page.tsx`), the m1 transition count of 7 (lines 45, 98, 105, 114, 141, 186, 209), D9's chain of route scores (36 -> 39 -> 42 -> 44 -> 45), proof storage, and the m8 sample contents. `traceability.md` agrees with the story list and D1-D10.
- `traceability.md` line 9 and draft line 175 name a motion `epic.yaml`. The motion and speed epic folders hold only `docs/` and `stories/`; the two older epics in `.pHive/epics/` each have an `epic.yaml`. Not counted (no story depends on it), but the file the table cites does not exist yet.
- m4 states a 0.3 KB cap for `TouchActivation` with no rule for going over it; m6 has one ("drops to the JS-off design"). Read as: the m4 criterion fails and D3 is asked again. Not counted.
- Byte limits are written as gzip; Lighthouse reports transfer size, which is Brotli on a Vercel preview and gzip on `next start`. The same-target rule keeps a pair comparable; the absolute caps (0.3 KB, 1.5 KB) depend on which target measured them.
- m5's per-variant criteria need an instance of each variant (for example a placeholder card with no icon) on the measured target. The story's research step lists the live variants; a variant with no live instance has no stated fixture.
- Carried from round 3, still left to specs and not counted: the 404 probe's "must not change" has no tolerance; `stagger.list` maps to `--motion-stagger` by table, not by naming rule; an `animate-*` class cannot "reference" a variable (line 55 c); the `→` span inside an `inline-flex` button may lose its leading space; WebKit on dragon is unverified (m2's research step checks it, no stated fallback).
- Line 157 opens "Per story from m2 on" and then lists m1 among the stories that attach "unchanged" screenshots; line 156 is the rule for m1.
- Risk signals: all eight remain resolved as recorded in round 3; U15 is a residue of signal 8 (the tolerance's reference point).
- The sibling folder `.pHive/epics/tools-mdostal-com-speed/` was not read beyond its file listing.

## Out of scope (this pass)

Grill does NOT propose solutions, score quality, gate work, or prioritize findings. Each finding ends with a question for the planner; the planner's job is to revise the draft (or document accepted deviations) before stories are written.
