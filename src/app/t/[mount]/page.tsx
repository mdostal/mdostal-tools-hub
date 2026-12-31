import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTool, getToolPages, type ToolEntry } from "@/lib/tools";
import { siteConfig } from "@/lib/site-config";
import ToolLogo from "@/components/ToolLogo";
import StatusBadge from "@/components/StatusBadge";
import ToolMedia from "@/components/ToolMedia";
import CopyCommand from "@/components/CopyCommand";
import BeforeAfter from "@/components/BeforeAfter";
import GalleryViewer from "@/components/GalleryViewer";
import SectionSpy from "@/components/SectionSpy";
import { openLabel } from "@/components/OpenLabel";

/**
 * One page per tool at /t/<mount>/ -- a path no proxied mount can take
 * ("t" is in RESERVED_MOUNTS, and next.config.ts's rewrites only ever claim
 * /<mount> and /<mount>/:path*). Statically generated for every known tool,
 * re-validated every 5 minutes like the landing page; a tool published in
 * Sanity after the build renders on first request (dynamicParams).
 */
export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getToolPages()).map((t) => ({ mount: t.mount }));
}

type Props = { params: Promise<{ mount: string }> };

const abs = (src?: string) => (!src ? undefined : src.startsWith("http") ? src : `${siteConfig.siteUrl}${src}`);
const pageUrl = (tool: ToolEntry) => `${siteConfig.siteUrl}/t/${tool.mount}/`;
const summary = (tool: ToolEntry) => tool.tagline || tool.description;
/** True when the description only restates the tagline (most of its words are the tagline's). */
const restates = (tool: ToolEntry) => {
  const words = (t?: string) => new Set((t || "").toLowerCase().match(/[a-z0-9]+/g) || []);
  const tag = words(tool.tagline);
  const desc = words(tool.description);
  if (!tag.size || !desc.size) return false;
  return [...desc].filter((w) => tag.has(w)).length / desc.size >= 0.7;
};
/** The SPDX id at the start of the license string ("MIT (framework code only ...)" -> "MIT"); none for UNLICENSED. */
const spdx = (tool: ToolEntry) => {
  const id = tool.license?.match(/^[A-Za-z0-9.+-]+/)?.[0];
  return id && id !== "UNLICENSED" ? id : undefined;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = await getTool((await params).mount);
  if (!tool) return { title: `Tool not found | ${siteConfig.siteName}` };
  const title = `${tool.label}: ${summary(tool)}`.slice(0, 90);
  const description = (tool.description || summary(tool)).slice(0, 200);
  const image = abs(tool.poster || tool.screenshot) || `${siteConfig.siteUrl}/og-image.png`;
  return {
    title: `${tool.label} | ${siteConfig.siteName}`,
    description,
    alternates: { canonical: pageUrl(tool) },
    openGraph: {
      title,
      description,
      url: pageUrl(tool),
      siteName: siteConfig.pageTitle,
      type: "website",
      images: [{ url: image, alt: (!tool.poster && tool.screenshotAlt) || `${tool.label} screenshot` }],
      ...(tool.video ? { videos: [{ url: abs(tool.video)! }] } : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

function jsonLd(tool: ToolEntry) {
  const url = pageUrl(tool);
  // url: what /<mount>/ opens (the app, its site or its repo); this page is its About.
  const opens = tool.open && tool.open.kind !== "about" ? `${siteConfig.siteUrl}${tool.open.open}` : url;
  const app: Record<string, unknown> = {
    "@type": "SoftwareApplication",
    "@id": `${url}#software`,
    name: tool.label,
    description: tool.description || summary(tool),
    url: opens,
    mainEntityOfPage: url,
    applicationCategory: "DeveloperApplication",
    operatingSystem: tool.liveUrl ? "Web browser" : "Linux, macOS, Windows",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    author: { "@type": "Person", name: siteConfig.ownerName, url: siteConfig.ownerUrl || undefined },
    image: abs(tool.poster || tool.screenshot),
    screenshot: tool.gallery?.map((g) => abs(g.src)),
    license: spdx(tool) ? `https://spdx.org/licenses/${spdx(tool)}.html` : undefined,
    sameAs: [tool.repoUrl, tool.pagesUrl].filter(Boolean),
    featureList: tool.features?.map((f) => f.title),
  };
  if (tool.video) {
    app.video = {
      "@type": "VideoObject",
      name: `${tool.label} demo`,
      description: summary(tool),
      contentUrl: abs(tool.video),
      thumbnailUrl: abs(tool.poster || tool.screenshot),
    };
  }
  return {
    "@context": "https://schema.org",
    "@graph": [
      app,
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Tools", item: `${siteConfig.siteUrl}/` },
          { "@type": "ListItem", position: 2, name: tool.label, item: url },
        ],
      },
    ],
  };
}

function SectionHeading({ id, kicker, children }: { id: string; kicker: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <p className="font-mono text-[0.8125rem] uppercase tracking-[0.14em] text-accent-text">{kicker}</p>
      <h2 id={id} className="mt-1 scroll-mt-10 text-2xl font-semibold tracking-tight text-foreground">
        {children}
      </h2>
    </div>
  );
}

function PrimaryActions({ tool }: { tool: ToolEntry }) {
  // House motion picks: bounce on the solid button, fill sweep with a light press on the outline one.
  const btn = "inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-md)] px-4 text-sm font-semibold";
  const primary = `${btn} mk-bounce bg-accent text-on-accent`;
  const secondary = `${btn} mk-sweep border border-border-strong text-foreground`;
  // Open is always /<mount>/ (this page is the About, /t/<mount>/), labelled
  // for what it opens: the app, the Pages site, or the repo (src/lib/routes.ts).
  const kind = tool.open?.kind;
  const label = openLabel(kind);
  return (
    <div className="flex flex-wrap items-center gap-3">
      {label && tool.open ? (
        <a href={tool.open.open} className={primary}>
          {label}
          <span className="sr-only"> {tool.label}</span> <span aria-hidden>↗</span>
        </a>
      ) : null}
      {tool.repoUrl && kind !== "repo" ? (
        <a href={tool.repoUrl} className={label ? secondary : primary}>
          Source on GitHub
        </a>
      ) : null}
      {kind === "app" && tool.pagesUrl ? (
        <a href={tool.pagesUrl} className="mk-link-thread inline-flex min-h-11 items-center px-1 text-sm font-medium text-foreground">
          Project site <span aria-hidden className="ml-1">↗</span>
        </a>
      ) : null}
    </div>
  );
}

/** Split gallery shots into balanced rows: about 3 landscape-widths per row,
 *  each shot placed by where its middle falls, so rows come out even
 *  (5 shots -> 2 + 3, landscape + phone -> one row). */
function galleryRows(gallery: NonNullable<ToolEntry["gallery"]>) {
  const items = gallery.map((g) => {
    const w = g.width || 1600;
    const h = g.height || 1000;
    return { ...g, w, h, ratio: w / h };
  });
  const total = items.reduce((a, g) => a + g.ratio, 0);
  const count = Math.max(1, Math.round(total / 3.2));
  const target = total / count;
  const rows: (typeof items)[] = Array.from({ length: count }, () => []);
  let seen = 0;
  for (const g of items) {
    rows[Math.min(count - 1, Math.floor((seen + g.ratio / 2) / target))].push(g);
    seen += g.ratio;
  }
  return rows.filter((row) => row.length > 0);
}

function Metric({ label, before, after, better, note }: { label: string; before: number; after: number; better: "lower" | "higher"; note?: string }) {
  const improved = better === "lower" ? after < before : after > before;
  return (
    <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-4">
      <p className="text-[0.8125rem] font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-2 flex items-baseline gap-2 font-mono">
        <span className="text-base text-muted line-through decoration-border-strong">{before}</span>
        <span aria-hidden className="text-muted">→</span>
        <span className="sr-only">to</span>
        <span className={`text-2xl font-semibold ${improved ? "text-foreground" : "text-muted"}`}>{after}</span>
      </p>
      {/* Say which way it went in words: an arrow and a bigger number read as a win even when the number got worse. */}
      <p className="mt-1 text-[0.8125rem] text-muted">
        <span className="font-medium text-foreground">{after === before ? "Unchanged" : improved ? "Better" : "Worse"}</span>
        {", "}
        {note || (better === "lower" ? "lower is better" : "higher is better")}
      </p>
    </div>
  );
}

export default async function ToolPage({ params }: Props) {
  const { mount } = await params;
  const all = await getToolPages();
  const index = all.findIndex((t) => t.mount === mount);
  if (index < 0) notFound();
  const tool = all[index];
  const prev = all[(index - 1 + all.length) % all.length];
  const next = all[(index + 1) % all.length];
  const m = tool.metrics;
  const pages = new Set(all.map((t) => t.mount));

  // Links about the UI overhaul live at the end of its section; the live app,
  // project site and source are the hero's actions (no second list of them).
  const overhaulLinks = [
    tool.caseStudyUrl && { label: "Read the UI case study", href: tool.caseStudyUrl },
    tool.prUrl && { label: "See the overhaul pull request", href: tool.prUrl },
  ].filter(Boolean) as { label: string; href: string }[];
  const hasOverhaul = Boolean(tool.beforeAfter || tool.highlights?.length || m?.length || overhaulLinks.length);

  // "On this page": one chip per section the page actually has.
  const sections = [
    tool.features?.length && { id: "features", label: "Features" },
    tool.components?.length && { id: "inside", label: "Inside" },
    (tool.quickstart?.install || tool.quickstart?.firstRun) && { id: "quickstart", label: "Quickstart" },
    tool.gallery?.length && { id: "gallery", label: "Gallery" },
    hasOverhaul && { id: "overhaul", label: "Before and after" },
  ].filter(Boolean) as { id: string; label: string }[];

  return (
    <main id="main" className="mx-auto w-full max-w-6xl px-5 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(tool)).replace(/</g, "\\u003c") }} />

      <nav aria-label="Breadcrumb" className="pt-6 text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <a href="/" className="inline-flex min-h-11 items-center rounded-sm underline decoration-border-strong underline-offset-4 hover:text-foreground">
              All tools
            </a>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="text-foreground">
            {tool.label}
          </li>
        </ol>
      </nav>

      <header className="grid gap-10 pb-12 pt-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center">
        <div>
          <div className="flex items-center gap-4">
            <ToolLogo tool={tool} size={56} />
            <div className="flex flex-wrap gap-2">
              <StatusBadge tool={tool} />
              {spdx(tool) ? (
                <span title={tool.license} className="inline-flex items-center rounded-full border border-border px-2.5 py-0.5 font-mono text-[0.8125rem] text-muted">
                  {spdx(tool)}
                </span>
              ) : null}
            </div>
          </div>
          {/* The title morph names this heading for the View Transition before React hydrates. */}
          <h1 suppressHydrationWarning className="mt-5 text-4xl font-bold tracking-[-0.03em] text-foreground sm:text-5xl">
            {tool.label}
          </h1>
          {tool.tagline ? <p className="mt-3 text-xl leading-snug text-foreground/90">{tool.tagline}</p> : null}
          {tool.description && !restates(tool) ? <p className="mt-4 max-w-prose leading-relaxed text-muted">{tool.description}</p> : null}
          <div className="mt-7">
            <PrimaryActions tool={tool} />
            {!tool.repoUrl && !tool.pagesUrl ? (
              <p className="mt-4 max-w-prose text-sm text-muted">The source is private for now. The screens here use demo data.</p>
            ) : null}
          </div>
        </div>
        <ToolMedia tool={tool} />
      </header>

      {sections.length > 2 && (
        <nav aria-label="On this page" className="scroll-fade sticky top-14 z-30 -mx-5 overflow-x-auto border-y border-border bg-background/90 px-5 py-2 backdrop-blur-md supports-[backdrop-filter]:bg-background/75 sm:-mx-6 sm:px-6">
          <ul className="flex gap-2 text-sm sm:flex-wrap">
            {sections.map((sct) => (
              <li key={sct.id} className="shrink-0">
                <a
                  href={`#${sct.id}`}
                  className="chip mk-sweep inline-flex min-h-11 items-center rounded-full border border-border px-4 font-medium text-muted hover:text-foreground aria-[current]:border-accent aria-[current]:text-foreground"
                >
                  {sct.label}
                </a>
              </li>
            ))}
          </ul>
          <SectionSpy ids={sections.map((x) => x.id)} />
        </nav>
      )}

      {tool.features && tool.features.length > 0 && (
        <section aria-labelledby="features" className="border-t border-border py-14">
          <SectionHeading id="features" kicker="What it does">
            Features
          </SectionHeading>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tool.features.map((f, i) => (
              <li key={f.title} className="rounded-[var(--radius-lg)] border border-border bg-surface p-5">
                <span aria-hidden className="font-mono text-[0.8125rem] text-accent-text">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-2 font-semibold text-foreground">{f.title}</h3>
                {f.body ? <p className="mt-1.5 text-sm leading-relaxed text-muted">{f.body}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      )}

      {tool.components && tool.components.length > 0 && (
        <section aria-labelledby="inside" className="border-t border-border py-14">
          <SectionHeading id="inside" kicker="Inside">
            {tool.live ? "Components with live demos" : "What it brings together"}
          </SectionHeading>
          <ul className="flex flex-wrap gap-2">
            {tool.components.map((c) => (
              <li key={c.href}>
                <a href={!tool.live && pages.has(c.href.replace(/^\/|\/$/g, "")) ? `/t/${c.href.replace(/^\/|\/$/g, "")}/` : c.href} className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-medium text-foreground transition-colors hover:border-accent hover:text-accent-text">
                  {c.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(tool.quickstart?.install || tool.quickstart?.firstRun) && (
        <section aria-labelledby="quickstart" className="border-t border-border py-14">
          <SectionHeading id="quickstart" kicker="Run it">
            Quickstart
          </SectionHeading>
          <ol className="grid max-w-3xl grid-cols-[minmax(0,1fr)] gap-5">
            {tool.quickstart.install ? (
              <li>
                <p className="mb-2 text-sm font-medium text-foreground">1. Install</p>
                <CopyCommand command={tool.quickstart.install} label="install" />
              </li>
            ) : null}
            {tool.quickstart.firstRun ? (
              <li>
                <p className="mb-2 text-sm font-medium text-foreground">{tool.quickstart.install ? "2." : "1."} First run</p>
                <CopyCommand command={tool.quickstart.firstRun} label="first run" />
              </li>
            ) : null}
          </ol>
        </section>
      )}

      {tool.gallery && tool.gallery.length > 0 && (
        <section aria-labelledby="gallery" className="border-t border-border py-14">
          <SectionHeading id="gallery" kicker="Screens">
            Gallery
          </SectionHeading>
          {/* Justified rows from 640px: items in a row share one height and take
              widths in proportion to their aspect ratio, so phone and desktop
              shots sit side by side with no empty cell. Rows stop at 520px tall. */}
          <div className="flex flex-col gap-6">
            {galleryRows(tool.gallery).map((row, r) => (
              <div
                key={r}
                className="mx-auto flex w-full flex-col gap-6 sm:max-w-[calc(var(--sum)*520px)] sm:flex-row sm:items-start sm:gap-4"
                style={{ "--sum": row.reduce((a, g) => a + g.ratio, 0) } as CSSProperties}
              >
                {row.map((g) => (
                  <figure
                    key={g.src}
                    className={`m-0 min-w-0 sm:mx-0 sm:max-w-none sm:[flex:var(--r)_1_0%] ${g.ratio < 1 ? "mx-auto w-full max-w-[260px]" : ""}`}
                    style={{ "--r": g.ratio } as CSSProperties}
                  >
                    <a
                      href={g.src}
                      data-mk-viewer
                      data-mk-label="View larger"
                      className="mk-door relative block overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface-2"
                      style={{ aspectRatio: `${g.w} / ${g.h}` }}
                    >
                      <Image src={g.src} alt={g.alt} width={g.w} height={g.h} sizes="(min-width: 640px) 60vw, 100vw" className="h-full w-full object-cover object-top" />
                    </a>
                    {g.caption ? <figcaption className="mt-2 text-sm text-muted">{g.caption}</figcaption> : null}
                  </figure>
                ))}
              </div>
            ))}
          </div>
          <GalleryViewer />
        </section>
      )}

      {hasOverhaul && (
        <section aria-labelledby="overhaul" className="border-t border-border py-14">
          <SectionHeading id="overhaul" kicker="Measured with Ariadne">
            Before and after the UI overhaul
          </SectionHeading>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            {tool.beforeAfter ? <BeforeAfter before={tool.beforeAfter.before} after={tool.beforeAfter.after} label={tool.beforeAfter.label} /> : <div />}
            <div className="flex flex-col gap-6">
              {m && m.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {m.map((x) => (
                    <Metric key={x.label} {...x} />
                  ))}
                </div>
              ) : null}
              {tool.highlights && tool.highlights.length > 0 && (
                <details className="group/d rounded-[var(--radius-md)] border border-border bg-surface">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 font-medium text-foreground [&::-webkit-details-marker]:hidden">
                    What changed, in {tool.highlights.length} {tool.highlights.length === 1 ? "point" : "points"}
                    <span aria-hidden className="text-muted group-open/d:rotate-180">⌄</span>
                  </summary>
                  <ul className="grid gap-3 border-t border-border p-4">
                    {tool.highlights.map((h) => (
                      <li key={h.title}>
                        <p className="font-medium text-foreground">{h.title}</p>
                        <p className="mt-1 text-sm text-muted">
                          <span className="font-medium text-foreground/80">Before:</span> {h.before}
                        </p>
                        <p className="mt-0.5 text-sm text-muted">
                          <span className="font-medium text-foreground/80">After:</span> {h.after}
                        </p>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
              {overhaulLinks.length > 0 && (
                <p className="flex flex-wrap gap-x-5 text-sm">
                  {overhaulLinks.map((l) => (
                    <a key={l.href} href={l.href} className="mk-link-thread inline-flex min-h-11 items-center font-medium text-foreground">
                      {l.label} <span aria-hidden className="ml-1">↗</span>
                    </a>
                  ))}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      <nav aria-label="More tools" className="grid gap-3 border-t border-border py-10 sm:grid-cols-2">
        <a href={`/t/${prev.mount}/`} className="mk-thread-edge flex min-h-11 flex-col overflow-hidden rounded-[var(--radius-md)] border border-border px-4 py-3 transition-colors hover:border-border-strong">
          <span className="text-[0.8125rem] text-muted">← Previous tool</span>
          <span className="font-medium text-foreground">{prev.label}</span>
        </a>
        <a href={`/t/${next.mount}/`} className="mk-thread-edge flex min-h-11 flex-col items-end overflow-hidden rounded-[var(--radius-md)] border border-border px-4 py-3 text-right transition-colors hover:border-border-strong">
          <span className="text-[0.8125rem] text-muted">Next tool →</span>
          <span className="font-medium text-foreground">{next.label}</span>
        </a>
      </nav>
    </main>
  );
}
