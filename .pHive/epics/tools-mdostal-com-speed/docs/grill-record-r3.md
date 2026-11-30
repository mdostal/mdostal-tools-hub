# Grill Record — tools-mdostal-com-speed

**Source draft:** `.pHive/epics/tools-mdostal-com-speed/docs/design-discussion.md` (draft r3)
**CONTEXT.md substrate:** present
**inconsistency_risk_signals:** present (research-brief.md, 6 signals)
**round_number:** 3
**unresolved_count:** 3
**Generated:** 2026-11-30T18:15:00Z

Checked against: round 2's record (`grill-record-r2.md`, 8 findings); the motion epic's draft r3, `baseline.md` and `traceability.md`; the operator's brief; `.pHive/CONTEXT.md`; `src/app/GroupedToolSections.tsx`, `src/app/page.tsx`, `src/lib/sanity.ts`, `src/lib/tools.ts`, `next.config.ts`; the unpacked Next 16.2.12 package (`dist/shared/lib/get-img-props.js`, `dist/client/image-component.js`, `dist/lib/load-custom-routes.js`, `dist/server/config-schema.js`, `dist/server/image-optimizer.js`); read-only `curl -I` on https://tools.mdostal.com (2026-11-30). Not checked: any build, Lighthouse or Playwright run, Vercel project settings, Chrome's request priorities.

Counting rule for this round: a finding is counted only if it is a concrete gap or contradiction a story writer would trip on, or a factual error. Operator decisions S-D1..S-D5 and motion D7/D8 are treated as resolved by deviation.

## Summary

- Vocabulary mismatches: 1 finding
- Hidden assumptions: 1 finding
- Unresolved tensions: 1 finding
- Convention violations: clean
- Posture mismatches: clean

Round 2 resolution, by id:

| r2 id | Resolved in r3? | Where, and what was checked |
|---|---|---|
| H1 image cache premise | yes | lines 19, 37. Live recheck: a Sanity-sourced `/_next/image/` URL at `w=640` answers `cache-control: public, max-age=2592000, must-revalidate`. s5(c) expects "no change" and makes no config edit. |
| H2 hint rule | yes | line 28. First screenshot-bearing card (either card type, placeholders skipped) gets `preload` + `fetchPriority="high"` + `loading="eager"`; no screenshot, no hint; three fixture cases named. Source agrees: `preload` with `loading="eager"` is allowed, `preload` does not set `fetchPriority`, and the prop is passed to both the `<img>` and the preload link (`get-img-props.js:269,397-405`, `image-component.js:216`). |
| H3 srcset facts | partly | Real widths (line 19, 27) and both size lists (line 30) are given, and the statement that `calc()` strings get every candidate is correct. The test assertion in the same line cannot hold; see H1 below. |
| H4 href rule | yes | line 35. The rule (last segment without a dot, not under `/.well-known/`, root-relative only, query and hash kept) matches Next's redirect source `/:notfile((?!\.well-known(?:/.*)?)(?:[^/]+/)*[^/\.]+)` (`load-custom-routes.js:546`). Live: `/portunus` answers 308 to `/portunus/`. |
| H5 Vercel-only checks, toolbar | yes | lines 29, 33, 38: each Vercel-only item has a D7-declined result; toolbar header plus a preview-only allow-list. |
| H6 404 definition | yes | line 11: the 404 is a guard, measured by the Playwright probe, "no worse than s0". Same method as motion r3 §7. |
| U1 Story 0 next to s0 | partly | §1 line 15 defines two same-target pairs. Lines 23, 40 and 67 were not updated; see U1 below. |
| U2 INP has no "before" | yes | line 23: the probe is built and run in s0; s6 reruns it. The slow-load CLS check has absolute pass values (s1: 0; "Good": 0.1), so it needs no "before". |

Signal coverage: 1 -> resolved (S-D2, s0 probe); 2 -> resolved (S-D1); 3 -> resolved (s3); 4 -> resolved (not pursued); 5 -> H1; 6 -> resolved (s5a).

## Vocabulary mismatches

- **V1** — The D7-declined build gets its env "from Portunus" here and from `vercel env pull` in motion r3.
  - Draft location: line 48 ("dragon `next start` with production env names from Portunus").
  - Reference: motion r3 §3.8 ("the `NEXT_PUBLIC_*` values supplied **at build time** ... from a `vercel env pull --environment=production` file written under `/pantheon/scratch/`"); motion `traceability.md:61` (Portunus holds only the D7 bypass secret). The 18 `NEXT_PUBLIC_*` vars exist in Vercel's Production environment (motion r3 §2); nothing read here says they are in Portunus.
  - Question for planner: is the speed epic's D7-declined target the one motion m2 builds (`vercel env pull`, values inlined at `next build`), and should line 48 say so?

## Hidden assumptions

- **H1** — s2(e)'s test asserts "no candidate wider than min(intrinsic width, 1280)", which `next/image` cannot produce with the proposed config.
  - Draft location: line 30 ("the failing-first test pins the exact emitted srcset for each slot and asserts no candidate wider than min(intrinsic width, 1280)"), line 27 ("`sanityImageUrl` width = min(1200, intrinsic width)").
  - Evidence: with a `sizes` string that has no bare `NNvw`, `getWidths` returns `allSizes` for every image, whatever its intrinsic size (`get-img-props.js:51-70`); the image's own width is not an input. With the proposed lists every screenshot gets the same 12 candidates: 32, 48, 64, 96, 128, 288, 384, 414, 640, 828, 1080, 1280, and `src` is the 1280 one. The 792 and 824 px screenshots therefore carry 828w, 1080w and 1280w candidates, and the three 1200x890 and the 1200x1370 ones carry 1280w. Separately, s2(b) caps the Sanity source at 1200 px while the top candidate is 1280w; the optimizer does not enlarge (`image-optimizer.js:861`, `withoutEnlargement: true`), so the 1280w candidate of every screenshot is at most a 1200 px image.
  - Why this matters: the two halves of the test contradict each other. The pinned srcset is the 12-entry list; the "no candidate wider than intrinsic" assertion fails on 6 of the 12 live screenshots (and on all 12 against the 1200 cap). A writer has to drop one half or build a custom per-image srcset, which the draft does not ask for.
  - Question for planner: is the assertion about the emitted candidate list (then it is the fixed 12 for every screenshot), or about the bytes actually served per candidate (never wider than the source); and should the Sanity cap and the largest `deviceSizes` entry be the same number?

## Unresolved tensions

- **U1** — §1 defines two same-target pairs; s0, s7 and §7 still describe the earlier single three-column table, and no story runs the production half.
  - Draft location: line 15 (pairs: Story 0 | s0-prod, and s0-control | after), line 23 (s0 measures "on the same target kind as motion (preview of `main` = control)"; no production run listed), line 40 (s7: "the before/after table (Story 0 | s0 | after)"), line 67 (§7: "Story 0 | s0 | after"), line 79 ("V1 three columns").
  - Tension: line 15 says the columns are never mixed; lines 40 and 67 put production Story 0 beside the control and branch values in one row. s0-prod (production after the motion merge, same runner) appears only in line 15; s0's task list does not include it, while motion `traceability.md:37` expects "s0 (Story 0 + post-motion production pair)". The guard columns (404, 12 mounts, lab INP) do not say which pair they belong to.
  - Question for planner: does s0 also run the production measurement for s0-prod, and do s7 and §7 show two tables (production pair, change pair) with the 404, mount and INP guards in the change pair?

## Convention violations

Clean. Docs per story (line 55) and the routing checklist on `next.config.ts` edits (line 31) stand.

## Posture mismatches

Clean.

## Notes

- Verified new r3 text, no finding: the hint rule's Next facts (see H2 row); the href rule (see H4 row); icons under the new lists (36 -> 48/96, 20 -> 32/48, 64 -> 64/128, all inside `imageSizes`); both lists pass the config schema (integers 1..10000, at most 25 entries, `config-schema.js:611,618`); slot coverage: phone 364 px at Lighthouse's device pixel ratio picks 640w, desktop 414 px picks 414w (1x) or 828w (2x), FrameworkCard 288 px picks 288w or 640w.
- Line 3 names the motion design discussion "r2" and §9 says ids "match motion r2"; motion is r3. Story ids m1, m2, m6, m7, m8 are unchanged in r3.
- Line 23 says s0 "builds ... the 404 probe" and also "404 (method from m2)"; motion r3 §3.7/§7 has m2 build that probe. Not counted: either reading leaves one probe in `scripts/perf/`.
- "Preview of `main` = control" (line 23): on this project `main` deploys to production, so a preview at `main` needs a pushed branch, as motion's `perf/control` does (motion deletes its own after m8). Not counted: "same as motion" gives the method.
- The desktop LCP element in Story 0 is the second card (`baseline.md`), which the hint rule loads eagerly without a preload. Not counted: the rule is implementable and the desktop LCP is 588 ms.
- The 404 guard's "no worse than s0" has no stated tolerance; the keep/drop rule (line 42) points to motion's tolerance for `/`. Not counted.
- `curl -I` without an image `Accept` header gets `content-type: image/jpeg` from `/_next/image/`; the "served type" test in s2 should send a browser `Accept` header.
- Line 35 says "Verified live by the grill": rechecked today, `/portunus` -> 308 `/portunus/`.

## Out of scope (this pass)

Grill does NOT propose solutions, score quality, gate work, or prioritize findings. Each finding ends with a question for the planner; the planner's job is to revise the draft (or document accepted deviations) before stories are written.
