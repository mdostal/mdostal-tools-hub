/**
 * The real source of truth for every tool this hub exposes under
 * tools.mdostal.com is now the "tool" document type in the personal-site
 * Sanity project (mdostal/personal-site's sanity/schemas/tool.ts) --
 * getTools() below fetches it. Adding a new tool is a Studio publish, not a
 * code change: fill in label/mount/description/originUrl/repoUrl/screenshot
 * (+ optional pagesUrl/components), hit publish, and the next build/request
 * picks it up automatically in both the landing-page cards AND the
 * multi-zone routing rewrite (next.config.ts, which also calls getTools()).
 *
 * FALLBACK_TOOLS below is the safety net, not a second source of truth to
 * keep in sync by hand -- getTools() only falls back to it when Sanity isn't
 * configured (e.g. local dev with no env vars) or a fetch genuinely fails,
 * so the site can never go fully dark over a CMS hiccup. It's snapshotted
 * from what was live before this migration; it doesn't need updating when a
 * NEW tool is added in Sanity, only if you want that new tool to survive a
 * total Sanity outage too.
 *
 * `originUrl` is the tool's own Vercel deployment, which MUST be built
 * with a matching `basePath` (e.g. mount "/allergy-locator" <-> the child
 * app's own next.config.ts sets basePath: "/allergy-locator") -- this is
 * the standard Vercel "multi-zone" pattern: the child owns its mount path
 * everywhere (its own domain included), so its internal asset/link paths
 * already match what this hub's rewrite forwards.
 */
// Relative import, not the "@/lib/sanity" alias -- next.config.ts's own
// lightweight config-transpile step (it imports getTools from this file)
// doesn't reliably resolve tsconfig path aliases for a SECOND-level import
// like this one, even though the top-level "@/lib/tools" import from
// next.config.ts itself works fine. Confirmed by a real build failure
// ("Cannot find module './src/lib/sanity'") with the aliased form.
import { allToolsQuery, sanityClient, sanityConfigured, sanityImageUrl, type SanityToolDoc } from "./sanity";
// Local tool-page content (taglines, features, quickstart, case-study
// highlights, optimized screenshots under /public/media/<mount>/). Generated
// by scripts/build-tool-content.mjs from each tool's tool-card.json, and the
// same file scripts/sync-tool-content.mjs upserts into Sanity as drafts. It
// is a per-field FALLBACK: a value set in Sanity always wins (see mergeContent
// below), so publishing in Studio stays the way to change a tool page.
import localContent from "../content/tools.json";
// Relative for the same reason as ./sanity above. The route table (About
// /t/<mount>/ and Open /<mount>/ for every tool) lives there, dependency-free.
import { RESERVED_MOUNTS, isRoutableMount, offHubUrl, openRoute, routingTools, type OpenRoute, type RoutableTool } from "./routes";
export { RESERVED_MOUNTS };

export type ToolCategory = "pantheon" | "oss-tool" | "framework";

export interface ToolImage {
  src: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
}

export interface ToolHighlight {
  title: string;
  before: string;
  after: string;
}

/** One sourced before/after figure from the tool's Ariadne case
 *  (/pantheon/shared/ariadne/cases/<repo>/case.json tiles, resolved through
 *  that case's numbers.json -- never a hand-typed number). */
export interface ToolMetric {
  label: string;
  before: number;
  after: number;
  note?: string;
  better: "lower" | "higher";
}

/** One tool's local content entry (src/content/tools.json). */
export interface LocalToolContent {
  label?: string;
  tagline?: string;
  description?: string;
  category?: ToolCategory;
  status?: "live" | "pages-only" | "cli";
  features?: { title: string; body?: string }[];
  quickstart?: { install?: string; firstRun?: string };
  repoUrl?: string | null;
  pagesUrl?: string | null;
  /** The tool's own live URL from its card. Only an off-hub URL is used (a
   *  tools.mdostal.com mount is proxied, and only Sanity can add one). */
  liveUrl?: string | null;
  video?: string;
  poster?: string;
  /** Leave this tool off the site even if a Sanity doc lists it. */
  hidden?: boolean;
  logo?: string;
  screenshot?: string;
  /** Alt text for `screenshot`, from the tool's card. */
  screenshotAlt?: string;
  gallery?: ToolImage[];
  beforeAfter?: { label: string; before: ToolImage; after: ToolImage };
  highlights?: ToolHighlight[];
  metrics?: ToolMetric[];
  caseStudyUrl?: string | null;
  prUrl?: string | null;
  license?: string;
}

export interface ToolEntry {
  /** URL path segment under tools.mdostal.com, no leading/trailing slash. */
  mount: string;
  label: string;
  description: string;
  originUrl: string;
  repoUrl: string;
  /** The tool's own GitHub Pages project site (e.g.
   * https://mdostal.github.io/medical-study-tracker/) -- a standalone
   * landing page with a real screenshot + description, separate from both
   * the live app (originUrl) and the raw repo (repoUrl). Omitted for any
   * tool that doesn't have one yet; OpenAndSourceLinks (src/app/page.tsx)
   * only renders the "Site Page" link when this is set. */
  pagesUrl?: string;
  /** Set to true once the origin app has actually shipped basePath support
   * and the rewrite is verified working end-to-end -- the landing page
   * shows a "coming soon" state for anything still false, rather than
   * linking to a route that 404s. */
  live: boolean;
  /** Path under /public (or a resolved Sanity CDN URL) to a real screenshot
   * of the tool's own output (captured from the live deployment, not a
   * mockup) -- shown as the card's preview thumbnail. Omitted for any tool
   * that doesn't have one uploaded yet -- GroupedToolSections falls back to
   * an icon-on-gradient placeholder rather than an empty <Image src="">,
   * which Next.js renders as nothing at all. */
  screenshot?: string;
  /** Alt text for `screenshot` when the tool's card supplies it; used only
   *  while the screenshot itself is the local one. */
  screenshotAlt?: string;
  /** Optional small brand mark (logo, not a screenshot) -- resolved CDN URL.
   * Rendered as a badge over the screenshot's top-left corner and inline
   * next to the tool's name (see page.tsx's ToolCard/FrameworkCard). Omitted
   * entirely for tools without one yet; the card layout is unchanged in
   * that case. */
  icon?: string;
  /** For a multi-component framework (not a single-purpose tool): the real
   * component/tool list, each linking directly through this hub's
   * multi-zone rewrite to that component's own live demo on the origin
   * app. Presence of this field (vs. omitted) is what makes a card render
   * as the wider "featured framework" layout instead of the standard
   * single-purpose tool card -- see src/app/page.tsx. Omitted for every
   * single-purpose tool. */
  components?: { label: string; href: string }[];

  // ---- Tool page (/t/<mount>/) fields. All optional: Sanity first, then
  // src/content/tools.json, then the page simply leaves that block out. ----
  /** One plain line, <= 80 chars. Cards show it instead of the description. */
  tagline?: string;
  category?: ToolCategory;
  status?: "live" | "pages-only" | "cli";
  features?: { title: string; body?: string }[];
  quickstart?: { install?: string; firstRun?: string };
  /** 16:9 video URL (Sanity file asset or external URL). */
  video?: string;
  /** 9:16 video URL, shown instead of `video` on narrow screens. */
  videoVertical?: string;
  /** Video poster; falls back to `screenshot`. */
  poster?: string;
  gallery?: ToolImage[];
  /** Square SVG brand mark served from /public/media/<mount>/ (local). */
  logo?: string;
  beforeAfter?: LocalToolContent["beforeAfter"];
  highlights?: ToolHighlight[];
  metrics?: ToolMetric[];
  caseStudyUrl?: string;
  prUrl?: string;
  license?: string;
  /** Where "Open app" goes: the proxied /<mount>/ for a live mount, or the
   *  tool's own off-hub deployment (e.g. Mercatus Liber). Unset otherwise. */
  liveUrl?: string;
  /** Listed from local content only (no published, visible Sanity doc yet). */
  localOnly?: boolean;
  /** What /<mount>/ opens (src/lib/routes.ts); set on every listed tool. */
  open?: OpenRoute;
}

const FALLBACK_TOOLS: ToolEntry[] = [
  {
    mount: "allergy-locator",
    label: "Allergy Locator",
    description: "Pick your allergens, see where in the US is best or worst for you.",
    originUrl: "https://allergy-locator.vercel.app",
    repoUrl: "https://github.com/mdostal/allergy-locator",
    live: true,
    screenshot: "/screenshots/allergy-locator.png",
  },
  {
    mount: "mapstack",
    label: "Mapstack",
    description: "Open-source US map layers -- pick datasets, overlay them, find what matters to you.",
    originUrl: "https://mapstack-us.vercel.app",
    repoUrl: "https://github.com/mdostal/mapstack-us",
    live: true,
    screenshot: "/screenshots/mapstack.png",
  },
  {
    mount: "study-tracker",
    label: "Medical Study Tracker",
    description:
      "Ranks paid clinical-trial studies by net cash kept, cash velocity, and downtime -- not the headline \"up to $\" figure. Community-verified data, no accounts.",
    originUrl: "https://medical-study-tracker-seven.vercel.app",
    repoUrl: "https://github.com/mdostal/medical-study-tracker",
    pagesUrl: "https://mdostal.github.io/medical-study-tracker/",
    live: true,
    screenshot: "/screenshots/study-tracker.png",
  },
  {
    mount: "framework",
    label: "Drone Components",
    description:
      "A shadcn-style component framework for drone property intelligence -- map layer viewer, 3D/point-cloud viewer, geo-anchored model overlay, video walkthrough player, Minecraft terrain voxelizer, and the tools around them. Demoed against real drone photogrammetry, not mockups.",
    originUrl: "https://drone-hub-rust.vercel.app",
    repoUrl: "https://github.com/mdostal/drone-hub",
    live: true,
    screenshot: "/screenshots/drone-hub.png",
    // Mirrors drone-hub's own root ToC (app/page.tsx there) exactly -- kept
    // in sync by hand, same "small, low-churn hand-mirrored list" precedent
    // drone-hub's own NavStrip uses for the same reason (see that file's
    // header comment). MinecraftExport omitted here (no demo page of its
    // own -- same href as VoxelTerrain, would just duplicate a chip).
    components: [
      { label: "VideoTour", href: "/framework/components/video-tour" },
      { label: "LayerViewer", href: "/framework/components/layer-viewer" },
      { label: "Model3D", href: "/framework/components/model3d" },
      { label: "LandOverlay", href: "/framework/components/land-overlay" },
      { label: "VoxelTerrain", href: "/framework/components/voxel-terrain" },
      { label: "ContentEngine", href: "/framework/properties/2806-prado/engine" },
      { label: "FileUpload", href: "/framework/components/file-upload" },
      { label: "FileList", href: "/framework/components/file-list" },
      { label: "ProcessingStatus", href: "/framework/components/processing-status" },
      { label: "FlightCoverageAnalyzer", href: "/framework/components/flight-coverage-analyzer" },
      { label: "TourBuilder", href: "/framework/components/tour-builder" },
    ],
  },
];

const LOCAL = localContent as Record<string, LocalToolContent>;


/** README fragments pasted into a description by the repo crawler (a code
 *  fence, an <img> tag, a badge row) are not card copy -- treat them as unset
 *  so the curated local text shows instead. */
export function isUsableText(text: string | undefined | null): text is string {
  if (!text || !text.trim()) return false;
  return !/^\s*(```|<|\[!\[|!\[)/.test(text) && !/```|<img\b|\]\(https?:/.test(text);
}

const pick = <T,>(a: T | undefined | null, b: T | undefined | null): T | undefined =>
  (Array.isArray(a) ? a.length > 0 : a !== undefined && a !== null && a !== "") ? (a as T) : (b ?? undefined);

/** Field-by-field merge: the Sanity value wins whenever it is set. */
function mergeContent(source: ToolEntry): ToolEntry {
  const tool = { ...source, liveUrl: source.live ? `/${source.mount}/` : source.liveUrl };
  const local = LOCAL[tool.mount];
  if (!local) return tool;
  return {
    ...tool,
    label: pick(tool.label, local.label) ?? tool.label,
    description: isUsableText(tool.description) ? tool.description : (local.description ?? ""),
    repoUrl: pick(tool.repoUrl, local.repoUrl) ?? "",
    pagesUrl: pick(tool.pagesUrl, local.pagesUrl),
    liveUrl: tool.liveUrl ?? offHub(local.liveUrl),
    video: pick(tool.video, local.video),
    poster: pick(tool.poster, local.poster),
    screenshot: pick(tool.screenshot, local.screenshot),
    screenshotAlt: pick(tool.screenshot, undefined) ? tool.screenshotAlt : local.screenshotAlt,
    tagline: pick(tool.tagline, local.tagline),
    category: pick(tool.category, local.category),
    status: pick(tool.status, local.status),
    features: pick(tool.features, local.features),
    quickstart: tool.quickstart?.install || tool.quickstart?.firstRun ? tool.quickstart : local.quickstart,
    gallery: pick(tool.gallery, local.gallery),
    logo: pick(tool.logo, local.logo),
    beforeAfter: local.beforeAfter,
    highlights: local.highlights,
    metrics: local.metrics,
    caseStudyUrl: pick(tool.caseStudyUrl, local.caseStudyUrl),
    prUrl: local.prUrl ?? undefined,
    license: pick(tool.license, local.license),
  };
}

const offHub = offHubUrl;

/** A tool that exists only in local content (no published Sanity doc yet, or
 *  only a hidden crawler suggestion) is still listed, with its own page.
 *  It is never `live`: only Sanity adds a proxied mount (see next.config.ts). */
function fromLocalOnly(mount: string, local: LocalToolContent): ToolEntry {
  return mergeContent({
    mount,
    label: local.label ?? mount,
    description: local.description ?? "",
    originUrl: "",
    repoUrl: local.repoUrl ?? "",
    live: false,
    localOnly: true,
  });
}

function fromSanityDoc(doc: SanityToolDoc): ToolEntry {
  return {
    mount: doc.mount,
    label: doc.label,
    description: doc.description,
    originUrl: doc.originUrl,
    repoUrl: doc.repoUrl,
    pagesUrl: doc.pagesUrl || undefined,
    live: Boolean(doc.live),
    // 1200px is comfortably wider than any card's rendered width (see
    // sizes= on the <Image> in src/app/page.tsx) at 2x DPI. Omitted (not
    // "") when unset in Sanity -- see the ToolEntry field comment.
    screenshot: doc.screenshot ? sanityImageUrl(doc.screenshot, 1200) : undefined,
    // 96px comfortably covers both render sizes (a ~36px badge and a ~20px
    // inline mark) at 2x DPI, same "comfortably wider, not exact" approach
    // as screenshot above.
    icon: doc.icon ? sanityImageUrl(doc.icon, 96) : undefined,
    components: doc.components && doc.components.length > 0 ? doc.components : undefined,
    liveUrl: doc.live ? `/${doc.mount}/` : undefined,
    tagline: doc.tagline || undefined,
    category: (doc.category as ToolCategory) || undefined,
    features: doc.features && doc.features.length > 0 ? doc.features : undefined,
    quickstart: doc.quickstart || undefined,
    video: doc.video || undefined,
    videoVertical: doc.videoVertical || undefined,
    poster: doc.poster ? sanityImageUrl(doc.poster, 1600) : undefined,
    gallery:
      doc.gallery && doc.gallery.length > 0
        ? doc.gallery.map((img) => ({
            src: sanityImageUrl(img, 1600),
            alt: img.alt || `${doc.label} screenshot`,
            caption: img.caption,
          }))
        : undefined,
    caseStudyUrl: doc.caseStudyUrl || undefined,
    license: doc.license || undefined,
  };
}

/**
 * Called from BOTH src/app/page.tsx (the landing-page cards) and
 * next.config.ts (the multi-zone rewrites) -- same data, same fallback
 * behavior, one function. Never throws: any failure (Sanity unconfigured,
 * network error, empty result set) resolves to FALLBACK_TOOLS instead, so
 * neither call site needs its own try/catch.
 */
export async function getTools(): Promise<ToolEntry[]> {
  const source = (await getSourceTools()).filter((t) => isRoutableMount(t.mount));
  const known = new Set(source.map((t) => t.mount));
  // Visibility: every published, visible Sanity doc, plus every tool in the
  // curated local list (src/content/tools.json) -- including tools whose only
  // Sanity doc is a hidden crawler suggestion. A local entry marked hidden
  // keeps a tool off the site either way (hermes-chat, withdrawn).
  const extra = Object.entries(LOCAL)
    .filter(([mount, local]) => !known.has(mount) && isRoutableMount(mount) && !local.hidden)
    .map(([mount, local]) => fromLocalOnly(mount, local));
  return [...source.map(mergeContent), ...extra].filter((t) => !LOCAL[t.mount]?.hidden).map(typeset);
}

/** Card and page copy is typed in plain text: a spaced double hyphen reads as
 *  a dash, so show it as one. The stored text is left as written. */
const dash = (text: string | undefined) => text?.replace(/ -- /g, " \u2013 ");
function typeset(tool: ToolEntry): ToolEntry {
  return { ...tool, description: dash(tool.description) ?? "", tagline: dash(tool.tagline), open: openRoute(tool) };
}

/** The routing view for next.config.ts: every Sanity (or FALLBACK_TOOLS)
 *  tool, with local content filling only its empty pagesUrl / repoUrl /
 *  off-hub liveUrl, plus every visible local-only tool -- so every listed tool
 *  gets /<mount>/ (see src/lib/routes.ts). Only Sanity can make a tool live
 *  (a proxied app); local content can add a Pages site or a redirect. */
export async function getRoutingTools(): Promise<RoutableTool[]> {
  return routingTools(await getSourceTools(), LOCAL);
}

async function getSourceTools(): Promise<ToolEntry[]> {
  if (!sanityConfigured || !sanityClient) return FALLBACK_TOOLS;
  try {
    const docs = await sanityClient.fetch<SanityToolDoc[]>(
      allToolsQuery,
      {},
      { next: { revalidate: 300 } },
    );
    if (!docs || docs.length === 0) return FALLBACK_TOOLS;
    return docs.map(fromSanityDoc);
  } catch {
    return FALLBACK_TOOLS;
  }
}

/** Every tool with a page: every listed tool has one. */
export async function getToolPages(): Promise<ToolEntry[]> {
  return getTools();
}

export async function getTool(mount: string): Promise<ToolEntry | undefined> {
  return (await getToolPages()).find((t) => t.mount === mount);
}
