# mdostal-tools-hub

<!-- shared:tagline -->
> The directory for everything here. Free & open source.
<!-- /shared:tagline -->
<!-- shared:byline -->
Built by [Mathew Dostal](https://mdostal.com) — fractional CTO, Dostal Technology.
<!-- /shared:byline -->

**tools.mdostal.com lists every tool Mathew Dostal ships, with a page for each one, and serves the live apps under one domain.**

![The tools.mdostal.com landing page](docs/landing.png)

It's a small Next.js app with three jobs:

1. **Directory.** The landing page groups every tool into live apps, the Pantheon agent layer, and open-source tools and frameworks.
2. **Tool pages.** Each tool has a page at `/t/<mount>/` with features, a quickstart, a demo video or screenshots, Ariadne before/after numbers from its UI overhaul, and links to the source, site and case study.
3. **Router.** Each live tool's mount path is proxied to its own Vercel project, using [Vercel's multi-zone pattern](https://vercel.com/docs/multi-tenant/multi-zones). `mdostal.com` and every tool keep their own repo and deploy pipeline.

## Quickstart

```sh
pnpm install
cp .env.example .env.local   # optional: NEXT_PUBLIC_SANITY_PROJECT_ID etc. Without it the site uses the built-in fallback list
pnpm dev                     # http://localhost:3000
```

`pnpm lint`, `pnpm exec tsc --noEmit` and `pnpm build` are the checks.

## Where the content comes from

- **Sanity** (the `tool` type in the personal-site Studio, project `dafshiq1`, dataset `production`) is the source of truth. A published value always wins, field by field.
- **[`src/content/tools.json`](src/content/tools.json)** is the curated local list: tagline, features, quickstart, screenshots, video, case-study link and before/after numbers for each tool. It fills any field Sanity leaves empty.
  - Every tool in it is listed, including tools whose only Sanity doc is still a hidden crawler suggestion. An entry with `"hidden": true` keeps a tool off the site.
  - It also gives each tool its page media under `public/media/<mount>/`.
- **Routing** comes from Sanity alone (or the built-in fallback list), never from `tools.json`. Only a published Sanity doc can add a proxied mount. The mounts `t`, `media`, `brand`, `api` and `_next` are reserved.

### Scripts

- [`scripts/build-tool-content.mjs`](scripts/build-tool-content.mjs) rebuilds `tools.json` and `public/media/` from each tool's `tool-card.json`, its Ariadne case (`case.json` and `numbers.json`, so every number on a page is sourced) and its demo video. A card's `screenshots` may be paths or `{file, alt, caption}` objects; paths are read from the current directory or the card's folder, and the card's alt text and captions are used as given. Videos are transcoded to 720p H.264, about 1 MB each. It needs ImageMagick 7 and ffmpeg.
  ```sh
  node scripts/build-tool-content.mjs --cards <case-studies dir> --cases <ariadne cases dir> --videos <videos dir>
  ```
- [`scripts/sync-tool-content.mjs`](scripts/sync-tool-content.mjs) copies the same fields into Sanity **as drafts only**. The dry run is the default; add `--write` to write. Publishing stays a human step in Studio.

## How a tool gets added

1. The tool ships as its own repo, plus a Vercel project if it's a live app (e.g.
   [`allergy-locator`](https://github.com/mdostal/allergy-locator),
   [`mapstack-us`](https://github.com/mdostal/mapstack-us)).
2. A live app's own `next.config.ts` sets `basePath` to its mount path
   (e.g. `/allergy-locator`), so its internal links and `/_next/*` assets
   resolve once mounted under this hub.
3. Publish a `tool` doc in Studio (label, mount, description, origin URL, repo URL;
   `live: true` once step 2 works end to end). The next build or revalidation picks it up
   in both the listing and the rewrites. For a full tool page, add its card to
   `tools.json` with `build-tool-content.mjs`, or fill the "Tool page" fields in Studio.

[`scripts/crawl-github-repos.mjs`](scripts/crawl-github-repos.mjs) automates
step 1's discovery, and runs on its own daily via
[`.github/workflows/crawl-github-repos.yml`](.github/workflows/crawl-github-repos.yml)
(also triggerable on demand from the Actions tab) — no manual step required.
It scans every public repo under the `mdostal` GitHub account and creates a
hidden, unpublished Sanity suggestion doc for each real candidate (forks,
archived repos, this repo, already-listed tools, and anything in the script's
`EXCLUDED_REPOS` denylist are skipped automatically). Suggestions still need a
human to fill in the gaps (screenshot, etc.) and flip `hidden`/`live` in
Studio before they show up here — nothing it creates is ever live by itself.
Run `node scripts/crawl-github-repos.mjs` locally for a dry-run preview, or
add `--write` to create suggestions outside the schedule.

## Managing copy across the whole portfolio

[`scripts/readme-sync/`](scripts/readme-sync/) is the single source of truth for the
byline, tagline, and "Support this project" section that every OSS repo in the portfolio
shares -- edit it in one place, run `node scripts/readme-sync/sync.mjs`, every repo's
README updates. Once a repo discovered above is ready, add it to
`scripts/readme-sync/repos.json` + `taglines.json`.

## Forking this for your own GitHub

Every deployment-specific value -- which GitHub account to crawl, the site's
name/hero copy/support links, Sanity project -- is read from environment
variables (see [`.env.example`](.env.example) and
[`src/lib/site-config.ts`](src/lib/site-config.ts)), not hardcoded. Nothing in
`src/` or `scripts/` names this deployment specifically.

To run your own copy:

1. Fork/clone this repo and deploy it (Vercel or otherwise).
2. Copy `.env.example` to `.env.local` (or set the same names as Vercel
   project env vars) and fill in your own GitHub account, site identity, and
   Sanity project. Every var is optional -- anything left unset falls back to
   a generic placeholder, so it builds and runs with zero setup.
3. Point `scripts/crawl-github-repos.mjs` at your account by setting
   `GITHUB_ACCOUNT` -- same variable, used both locally and in
   [`.github/workflows/crawl-github-repos.yml`](.github/workflows/crawl-github-repos.yml)
   (there, set repository variables `CRAWL_GITHUB_ACCOUNT`,
   `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, plus repo
   secret `SANITY_API_WRITE_TOKEN`).
4. You'll need your own Sanity project with a `tool` document type shaped
   like [`personal-site`'s schema](https://github.com/mdostal/personal-site/blob/main/sanity/schemas/tool.ts)
   (see that file's own field comments) -- this repo only reads from Sanity,
   it doesn't host the CMS.
5. [`scripts/readme-sync/`](scripts/readme-sync/) is a separate, optional
   local tool for keeping shared README copy in sync across your *other*
   repos -- its content files (`byline.md`, `support.md`, `repos.json`,
   `taglines.json`) are meant to be edited to your own content directly, not
   env-driven (see that directory's own README).

## Why a separate repo at all

`mdostal.com` itself is a real, existing production site (Sanity CMS, Cal.com
booking) that this project never touches. Routing tool subpaths through a
dedicated subdomain (`tools.mdostal.com`) and a dedicated, minimal router repo
keeps every tool's release cadence, CI, and blast radius fully isolated from
the main site and from each other.

## License

MIT — see [`LICENSE`](LICENSE).

<!-- shared:support -->
## Support this project

Free and open source, always. A few ways to help — or just say hi:

- **Use it, star it, file an issue.** Honestly the best support an open-source project can get. → [this project](https://github.com/mdostal/mdostal-tools-hub)
- **Hire me.** I do fractional-CTO and consulting work — fixing and scaling tech stacks. → [mdostal.com/contact](https://mdostal.com/contact)
- **[Buy me a coffee](https://www.buymeacoffee.com/mdostal)** if it saved you time.
- **More tools like this** → [tools.mdostal.com](https://tools.mdostal.com)
- **Life outside the terminal** → [life.mdostal.com](https://life.mdostal.com)
- **What we're building at Firefly Events** — event discovery, 8,000+ events/day from 7+ sources → [ff.events](https://ff.events)

Always up for a conversation if any of it's useful to you.
<!-- /shared:support -->
