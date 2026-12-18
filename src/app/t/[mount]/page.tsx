import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTool, getToolPages, type ToolEntry } from "@/lib/tools";
import { siteConfig } from "@/lib/site-config";
import ToolLogo from "@/components/ToolLogo";
import StatusBadge from "@/components/StatusBadge";
import ToolMedia from "@/components/ToolMedia";
import CopyCommand from "@/components/CopyCommand";
import BeforeAfter from "@/components/BeforeAfter";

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
      images: [{ url: image, alt: `${tool.label} screenshot` }],
      ...(tool.video ? { videos: [{ url: abs(tool.video)! }] } : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

function jsonLd(tool: ToolEntry) {
  const url = pageUrl(tool);
  const app: Record<string, unknown> = {
    "@type": "SoftwareApplication",
    "@id": `${url}#software`,
    name: tool.label,
    description: tool.description || summary(tool),
    url,
    applicationCategory: "DeveloperApplication",
    operatingSystem: tool.live ? "Web browser" : "Linux, macOS, Windows",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    author: { "@type": "Person", name: siteConfig.ownerName, url: siteConfig.ownerUrl || undefined },
    image: abs(tool.poster || tool.screenshot),
    screenshot: tool.gallery?.map((g) => abs(g.src)),
    license: tool.license ? `https://spdx.org/licenses/${tool.license}.html` : undefined,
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
      <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent-text">{kicker}</p>
      <h2 id={id} className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
        {children}
      </h2>
    </div>
  );
}

function PrimaryActions({ tool }: { tool: ToolEntry }) {
  const btn = "inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-md)] px-4 text-sm font-semibold transition-[filter,transform,border-color] duration-[var(--dur-fast)] active:scale-[0.98]";
  const primary = `${btn} bg-accent text-on-accent hover:brightness-110`;
  const secondary = `${btn} border border-border-strong text-foreground hover:border-foreground`;
  return (
    <div className="flex flex-wrap items-center gap-3">
      {tool.live ? (
        <a href={`/${tool.mount}/`} className={primary}>
          Open {tool.label} <span aria-hidden>↗</span>
        </a>
      ) : tool.pagesUrl ? (
        <a href={tool.pagesUrl} className={primary}>
          Visit the {tool.label} site <span aria-hidden>↗</span>
        </a>
      ) : null}
      {tool.repoUrl ? (
        <a href={tool.repoUrl} className={tool.live || tool.pagesUrl ? secondary : primary}>
          Source on GitHub
        </a>
      ) : null}
      {tool.caseStudyUrl ? (
        <a href={tool.caseStudyUrl} className={secondary}>
          Case study
        </a>
      ) : null}
    </div>
  );
}

function Metric({ label, before, after, better, note }: { label: string; before: number; after: number; better: "lower" | "higher"; note?: string }) {
  const improved = better === "lower" ? after < before : after > before;
  return (
    <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-2 flex items-baseline gap-2 font-mono">
        <span className="text-base text-muted line-through decoration-border-strong">{before}</span>
        <span aria-hidden className="text-muted">→</span>
        <span className="sr-only">to</span>
        <span className={`text-2xl font-semibold ${improved ? "text-foreground" : "text-muted"}`}>{after}</span>
      </p>
      <p className="mt-1 text-xs text-muted">{note || (better === "lower" ? "lower is better" : "higher is better")}</p>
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

  const links = [
    tool.live && { label: "Live app", href: `/${tool.mount}/`, note: `tools.mdostal.com/${tool.mount}/` },
    tool.pagesUrl && { label: "Project site", href: tool.pagesUrl, note: tool.pagesUrl.replace(/^https?:\/\//, "") },
    tool.repoUrl && { label: "Source code", href: tool.repoUrl, note: tool.repoUrl.replace(/^https?:\/\//, "") },
    tool.caseStudyUrl && { label: "UI case study", href: tool.caseStudyUrl, note: "Ariadne before/after measurements" },
    tool.prUrl && { label: "Overhaul pull request", href: tool.prUrl, note: tool.prUrl.replace(/^https:\/\/github\.com\//, "") },
  ].filter(Boolean) as { label: string; href: string; note: string }[];

  return (
    <main id="main" className="mx-auto w-full max-w-6xl px-5 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(tool)).replace(/</g, "\\u003c") }} />

      <nav aria-label="Breadcrumb" className="pt-6 text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="inline-flex min-h-11 items-center rounded-sm underline decoration-border-strong underline-offset-4 hover:text-foreground">
              All tools
            </Link>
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
              {tool.license ? (
                <span className="inline-flex items-center rounded-full border border-border px-2.5 py-0.5 font-mono text-xs text-muted">{tool.license}</span>
              ) : null}
            </div>
          </div>
          <h1 className="mt-5 text-4xl font-bold tracking-[-0.03em] text-foreground sm:text-5xl">{tool.label}</h1>
          {tool.tagline ? <p className="mt-3 text-xl leading-snug text-foreground/90">{tool.tagline}</p> : null}
          {tool.description ? <p className="mt-4 max-w-prose leading-relaxed text-muted">{tool.description}</p> : null}
          <div className="mt-7">
            <PrimaryActions tool={tool} />
          </div>
        </div>
        <ToolMedia tool={tool} />
      </header>

      {tool.features && tool.features.length > 0 && (
        <section aria-labelledby="features" className="border-t border-border py-14">
          <SectionHeading id="features" kicker="What it does">
            Features
          </SectionHeading>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tool.features.map((f, i) => (
              <li key={f.title} className="rounded-[var(--radius-lg)] border border-border bg-surface p-5">
                <span aria-hidden className="font-mono text-xs text-accent-text">{String(i + 1).padStart(2, "0")}</span>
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
                <a href={c.href} className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-medium text-foreground transition-colors hover:border-accent hover:text-accent-text">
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
          <ol className="grid max-w-3xl gap-5">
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

      {(tool.beforeAfter || (tool.highlights && tool.highlights.length > 0)) && (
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
                <ul className="grid gap-3">
                  {tool.highlights.map((h) => (
                    <li key={h.title} className="rounded-[var(--radius-md)] border border-border bg-surface p-4">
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
              )}
            </div>
          </div>
        </section>
      )}

      {tool.gallery && tool.gallery.length > 0 && (
        <section aria-labelledby="gallery" className="border-t border-border py-14">
          <SectionHeading id="gallery" kicker="Screens">
            Gallery
          </SectionHeading>
          <ul className="grid gap-4 sm:grid-cols-2">
            {tool.gallery.map((g) => (
              <li key={g.src}>
                <figure className="m-0">
                  <div
                    className="relative overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface-2"
                    style={{ aspectRatio: g.width && g.height ? `${g.width} / ${g.height}` : "16 / 10" }}
                  >
                    <Image src={g.src} alt={g.alt} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover object-top" />
                  </div>
                  {g.caption ? <figcaption className="mt-2 text-sm text-muted">{g.caption}</figcaption> : null}
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}

      {links.length > 0 && (
        <section aria-labelledby="links" className="border-t border-border py-14">
          <SectionHeading id="links" kicker="Go further">
            Links
          </SectionHeading>
          <ul className="grid gap-3 sm:grid-cols-2">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="group flex min-h-11 items-center justify-between gap-4 rounded-[var(--radius-md)] border border-border bg-surface px-4 py-3 transition-colors hover:border-border-strong">
                  <span>
                    <span className="block font-medium text-foreground">{l.label}</span>
                    <span className="block break-all text-sm text-muted">{l.note}</span>
                  </span>
                  <span aria-hidden className="text-muted transition-transform duration-[var(--dur-base)] motion-safe:group-hover:translate-x-0.5">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-label="More tools" className="grid gap-3 border-t border-border py-10 sm:grid-cols-3">
        <Link href={`/t/${prev.mount}/`} className="flex min-h-11 flex-col rounded-[var(--radius-md)] border border-border px-4 py-3 transition-colors hover:border-border-strong">
          <span className="text-xs text-muted">← Previous tool</span>
          <span className="font-medium text-foreground">{prev.label}</span>
        </Link>
        <Link href="/" className="flex min-h-11 items-center justify-center rounded-[var(--radius-md)] border border-border px-4 py-3 font-medium text-foreground transition-colors hover:border-border-strong">
          All tools
        </Link>
        <Link href={`/t/${next.mount}/`} className="flex min-h-11 flex-col items-end rounded-[var(--radius-md)] border border-border px-4 py-3 text-right transition-colors hover:border-border-strong">
          <span className="text-xs text-muted">Next tool →</span>
          <span className="font-medium text-foreground">{next.label}</span>
        </Link>
      </nav>
    </main>
  );
}
