# Research brief: tools-mdostal-com-motion

Planning date: 2026-11-30. Revision inspected: `origin/main` 5990144 (the commit live in production).
Source brief: the operator's motion + speed rollout prompt (two epics, Hive cycle, approval sample gate).

## 1. Which repo serves tools.mdostal.com (verified, two independent checks)

| Check | Result |
| --- | --- |
| `vercel project ls` (scope mathew-dostals-projects, CLI 63.1.2, read-only) | Project `mdostal-tools-hub`, Latest Production URL `https://tools.mdostal.com`. No project for `tools-mdostal-com`. |
| `vercel domains inspect tools.mdostal.com` | Domain under the same team, Vercel nameservers. |
| `vercel project inspect mdostal-tools-hub` | project id matches `.vercel/project.json` in `~/Documents/work/personal/mdostal-tools-hub`. |
| `vercel env ls production` (names only) | `NEXT_PUBLIC_PAGE_TITLE`, `NEXT_PUBLIC_SITE_URL` set, which explains the live `<title>Tools — mdostal.com</title>` (code default is `"Tools"`, `src/lib/site-config.ts:48`). |
| GitHub deployments API | Production deploys of `main` (5990144 on 2026-09-25, 0cbaba7) and Preview deploys of branches, all by `vercel[bot]`. |
| `tools-mdostal-com` repo | Its own README says "This repo has no Vercel project and no DNS yet"; layout title "Tools — Mathew Dostal" never appears live. It does not serve the site. |

## 2. Branch and deploy model (verified)

- `git ls-remote --heads origin`: only `main`. No `dev`/`development`/`develop`.
- Vercel Git integration: a push to `main` deploys **production**; any other branch gets a **Preview**.
- Therefore: every PR targets `main`, gets a Vercel preview, and **is left open for the operator** (merging is a production deploy).
- `.github/workflows/ci.yml` exists (lint + build). Per the operator's rule CI status is Vercel-led; plans do not depend on that workflow.
- No repo CLAUDE.md. Conventions come from README.md, DESIGN-BRIEF.md, `.pHive/CONTEXT.md`, `.pHive/project-profile.yaml`, `hive.config.yaml` (default methodology `bdd`, the brief overrides with `--methodology tdd`).

## 3. App surface

- Next.js 16.2.12 App Router, React 19.2.4, Tailwind 4 (`@import "tailwindcss"` + `@theme inline` in `src/app/globals.css`), TypeScript 5. pnpm.
- Native routes: `/` (`src/app/page.tsx`, a server component) and the framework 404 (`/_not-found`, no custom `not-found.tsx`). `trailingSlash: true`.
- Proxied routes (multi-zone rewrites from `getTools()`, served by *other* repos' Vercel projects): `/allergy-locator/ /auriga/ /coin-finder/ /framework/ /gigradar/ /heimdall/ /mapstack/ /minerva/ /mnemosyne/ /portunus/ /rolodex/ /study-tracker/` (all 200 on 2026-11-30). Their markup, motion and speed belong to their own repos; this hub only decides the link and the rewrite.
- Data: Sanity `tool` docs (personal-site project), ISR `revalidate: 300`; `FALLBACK_TOOLS` when Sanity is unreachable.
- Zero client components: no `"use client"` anywhere. JS shipped is the Next/React runtime only (8 chunks on the live page).
- Images: `next/image` over `cdn.sanity.io` (screenshots 824x515 PNG requested at `w=1200&auto=format`, then re-optimized by `/_next/image` with a srcset up to 3840w); all `loading="lazy"`, none `priority`. `sizes="(min-width: 640px) 50vw, 100vw"` while the grid lives inside `max-w-4xl` (896 px).
- Font: `next/font/google` Inter, `subsets: ["latin"]`, one preloaded woff2, CSS variable `--font-inter`.
- No third-party scripts, no analytics tag, no CSP, no security headers on this project (the unused `tools-mdostal-com` repo has a `vercel.json` with headers; the live one does not).
- Card links are `href="/<mount>"` (no slash); `trailingSlash: true` answers each click with a **308** to `/<mount>/` before the proxied page starts.

## 4. Motion today (code review + live inventory)

- Libraries: none. Only Tailwind utility transitions:
  - `ToolPreview` screenshot `transition-transform duration-300 group-hover:scale-[1.03]` (`src/app/GroupedToolSections.tsx:45`), Tailwind default ease (cubic-bezier(.4,0,.2,1)).
  - Cards `transition-colors hover:border-accent/50|60` (`:141`, `:186`), buttons `transition-opacity hover:opacity-90` (`:98`, `:105`, `:114`), chips `transition-colors` (`:209`).
- No `prefers-reduced-motion` rule, no `(hover: hover) and (pointer: fine)` gate (the 1.03 zoom fires on tap on touch devices), no explicit `:focus-visible` styles (browser default ring only), no View Transitions.
- Live inventory (Playwright on dragon, desktop, `document.getAnimations()` + computed transitions): see `baseline.md` in this folder.

## 5. Brand inputs

- Tokens: `src/app/globals.css` `:root` (dark-first `#050505`, accent `#ff6b00`, Inter), sourced from mdostal.com per `DESIGN-BRIEF.md`. No motion tokens exist anywhere in the family: personal-site's `.pHive/brand/brand-system.yaml` has no motion section.
- No repo-level brand file for tools. The parity test the brief asks for needs a source file; this plan creates one (`MOTION.md` + `src/styles/motion-tokens.json`).

## 6. Test harness today

- `package.json` scripts: `dev`, `build`, `start`, `lint`. No `typecheck`, no unit tests, no e2e, no axe. `project-profile.yaml` confirms "No test command exists".
- The brief's per-story gate (typecheck/lint/unit/e2e/axe) therefore needs a harness story before any motion story.

## 7. Tooling for proof

- dragon (build box): Node 24.22.2 via nvm, `/usr/bin/chromium`, Playwright browsers cached, `/pantheon` 8.2 GB free (95 % used; clean up after every run).
- Lighthouse 12.8.2 via `npx`, `CHROME_PATH=/usr/bin/chromium`, 3 runs per form factor for native routes, median reported.

## 8. inconsistency_risk_signals

1. "Every public route" has two meanings here: the hub's own routes (`/`, 404) vs. the 12 proxied mounts it does not render. Scope and the "no Lighthouse metric worse on any route" gate must say which.
2. "Brand file" for a parity test does not exist yet; whichever file is created becomes the source of truth and must not drift from `globals.css`.
3. "Success and confirm states" presumes forms or actions; this page has none (links only). The plan must name what a confirm state is here or drop it.
4. "Product-proof moment" vs. the brief's "never delay content": the real product proof is the card screenshot grid, which is also the likely LCP candidate on desktop.
5. Hive config default methodology is `bdd`; the brief says `--methodology tdd`.
6. Merging to `main` is a production deploy, which collides with "ship to the working branch" until the operator approves the sample.
7. Light/dark: `globals.css` follows `prefers-color-scheme`; DESIGN-BRIEF mentions a theme toggle that does not exist in code. Screenshots must pin a color scheme.
8. Lighthouse variance on a 1-route site: a single run can flip "worse"; the gate needs a tolerance and a run count.
