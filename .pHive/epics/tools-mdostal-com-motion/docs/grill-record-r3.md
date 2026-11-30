# Grill Record — tools-mdostal-com-motion

**Source draft:** `.pHive/epics/tools-mdostal-com-motion/docs/design-discussion.md` (draft r3, 170 lines)
**CONTEXT.md substrate:** present
**inconsistency_risk_signals:** present (`research-brief.md` §8, signals 1-8)
**round_number:** 3
**unresolved_count:** 4
**Generated:** 2026-11-30T18:16:03Z

Checked against: worktree `plan-motion-speed` at `5990144` (`src/app/*.tsx`, `globals.css`, `package.json`, `src/lib/tools.ts` and `site-config.ts` read directly), `baseline.md`, `research-brief.md`, `traceability.md`, `grill-record-r2.md`, the operator brief, and the Tailwind 4.3.3 `dist/lib.js` installed at `tools-mdostal-com/node_modules/tailwindcss`. Nothing was built, installed or run in a browser. Browser behaviour statements are from specification knowledge and are marked "not browser-checked" where a finding depends on them.

Counting rule for this round: a finding counts only if it is a concrete gap or contradiction a story writer would trip on, or a factual error. Operator decisions D1-D10 are treated as resolved by deviation. Style preferences and requests for more detail on an already implementable rule are not counted.

## Summary

- Vocabulary mismatches: clean
- Hidden assumptions: 2 findings (H14, H15)
- Unresolved tensions: 2 findings (U13, U14)
- Convention violations: clean
- Posture mismatches: clean

## Round 2 resolutions, checked per id

| Id | r3 answer | Holds? |
|---|---|---|
| H9 | Animations are `@utility` classes that read `--motion-*` variables; scan (c) covers `animation` and `animate-*` (line 49, line 55) | Yes. The `duration-hero` and `delay-hero` Tailwind aliases in the table (lines 38-39) now have no user; harmless. |
| H10 | Pressed colour is the visible phone state; WebKit iPhone project; operator real-device check labelled unverified; iOS `touchstart` listener (line 67) | The questions are answered. The listener's home is m6, two stories after the pattern it serves: H14. |
| H11 | `aria-busy` dropped; clears on `pageshow`, `visibilitychange`, `Escape`, 8 s timeout; e2e holds the request with `page.route` and a mocked clock (line 86) | Yes. |
| H12 | Order follows the DOM, chips first on a FrameworkCard, no reorder (line 105) | Yes. Matches `GroupedToolSections.tsx:204-218`. |
| H13 | `perf/control` branch pushed in m2; build-time env from `vercel env pull`; mounts compared control vs. branch on the same target kind (lines 111-116) | Yes. All three r2 points have a rule. Two unverified details are in Notes. |
| U8 | `--accent-hover`, `--accent-pressed` + inset ring, `--focus-ring`; pressed states for buttons, chips and text links; §3.6 asserts the pressed colour (lines 51, 67, 96, 100) | Yes for the link kinds §3.3 lists. One link kind is outside the list: H15. |
| U9 | m1 migrates the three existing transitions to tokens; 300 ms zoom becomes `duration-reveal` (line 53) | Yes. Tests (c) and (d) can be green on the code m1 leaves. m1's other gates are a separate problem: U13. |
| U10 | D9: each moment scores itself at 45+, the route never drops and reaches 45+ at m8 (lines 150, 155) | Yes (operator decision; lines 9, 155 and 156 agree with it). |
| U11 | Axe baseline recorded in m2, gate is "no new violations", D10 for the light-scheme accent text (lines 104, 151) | Yes. |
| U12 | Reason restated: the product is in the first viewport and is the LCP element on both widths, so it stays a still (line 59) | Yes. Agrees with `baseline.md`. |
| C4 | `stagger.list` kept as a reserved token; proof storage rule; m8 owns the report back and `traceability.md` (lines 45, 118, 120) | Yes. `traceability.md` exists and maps every brief item to a story. |

## Vocabulary mismatches

Clean. "docs/" in `docs/proof/<story>/`, `docs/specs/<story>.md` and `docs/axe-baseline.md` reads as the epic's docs folder (the repo has no root `docs/`, and `docs/traceability.md` is written there). Noted so story paths are written in full.

## Hidden assumptions

- **H14** — The phone press state on iOS depends on a listener that lives in m6, but m4 is the story gated on it, and D3 does not say so.
  - Draft location: line 67 ("iOS Safari historically applies `:active` only with a touch listener present: with JS on, m6's island registers one passive no-op `touchstart` listener"), line 86 ("It also registers the passive `touchstart` listener"), line 89 ("if over, the story drops to the JS-off design"), line 144 (D3: "m6 client island (~1 KB) for the confirm state, or JS-off press only"), line 162 (m4 before m6, "each leaving a shippable state"), line 138 (m5 rewords the CONTEXT.md line to "no client state except m6's link island").
  - Why this matters: on the draft's own premise, m4 ends with no press state on iOS even with JS on, and its phone frame sequence on the WebKit iPhone project may show nothing (not browser-checked; whether Playwright WebKit on Linux reproduces the iOS rule is unknown). If the operator answers D3 with "JS-off press only", or the island exceeds 1.5 KB and is dropped, the listener goes with it and the phone has no press feedback on iOS in any mode, a consequence D3's wording does not show. m5 also documents an island that does not exist yet and may never exist.
  - Question for planner: which story owns the iOS `touchstart` listener (m4 or m6), what happens to it when D3 is "no" or the byte cap drops the island, and does D3 tell the operator that consequence? Which story writes the CONTEXT.md "link island" wording?

- **H15** — The interaction pattern's component list leaves out the support links, and the text-link pressed colour does nothing on them.
  - Draft location: line 65 ("used by primary buttons (Open/View/Download), chips, nav/footer links, Site page/Source links"), line 67 ("text links `--accent` dark / `--accent-dark` light"), line 105 ("-> support links -> footer ... ring visible on the first frame after Tab").
  - Evidence: `page.tsx:50` renders each support link as `text-accent hover:underline`, an inline `<a>` inside an `<li>`. It is already `--accent` on the dark scheme, so the stated pressed colour is no change; a transform does not apply to a non-replaced inline box, so the press scale does nothing either; `hover:underline` is not behind the `(pointer: fine)` gate.
  - Why this matters: m7 tabs through these links and expects the designed ring, but §3.3 does not put `motion-focus` on them, and the brief asks for one pattern reused across components. Under tdd the m4 and m7 tests are written from these two lines and disagree.
  - Question for planner: are the support links part of the m4 pattern (focus ring, hover gate, press), and if so what is their pressed state on each scheme?

## Unresolved tensions

- **U13** — m1 runs before the harness that every story's gate needs.
  - Draft location: line 162 ("m1 tokens + unit harness -> m2 browser/perf harness"), line 104 (m2 delivers Playwright, axe baseline, the Lighthouse runner, the full-page capture, "`typecheck` + `test` + `e2e` scripts" and the measurement targets), line 156 ("Per story, all stories: `pnpm typecheck`, `pnpm lint`, `pnpm test` (vitest), `pnpm e2e` (Playwright + axe ...) green; Lighthouse no-regression rule below; desktop, phone and reduced-motion screenshots of `/` attached even when the story has no moment (m1, m2, m7 show 'unchanged')"), line 53 (m1 changes timing and ease on every existing transition).
  - Evidence: `package.json` has only `dev`, `build`, `start`, `lint`. No `e2e` script, axe baseline, Lighthouse runner, capture helper or `perf/control` target exists until m2 ends.
  - Tension: m1 is the first story that changes shipped CSS, and by line 156 it must pass e2e, axe, the control-vs-branch Lighthouse rule and attach three screenshots, none of which can run yet. The `test` and `typecheck` scripts are also assigned to m2 while m1 needs them for its own vitest suite.
  - Question for planner: does the browser/perf harness move ahead of the tokens story, or is m1 exempt from the e2e, axe, Lighthouse and screenshot gates (and re-checked when m2 lands), and which story adds the `test` and `typecheck` scripts?

- **U14** — "Focus is instant, never transition `outline`" conflicts with keeping `transition-colors` on the same elements.
  - Draft location: line 26 ("never `outline` (focus is instant)"), line 66 ("**instant** (no transition on outline/box-shadow; U1)"), line 53 (m1 keeps `transition-colors` with `duration-fast ease-brand-out`), line 68 (links and chips transition colour on hover), line 55 (c) (allow-list: transform, opacity, color, background-color, border-color, box-shadow, background-size).
  - Evidence: in Tailwind 4.3.3 `transition-colors` sets `transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to` (read in `dist/lib.js`). Chips, cards and any link given `transition-colors` therefore transition `outline-color` over 150 ms when the ring appears (the ring's width and style are instant; its colour would fade from the element's default outline colour to the ring colour; not browser-checked). The same property list is wider than the scan's allow-list.
  - Tension: the m7 "ring visible on the first frame" test passes either way, but a test or spec that asserts no transition on the outline fails, and scan (c) has no stated rule for a utility whose property list goes beyond the allow-list.
  - Question for planner: do colour states use `transition-colors` or an explicit property list (in the `motion-*` utilities), and what does scan (c) check for `transition-colors`?

## Convention violations

Clean. The branch deviation (line 134), doc owners (line 138) and the dragon, Portunus and proof-storage rules are stated.

## Posture mismatches

Clean.

## Notes

- New r3 text checked for internal agreement and found consistent: every duration, ease, scale and distance in §3.2-§3.6 matches the token table; D9 matches lines 9, 155 and 156; the mounts rule in line 157 matches line 116; run counts (line 115, line 157) agree; `traceability.md` agrees with the story list and D1-D10.
- Line 30 says the table holds "the only values any moment may use", but the hero bar thickness (`0.08em`), the 8 s clear timeout, the ring's 2 px width and offset and the `color-mix` percentages are outside it. Not counted: none is a timing or easing value and each is stated once.
- `stagger.list` maps to `--motion-stagger`, unlike every other key (`duration.fast` -> `--motion-duration-fast`). The sync script and parity test need the table's explicit mapping, not a naming rule.
- Line 55 (c) says an `animate-*` class "must reference `--motion-*` variables"; a class name cannot. Read as: no `animate-*` class outside a `motion-*` utility.
- Wrapping `→` in its own span inside an `inline-flex` button (`GroupedToolSections.tsx:98`) makes "Open " an anonymous flex item whose trailing space is dropped, so the at-rest label may render "Open→" without a gap rule (not browser-checked). Left to the m4 spec; the at-rest screenshot comparison catches it.
- The 404 probe "must not change" (line 157) has no tolerance for its timing values; the D8 tolerances are the obvious reading. The 404's CSS bytes move with m1 (shared `globals.css`).
- Not verified in this pass: that Playwright WebKit can run on dragon (the baseline used `/usr/bin/chromium` and playwright-core only); that dragon has a Vercel login for `vercel env pull`; that the Production environment holds only the 18 `NEXT_PUBLIC_*` names (the code reads exactly 18, all `NEXT_PUBLIC_*`; a pull writes every Production variable to the scratch file).
- D7 is needed from m2 on (the per-story Lighthouse rule compares control and branch previews), not only at m8; the dragon fallback covers a late answer.
- Carried from round 2, still left to specs: `FrameworkCard` rests at `border-accent/30`; the link's accessible name becomes "Open"; `(pointer: fine)` needs a custom variant; the TBT tolerance has no measured spread behind it.
- Risk signals: 1 resolved (D1); 2 resolved; 3 resolved (§3.5, D3), residue H14; 4 resolved (line 59); 5 resolved (line 162); 6 resolved (line 134); 7 resolved (axe baseline, D10); 8 resolved (D8, §3.8).
- The sibling folder `.pHive/epics/tools-mdostal-com-speed/` was not read (outside this pass).

## Out of scope (this pass)

Grill does NOT propose solutions, score quality, gate work, or prioritize findings. Each finding ends with a question for the planner; the planner's job is to revise the draft (or document accepted deviations) before stories are written.
