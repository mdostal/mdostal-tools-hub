# Traceability: operator brief -> stories (both epics)

Brief: the operator's motion + speed rollout prompt (2026-11-30), SITE = tools.mdostal.com. Owner of this file during execution: motion m8, then speed s7.

## Process requirements

| Brief requirement | Owner |
| --- | --- |
| Two epics, back to back; speed starts after motion merges | motion epic.yaml; speed epic.yaml `depends_on_epic` |
| /plan -> /grill until clean -> revise | this planning PR (grill records r1..rN in each `docs/`) |
| /execute --methodology tdd, /review, verify, ship to working branch | every story (`methodology: tdd`); branch policy in motion design §5 |
| Look up branch/deploy model first | motion research-brief §1-2 (only `main`; main = production; branches = previews) |
| Production only the repo's way; never `vercel --prod` | m8 / s7: operator merges the PR |

## EPIC 1: motion

| Brief item | Story |
| --- | --- |
| Load site-motion-excellence-director (workflow, SITE_MOTION_SPEC, 12-category gate, 45+, automatic fails) | m3-m6 (one spec each), D9 scoring rule, m8 route score |
| motion-director: lightest stack, 150-250 ms ease-out UI, transform/opacity, hover gate, interrupted settles on latest | m1 tokens, m4, m5 (D6 property list), m7 interruption probe |
| web-motion-auditor probes + finding shape | m7 (probe table + severity/repro/file:line/fix/evidence) |
| Reference repo playbook Passes 0-5, MOTION.md template | Pass 0 m0; 1 design §3; 2 specs m3-m6; 3 m3-m6; 4 m7+m8; 5 m8 pattern registry in MOTION.md; template -> m1 |
| Static hierarchy first; animate only to clarify state/story | design §3 (no entrances), m3-m6 specs' still-frame gate |
| One hero per surface, ideally product/proof | m3 (stated choice, D2), m5 product proof |
| Designed reduced-motion path | design §3.6, each moment story, m7 suite |
| Never delay input/content; no scroll hijack; JS-off works | m3 (no content animation), m6 (no preventDefault), m7 JS-off test |
| Story 0 baseline (screens desktop + 400 px, libs, reduced motion, Lighthouse mobile/desktop, gate score) | m0 (done, `baseline.md`) |
| Story 1 motion tokens (durations, easings, stagger, distance) as CSS vars + theme config + parity test vs brand file | m1 (stagger reserved) |
| Stories 2-n signature moments with SITE_MOTION_SPEC; CSS/View Transitions first; library only if justified | m3 hero, m4 interaction pattern, m5 product proof, m6 success/confirm (island, D3); View Transitions considered, not applicable (design §3) |
| Story n+1 tests: reduced-motion e2e, keyboard/focus e2e | m7 |
| Per-story gates: 45+ with proof, zero automatic fails, typecheck/lint/unit/e2e/axe, no Lighthouse metric worse | design §7 (D8 tolerance, D9 scoring, axe = no new violations), m2 provides the harness |

## EPIC 2: speed

| Brief item | Story |
| --- | --- |
| Baseline from epic 1's numbers | s0 (Story 0 + post-motion production pair) |
| Fonts: subset, preload, display swap | s1 |
| Images: modern formats, sizes, priority on LCP, lazy below fold | s2 |
| JS: server/client boundaries, route splitting, dead deps | s3 |
| Third-party scripts list with cost | s4 |
| Caching/CDN headers, static/ISR | s5 |
| CLS from late content and fonts; INP on main interactions | s1 (font CLS), s6 |
| Good CWV on mobile for every public route | S-D1 scope, S-D2 lab definition, s6 table |
| No motion regressions (re-run epic 1 probes) | every speed story runs the motion suite; s6 re-scores |
| Before/after table per route | s6, s7 |

## Approval sample (both epics)

| Brief item | Story |
| --- | --- |
| Vercel preview, never production | m8 / s7 (D7 for env + bypass; dragon fallback) |
| One review page: per moment video/frames desktop + phone, reduced motion, gate score, Lighthouse before/after | m8, refreshed in s7 |
| Ship only after operator yes; iterate on preview until then | m8 / s7 acceptance criteria |

## Rules

| Rule | Where enforced |
| --- | --- |
| Heavy suites/Playwright/Lighthouse on dragon, `/pantheon` only, cleanup | every story's verify step |
| No secrets printed/committed; keys via Portunus | D7 bypass secret via Portunus; `vercel env pull` file under `/pantheon/scratch`, deleted |
| No broad pkill | every story's notes |
| CI Vercel-led | gates run on dragon + Vercel preview build |
| "Dostal Technology" never shortened; no analyst-firm names; no dangerouslySetInnerHTML; keep CSP | reviewer checklist in every story |
| No paid model runs | none planned |
| No copy changes; list copy suggestions | baseline.md observations; design §6 |

## Report back

| Item | Owner |
| --- | --- |
| PR links and merge SHAs | m8, s7 |
| Per-route gate scores, Lighthouse before/after | m8, s6/s7 |
| New dependencies with bundle cost | m8 (dev deps 0 browser bytes; island bytes), s3 |
| Proof capture paths | m8, s7 (`docs/proof/<story>/`, review Artifact) |
| Decisions needed | design §6 (motion D1-D10), speed §6 (S-D1..S-D5) |
