# Story 0 baseline: tools.mdostal.com (before any motion or speed work)

Captured 2026-11-30 against **production** `https://tools.mdostal.com` (Vercel deployment of `main` 5990144) from dragon (the operator's build box), Node 24.22.2, `/usr/bin/chromium`, Lighthouse 12.8.2 (default simulated throttling), playwright-core 1.57.0. Scripts: `baseline/baseline.sh` (exactly what ran on dragon from `/pantheon/scratch/`) and `baseline/lh-summary.cjs` (the median table); story m2 promotes both into `scripts/perf/`. Raw Lighthouse JSON and full screenshots stayed on dragon under `/pantheon/scratch/tools-mdostal-baseline/` (37 MB, removed after this plan; the summary and the four unique screenshots in `baseline/` are the record).

## Routes

| Route | Owner | Status |
| --- | --- | --- |
| `/` | this repo | 200 |
| 404 (any unknown path, e.g. `/does-not-exist-baseline/`) | this repo (framework default, no `not-found.tsx`) | 404 |
| `/allergy-locator/ /auriga/ /coin-finder/ /framework/ /gigradar/ /heimdall/ /mapstack/ /minerva/ /mnemosyne/ /portunus/ /rolodex/ /study-tracker/` | other repos, proxied by `next.config.ts` rewrites | 200 each (`route-status.txt`) |

Bare mount paths (`/portunus`) answer **308** to the slash form first.

## Lighthouse (median of 3 for hub routes, 1 run for proxied mounts)

Full table: `baseline/lighthouse-summary.md`. Hub rows:

| Route | Form | Perf | A11y | LCP ms (spread of 3) | CLS | TBT ms | FCP ms | JS KB | CSS KB | Img KB | Font KB | Total KB | LCP element |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `/` | mobile | 99 | 92 | 2002 (60) | 0.000 | 75 | 952 | 153.1 | 5.6 | 123.2 | 47.6 | 345.2 | Allergy Locator screenshot `<img loading="lazy">` |
| `/` | desktop | 100 | 92 | 588 (71) | 0.000 | 0 | 398 | 153.1 | 5.6 | 184.9 | 47.6 | 406.9 | Mapstack screenshot `<img loading="lazy">` |
| 404 | both | n/a | n/a | n/a | | | | | | | | | Lighthouse refuses a 404 document (`ERRORED_DOCUMENT_REQUEST`, 3/3 runs each form factor). Measurement method decided in m2. |

Proxied mounts, mobile (guard column only; these pages belong to other repos):

| Mount | Perf | LCP ms | CLS | TBT ms | JS KB |
|---|---|---|---|---|---|
| /allergy-locator/ | 91 | 2289 | 0.000 | 325 | 520 |
| /auriga/ | 100 | 1257 | 0.000 | 0 | 0 |
| /coin-finder/ | 100 | 1077 | 0.000 | 0 | 0 |
| /framework/ | 100 | 1843 | 0.000 | 63 | 208 |
| /gigradar/ | 100 | 1000 | 0.000 | 0 | 0 |
| /heimdall/ | 98 | 1898 | 0.000 | 0 | 0 |
| /mapstack/ | 68 | 1896 | 0.000 | **2531** | 2330 |
| /minerva/ | 90 | **2762** | 0.034 | 0 | 0 |
| /mnemosyne/ | 92 | 1495 | 0.000 | 322 | 205 |
| /portunus/ | 63 | **5303** | 0.100 | 0 | 0 |
| /rolodex/ | 84 | **3226** | 0.004 | 0 | 0 |
| /study-tracker/ | 90 | 1385 | 0.024 | 407 | 197 |

Bold = outside "Good" lab thresholds (LCP > 2.5 s, TBT > 200 ms as the INP proxy). Four proxied mounts are not "Good" on mobile today; all four are other repos (see the speed epic's scope decision).

Key facts for both epics:
- **The LCP element on `/` is a lazy-loaded tool screenshot** on both form factors (first card on mobile, second card on desktop). No image has a priority/preload hint.
- `/` is already "Good" in lab terms on mobile (LCP 2.0 s, CLS 0, TBT 75 ms), with 0.5 s of LCP headroom.
- JS on `/` is 153 KB transferred for a page with no client components.

## Motion inventory (Playwright, desktop 1440x900, dark scheme; `baseline/motion-inventory.json`)

- Running animations: none. Motion libraries: none. Scripts: 8 same-origin Next chunks, no third party.
- Transitions present: 30 elements `color, background-color, border-color, ...` 150 ms `cubic-bezier(0.4,0,0.2,1)`; 13 elements `opacity` 150 ms; 12 elements `transform` 300 ms (the screenshot `group-hover:scale-[1.03]`).
- `prefers-reduced-motion` rules: none. The reduced-motion screenshots are byte-identical to the default ones (4 unique hashes across 8 captures): reduced motion changes nothing today.
- `document.startViewTransition` exists in the test browser; the site uses no View Transitions.
- 404: no transitions at all.

## Screenshots (full page, dark scheme)

- `baseline/home-desktop.png` (1440 wide), `baseline/home-phone.png` (400 wide), `baseline/notfound-desktop.png`, `baseline/notfound-phone.png`.
- Capture caveat found: below-the-fold screenshots are `loading="lazy"` and never loaded in a full-page capture (the Rolodex card and its icon render as empty black boxes in both captures). m2's harness must scroll the page (or wait on every `img.complete`) before a full-page proof capture.

Observations from the screenshots (not motion, listed for the operator, no change planned in these epics):
- At 400 px the header wordmark `tools.mdostal` collides with the two nav links, whose `→` arrows wrap onto their own line.
- The `→` glyph renders visibly smaller than the text in the header nav and buttons (likely outside the Inter `latin` subset, falling back to a system font). Relevant to m4's arrow nudge.
- At 400 px the hero accent "Free and open." wraps after "Free" (relevant to the m3 hero moment).
- The 404 is the framework's unstyled white page in a dark-first site.

## Excellence gate, baseline (code review + still screenshots; no video, so Evidence is capped at 3)

| Category | `/` | 404 | Evidence |
|---|---|---|---|
| Intent | 2 | 1 | the only transform is a decorative 1.03 hover zoom |
| Still Frame | 4 | 1 | strong static page with real screenshots; 404 unbranded |
| Product Specificity | 4 | 1 | real tool screenshots carry the page |
| Hierarchy | 3 | 2 | hero reads first; Live/Preview headings clear; header collides at 400 px |
| Choreography | 1 | 1 | no sequence exists |
| Timing | 2 | n/a (1) | Tailwind defaults, un-tokened |
| Restraint | 4 | 5 | almost nothing moves |
| Brand Fit | 2 | 1 | template-default transitions |
| Usability | 4 | 3 | fast and readable; zoom fires on tap on touch |
| Accessibility | 2 | 3 | no reduced-motion path (motion is trivial, so not an automatic fail); browser-default focus ring only |
| Runtime Fit | 5 | 5 | CSS only, no library |
| Evidence | 3 | 3 | desktop/phone/reduced screenshots, no frame sequence |
| **Total** | **36** | **27** | target 45+ |

Automatic fails today: none triggered (no non-trivial motion, no layout shift from motion, nothing pinned). "No visual proof inspected" is cleared by the screenshots above for the still state only.
