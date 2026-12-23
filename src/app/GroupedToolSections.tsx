import Image from "next/image";
import type { ToolEntry } from "@/lib/tools";
import ToolLogo from "@/components/ToolLogo";
import StatusBadge, { toolStatus } from "@/components/StatusBadge";
import { openLabel } from "@/components/OpenLabel";

export const toolPageHref = (tool: ToolEntry) => `/t/${tool.mount}/`;

/** The card's one-line pitch: the tagline when there is one, else the description. */
const pitch = (tool: ToolEntry) => tool.tagline || tool.description;
/** Text ToolFilter matches against: name, pitch, group and status words. */
const filterText = (tool: ToolEntry) =>
  [tool.label, pitch(tool), tool.category === "pantheon" ? "pantheon agent" : tool.category, tool.status, toolStatus(tool).label, tool.liveUrl ? "live app" : ""]
    .join(" ")
    .toLowerCase();

/** Every card says the same two things: About (the hub's page, /t/<mount>/)
 *  and Open (/<mount>/, labelled for what it opens; see src/lib/routes.ts). */
const textLink = "card-raise inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium";

function AboutLink({ tool }: { tool: ToolEntry }) {
  return (
    <a href={toolPageHref(tool)} className={`${textLink} text-foreground`}>
      <span className="mk-link-thread">About</span>
      <span className="sr-only"> {tool.label}</span>
    </a>
  );
}

function OpenLink({ tool }: { tool: ToolEntry }) {
  const label = openLabel(tool.open?.kind);
  if (!label || !tool.open) return null;
  return (
    <a href={tool.open.open} className={`${textLink} gap-1 text-accent-text`}>
      <span className="mk-link-thread">{label}</span>
      <span className="sr-only"> {tool.label}</span>
      <span aria-hidden>↗</span>
    </a>
  );
}

function SourceLink({ tool, iconOnly = false }: { tool: ToolEntry; iconOnly?: boolean }) {
  // Open already goes to the repo for a source-only tool: no second link there.
  if (!tool.repoUrl || tool.open?.kind === "repo") return null;
  return (
    <a
      href={tool.repoUrl}
      aria-label={`${tool.label} source on GitHub`}
      title={iconOnly ? "Source on GitHub" : undefined}
      className={`card-raise inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm text-muted transition-colors hover:text-foreground ${iconOnly ? "min-w-11 justify-center" : "px-2"}`}
    >
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden fill="currentColor">
        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
      </svg>
      {iconOnly ? null : "Source"}
    </a>
  );
}

/** Column spans for the live-app grid (6 columns from 1024px): rows of two
 *  (span 3) first, then rows of three (span 2), so no row ends in an empty
 *  cell and no card has to stretch across the page. */
export function liveSpans(n: number): number[] {
  if (n <= 1) return [6];
  const twos = n % 3 === 0 ? 0 : n % 3 === 1 ? 2 : 1; // rows of two
  return Array.from({ length: n }, (_, i) => (i < twos * 2 ? 3 : 2));
}
const SPAN: Record<number, string> = { 2: "lg:col-span-2", 3: "lg:col-span-3", 6: "lg:col-span-6" };

/** Large card for a live app: real screenshot, name, pitch, and the actions --
 *  Open app (/<mount>/), About (its page; the whole card too) and Source. */
function LiveCard({ tool, index, span, last }: { tool: ToolEntry; index: number; span: number; last: boolean }) {
  return (
    <article
      data-reveal
      data-tool={filterText(tool)}
      style={{ "--reveal-i": index % 3 } as React.CSSProperties}
      className={`${SPAN[span] ?? ""} ${last ? "sm:max-lg:col-span-2" : ""} mk-thread-edge group relative flex flex-col overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-[var(--shadow-card)] transition-[border-color] duration-[var(--dur-base)] ease-[var(--ease-out)] hover:border-border-strong`}
    >
      <div className={`relative aspect-[2/1] w-full overflow-hidden border-b border-border bg-surface-2 ${span === 2 ? "lg:aspect-[16/10]" : ""}`}>
        {tool.screenshot ? (
          <Image
            src={tool.screenshot}
            alt=""
            fill
            sizes={span === 2 ? "(min-width: 1024px) 370px, (min-width: 640px) 50vw, 100vw" : "(min-width: 1024px) 560px, (min-width: 640px) 50vw, 100vw"}
            className="object-cover object-top dark:brightness-[0.85]"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <ToolLogo tool={tool} size={64} />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <ToolLogo tool={tool} size={32} />
          <h3 className="text-lg font-semibold tracking-tight text-foreground">
            <a href={toolPageHref(tool)} data-mk-morph suppressHydrationWarning className="card-link rounded-sm">
              {tool.label}
            </a>
          </h3>
        </div>
        <p className="text-[0.9375rem] leading-relaxed text-muted [overflow-wrap:anywhere]">{pitch(tool)}</p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
          <a
            href={tool.open?.open ?? tool.liveUrl}
            className="mk-bounce card-raise inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-md)] bg-accent px-4 text-sm font-semibold text-on-accent transition-[filter] duration-[var(--dur-fast)] hover:brightness-110"
          >
            Open app<span className="sr-only"> {tool.label}</span> <span aria-hidden>↗</span>
          </a>
          <AboutLink tool={tool} />
          <SourceLink tool={tool} />
        </div>
      </div>
    </article>
  );
}

/** Compact card for everything that isn't a live app: a screenshot strip
 *  (from 640px), mark, name, pitch and what you can do with it; the whole
 *  card opens the tool page; About, Open and Source sit along the bottom. */
function CompactCard({ tool, index }: { tool: ToolEntry; index: number }) {
  const shot = tool.screenshot || tool.poster;
  return (
    <article
      data-reveal
      data-tool={filterText(tool)}
      style={{ "--reveal-i": index % 3 } as React.CSSProperties}
      className="mk-thread-edge group relative flex flex-col overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface transition-[border-color] duration-[var(--dur-base)] ease-[var(--ease-out)] hover:border-border-strong"
    >
      {shot ? (
        <div className="relative hidden aspect-[3/1] w-full overflow-hidden border-b border-border bg-surface-2 sm:block">
          <Image src={shot} alt="" fill sizes="(min-width: 1024px) 360px, 50vw" className="object-cover object-top dark:brightness-[0.85]" />
        </div>
      ) : null}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center gap-3">
          <ToolLogo tool={tool} size={36} />
          <h3 className="text-base font-semibold tracking-tight text-foreground">
            <a href={toolPageHref(tool)} data-mk-morph suppressHydrationWarning className="card-link rounded-sm">
              {tool.label}
            </a>
          </h3>
        </div>
        <p className="text-[0.9375rem] leading-relaxed text-muted [overflow-wrap:anywhere]">{pitch(tool)}</p>
        <div className="mt-auto flex flex-col items-start gap-2">
          <StatusBadge tool={tool} />
          <div className="-mx-2 flex w-[calc(100%+1rem)] flex-wrap items-center gap-x-1">
            <AboutLink tool={tool} />
            <OpenLink tool={tool} />
            <span className="ml-auto">
              <SourceLink tool={tool} iconOnly />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

/** Full-width lead card for a family umbrella (Pantheon): it isn't a tool you
 *  run, so it gets the family's story and its own page, not a status. */
export function UmbrellaCard({ tool, members }: { tool: ToolEntry; members: ToolEntry[] }) {
  return (
    <article data-tool-lead={`${tool.label} ${tool.tagline ?? ""} ${tool.description} pantheon agent`.toLowerCase()} className="mk-thread-edge group relative col-span-full flex flex-col gap-4 overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface p-6 transition-[border-color] duration-[var(--dur-base)] hover:border-border-strong sm:flex-row sm:items-center sm:gap-8">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_120%_at_0%_0%,color-mix(in_srgb,var(--accent)_10%,transparent),transparent_70%)]" />
      <div className="relative flex items-center gap-4 sm:w-64 sm:shrink-0">
        <ToolLogo tool={tool} size={48} />
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-foreground">
            <a href={toolPageHref(tool)} data-mk-morph suppressHydrationWarning className="card-link rounded-sm">
              {tool.label}
            </a>
          </h3>
          <p className="text-sm text-muted">{members.length} tools in the family</p>
        </div>
      </div>
      <p className="relative text-sm leading-relaxed text-muted [overflow-wrap:anywhere]">{tool.description || tool.tagline}</p>
      <span aria-hidden className="relative shrink-0 text-sm font-medium text-accent-text">
        About Pantheon →
      </span>
    </article>
  );
}

export interface ToolGroup {
  /** Section id + heading. What the groups are is the caller's decision
   *  (src/app/page.tsx); this component only lays them out. */
  id: string;
  title: string;
  intro?: React.ReactNode;
  /** Optional full-width element placed first in the grid (the Pantheon umbrella). */
  lead?: React.ReactNode;
  /** "live" = big screenshot cards, "compact" = dense mark-and-pitch cards. */
  variant: "live" | "compact";
  tools: ToolEntry[];
}

/**
 * Renders an ordered list of tool groups, each a labelled section with its
 * own grid. A group with zero tools renders nothing at all -- no heading, no
 * empty grid. Every card links to that tool's own page (/t/<mount>/).
 */
export default function GroupedToolSections({ groups }: { groups: ToolGroup[] }) {
  return (
    <>
      {groups.map((group) => {
        if (group.tools.length === 0) return null;
        return (
          <section key={group.id} id={group.id} data-tool-group aria-labelledby={`${group.id}-heading`} className="scroll-mt-20 pt-12 first:pt-0">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
              <h2 id={`${group.id}-heading`} className="text-2xl font-semibold tracking-tight text-foreground">
                {group.title} <span className="ml-1 align-middle font-mono text-sm font-normal text-muted">{group.tools.length}</span>
              </h2>
              {group.intro ? <div className="max-w-xl text-sm text-muted">{group.intro}</div> : null}
            </div>
            <div
              className={
                group.variant === "live"
                  ? "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-6"
                  : "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
              }
            >
              {group.lead}
              {group.variant === "live"
                ? (() => {
                    const spans = liveSpans(group.tools.length);
                    return group.tools.map((tool, i) => (
                      // On a 2-column tablet an odd last card spans the row instead of leaving an empty cell.
                      <LiveCard key={tool.mount} tool={tool} index={i} span={spans[i]} last={group.tools.length % 2 === 1 && i === group.tools.length - 1} />
                    ));
                  })()
                : group.tools.map((tool, i) => <CompactCard key={tool.mount} tool={tool} index={i} />)}
            </div>
          </section>
        );
      })}
    </>
  );
}
