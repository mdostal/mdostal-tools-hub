# Grill Record — tools-mdostal-com-speed

**Source draft:** `.pHive/epics/tools-mdostal-com-speed/docs/design-discussion.md` (draft r2)
**CONTEXT.md substrate:** present
**inconsistency_risk_signals:** present (research-brief.md, 6 signals)
**round_number:** 2
**unresolved_count:** 8
**Generated:** 2026-11-30T18:09:06Z

Checked against: worktree at `5990144`; round 1's record (`grill-record-r1.md`, 21 findings); the motion epic's draft r2, `baseline.md` and `baseline/lighthouse-summary.md`; the operator's brief; the unpacked Next 16.2.12 package (`dist/shared/lib/image-config.js`, `get-img-props.js`, `dist/client/image-component.js`, `dist/lib/load-custom-routes.js`, `dist/bin/next`, the compiled `@next/font`); `curl` on https://tools.mdostal.com (2026-11-30, read-only). Not checked: any build, Lighthouse or Playwright run, Vercel project settings, Chrome's request priorities. Items resting on those are marked "not verified here".

Counting rule for this round: a finding is counted only if a story writer would trip on it. Operator decisions S-D1..S-D5 and motion D7/D8 are treated as resolved by deviation.

## Summary

- Vocabulary mismatches: clean
- Hidden assumptions: 6 findings
- Unresolved tensions: 2 findings
- Convention violations: clean
- Posture mismatches: clean

Round 1 resolution, by id (details for the "partly" rows are the findings below):

| r1 id | Holds in r2? | Where |
|---|---|---|
| V1 | partly | columns named (line 15); see U1 |
| V2 | yes | ids match motion r2 §8 (m1, m2, m6, m7, m8) |
| H1 | yes | line 9 equals `baseline.md:21` |
| H2 | yes for the widths | 414, `50vw - 34px`, `100vw - 48px`, 288 all follow from `page.tsx:39` and `GroupedToolSections.tsx:187,253`; see H3 for what the string does to the srcset |
| H3 | yes | WebP-only default confirmed in source; AVIF is S-D5 |
| H4 | partly | see H2 |
| H5 | no | the premise is wrong for the images the page serves; see H1 |
| H6 | yes | `next experimental-analyze` and `next build --experimental-analyze` both exist (`dist/bin/next:88,117`) |
| H7 | partly | method is sound; no "before" value, see U2 |
| H8 | partly | chips covered; rule has an edge, see H4 |
| H9 | yes | mount-list comparison + 12 slash URLs (line 46) |
| H10 | partly | see H5 and U1 |
| H11 | no | see H6 |
| U1 | yes | S-D1 |
| U2 | yes | allowed updates listed, suite in every story (line 38) |
| U3 | yes | rule stated (see Notes: it can only answer "no change") |
| U4 | yes | line 39 matches the brief's sample list |
| U5 | yes | every area writes a result; keep/drop rule (line 41) |
| C1 | yes | line 54 |
| C2 | yes | line 31 (see Notes for s5(c)) |
| P1 | yes | line 70 |

Signal coverage: 1 -> U2, H6; 2 -> resolved (S-D1); 3 -> resolved (s3); 4 -> resolved (not pursued); 5 -> H3, Notes; 6 -> H4.

## Vocabulary mismatches

Clean. Story ids, "guard column", "control" and the tolerance wording agree with motion r2.

## Hidden assumptions

- **H1** — s5(c) and §2 state that `/_next/image` answers `max-age=0, must-revalidate`. That is true only for the local fallback PNGs, not for the Sanity screenshots the live page serves.
  - Draft location: line 19 ("Production `/_next/image` answers `image/webp` with `cache-control: public, max-age=0, must-revalidate`"), line 37 ("browser revalidation of `/_next/image` with `max-age=0`").
  - Evidence (live, 2026-11-30): `/_next/image/?url=https%3A%2F%2Fcdn.sanity.io%2F...5339b8b2...-824x515.png%3Fw%3D1200%26auto%3Dformat&w=640&q=75` answers `cache-control: public, max-age=2592000, must-revalidate`, `content-type: image/webp`, `x-vercel-cache: HIT`; the `...-792x495.png` image at `w=828` answers the same. `/_next/image/?url=%2Fscreenshots%2Fallergy-locator.png&w=640&q=75` (the path round 1 tested, used only by `FALLBACK_TOOLS`) answers `max-age=0, must-revalidate`.
  - Why this matters: s5(c) is written to measure a repeat-visit revalidation that the real images do not have (30 days in the browser). If s5(c) is measured on a target that renders `FALLBACK_TOOLS` (dragon or a preview without env), it will see `max-age=0` and may "fix" something production does not have.
  - Question for planner: what is s5(c)'s question once the real header is 30 days, and on which target (Sanity images, not fallback) is it answered?

- **H2** — s2(c) uses `preload` + `loading="eager"` and leaves two things undefined: `fetchPriority`, and what "first row" means for the card types.
  - Draft location: line 28.
  - Evidence: in 16.2.12 `preload` only emits the `<link rel="preload" as="image" imagesrcset imagesizes>`; `fetchPriority` is passed through from the prop and is not set by `preload` (`get-img-props.js:569`, `image-component.js:209-217`). The operator brief says "priority on the LCP element". Whether Chrome fetches an image preload at high priority without `fetchpriority="high"` is not verified here. Layout: a `FrameworkCard` is `col-span-full` (`GroupedToolSections.tsx:186`), so if it is first there is no "second first-row card"; if the first card has no screenshot, the "first screenshot-bearing card" may be in row 2 or lower (below the fold on a phone) and still gets a preload. Baseline: the desktop LCP element is the second card (`baseline.md:22`), which under the rule gets eager but not the preload.
  - Why this matters: s2's failing-first test "asserts the hinted image"; the writer has to pick expected values for `fetchpriority`, for a FrameworkCard-first group and for a placeholder-first group, and the draft gives none.
  - Question for planner: is `fetchPriority="high"` set on the preloaded image; and what does the rule do when the first card is a FrameworkCard, or has no screenshot?

- **H3** — The s2 srcset expectations rest on "an 824 px source" and on how Next reads the new `sizes` strings; neither matches what is there.
  - Draft location: lines 26, 27, 30 ("<= 1080 for an 824 px source at 2x of 414").
  - Evidence: the live page has 12 screenshots with intrinsic sizes 792x495, 824x515, 1200x890 (3), 1200x1370 (portrait, the Drone Components featured card), 1280x720 (5), 1280x800 (from the asset ids in the live `srcset`). Only two are under 1200 wide, so s2(b) changes two images. `getWidths` only narrows the srcset when it finds a bare `NNvw` after whitespace or at the start (`/(^|\s)(1?\d?\d)vw/`); `calc(50vw - 34px)` and `calc(100vw - 48px)` do not match, so every screenshot's srcset becomes all of `imageSizes` plus `deviceSizes` (32, 48, 64, 96, 128, 256, 384, then the trimmed device list), not the 384..3840 list of today, and `src` becomes the largest remaining width. The trimmed `deviceSizes` list itself is not given.
  - Why this matters: s2's first tests assert srcset and `sizes`; the expected list and the byte delta in `perf-budget.json` depend on these facts.
  - Question for planner: what is the exact `deviceSizes` list, and what srcset does the test expect for a ToolCard and for the FrameworkCard?

- **H4** — The s5(a) rule "add a trailing slash if the path has none" is wider than Next's own redirect.
  - Draft location: line 35.
  - Evidence: with `trailingSlash: true` Next adds the slash only when the last segment has no dot, and removes it when the last segment looks like a file (`load-custom-routes.js:532,546-547`; `.well-known` is excluded from both). A chip href such as `/framework/files/report.pdf` would be normalised to a URL that answers 308 back. Chip hrefs are free-text Sanity data (`.pHive/CONTEXT.md:24-27`). The draft also does not say whether an absolute `https://tools.mdostal.com/portunus` or a `//host/path` href counts as "same-origin relative" or "external".
  - Why this matters: the unit test and the "zero redirects on every same-origin link" e2e are written from this rule; today's 24 links (12 mounts, 11 chips under `/framework/`, 1 Pantheon chip) all pass either way, so the gap shows only on a later Studio edit.
  - Question for planner: which hrefs are left alone (last segment with a dot, absolute same-origin, protocol-relative)?

- **H5** — The Vercel preview is assumed to be a clean measuring target, and the draft has no path for its Vercel-only checks if D7 is not done.
  - Draft location: line 23 (s0 on "preview of `main`"), line 29 ("first-encode latency on a cold preview"), line 33 (s4 guard), line 35 ("on the preview"), line 37 ("on Vercel"), line 47.
  - Evidence: line 47 says that until D7 everything is measured on dragon `next start`. Dragon has no Vercel image optimizer or CDN, so s2(d)'s encode latency, s5(c)'s cache headers and s5(b)'s proxy cost cannot be answered there (see H1 for what dragon would show instead). Separately, Vercel preview deployments normally get the Vercel toolbar script from `vercel.live` injected into the HTML (not verified here for this project); if so, s4's "no request to any other origin" e2e fails on the control, and JS bytes and TBT on both previews include it.
  - Why this matters: three stories have a check that only a Vercel deployment with production env can answer, and one guard that a preview may fail for a reason outside the repo.
  - Question for planner: which checks are skipped, moved to read-only production measurement, or blocked when D7 is declined; and how is the toolbar excluded or accounted for on previews?

- **H6** — The 404 is a target route that must be "Good", but "Good" is defined in Lighthouse terms and Lighthouse does not measure the 404 today.
  - Draft location: line 11 ("target = `/` and the 404"), line 13 (definition), line 48, line 66.
  - Evidence: Story 0: `ERRORED_DOCUMENT_REQUEST` 3/3 on both form factors (`baseline.md:23`). Motion r2 §7 leaves the method open ("Lighthouse with status-code handling if 12.8.2 supports it, else Playwright navigation timing") and only needs "must not change". Playwright navigation timing gives no throttled LCP or TBT to compare with 2500 ms / 200 ms.
  - Why this matters: s0 writes `perf-budget.json` for the 404 and s7 reports a verdict for it; with the fallback method there is no number the definition applies to.
  - Question for planner: what are the 404's pass values under each of m2's two possible methods, or is the 404 a "must not get worse" route like in motion D1?

## Unresolved tensions

- **U1** — The table puts Story 0 next to s0 "so the motion epic's effect is visible", against "never mix targets in one comparison".
  - Draft location: line 15, line 47; motion r2 §3.8 ("Story 0 (production) stays the historical record").
  - Tension: Story 0 is production (warm CDN, Sanity content); s0 is a preview of `main` or dragon `next start`. The difference between those two columns is environment plus motion, so it does not show the motion epic's effect. The guard columns have the same problem if a mount's Story 0 value is compared with a preview value.
  - Question for planner: is Story 0 shown as a labelled historical record only (as motion does), and is the tolerance applied only between s0 and after?

- **U2** — Lab INP is part of "Good" and of the before/after table, but nothing measures it before s6.
  - Draft location: line 13, line 23 (s0's list has no INP), line 38 (probe defined in s6), line 66 ("lab INP for `/`").
  - Tension: `perf-budget.json` is written in s0 as "the expected values each later story must meet"; the INP probe is built in the second-to-last story, so there is no s0 value, no per-story check, and Story 0 has none either. The same holds for the CLS-with-slow-font-and-images probe at 400 px.
  - Question for planner: does s0 build and run the INP and slow-load CLS probes (so s6 only re-runs them), or is INP reported once at the end with no "before"?

## Convention violations

Clean. C1 (docs per story, line 54) and C2 (routing checklist on `next.config.ts` edits, line 31) are stated. See Notes for s5(c).

## Posture mismatches

Clean. `tdd` for measure stories is defined (line 70) and matches motion r2 §8.

## Notes

- Verified in the 16.2.12 source and consistent with the draft: `formats: ['image/webp']`, `minimumCacheTTL: 14400`, `deviceSizes` 640..3840, `imageSizes` 32..384, `qualities: [75]`; `preload` and `priority` together throw, `preload` with `loading="lazy"` throws, `preload` with `loading="eager"` is allowed; `next/font/google` defaults `display: 'swap'`, `preload: true`, `adjustFontFallback: true`.
- Icons are safe under the `deviceSizes` trim: fixed-width images take 1x/2x from `imageSizes` + `deviceSizes` (36 -> 48/96, 20 -> 32/48, 64 -> 64/128), all inside `imageSizes`. Live srcsets match.
- Sizes math checks out: at 896 px and up (848 - 20) / 2 = 414; from 640 px (vw - 48 - 20) / 2 = 50vw - 34px; below 640 px 100vw - 48px. On Lighthouse's 412 px phone the slot is 364 px.
- FrameworkCard `288px`: at `sm` and up the slot is `sm:aspect-auto` with `object-cover`, so its height follows the card. In the Story 0 desktop capture the slot is about 288 x 358 px; today's portrait 1200x1370 screenshot then renders about 314 px wide, which the 384w candidate still covers. A landscape screenshot in that slot would need about 570 px at 1x and would be upscaled from 384w. Not counted; relevant if the featured tool's screenshot changes.
- s2(b): the intrinsic size is already in the asset id the page receives (`...-824x515.png` in every URL). Whether the GROQ change of S-D4, and the H9 risk it carries, is needed at all is the planner's call.
- s1's rule "switch only if bytes and request count both drop" cannot be met: there is one font request today and three static weights are at least one. The story's result is "no change" by construction, which the draft allows.
- s2(d) "smaller bytes at equal quality" names no way to judge equal quality (same `q`, or the operator's eye in the sample).
- s5(c) may edit `next.config.ts` (`minimumCacheTTL`); line 31 names the routing checklist for s2's edits only, §9 says all edits. Given H1, s5(c) probably changes nothing.
- Image URLs on the live page are `/_next/image/?url=...` (with the slash, from `trailingSlash: true`); any route pattern or assertion should match both forms (also motion m7's `/_next/image*` abort, which does).
- Live recheck: `/portunus` and `/framework/components/video-tour` answer 308 to the slash form; the slash forms and `/framework/properties/2806-prado/engine/` answer 200. The live page has 12 mount links and 12 chip links without a slash.
- `loading="eager"` on the second card also applies on phones, where that card is below the fold. Not counted: it is likely inside Chrome's lazy-load distance already (not verified here).

## Out of scope (this pass)

Grill does NOT propose solutions, score quality, gate work, or prioritize findings. Each finding ends with a question for the planner; the planner's job is to revise the draft (or document accepted deviations) before stories are written.
