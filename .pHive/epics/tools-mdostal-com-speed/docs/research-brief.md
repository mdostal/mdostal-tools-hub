# Research brief: tools-mdostal-com-speed

Planning date: 2026-11-30. Revision: `origin/main` 5990144 (live). Repo, branch and deploy-model verification is in `../../tools-mdostal-com-motion/docs/research-brief.md` §1-2 (mdostal-tools-hub serves the domain; only `main`; `main` = production, branches = previews).

Baseline numbers: `../../tools-mdostal-com-motion/docs/baseline.md` (Story 0, dragon, Lighthouse 12.8.2, 3-run medians for hub routes). This epic re-baselines after the motion epic merges (its own s0), because the motion work changes CSS.

## Findings by area (code + live HTML, 2026-11-30)

### Fonts
- `next/font/google` Inter, `subsets: ["latin"]`, variable `--font-inter`. Live HTML preloads one woff2 (`/_next/static/media/83afe278…-s.p.….woff2`). `next/font` defaults: `display: swap`, `preload: true`, `adjustFontFallback: true` (size-adjusted fallback reduces swap CLS). No `weight` set, so the variable font (all weights) ships. Page uses weights 400, 500, 600 only.
- Open item: measure the woff2 size and whether a weight-limited or `latin`-only axis subset is smaller; measure swap CLS on mobile.

### Images
- Screenshots come from Sanity as 824x515 PNG, requested at `?w=1200&auto=format` (upscaled past intrinsic width) and then re-optimized by `/_next/image` (`q=75`, srcset 384..3840w). Double optimization; the srcset offers widths far above the 824 px source.
- `sizes="(min-width: 640px) 50vw, 100vw"` but the grid sits in `max-w-4xl` (896 px, two columns, about 430 px each), so a 1440 px desktop asks for a 720 px slot, about 1.7x what it needs.
- Every `<img>` is `loading="lazy"`; none has `priority`/`fetchPriority="high"`. On mobile the first card screenshot may be in or near the first viewport.
- Icons (36, 20, 64 px) go through `/_next/image` from 180x180 PNGs at `w=96`.
- `public/screenshots/*.png` (744 KB total) are only the `FALLBACK_TOOLS` path; `public/og-image.png` 280 KB is metadata only.

### JavaScript
- No `"use client"` in `src/`. Eight runtime chunks on `/` (Next 16 + React 19 runtime, router). Nothing app-specific to split; the lever is whether the page needs the client router at all (it has no client navigation: every link is a full navigation to another zone or an external site).
- Dependencies: `@sanity/client` and `@sanity/image-url` run server/build side only (verify they never reach a client chunk). No dead dependency found by reading `package.json`; confirm with a bundle analysis.

### Third-party scripts
- None in the live HTML (8 same-origin `/_next/static/chunks/*.js` only). No analytics, no tag manager, no embeds. The required "list each third party and its cost" is therefore a list of zero, to be re-verified at s0.

### Caching and CDN
- HTML: `cache-control: public, max-age=0, must-revalidate`, `x-vercel-cache: HIT`; page is static with ISR `revalidate: 300` (`src/lib/tools.ts:111,170`).
- `/_next/static/*`: `public,max-age=31536000,immutable`.
- `/_next/image` responses: to measure (Vercel image optimization cache, `minimumCacheTTL` default).
- Card links `href="/<mount>"` answer **308** to `/<mount>/` (`trailingSlash: true`) before the proxied tool's document starts: one extra round trip per click on every Open/View link.
- No security headers or CSP on this project.

### CLS / INP
- No client JS handlers, so INP is bound by the browser's own link activation and paint; the main interactions are hover/press/focus (CSS) and link clicks.
- CLS risks: font swap (mitigated by `adjustFontFallback`), images (all inside `aspect-video` boxes, so reserved), late content (none; page is static).

## inconsistency_risk_signals

1. "Good Core Web Vitals on mobile for every public route": Lighthouse gives lab LCP/CLS/TBT, not field INP. Vercel Speed Insights / CrUX is not installed; tools.mdostal.com may have too little traffic for CrUX. The target needs a lab proxy definition.
2. "Every public route" again: proxied mounts are other repos; the hub can only change the 308 hop and the link.
3. "Remove dead dependencies" vs. the multi-zone/Sanity build path that `next.config.ts` relies on: `@sanity/*` look server-only but are load-bearing.
4. Removing the client router (if pursued) is a structural change that could fight Next's App Router defaults; the gain must be measured, not assumed.
5. Changing `sanityImageUrl` widths or bypassing `/_next/image` touches `src/lib/sanity.ts`/`tools.ts`, which the `multi-zone-routing-safety` cross-cutting concern guards.
6. Card href change to a trailing slash touches routing semantics for pages-tier tools (the 2026-09-14 relative-asset fix in `next.config.ts` depends on the slash).
