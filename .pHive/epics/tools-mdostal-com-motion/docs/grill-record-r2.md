# Grill Record — tools-mdostal-com-motion

**Source draft:** `.pHive/epics/tools-mdostal-com-motion/docs/design-discussion.md` (draft r2, 149 lines)
**CONTEXT.md substrate:** present
**inconsistency_risk_signals:** present (`research-brief.md` §8, signals 1-8)
**round_number:** 2
**unresolved_count:** 11
**Generated:** 2026-11-30T18:09:02Z

Checked against: worktree `plan-motion-speed` at `5990144` (code read directly), `baseline.md` and `baseline/` (the phone screenshot's first 900 px was viewed), `grill-record-r1.md`, the operator brief (EPIC 1 and APPROVAL SAMPLE), the excellence gate, and the Tailwind 4.3.3 `dist/lib.js` installed at `tools-mdostal-com/node_modules/tailwindcss`. Nothing was built, installed or run in a browser. CSS and browser behaviour statements are from specification knowledge and code reading and are marked "not browser-checked" where the finding depends on them. Contrast figures were recomputed by hand with the WCAG relative-luminance formula.

Counting rule for this round: a finding counts only if a story writer would trip on it. Items the draft lists as operator decisions D1-D8 are treated as resolved by deviation.

## Summary

- Vocabulary mismatches: clean (one note)
- Hidden assumptions: 5 findings (H9-H13)
- Unresolved tensions: 5 findings (U8-U12)
- Convention violations: 1 finding (C4)
- Posture mismatches: clean

## Round 1 resolutions, checked per id

| Id | Draft's answer | Holds? |
|---|---|---|
| V1 | "screenshot peek", no badge animation (§3.4) | Yes. |
| V2 | Story list m0-m8, one token table | Yes. The removed `stagger` token is a brief item with no listed deviation: see C4. |
| H1 | `baseline.md` captured | Yes. File and `baseline/` exist and match §2. |
| H2 | View-timeline pulse dropped | Yes. |
| H3 | JS-off press, JS-on island, D3 | Mechanism holds. Two gaps in the island's end states and in the reduced-motion colour: H11, U8. |
| H4 | `:has(:focus-visible)`, scale with top origin, no lift, variants | Yes. Scaling from `50% 0` inside the `overflow-hidden` box uncovers nothing. `:has()` and `:focus-visible` are in all current engines (not browser-checked). |
| H5 | Per-fragment `background-size` bar with `box-decoration-break: clone` | The CSS mechanism holds (with `clone` each line fragment gets its own background area, so each draws 0 to 100% at once; the `-webkit-` prefix is listed). The Tailwind class names given for it do not drive an animation: H9. |
| H6 | `--accent` ring on dark, `--accent-dark` on light, AA criteria | Yes. Recomputed: `#ff6b00` on `#050505` 7.1:1, on `#0f0f0f` 6.7:1; `#c05000` on `#fafafa` 4.6:1, on `#ffffff` 4.8:1. All above 3:1. |
| H7 | Scan rules, generated block, alias verified | Alias claim holds: in 4.3.3 `duration` reads `--transition-duration`, `delay` reads `--transition-delay`, `ease` reads `--ease`. The scan and built-CSS tests cannot be green in m1 as ordered: U9. |
| H8 | Same-target control vs. branch, D7 | Holds for `/`. The mounts rule and two environment details are open: H13. |
| U1 | Ring instant | Yes. |
| U2 | Single token table | Yes for durations, eases, scales and distance. Colour states are outside the table and one is undefined: U8. |
| U3 | Per-moment table (§3.6) | Yes for transforms. "Colour only" on press has no colour: U8. |
| U4 | 404 recorded, not gated (D1, D4) | Yes (deviation). |
| U5 | Tolerance as D8, CSS gated, mounts rule | Yes for `/` (deviation). Mounts comparator: H13. |
| U6 | Stated choices for hero and phone | Stated. The hero reason conflicts with the baseline (U12) and the phone choice rests on an unchecked claim (H10). |
| U7 | Property list as D6 | Yes (deviation). |
| C1 | Branch deviation recorded, CONTEXT.md line updated in m7 | Yes. |
| C2 | Doc owners per story (§5) | Yes. |
| C3 | "Traceability table in `../stories` index (epic.yaml)" | Partly. Auditor shape (§3.7), playbook mapping (§7), review page and iteration (§3.8) are in. The table itself is in no file yet (the epic folder holds only `docs/`), and three brief items have no owner: C4. |
| P1 | Accent-agnostic hero, generic `MOTION.md` | Yes. (An empty accent cannot occur: `site-config.ts:57` falls back with `||`.) |

## Vocabulary mismatches

Clean. Note: "preview" carries three meanings in the draft (the Vercel Preview environment, the "Preview" tool group and badge, the screenshot area). Each use is clear from context; no question for the planner.

## Hidden assumptions

- **H9** — The hero bar is a keyframe animation, but its timing is named with Tailwind transition utilities.
  - Draft location: line 54 ("animates `background-size` ... once (`duration-hero`, `delay-hero`, `ease-brand-out`, `animation-fill-mode: both`)"); lines 38-39 (aliases `--transition-duration-hero`, `--transition-delay-hero`); line 46 (`@starting-style` removed, so it cannot be a transition from a start state).
  - Why this matters: in Tailwind 4.3.3 `duration-*` writes `--tw-duration` and `transition-duration`, `delay-*` writes `transition-delay`, `ease-*` writes `transition-timing-function` (read in `dist/lib.js`). None sets `animation-duration`, `animation-delay` or `animation-timing-function`. A story that puts those three classes on the span gets an animation with duration 0 and no delay. The scan in line 48 (c) covers `transition` utilities only, so `@keyframes`, `animate-*` and the `animation` shorthand are outside the token check.
  - Question for planner: how does the hero animation read its duration, delay and ease (an `--animate-*` theme key, a `motion-*` utility that uses the `--motion-*` variables directly), and does the m1 scan cover animations as well as transitions?

- **H10** — Tap feedback through `:active` is the whole phone choreography, and nothing in the plan can check it on the browser phones use.
  - Draft location: line 60 ("Applies on touch too (tap feedback is the phone choreography for every action)"), line 71 (phone sequence = "tap Open: press feedback + m6 confirm"), line 78 (JS off: `:active` only), line 97 (harness: Playwright only; the baseline ran `/usr/bin/chromium`).
  - Why this matters: Apple's Safari documentation has long said `:active` on iOS applies only when a touch event handler is present on the element or an ancestor; whether current iOS still behaves that way is not verified in this pass. With JS off there is no handler. On every touch browser a tap holds `:active` for roughly the length of the touch, which is shorter than or close to the 100 ms press-in, and the change is 2% of a 40 px button (under 1 px per edge). A 50 ms frame sequence in Chromium touch emulation may show no visible difference and says nothing about iOS Safari. If D3 is declined, this is the only phone motion in the epic.
  - Question for planner: on which engine is the phone press checked (a WebKit project, a real device, or stated as unverified), what does the phone frame sequence have to show for the moment to count, and what is the phone behaviour if `:active` does not fire with JS off?

- **H11** — The m6 island has no exit for a navigation that never completes, and it sets `aria-busy` on the link.
  - Draft location: line 79 ("sets `data-state="opening"` and `aria-busy="true"` on the link ... On `pageshow` (bfcache restore) and on `visibilitychange` back to visible, it clears the state").
  - Why this matters: if the visitor presses Stop, the network drops, or the proxied zone hangs, neither event fires. The link stays scaled, with the arrow advanced and `aria-busy="true"`, until a reload. `aria-busy` tells assistive technology the element is still being updated; some screen readers hold back a busy element's content, so a stuck state can hide the tool's primary link. The reduced-motion row (line 93) asserts `data-state=opening` in an e2e, but the page unloads on the same click; the draft does not say how the test holds the navigation open (not browser-checked).
  - Question for planner: what clears the state when the navigation does not happen (a timeout, and how long), is `aria-busy` wanted on a link at all, and how does the e2e observe the opening state before the document unloads?

- **H12** — The keyboard order in the m7 test does not match the DOM of the featured card.
  - Draft location: line 98 ("header nav -> each card's primary -> Site page -> Source -> chips -> support -> footer").
  - Evidence: in `FrameworkCard` the chips list (`GroupedToolSections.tsx:204-215`) comes before `OpenAndSourceLinks` (`:218`), so the tab order there is chips, primary, Site page, Source. `ToolCard` has no chips.
  - Why this matters: under tdd the test is written first from this line; it fails on the current markup, and the cheap way to turn it green is to reorder the card.
  - Question for planner: is the expected order the current DOM order (chips first on the featured card), or is a reorder intended?

- **H13** — Three measurement details are left for the story writer to guess.
  - Draft location: line 140 ("Proxied mounts: ... 1 run each at m8 as a record; any mount worse beyond tolerance gets 3 runs and an explanation"), line 104 ("a preview of untouched `main` (control)"), line 102 ("`next build && next start` on dragon with the production env names provided from Portunus at run time").
  - Why this matters:
    - "Worse" for a mount has no comparator of the same kind. The only earlier mount numbers are Story 0's single production runs (`baseline.md`, e.g. `/portunus/` LCP 5303 ms on one run), and line 104 rules out comparing production with a preview. With D7 declined the preview builds its rewrites from `FALLBACK_TOOLS` (draft line 19), so some of the 12 mounts may not exist there (not verified which).
    - A push to `main` deploys production (`research-brief.md` §2), so a preview of untouched `main` needs its own branch at that commit; the draft names no step or story that creates it.
    - `NEXT_PUBLIC_*` values are inlined by `next build`. Supplying them when `next start` runs changes nothing. Whether those 18 values are in Portunus is not verified in this pass.
  - Question for planner: what is each mount compared against at m8 (control preview vs. branch preview, same run count), which story creates the control deployment, and are the env values supplied at build time, from where?

## Unresolved tensions

- **U8** — Reduced motion keeps "colour only" for press and confirm, but no pressed colour is designed.
  - Draft location: line 60 (`motion-press` is a scale and nothing else), line 63 ("press scale and arrow translate removed; colour changes stay"), line 81 ("the link shows the pressed colour state while opening"), lines 89 and 93 (table: "no scale, colour only", "colour state only"), line 61 (button hover is "a lighter accent tint via `color-mix`", no value).
  - Tension: the only colour changes in m4 are hover changes, which are behind the hover gate. On a phone with reduced motion, a press therefore changes nothing, and the m6 confirm has no colour to hold. Chips (border only) and text links have no pressed state described in any mode. The brief asks for "a designed reduced-motion path, not just motion turned off", and the token table (line 30, "the only values any moment may use") holds no colour value for the tint or the pressed state.
  - Question for planner: what is the `:active` / `data-state="opening"` colour for buttons, chips and text links on each scheme, where do that value and the hover tint live, and does §3.6 assert it?

- **U9** — m1's own tests fail on the code m1 leaves in place.
  - Draft location: line 48 (c) ("any `transition`/`transition-*` utility must sit with a `duration-<token>` and `ease-brand-*` class ... no `duration-<number>`") and (d) ("the built CSS contains `duration-ui` etc."); line 139 ("Per story, all stories: ... `pnpm test` (vitest) ... green"; "m1, m2, m7 show 'unchanged'"); line 145 (m4 and m5 are where buttons, chips and the screenshot change).
  - Tension: `GroupedToolSections.tsx` has bare `transition-opacity` (`:98, 105, 114`), bare `transition-colors` (`:141, 186, 209`) and `duration-300` (`:45`). Scan (c) is red on all of them until m4 and m5 land. Tailwind 4 emits a utility only when a source file uses it, so (d) is red until some file uses `duration-ui`. Either m1 re-tokens the existing transitions (then m1 changes timing and is not "unchanged"), or the tests carry a temporary allow-list, or they move to later stories.
  - Question for planner: which of those is it, and if m1 migrates the existing classes, to which tokens (today's 300 ms zoom has no token)?

- **U10** — Each moment story must score 45+ on `/`, but the route may not reach 45 until several moments are in.
  - Draft location: line 9 ("scores **45+** on `/`"), line 139 ("Moment stories (m3-m6) also: ... the gate scored 45+ with evidence per category"), line 145 (m3 hero before m4 and m5).
  - Tension: the baseline is 36 (`baseline.md`), with Accessibility 2 (no reduced-motion path, default focus ring), Timing 2 and Brand Fit 2 (un-tokened defaults). m3 adds only the hero bar; the tap-triggered 1.03 zoom, the default ring and the default transitions are still there until m4 and m5. The draft does not say whether the score at m3 is of the route as it stands, of the moment alone, or a projected end state.
  - Question for planner: what does "45+" measure at the end of m3 and m4 (route as built, or the moment's own spec), and if it is the route, is a below-45 score at m3 an accepted interim state or does the story order change?

- **U11** — axe on both colour schemes is a per-story gate from m2, and the page already has contrast failures the epic does not plan to fix.
  - Draft location: line 98 ("axe on `/` in both colour schemes and both widths"), line 139 ("`pnpm e2e` (Playwright + axe on dragon) green", every story), line 123 ("No copy change").
  - Evidence: Lighthouse accessibility on `/` is 92 today (`baseline.md`), so at least one audit already fails on the dark scheme; the baseline does not record which. On the light scheme `text-accent` `#ff6b00` on `#fafafa` is 2.7:1 and on `#ffffff` 2.9:1 (hand-computed): the hero accent (`page.tsx:33`), the "Featured" label (`GroupedToolSections.tsx:195`, `text-xs`) and the support links (`page.tsx:50`) are below both the 4.5:1 and the 3:1 thresholds. The baseline screenshots and axe have not been run on the light scheme at all.
  - Tension: the gate cannot be green at m2 without either fixing pre-existing colour issues (a brand decision outside "what motion needs") or recording them as a known baseline.
  - Question for planner: are the existing violations fixed in this epic (which story, which colours), or does m2 record an axe baseline so the gate is "no new violations", and is that put to the operator?

- **U12** — The reason given for "hero = headline, not product" conflicts with the baseline, and it is the reason the operator is asked to decide D2 on.
  - Draft location: line 52 ("on a 400 px phone no product pixel is in the first viewport above the hero text, and animating the screenshots would hide the LCP element").
  - Evidence: in `baseline/home-phone.png` the first card's screenshot starts about 485 px down the page, inside the first screen of any current phone, and `baseline.md` records that screenshot as the mobile LCP element (which requires it to be in the initial viewport). Read literally ("above the hero text") the sentence is true of any page and argues nothing.
  - Tension: the brief asks for "one hero per surface, ideally the real product or proof". The second reason (not animating the LCP element) stands on its own; the first, as written, is contradicted by the project's own capture and will be copied into the m3 SITE_MOTION_SPEC and the gate's Product Specificity evidence.
  - Question for planner: what is the stated reason for the hero choice once the first-viewport claim is corrected, and is D2 presented to the operator with that reason?

## Convention violations

- **C4** — Three operator-brief items still have no owner story or listed deviation (the rest of C3 is resolved).
  - Draft location: line 46 ("Removed from r1: `stagger` ..."), line 139 ("screenshots of `/` attached even when the story has no moment"), line 97 ("frame-sequence capture helper ... plus `recordVideo`"), line 106 (review page contents), line 149 ("C3 traceability table in `../stories` index (epic.yaml)").
  - Convention (operator brief): Story 1 is "durations, easings, stagger and distance"; the report back is "PR links and merge SHAs, per-route gate scores and Lighthouse before/after, new dependencies with their bundle cost, proof capture paths, and decisions needed".
  - Detail: (a) `stagger` is dropped with a reason but is not among D1-D8, so the operator is not asked. (b) No section says where proof lives: "attached" has no target, the baseline kept four PNGs (1.3 MB) in the public repo's docs folder and deleted the rest from dragon, and nine stories of screenshots, 50 ms frame sequences and videos have no stated home (repo, Artifact, or dragon scratch that is cleaned up). (c) No story owns the report-back list. (d) The traceability table the draft cites is in no file that exists today.
  - Question for planner: is the `stagger` removal added to the operator's decision list, where are proof captures stored and for how long, and which story (m8?) owns the report back and the traceability table?

## Posture mismatches

Clean. The hero mechanism is accent-agnostic, tokens and `MOTION.md` are generic, copy stays in `site-config.ts`, and the one client boundary is declared with a byte cap and an operator decision (D3).

## Notes

- Verified in this pass: the Tailwind 4.3.3 alias claim (line 20); both ring contrast figures (line 59); the baseline facts quoted in §2; the phone wrap of the accent after "Free" (viewed in `baseline/home-phone.png`); `transform-origin: 50% 0` scaling inside the clipped box; `box-decoration-break: clone` giving per-fragment backgrounds (specification reading, not browser-checked).
- A CSS gradient background is not an LCP candidate, and no layout property animates, so the LCP and CLS statements in §4 hold on paper.
- `FrameworkCard` rests at `border-accent/30` (`GroupedToolSections.tsx:186`), so "the card border goes to accent" (line 67) starts from a different rest state there than on `ToolCard`. Small; left to the m5 spec.
- Wrapping the `→` in an `aria-hidden` span (line 62) changes the link's accessible name from "Open →" to "Open". The visible copy is unchanged; noted so the keyboard and axe tests expect it.
- Tailwind 4's `hover:` variant already sits inside `@media (hover: hover)`; the `(pointer: fine)` half of the draft's gate needs a custom variant. Implementation detail, no question.
- D8's TBT tolerance (20 ms on a 75 ms mobile median) has no measured run-to-run spread behind it; the baseline records spread for LCP only. Left with the operator as part of D8.
- The 404 shares `layout.tsx` and `globals.css` with `/`, so its CSS bytes will move with m1; "must not change" (line 140) reads as the screenshot and timing, not bytes. Not counted.
- Automatic-fail exposure by finding: "No reduced-motion route" U8 (phone press and confirm under reduced motion); "No visual proof was inspected" H10 (phone press), C4 (proof storage). No exposure seen for layout shift, scroll pinning or "weaker when motion is disabled".
- Risk signals: 1 resolved by D1; 2 resolved (JSON source, generated block, parity test); 3 resolved by §3.5 and D3, residue H11 and U8; 4 addressed, residue U12; 5 addressed (line 145); 6 addressed (line 120); 7 addressed for axe, open for existing light-scheme failures U11; 8 addressed by D8, residue H13.
- The sibling folder `.pHive/epics/tools-mdostal-com-speed/` was not read (outside this pass).

## Out of scope (this pass)

Grill does NOT propose solutions, score quality, gate work, or prioritize findings. Each finding ends with a question for the planner; the planner's job is to revise the draft (or document accepted deviations) before stories are written.
