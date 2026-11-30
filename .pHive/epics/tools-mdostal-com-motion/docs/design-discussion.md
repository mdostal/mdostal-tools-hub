# Design Discussion: tools-mdostal-com-motion

Status: **r9, converged** (grill round 9: unresolved_count 0; 2026-11-30), revised against grill rounds 1-8 (records `grill-record-r1.md`..`grill-record-r8.md`, resolutions §9-§16). Inputs: `research-brief.md`, `baseline.md` + `baseline/` (Story 0, captured), the operator's motion + speed brief, skills `site-motion-excellence-director` (workflow, spec template, gate), `motion-director`, `web-motion-auditor`, reference playbook `site-motion-rollout.md` Passes 0-5 and `templates/brand-motion/MOTION.md` (CC0; read 2026-11-30; FrankX/Arcanea/Starlight sections ignored).

## 1. What are we doing?

tools.mdostal.com is one directory page: hero, Live and Preview groups of tool cards with real screenshots, a support block, a footer. Its job: see what gets shipped, open one. Motion today is three un-tokened Tailwind transitions, no reduced-motion rule, no hover gate, browser-default focus ring (baseline gate score 36/60).

Goal: premium, purposeful motion that clarifies state (where focus is, what you are about to open, that a click registered), keeps the real product first, never delays content or input, never hijacks scroll, works with JS off, has a designed reduced-motion path, scores **45+** on `/` with proof and zero automatic fails, and makes no Lighthouse metric worse (rule in §7, an operator-confirmed tolerance).

**Route scope (operator decision D1):** the gate (45+) applies to `/`, the only designed route. The 404 is measured and screenshotted as a record and must not get worse, but it is not motion-designed in this epic (it has no motion and its look is a copy/brand decision, D4). The 12 proxied mounts are other repos: guard column only.

## 2. What I found (all measured in Story 0 unless marked)

- `/` Lighthouse mobile median: perf 99, LCP 2002 ms, CLS 0, TBT 75 ms, JS 153 KB; desktop LCP 588 ms. **LCP element is a lazy-loaded tool screenshot** on both form factors (first card on mobile, second on desktop).
- Motion: 30 color transitions 150 ms, 13 opacity 150 ms, 12 transform 300 ms (`scale-[1.03]` zoom), all `cubic-bezier(.4,0,.2,1)`; no running animations; reduced-motion captures byte-identical to default.
- At 400 px the hero accent "Free and open." wraps after "Free". The `→` glyph renders from a fallback font. Header collides at 400 px (listed, not in scope).
- No forms or async actions; every action is a link. Open/View/chips are same-origin full navigations into other zones; header/support/footer/Source/Site page/Download open new tabs. There is no hub-to-hub navigation.
- Previews of this project sit behind Vercel SSO (302 to `vercel.com/sso-api`) and the Preview environment has **no env vars** (all 18 `NEXT_PUBLIC_*` are Production-only), so a preview renders the generic fallback copy and `FALLBACK_TOOLS` with local PNGs, not the live page (checked with `vercel env ls preview` and `curl -I`, 2026-11-30).
- Tailwind 4.3.3 (lockfile): `duration-*` resolves the `--transition-duration-*` theme namespace and `ease-*` the `--ease-*` namespace (read in the 4.3.3 source).

## 3. Proposed approach

**Runtime: CSS only, plus two tiny client components (m4 `TouchActivation` <= 0.3 KB for the iOS press state, m6 `OpeningLink` <= 1.5 KB for the confirm state; JS on only; D3).** No Motion for React (no React state to animate), no GSAP (no timeline need; custom license), no Three.js. No scroll-driven or view-timeline animation (a view timeline is a scrub, not a one-shot trigger, and 12 dots moving with scroll fails Restraint). No View Transitions (no hub-to-hub navigation exists for them to run on). Any later need for a library must be argued in a SITE_MOTION_SPEC with the gzip bytes.

**Properties (deliberate, listed deviation from "transform and opacity only", D6):** motion is transform and opacity; state feedback also transitions `color`, `background-color`, `border-color` (small paint-only areas, no layout), and the hero uses `background-size` on one inline span (paint only). Never `width/height/margin/padding/top/left/inset`, never `outline` (focus is instant).

### 3.1 Tokens (m1)

Source of truth `src/styles/motion-tokens.json`; `scripts/motion/sync-tokens.mjs` writes a delimited block in `globals.css` (`:root` variables + `@theme` aliases); `MOTION.md` documents them (CC0 template shape, generic wording so a fork keeps it). Final table (the only values any moment may use):

| Token (JSON key) | CSS variable | Tailwind alias | Value | Used by |
|---|---|---|---|---|
| duration.fast | `--motion-duration-fast` | `--transition-duration-fast` -> `duration-fast` | 150ms | color/border/background state (m4) |
| duration.press | `--motion-duration-press` | `duration-press` | 100ms | press in (m4) |
| duration.ui | `--motion-duration-ui` | `duration-ui` | 200ms | press release, arrow nudge, peek out (m4, m5) |
| duration.reveal | `--motion-duration-reveal` | `duration-reveal` | 320ms | peek in (m5) |
| duration.hero | `--motion-duration-hero` | `duration-hero` | 600ms | hero underline draw (m3) |
| delay.hero | `--motion-delay-hero` | `--transition-delay-hero` -> `delay-hero` | 120ms | hero underline start (m3) |
| ease.out | `--motion-ease-out` | `--ease-brand-out` -> `ease-brand-out` | cubic-bezier(0.22, 1, 0.36, 1) | entrances, hover in, peek, hero |
| ease.press | `--motion-ease-press` | `ease-brand-press` | cubic-bezier(0.2, 0, 0, 1) | press in/out |
| scale.press | `--motion-scale-press` | (variable only) | 0.98 | button press (m4) |
| scale.peek | `--motion-scale-peek` | (variable only) | 1.04 | screenshot peek (m5) |
| distance.nudge | `--motion-distance-nudge` | (variable only) | 2px | arrow nudge (m4), confirm advance = 2x nudge (m6) |
| stagger.list | `--motion-stagger` | (variable only) | 40ms | **reserved**: defined because the brief's Story 1 lists stagger; no moment in this epic staggers (no entrance animations), documented in `MOTION.md` for future list reveals |

Removed from r1: `distance-md`, `signature`, `@starting-style` (nothing uses them). Reduced-motion is designed per moment (§3.6), not by a global zeroing.

Keyframe animations (H9): Tailwind's `duration-*`/`delay-*`/`ease-*` set only `transition-*` properties, so animations never use them. Each animation is an `@utility` that reads the variables directly, e.g. `motion-hero { animation: motion-hero-draw var(--motion-duration-hero) var(--motion-ease-out) var(--motion-delay-hero) both; }`.

State colours (U8) are palette tokens, not motion tokens, added to the `:root` palette in `globals.css` with their light-scheme values: `--accent-hover` (`color-mix(in oklab, var(--accent) 88%, white)`), `--accent-pressed` (`color-mix(in oklab, var(--accent) 75%, white)`, plus an inset 2 px `rgb(0 0 0 / 0.35)` ring), `--focus-ring` (`--accent` dark scheme, `--accent-dark` light scheme). Black button text stays above 4.5:1 on all three button backgrounds (orange lightened toward white raises contrast with black; asserted by a vitest contrast test, exact values tuned in m4 within that test).

m1 migrates today's three un-tokened transitions so its own tests are green on the code it leaves (U9). Tailwind's `transition-colors` also transitions `outline-color`, `text-decoration-color`, `fill`, `stroke` and gradient stops (4.3.3 source), which would fade the focus ring, so it is replaced, not re-timed (U14): a `motion-colors` @utility sets `transition-property: color, background-color, border-color` with `--motion-duration-fast` and `--motion-ease-out` (150 ms unchanged, ease changes); `transition-opacity` -> `motion-opacity` (same timing); the 300 ms zoom `transition-transform duration-300 group-hover:scale-[1.03]` -> a `motion-zoom` @utility (`transform: scale(1.03)` on `.group:hover` inside the hover gate, `--motion-duration-reveal`, `--motion-ease-out`, 320 ms), so no Tailwind `scale-*` class remains after m1 (U17); m5 replaces `motion-zoom` with `motion-peek`. At rest every screenshot is identical; the timing/ease change is the accepted visible delta of m1.

Tests (vitest, m1): (a) JSON <-> generated block parity, both directions; (b) every `--motion-*` var in CSS exists in JSON; (c) a source scan of `src/**/*.tsx` and `globals.css`: Tailwind's broad `transition`, `transition-all` and `transition-colors` utilities are forbidden (they include outline-color); any other `transition-*` utility must sit with a `duration-<token>` and `ease-brand-*` class or inside a `motion-*` utility; every `transition-property` in CSS lists only allow-listed properties; no `duration-<number>`, no arbitrary `ease-[`; every `animation`/`animation-*` declaration and `animate-*` class must reference `--motion-*` variables; no animated layout property (allow-list: transform, opacity, color, background-color, border-color, box-shadow, background-size); (d) the aliases are proven without depending on source usage: the test compiles `globals.css` with Tailwind's own `compile()` API (via `@tailwindcss/node`, declared by m1 as an explicit devDependency pinned to 4.3.3, since pnpm does not hoist it from `@tailwindcss/postcss`; `compile(...).build(candidates)` exists in 4.3.3's type definitions) and builds the candidates `duration-fast duration-press duration-ui duration-reveal duration-hero delay-hero ease-brand-out ease-brand-press`, asserting each rule reads the matching `--motion-*` value; it also asserts the `motion-colors`/`motion-opacity`/`motion-zoom` utilities resolve `var(--motion-*)`.

### 3.2 Hero moment (m3): accent underline draw

Stated choice (U6, U12): the hero motion is the headline's promise, not the product. The product (the first card's screenshot) is in the first viewport on both 1440 and 400 px (about 485 px down on the phone capture) and is the LCP element on both, so any entrance on it would delay or re-time LCP; the brief forbids delaying content. The product therefore stays a still in the first frame and gets its motion on interaction (m5). Alternative for the operator (D2): no hero motion at all.

Mechanism (works for any accent string, any length, wrapped or empty; P1, H5): the accent `<span>` gets `background-image: linear-gradient(currentColor, currentColor)`, `background-repeat: no-repeat`, `background-position: 0 100%`, `box-decoration-break: clone` (+ `-webkit-` prefix), and the `motion-hero` utility animates `background-size` from `0% 0.08em` to `100% 0.08em` once via `@keyframes motion-hero-draw` (duration, delay and ease read from `--motion-*` variables, fill-mode `both`; H9). Each wrapped line fragment draws its own bar at the same time. The bar sits inside the span's own line box, so nothing reserves or shifts space (CLS 0 by construction; the e2e asserts the h1's bounding box is identical at frame 0 and at rest). Text never moves or fades. Empty accent: the span is empty, nothing draws. Phone: same moment (the bar draws on both lines of the wrapped accent). Reduced motion: the bar is present at rest from frame 0 (no animation; `animation: none` and `background-size: 100% 0.08em`). JS off: identical.

### 3.3 Interaction pattern (m4): press, focus, hover, arrow

One pattern as Tailwind 4 `@utility` classes, used by primary buttons (Open/View/Download), chips, muted text links (header nav, footer, Site page, Source) and accent text links (the support links, `page.tsx:50`, inline, already `text-accent`) (H15):
- `motion-focus`: `:focus-visible` ring, 2 px solid, 2 px offset, **instant** (no transition on outline/box-shadow; U1). Colour `--accent` on the dark scheme (about 7:1 on #050505) and `--accent-dark` #c05000 on the light scheme (about 4.6:1 on #fafafa, hand-computed; the m7 axe run and a contrast unit test confirm). Target: WCAG 2.2 AA (1.4.11 non-text contrast 3:1, 2.4.7 focus visible, 2.4.11 focus not obscured); 2.4.13 (AAA) is not claimed (H6).
- `motion-press`: `:active` = the pressed colour (buttons `--accent-pressed` + inset ring; chips border accent + `bg-accent/10`; muted text links `--accent` dark / `--accent-dark` light; accent text links underline + `--accent-hover`) **and**, on block-level elements only (buttons, chips), `scale(var(--motion-scale-press))` (inline links cannot scale), in `duration-press ease-brand-press`, out `duration-ui`. The colour is the visible part on a phone (a 2 % scale is under 1 px per edge); the scale adds feel on desktop. Phone engines (H10): checked in Playwright Chromium (`isMobile`, `hasTouch`) and a Playwright WebKit iPhone project on dragon (WebKit on Linux, not iOS Safari); a real-iPhone check is part of the operator's sample review and is labelled "unverified" until then. iOS Safari historically applies `:active` only with a touch listener present, so m4 owns a tiny client component `src/app/TouchActivation.tsx` (mounted once in `layout.tsx`, renders nothing, adds one passive no-op `touchstart` listener on `document`; budget 0.3 KB gzip) (H14). With JS off, or if D3 declines all client JS, iOS may show no press state (accepted, recorded).
- Hover (gated by `@media (hover: hover) and (pointer: fine)`): buttons `bg-accent` -> `--accent-hover` (no opacity on text; replaces `hover:opacity-90`), links muted -> foreground, chips border -> accent, `duration-fast ease-brand-out`.
- Arrow nudge: the `→` in Open/View is wrapped in an `aria-hidden` span that translates `--motion-distance-nudge` right on hover (gated) and `:focus-visible`, `duration-ui`. Copy unchanged (the visible string stays "Open →").
- Reduced motion: press scale and arrow translate removed; the pressed and hover colours stay (so a press still shows), focus ring unchanged.

### 3.4 Product-proof moment (m5): screenshot peek

Renamed from "live peek" (V1). Trigger: card `:hover` inside the hover/pointer media gate, or `:has(:focus-visible)` (keyboard only: a tap does not match `:focus-visible` on links, so touch never triggers it; H4). Effect: the screenshot (or the placeholder icon) scales from 1 to `--motion-scale-peek` (1.04) with `transform-origin: 50% 0` (the top of the real UI stays anchored; scaling never uncovers a strip), `duration-reveal ease-brand-out` in, `duration-ui` out; the card border goes to accent. **The card itself does not move** (no lift, so no edge flicker and controls never move; H4). The badge does not animate: "Live" keeps its static dot, "Preview only" has none, so nothing claims a preview is running (V1).

Variants: ToolCard with screenshot (scale image), ToolCard/FrameworkCard placeholder with icon (scale the icon to 1.04, same timing), placeholder without icon ("Preview coming soon" text: border only, no scale), FrameworkCard (same rule on its `sm:w-72` slot), family-only FrameworkCard with chips and no buttons (chips' `:focus-visible` triggers it via `:has`). Interruption: CSS transitions reverse from the current value; repeated hover settles on the latest state.

Phone (U6, stated choice): no peek (no hover); the card is a still, fully legible frame and the phone motion on cards is m4's press feedback. The approval sample shows the phone sequence as "tap Open: press feedback + m6 confirm", and the still card.

Reduced motion: border colour only, no scale (asserted on computed `transform` at rest and while hovered, U3).

### 3.5 Confirm state (m6): "opening" acknowledgement

The brief's "success and confirm states" here = a click on Open/View/chip registered and the next zone's document has not painted yet (today that wait also includes the 308, which the speed epic removes). CSS cannot hold a state across the release of the pointer (H3). Design:
- **JS off:** m4's press feedback only (`:active`), which ends on release. Honest and sufficient.
- **JS on:** a ~1 KB client component (`src/app/OpeningLink.tsx`; with m4's `TouchActivation`, one of the only two `"use client"` files) wraps same-origin tool links (Open/View and chips); on click (not modified clicks, not middle-click, not `target=_blank`) it sets `data-state="opening"` on the link (visual only; no ARIA change, `aria-busy` dropped because a stuck busy link can be hidden by screen readers, H11); CSS holds the pressed colour and scale and advances the arrow by 2x nudge (`duration-ui`). It clears the state on `pageshow` (bfcache restore), on `visibilitychange` back to visible, on `Escape`, and after a fixed 8 s timeout (a stopped or hung navigation never leaves a stuck link). (The iOS `touchstart` listener lives in m4's `TouchActivation`, not here.) Never blocks or delays the navigation (no `preventDefault`). No copy change, no spinner. The e2e holds the target request open with `page.route` (never fulfilled) so the opening state is observable, then asserts the 8 s clear with a mocked clock.
- External links (new tab) get no confirm state: the page does not change.
- Reduced motion: no scale or arrow motion; the link shows the pressed colour state while opening.
- Bytes: measured in m6 and must be <= 1.5 KB gzip added to `/`; if over, the story drops to the JS-off design (operator D3 decides whether the island is wanted at all).

### 3.6 Reduced-motion design, per moment (U3)

Tailwind 4.3.3's `scale-*`/`translate-*`/`rotate-*` classes write the individual `scale`/`translate`/`rotate` properties, not `transform` (H18). Rule: motion transforms are written only as `transform:` inside `motion-*` @utility CSS (the m1 scan forbids those Tailwind classes in `src/`), and every "transform none" assertion below reads all three computed properties too (`transform: none`, `scale: none`, `translate: none`).

| Moment | Default | `prefers-reduced-motion: reduce` | e2e asserts |
|---|---|---|---|
| m3 hero bar | draws once, 600 ms | drawn at rest from frame 0 | computed `animation-name: none`, `background-size` 100% at t=0 |
| m4 press | pressed colour + scale 0.98 | pressed colour only | transform `none` and pressed background/border while `:active` |
| m4 arrow | 2 px nudge | no translate | transform `none` on hover/focus |
| m4 focus | instant ring | identical | ring present (outline width > 0) |
| m5 peek | scale 1.04, 320 ms | border colour only | image transform `none` while hovered |
| m6 confirm | hold pressed colour + scale + arrow advance | pressed colour held | `data-state=opening` set, pressed colour present, transform `none` |

### 3.7 Tests (m7) and harness (m2)

m2 (before any moment): Playwright (`@playwright/test`, projects: Chromium desktop, Chromium mobile 400 px with touch, WebKit iPhone), `@axe-core/playwright`, a frame-sequence capture helper (screenshots every 50 ms across an interaction, 1440 and 400 px, plus `recordVideo`), the summariser promoted into `scripts/perf/` next to m1's parameterised `baseline.sh`, `compare.mjs` + `allowances.json`, a full-page capture that waits for every `img` (fixes the lazy-image caveat), the `e2e` script (`typecheck` and `test` come in m1), the **axe baseline** (U11: violations recorded per scheme and width on unchanged `main`; the gate is "no new violations", with known ones listed in `docs/axe-baseline.md`; fixing the light-scheme accent-text contrast is operator decision D10), and the measurement targets (H13, §3.8). All browser work runs on dragon.
m7: the reduced-motion suite (table above), keyboard order and focus in DOM order (H12): header nav -> per ToolCard: primary, Site page, Source; per FrameworkCard: chips, then primary, Site page, Source (family-only card: chips only) -> support links -> footer; no reorder of the markup; ring visible on the first frame after Tab; JS-disabled (all cards/links render, m6 degrades), failed media (route-abort `/_next/image*`: placeholder area keeps its box, text and links usable), touch (`hasTouch`/`isMobile`: no peek after tap), interruption (hover in/out mid-transition 5x, final state matches the latest), resize 1440 -> 400 (no stale transforms), axe on `/` in both colour schemes and both widths. Findings use the auditor shape: severity, repro, file:line, fix, evidence.

### 3.8 Approval sample (m8) and environments (H8)

Preview reachability needs two operator actions (D7): add the 18 `NEXT_PUBLIC_*` vars to the Preview environment (values are public by design; Sanity project id/dataset included) and enable Vercel "Protection Bypass for Automation", with the bypass secret stored via Portunus and sent only as a header from dragon (plus `x-vercel-skip-toolbar: 1` so the preview toolbar does not inject a script into measurements).

Measurement targets (H13), fixed in m2:
- **Control:** m2 pushes a branch `perf/control` at the exact `main` commit the epic branched from; Vercel builds it as a preview. It is never merged and is deleted after m8.
- **Branch:** the epic branch's preview.
- **If D7 is declined:** both control and branch are built on dragon with `next build && next start`, the `NEXT_PUBLIC_*` values supplied **at build time** (they are inlined by `next build`) from a `vercel env pull --environment=production` file written under `/pantheon/scratch/` (read-only pull, never committed, deleted after the run). The sample then shows dragon captures and no live preview link.
- Comparison rule: before and after on the same target kind, same runner, one discarded warm-up load, 3 runs each. Story 0 (production) stays the historical record only.
- Proxied mounts at m8: control vs. branch, same target kind, 1 run each, 3 if a difference exceeds the tolerance; the record lists which mounts exist on both (a fallback-only build may lack some).

Proof storage (C4): working captures live on dragon under `/pantheon/scratch/tools-mdostal-proof/<story>/` and are deleted after the operator's yes; each story commits its SITE_MOTION_SPEC and at most three compressed stills (<= 300 KB each) under `docs/proof/<story>/`; frame sequences and videos are embedded in the review Artifact, which is the durable record.

Review page: one private claude.ai Artifact (link to the operator), per moment: frame sequence desktop + phone, reduced-motion still, gate score with per-category evidence, Lighthouse control vs. branch, new dependencies with bytes. Iterate on the preview until the operator says yes; then the PR is merged by the operator (merge = production). m8 also owns the brief's report back (PR link, merge SHA once merged, per-route gate scores, Lighthouse before/after, dependencies with bundle cost, proof paths, decisions) and keeps `docs/traceability.md` current.

## 4. What could go wrong

- LCP regression: nothing animates an LCP candidate (screenshots only scale on hover, after load). The hero bar is a background, not a candidate.
- CLS: no layout property animates; the hero e2e asserts identical h1 geometry.
- Touch sticky hover: hover gate + `:focus-visible` only; e2e with touch emulation.
- Island bytes/risk (m6): capped, measured, droppable.
- Light scheme contrast: separate ring colour, tested.
- Preview env drift: if D7 is declined, the sample is measured on dragon `next start` and the operator reviews screenshots instead of a live preview link.
- Lighthouse noise: 3-run medians and a stated tolerance.

## 5. Dependencies and constraints

- Branching (C1, deviation to record): `.pHive/CONTEXT.md` says "direct to `main`, no feature branches", but `main` is production and the brief requires a preview approval first, so this epic uses `feat/tools-mdostal-com-motion` and one PR left open for the operator (the previous epic also merged by PR #9). m7 updates the CONTEXT.md convention line to "PR + preview for anything that needs approval".
- Dragon only for Playwright/Lighthouse/test suites; `/pantheon` paths; clean up.
- New dev dependencies only (vitest and `@tailwindcss/node` pinned to 4.3.3, the version already in the lockfile under `@tailwindcss/postcss`, in m1; @playwright/test and @axe-core/playwright in m2): 0 browser bytes. Runtime: only m4's `TouchActivation` and m6's `OpeningLink` (own code, no package).
- No copy change, no dangerouslySetInnerHTML, no CSP today (none to break), "Dostal Technology" never shortened, no analyst-firm names.
- Docs (C2), per story: m1 `MOTION.md` + README "Motion and tests" section; m4 `DESIGN-BRIEF.md` focus-ring line; m5 `GroupedToolSections.tsx` header comment; m7 the `.pHive/CONTEXT.md` "deliberately static" line (reworded once the client components are final: static layout, CSS-only state motion, client code limited to m4's touch listener and m6's link island if D3 keeps them); m7 `.pHive/CONTEXT.md` "No test suite exists" line and the branch convention; `project-profile.yaml` test commands.

## 6. Operator decisions

- D1 Route scope: gate on `/` only; 404 recorded; proxied mounts guarded only.
- D2 Hero = accent underline (recommended) or no hero motion.
- D3 Client JS on `/`: m4 `TouchActivation` (<= 0.3 KB, enables the iOS press state) and m6 `OpeningLink` (<= 1.5 KB, the confirm state), or either or both declined (then iOS press and/or the opening state fall back to the JS-off design).
- D4 404 page: leave the framework default (recommended for this epic) or a branded `not-found.tsx` (copy decision).
- D5 One PR per epic (recommended) or per story.
- D6 Accept the property list (transform/opacity + colour/border/background + one `background-size`) as the reading of "transform and opacity only".
- D7 Preview env vars + automation bypass (needed for a live preview sample).
- D8 Lighthouse tolerance (§7) as the meaning of "no metric worse".
- D9 Per-story "45+": each moment story scores its own moment (spec + proof) at 45+; the route's score is recorded every story, must never drop below the previous story's, and must reach 45+ by m8.
- D10 Pre-existing light-scheme accent-text contrast (`#ff6b00` text on `#fafafa`, about 2.7:1; hero accent, "Featured" label, support links): leave (axe gate = no new violations) or fix with a light-scheme `--accent-text` token (brand change, separate story).

## 7. Verification strategy

- Excellence gate (D9): moment stories m3-m6 score their moment at 45+ with zero automatic fails; the route `/` is re-scored every story (never below the previous story) and must be 45+ at m8.
- m1 exception (U13): e2e and axe do not exist until m2, so m1's gate is typecheck, lint, vitest, plus Story 0's runner, which m1 promotes to `scripts/perf/baseline.sh` with `BASE_URL` and `SCHEMES` (dark, light) parameters (Story 0's copy was fixed to production and the dark scheme), run on dragon `next start` builds of the base commit and the branch (stills identical at rest in both schemes, Lighthouse within tolerance); m2 extends the same scripts; m2's first full gate run covers m1's changes too, since the branch contains them.
- Per story from m2 on: `pnpm typecheck`, `pnpm lint`, `pnpm test` (vitest), `pnpm e2e` (Playwright + axe, no new violations vs. `docs/axe-baseline.md`, on dragon) green; Lighthouse no-regression rule below; desktop, phone and reduced-motion screenshots of `/` attached even when the story has no moment (m1, m2, m7 show "unchanged"). Moment stories (m3-m6) also: a SITE_MOTION_SPEC (`docs/specs/<story>.md`), a frame sequence desktop + phone, the gate scored 45+ with evidence per category, zero automatic fails, the web-motion-auditor probe table.
- Lighthouse no-regression (D8): control vs. branch, 3-run medians, mobile and desktop, `/`: LCP and FCP not worse by more than 100 ms, TBT not worse by more than 20 ms, CLS not above control + 0.01, JS and CSS bytes as **cumulative** allowances against the fixed control (the control stays at the epic base commit): JS +0.2 KB before m4, +0.5 KB from m4 (TouchActivation 0.3), +2.0 KB from m6 (OpeningLink 1.5); CSS +2 KB for the whole epic; `scripts/perf/compare.mjs --story <id>` looks the allowance up in `scripts/perf/allowances.json`, perf score not lower by more than 2. 404: Lighthouse refuses a 404 document (Story 0), so m2 measures it with a Playwright probe (navigation timing, `PerformanceObserver` LCP/CLS, long tasks as a TBT proxy, CDP 4x CPU throttle) plus screenshots; must not change. Proxied mounts: untouched by this epic's code (no change to hrefs or rewrites); compared at m8 per §3.8.
- Playbook mapping: Pass 0 = Story 0 (done); Pass 1 = §3 selection; Pass 2 = SITE_MOTION_SPECs in m3-m6; Pass 3 = m3-m6; Pass 4 = m7 + m8; Pass 5 = m8 promotes passing patterns into `MOTION.md`'s pattern registry with tokens and reduced-motion notes.

## 8. Scale assessment

Medium: one route, CSS-first, plus a harness, a token system, an island and an approval gate. Stories in order, each leaving a shippable state: m0 baseline (done) -> m1 tokens + unit harness -> m2 browser/perf harness -> m3 hero -> m4 interaction pattern -> m5 product peek -> m6 confirm -> m7 motion e2e + docs -> m8 approval sample. Methodology `tdd` (brief) overrides the repo's `bdd` default; measure-only stories write their assertion (budget or expected-value file) first.

## 16. Grill round 8 resolution

H19 m1 declares `@tailwindcss/node@4.3.3` as an explicit devDependency (same version the lockfile already resolves under `@tailwindcss/postcss`).

## 15. Grill round 7 resolution

U18 the alias test compiles `globals.css` with Tailwind's `compile().build(candidates)` so it no longer depends on any source using the classes.

## 14. Grill round 6 resolution

U17 m1 rewrites the zoom as the `motion-zoom` utility (`transform:`), so the scan's ban on Tailwind `scale-*` holds from m1; m5 swaps it for `motion-peek`. Notes: m0/m2 runner wording aligned with m1's promotion; epic.yaml lists every grill record.

## 13. Grill round 5 resolution

V3 m6 story wording fixed. H17 m1 criterion uses `scripts/perf/baseline.sh` (m1 owns promotion and parameters; m1's research step checks `vercel env pull` on dragon); §3.7 credits m2 only with extending it. H18 transforms written as `transform:` in utilities; Tailwind scale/translate classes forbidden; assertions read transform, scale and translate.

## 12. Grill round 4 resolution

V3 OpeningLink wording fixed. H16 built-CSS test checks what the migrated code uses. H17 m1 promotes and parameterises the runner (URL, schemes). U15 cumulative byte allowances against the fixed control, table in `scripts/perf/allowances.json`. U16 m4 criterion: scale only on block elements. C5 CONTEXT.md reword only in m7. `epic.yaml` now exists.

## 11. Grill round 3 resolution

H14 the iOS touch listener moves to m4 (`TouchActivation`), D3 covers both client pieces. H15 support links are in the pattern as accent text links; scale only on block elements. U13 m1's gate uses Story 0's runner; m2 re-gates m1's changes; m1 owns `typecheck`/`test`. U14 `transition-colors` replaced by `motion-colors` (no outline-color); broad transition utilities forbidden by the scan.

## 10. Grill round 2 resolution

H9 animations read `--motion-*` vars in `@utility` classes; scan covers animations (§3.1). H10 pressed colour is the visible phone state; WebKit project + operator real-device check; iOS touch listener via m6 (§3.3). H11 `aria-busy` dropped, Escape and 8 s timeout clear, e2e holds the request (§3.5). H12 DOM order, no reorder (§3.7). H13 control branch `perf/control`, build-time env from `vercel env pull`, mount comparator (§3.8). U8 state colour tokens and pressed states (§3.1, §3.3, §3.6). U9 m1 migrates existing transitions (§3.1). U10 D9. U11 axe baseline + D10 (§3.7). U12 rationale corrected (§3.2). C4 stagger kept as a reserved token, proof storage and report-back owner (§3.1, §3.8); `docs/traceability.md` written.

## 9. Grill round 1 resolution

V1 renamed "screenshot peek", no badge animation (§3.4). V2 story list and token table fixed (§3.1, §8). H1 `baseline.md` captured. H2 view-timeline pulse dropped (§3). H3 confirm state redesigned: JS-off press, JS-on island (§3.5, D3). H4 keyboard-only `:focus-visible` trigger, scale not translate, no card lift, variants listed (§3.4). H5 per-fragment `background-size` underline, works wrapped/empty, no reserved space needed (§3.2). H6 light-scheme ring colour and AA criteria (§3.3). H7 scan rules and alias verification (§3.1; Tailwind 4.3.3 source read). H8 same-target control vs. branch, preview access as D7 (§3.8). U1 ring instant. U2 single token table. U3 per-moment table (§3.6). U4 404 recorded, not gated (§1, D4). U5 tolerance as D8, CSS bytes gated, mounts rule (§7). U6 stated choices for hero and phone (§3.2, §3.4). U7 property list as D6. C1 branch deviation recorded (§5). C2 doc owners per story (§5). C3 traceability table in `../stories` index (epic.yaml) and §7 gates for every story. P1 accent-agnostic hero, generic `MOTION.md`.
