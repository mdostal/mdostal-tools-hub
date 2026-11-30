# Grill Record — tools-mdostal-com-motion

**Source draft:** `.pHive/epics/tools-mdostal-com-motion/docs/design-discussion.md` (draft r1, 136 lines)
**CONTEXT.md substrate:** present
**inconsistency_risk_signals:** present (`research-brief.md` §8, signals 1-8)
**round_number:** 1
**unresolved_count:** 21
**Generated:** 2026-11-30T17:50:08Z

Checked against: worktree `plan-motion-speed` at `5990144` (code files read directly), the operator brief (`motion-and-speed-prompt.md`, EPIC 1 and APPROVAL SAMPLE), and the three motion skills with the excellence gate and spec template. Nothing was built, installed or run in a browser; every CSS-behaviour statement below is from specification knowledge and code reading, not from a browser check, and is marked where that matters.

## Summary

- Vocabulary mismatches: 2 findings
- Hidden assumptions: 8 findings
- Unresolved tensions: 7 findings
- Convention violations: 3 findings
- Posture mismatches: 1 finding

## Vocabulary mismatches

- **V1** — "live peek" names a moment that also runs on cards that are not live, and "live" carries four meanings in the draft.
  - Draft location: line 64 ("Product-proof moment (m4): "live peek" on the card screenshot"), line 66 ("the Live badge dot does a single 600 ms ring pulse ... to say "this one is running""), line 23 ("Motion inventory (live, desktop)").
  - Reference: `.pHive/CONTEXT.md:38-42` (`live: true` means basePath support verified end to end; `live: false` always shows "Preview only"). `src/app/GroupedToolSections.tsx:66-70` renders the Preview-only badge with no dot, and the comment at `:86-87` says the View button's copy exists "so it doesn't overclaim 'live'".
  - Question for planner: what is the moment called, and what does it do on a Preview-only card (no dot to pulse), so that the motion never says "running" about a tool CONTEXT.md defines as not live?

- **V2** — "signature" means two things, and the story ids do not map to the operator's story list.
  - Draft location: line 46 (`--motion-duration-signature` | 600ms | "the one hero moment") against line 66 (the badge pulse on every Live card is also 600 ms); line 25 ("to be measured in m2's axe/keyboard baseline") while no section defines m2; line 3 ("`baseline.md` (Story 0, this folder)"); line 136 ("harness -> tokens -> moments -> tests -> sample") while tokens are m1.
  - Reference: operator brief line 13 ("Signature moments only: one hero moment, one product-proof moment, one interaction pattern ..., plus success and confirm states") and lines 11-14 (stories 0, 1, 2-n, n+1). `research-brief.md` line 53 says the harness must come before any motion story.
  - Question for planner: what is the full ordered story list with ids (where are Story 0 and the harness, what is m2), and is the 600 ms token for one moment or for every "signature" moment?

## Hidden assumptions

- **H1** — The draft cites `baseline.md` as an input and builds §2 on it, but the file does not exist.
  - Draft location: line 3 ("Inputs: `research-brief.md`, `baseline.md` (Story 0, this folder)"), line 23 ("30 color transitions at 150 ms, 13 opacity at 150 ms, 12 transform at 300 ms").
  - Evidence: the docs folder holds only `design-discussion.md` and `research-brief.md`; no `baseline.md` exists anywhere under the repo or its worktrees (searched by name). `research-brief.md` line 43 points at the same missing file.
  - Why this matters: the motion inventory counts, the LCP element ("text or an image", line 60), the Lighthouse "before" numbers and the baseline excellence-gate score (operator brief line 11) have no source. The gate skill says "Do not award an excellence score when the visual evidence is missing" (`site-motion-excellence-director/SKILL.md:61`).
  - Question for planner: is the baseline already captured somewhere else (then where), or is it Story 0 still to run, in which case which §2 statements are measured and which are expected?

- **H2** — `animation-timeline: view()` is used for "pulses once on first scroll into view", which is not what a view timeline does.
  - Draft location: line 66 ("on first scroll into view, each card's Live dot pulses once via `animation-timeline: view()` where supported").
  - Why this matters: a view timeline replaces the time axis with scroll position. The animation's progress follows the card's position in the viewport, runs backwards when the visitor scrolls back, replays on every pass and ignores the 600 ms duration; a card already in view at load starts part-way through. A timed pulse fired once on entry needs a trigger (scroll-triggered animations, not widely shipped, or JS), and the draft rules JS out (line 32). Not browser-checked in this pass.
  - Question for planner: is this beat scroll-linked (then describe it as a scrub and say what it looks like half-way and on reverse scroll), dropped, or done another way, and how does that square with the gate's Restraint category when up to 12 dots animate during a normal scroll?

- **H3** — The m6 confirm state has no mechanism in CSS.
  - Draft location: line 80 ("the pressed button holds its pressed style and the arrow advances 4 px while the navigation is pending, using cross-document View Transitions where both documents opt in (only the hub ...) and plain `:active` otherwise. No JS"), and in the same paragraph ("`:active` does not persist").
  - Why this matters: (a) `:active` matches only while the pointer is down; the click and the navigation start on release, when `:active` has already ended, and Enter on a link does not set it in most browsers, so nothing holds during the pending navigation. The paragraph relies on `:active` holding and on it not persisting. (b) A cross-document view transition animates between the old and new document once the new one is ready; it gives no "pending" style. (c) "Only the hub" opts in, but the hub has one native route: every header, support and footer link is `target="_blank"` (`src/app/page.tsx:24,50,63,67`) and every Open/View/chip link leaves for a proxied page (`GroupedToolSections.tsx:97,104,208`), so there is no hub-to-hub navigation for `@view-transition` to run on. Not browser-checked.
  - Related: the operator brief line 13 requires "success and confirm states"; the draft offers to drop m6 (lines 80, 123). Component chips are same-origin navigations too and are not mentioned.
  - Question for planner: what is the confirm state with JS off, what is it with JS on (and is a small client boundary acceptable for it), and if it is dropped, is that recorded as an operator-accepted deviation from the brief?

- **H4** — The m4 peek assumes one card shape and a trigger that only keyboards fire.
  - Draft location: line 66 ("on hover (gated ...) or `:focus-within` on the card, the screenshot translates up by `--motion-distance-md` and the card lifts 2 px"; "Touch: no movement").
  - Why this matters:
    - `:focus-within` is not behind the hover gate and matches any focus, including a tap or click on a link inside the card. A tap on Source (new tab, `GroupedToolSections.tsx:130`) leaves the card focused and lifted when the visitor comes back. That contradicts "Touch: no movement".
    - The screenshot is `fill` + `object-cover` inside an `overflow-hidden` box of the same size (`GroupedToolSections.tsx:40-45, 143`). Moving it up 8 px uncovers 8 px of `bg-background` at the bottom; today's `scale-[1.03]` does not.
    - The card lifting under the pointer moves its bottom edge and its buttons 2 px; a pointer on that edge leaves the card, which drops, which re-enters. Spec acceptance check: "Controls do not move away from the user" (`site-motion-spec.md:108`).
    - Variants not covered: the placeholder branch with no screenshot (`:49-57`; the comment at `:33-35` says every Pantheon-family card is in that state), Preview-only cards, `FrameworkCard` (`sm:aspect-auto sm:w-72`, `:187`), and the family-only card with no buttons (`:184, 218`).
  - Question for planner: what is the keyboard trigger (focus-visible only?), what does the peek look like per card variant, and how is the uncovered strip and the edge flicker avoided?

- **H5** — The hero underline assumes the accent words sit on one line in a box with "reserved space".
  - Draft location: line 60 ("a 2 px accent bar under the accent words draws left to right once (scaleX 0 -> 1 ...) pseudo-element"; "no layout shift (absolute positioning, reserved space)").
  - Why this matters: the accent is an inline `<span>` inside the `h1` (`src/app/page.tsx:32-33`), `text-3xl` below `sm`. At 400 px (352 px of content width) the default copy "Small, sharp tools. Free and open." wraps, and the break can fall inside the accent span. An absolutely positioned pseudo-element on an inline box split across lines has no single rectangle to underline. No space is reserved in the current markup (`mt-4` on the next paragraph is the only gap).
  - Question for planner: what does the bar do when the accent wraps (per-line, last line, a different technique), and where does the reserved space come from without a visible layout change at rest?

- **H6** — The accent focus ring is claimed to meet WCAG on both schemes; on the light scheme the arithmetic says otherwise.
  - Draft location: line 73 ("a 2 px accent ring with 2 px offset on dark and light schemes ... meets WCAG 2.2 focus appearance"); line 108 defers the check.
  - Why this matters: `#ff6b00` (`globals.css:15`) against the light background `#fafafa` (`:21`) is about 2.7:1 and against `#ffffff` surface about 2.9:1 (relative-luminance formula worked by hand, not tool-measured); non-text contrast needs 3:1. On dark `#050505` it is about 7:1. Also "WCAG 2.2 focus appearance" is SC 2.4.13 (level AAA), while `DESIGN-BRIEF.md:32` sets the bar at WCAG 2.1 AA and its line 36-37 says the ring is "inherited from existing Tailwind defaults".
  - Question for planner: which criterion and level is the target, and what is the ring colour on the light scheme?

- **H7** — The parity scan as described would not catch the un-tokened motion the page has today, and the Tailwind alias names are unverified.
  - Draft location: line 54 ("scans `src/**` for hard-coded `duration-[0-9]`/`ease-[` Tailwind classes and inline `transition` durations"); line 36 ("into Tailwind 4's `@theme inline` so utilities exist (`duration-ui`, `ease-out-brand`")); line 103 ("The parity scan forbids animating `height`/`margin`/`top`").
  - Why this matters: `transition-colors` and `transition-opacity` with no duration class (`GroupedToolSections.tsx:98, 105, 114, 141, 186, 209`) take Tailwind's default 150 ms and default ease; they match neither pattern. Line 103 gives the scan a third job (property allow-list) that line 54 does not describe. Not verified: whether a Tailwind 4 `@theme` key produces a `duration-ui` utility (the documented theme namespaces include `--ease-*` and `--animate-*`; no `node_modules` was available to check a duration key). "Generated/mirrored" also leaves open whether a script writes the CSS or a person does.
  - Question for planner: what exactly does the scan assert (bare `transition-*` utilities, properties, the defaults), is the CSS generated or hand-mirrored, and has the `duration-*` alias been confirmed against the installed Tailwind?

- **H8** — Lighthouse "before" and "after" are not stated to come from the same environment.
  - Draft location: line 129 ("against `next start` of the branch build and then the Vercel preview"), line 131 ("no-regression rule (dragon, Lighthouse 12.8.2, 3 runs median ...)"), line 98 ("the Lighthouse before/after table").
  - Why this matters: `research-brief.md` line 3 says the baseline revision is the one live in production. Production (custom domain, CDN cache warm), a Vercel preview and `next start` on dragon differ in network path, caching and image optimisation, by more than the 100 ms / 20 ms tolerances. Not verified: whether previews of this project sit behind Vercel deployment protection, which would block Lighthouse and Playwright from dragon without a bypass.
  - Question for planner: on which single environment are both sides of each comparison measured, and can dragon reach the preview?

## Unresolved tensions

- **U1** — Focus ring animates in over 150 ms, and focus must never wait and must show within one frame.
  - Draft location: line 73 ("150 ms in ... keyboard focus never waits on a transition"), line 92 ("every stop shows the focus ring ... within one frame"), line 43 (`fast` 150ms for "focus ring").
  - Tension: a ring that transitions in is not fully visible in the first frame; `motion-director/SKILL.md:26` says "never delay focus or input".
  - Question for planner: is the ring instant, or what does the one-frame assertion measure?

- **U2** — Values in the prose are not in the token table, while the parity scan forbids un-tokened values.
  - Draft location: line 72 (press "100 ms") vs line 44 (`ui` 200ms for "press"); line 60 ("120 ms after first paint"); line 80 ("arrow advances 4 px") vs lines 51-52 (2px, 8px); line 66 ("card lifts 2 px") vs line 52 (`distance-md` 8px is "card lift / settle"); line 51 (`distance-sm` covers "press") vs line 72 (press is `scale(0.98)`); line 71 ("buttons lighten") with no colour token (`globals.css:15-16` has `--accent` and `--accent-dark` only); line 50 (stagger "at most 4 items") with no moment that staggers; line 32 (`@starting-style`) with no moment that uses it.
  - Tension: line 54 says new motion must go through tokens; the moments already need values the table lacks, and the table has tokens nothing uses.
  - Question for planner: which is authoritative, the table or the moment text, and what are the final names and values?

- **U3** — Reduced motion is described three ways.
  - Draft location: line 56 ("one global block maps durations to `0ms` (or to 150 ms opacity-only ...)"), line 66 ("Reduced motion: border + badge color change only, no transform"), line 91 ("computed `transition-duration`/`animation-duration` is 0 or opacity-only"), line 13 ("a designed reduced-motion path").
  - Tension: zeroing durations does not remove a transform; the peek would jump 8 px instantly, which is not "no transform". The hero bar with `animation-delay` 120 ms and duration 0 still appears late unless its resting state is the drawn bar. The operator brief line 9 asks for "a designed reduced-motion path, not just motion turned off", and "No reduced-motion route for non-trivial motion" is an automatic fail.
  - Question for planner: per moment, which properties change under reduced motion, and what does the e2e assert (computed transform at rest and on hover, not only durations)?

- **U4** — The 404 page is in scope, out of scope and gated at once.
  - Draft location: line 17 ("`/` and the 404 page (a designed `not-found.tsx` is in scope only as the reduced surface it already is; see §3.6)"), line 86 ("Out of motion scope, but the excellence gate scores every public route. Proposal: score it, do not animate it"), line 14 ("scores 45+ ... with zero automatic fails"), line 124 (open question 4).
  - Tension: there is no `not-found.tsx` (`src/app` has only `page.tsx`, `layout.tsx`, `GroupedToolSections.tsx`), so "the reduced surface it already is" is the framework default, which the draft calls "unstyled, white". If every route must reach 45+, that page cannot be left as is; if it is exempt, line 17 should not list it in scope.
  - Question for planner: does the 45+ gate apply to the 404, and is its Lighthouse run a gate or a record?

- **U5** — The operator's Lighthouse gate is "no metric worse on any route"; the draft sets tolerances and narrows the routes without asking.
  - Draft location: line 131 (LCP/FCP +100 ms, TBT +20 ms, CLS +0.01, JS +1 KB, score -2; "The 12 proxied mounts: 1 run each, flagged only if a hub change touched their path (m6 only)"), line 18 ("records their Lighthouse as a guard"), line 105.
  - Tension: operator brief line 15 allows no worsening; risk signal 8 says a single run can flip "worse", yet the mounts get one run. Tolerances are sensible but they change a hard gate, and §6 does not list them for the operator. CSS bytes are not gated although the epic is CSS-only.
  - Question for planner: are the tolerances and the mount rule put to the operator as an accepted deviation, and what is the run count for the mounts when m6 does touch them?

- **U6** — On a phone the product-proof moment has no motion, and the hero moment is not the product.
  - Draft location: line 66 ("Touch: no movement; the card is a static, fully legible frame"), line 98 ("per signature moment a frame sequence ... at 1440 and 400 px"), lines 58-62 (hero is the headline underline; card entrance rejected), line 11 ("puts the real product (the screenshots) first").
  - Tension: the approval sample (operator brief line 26) needs a phone video or frame sequence for each moment, and the skill says "Treat mobile as separate choreography" (`SKILL.md:42`); at 400 px m4 is a still (its only phone beat is H2's scroll pulse) and m6 has no mechanism (H3). The operator brief line 9 asks for "one hero per surface, ideally the real product or proof"; the draft's hero is decorative text underline and the product gets the second moment. With underline, peek, dot pulse on hover, dot pulse on scroll, arrow nudge and press, the Restraint and Product Specificity categories are where 45+ is at risk.
  - Question for planner: what is the designed phone behaviour for each moment, what does the phone sequence show, and is "hero = underline, product = second" a stated choice?

- **U7** — "Animate transform and opacity only" against colour, border and background transitions.
  - Draft location: line 43 (`fast` for "color, border, focus ring"), line 66 ("border to accent"), line 71 ("color/border 150 ms ease-out; buttons lighten"), line 103 (scan forbids only `height`/`margin`/`top`).
  - Tension: operator brief line 6 says transform and opacity only; `motion-director/SKILL.md:28` says "Prefer". The draft follows the looser reading without saying so.
  - Question for planner: is colour/border/background transition an explicit, listed deviation, and does the scan allow-list properties or deny-list them?

## Convention violations

- **C1** — An epic branch and a long-open PR against a repo whose convention is direct commits to `main`.
  - Draft location: line 113 ("One epic branch `feat/tools-mdostal-com-motion`, one PR per epic").
  - Convention: `.pHive/CONTEXT.md:137` ("direct to `main`, no feature branches"). `git ls-remote --heads origin` shows only `main` (checked in this pass).
  - Question for planner: record this as a deliberate deviation (the approval sample needs a preview, and `main` is production) and say whether CONTEXT.md's convention line changes?

- **C2** — Motion is added to a component documented as having no animation, and no documentation work is planned.
  - Draft location: lines 64-76 (m4, m5 edit the cards); no section lists doc updates.
  - Convention: `src/app/GroupedToolSections.tsx:242-243` and `.pHive/CONTEXT.md:110-112` ("Deliberately static/server-rendered only -- no collapse/expand, animation, or client-side state"); `.pHive/cross-cutting-concerns.yaml:2-16` (`documentation` concern); also stale after this epic: `.pHive/CONTEXT.md:136` ("No test suite exists"), `DESIGN-BRIEF.md:36-37` (focus ring from Tailwind defaults), `README.md` (no test or motion section).
  - Question for planner: which story updates which doc, and is the "no animation" non-goal reworded or kept for layout only?

- **C3** — Operator-brief items with no place in the plan.
  - Draft location: whole document; lines 88-98, 127-132.
  - Convention (operator brief): line 11, Story 0 covers "current motion libraries, reduced-motion behaviour ... and an excellence-gate score" per route and at 400 px (no baseline story in the draft, see H1, V2); line 15, the gates apply "for each story" including "desktop, phone and reduced-motion screenshots" (the draft gates "per moment", line 130; m1 and m7 have no moment); line 7, each auditor finding gives "severity, repro, file:line, fix and evidence" (line 132 lists the probes, not the report shape); line 8, the playbook's Passes 0-5 (cited at line 3, not mapped to stories; not verified in this pass that the playbook was read); line 26, "keep iterating on the preview until then" and where the review page is published (line 98 does not say); line 36, the report-back list (PR links and SHAs, per-route scores, dependency cost, proof paths).
  - Question for planner: can the draft carry a requirement-to-story table for EPIC 1 and the approval sample, so each of these has an owner story?

## Posture mismatches

- **P1** — A hero moment built around this deployment's words in a repo whose posture is fork-neutral, env-configured copy.
  - Draft location: line 58 ("Hero moment (m3): "Free and open." accent underline"), line 36 ("`MOTION.md` at repo root (... this site's brand only)").
  - Posture reference: `.pHive/CONTEXT.md:77-81` ("Nothing in `src/` or `scripts/` should hardcode this deployment's identity directly"); `src/lib/site-config.ts:56-57` (`heroHeadline` and `heroAccent` come from `NEXT_PUBLIC_HERO_HEADLINE` / `NEXT_PUBLIC_HERO_ACCENT`, with "Free and open." only the fallback); README "Forking this for your own GitHub". Not verified: which hero copy production renders (the research brief lists only `NEXT_PUBLIC_PAGE_TITLE` and `NEXT_PUBLIC_SITE_URL` as set).
  - Question for planner: is the moment defined for any accent string of any length (including an empty one), and do the motion tokens and `MOTION.md` stay generic enough for a fork?

## Notes

- Checked and found consistent with the code: "three un-tokened Tailwind transitions" (`GroupedToolSections.tsx:45`; `:141, 186, 209`; `:98, 105, 114`), zero client components, no `prefers-reduced-motion` rule and no hover gate (`globals.css` has 44 lines, none of either), Open/View are same-origin `/<mount>` links that hit the `trailingSlash` 308 (`next.config.ts:53`), external links open new tabs, harness is lint and build only (`package.json` scripts), `@theme inline` is in use (`globals.css:29`).
- Line 106's support statement for scroll-driven animations (Chromium yes, Safari 26 yes, Firefox behind a flag) matches what I know; not checked against current release notes in this pass.
- Line 60's LCP claim (a pseudo-element is not an LCP candidate) is sound. All screenshots are `loading="lazy"` with none `priority` per the research brief, so which element is LCP depends on the missing baseline (H1).
- Automatic-fail exposure in the excellence gate, by finding: "No reduced-motion route" U3; "Motion hides controls or causes layout shift" H4, H5; "No visual proof was inspected" H1, H8, U6. "Scroll pinning", "generated text" and "weaker when motion is disabled" show no exposure in this draft.
- Risk signals from the research brief: 1 (route meaning) partly open as U4, U5; 2 (brand file) H7, P1; 3 (confirm state) H3; 4 (proof vs LCP) addressed at lines 62, 102; 5 (tdd over bdd) addressed at line 136; 6 (main is production) addressed at line 113, see C1; 7 (colour scheme pinning) addressed for axe at line 94, not stated for the proof screenshots; 8 (Lighthouse variance) U5, H8.
- A sibling folder `.pHive/epics/tools-mdostal-com-speed/` exists untracked in the worktree; not read (outside this pass).

## Out of scope (this pass)

Grill does NOT propose solutions, score quality, gate work, or prioritize findings. Each finding ends with a question for the planner; the planner's job is to revise the draft (or document accepted deviations) before stories are written.
