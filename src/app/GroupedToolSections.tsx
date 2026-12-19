import Image from "next/image";
import Link from "next/link";
import type { ToolEntry } from "@/lib/tools";
import ToolLogo from "@/components/ToolLogo";
import StatusBadge from "@/components/StatusBadge";

export const toolPageHref = (tool: ToolEntry) => `/t/${tool.mount}/`;

/** The card's one-line pitch: the tagline when there is one, else the description. */
const pitch = (tool: ToolEntry) => tool.tagline || tool.description;
/** Text ToolFilter matches against: name, pitch, group and status words. */
const filterText = (tool: ToolEntry) =>
  [tool.label, pitch(tool), tool.category === "pantheon" ? "pantheon agent" : tool.category, tool.status, tool.liveUrl ? "live app" : ""]
    .join(" ")
    .toLowerCase();

function SourceLink({ tool }: { tool: ToolEntry }) {
  if (!tool.repoUrl) return null;
  return (
    <a
      href={tool.repoUrl}
      aria-label={`${tool.label} source on GitHub`}
      className="card-raise inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm text-muted transition-colors hover:text-foreground"
    >
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden fill="currentColor">
        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
      </svg>
      Source
    </a>
  );
}

/** Large card for a live app: real screenshot, name, pitch, and two actions --
 *  open the app (proxied /<mount>/) or read its page (the whole card). */
function LiveCard({ tool, index, wide = false }: { tool: ToolEntry; index: number; wide?: boolean }) {
  return (
    <article
      data-reveal
      data-tool={filterText(tool)}
      style={{ "--reveal-i": index % 2 } as React.CSSProperties}
      className={`${wide ? "sm:col-span-2 sm:flex-row " : ""}group relative flex flex-col overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-[var(--shadow-card)] transition-[border-color,transform] duration-[var(--dur-base)] ease-[var(--ease-out)] hover:border-border-strong motion-safe:hover:-translate-y-0.5`}
    >
      <div
        className={`relative aspect-[2/1] w-full overflow-hidden border-b border-border bg-surface-2 sm:aspect-[16/10] ${wide ? "sm:w-1/2 sm:shrink-0 sm:border-b-0 sm:border-r" : ""}`}
      >
        {tool.screenshot ? (
          <Image
            src={tool.screenshot}
            alt=""
            fill
            sizes="(min-width: 1024px) 560px, (min-width: 640px) 50vw, 100vw"
            className="object-cover object-top transition-transform duration-[var(--dur-slow)] ease-[var(--ease-out)] motion-safe:group-hover:scale-[1.02] dark:brightness-[0.85]"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <ToolLogo tool={tool} size={64} />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center gap-3">
          <ToolLogo tool={tool} size={32} />
          <h3 className="text-lg font-semibold tracking-tight text-foreground">
            <Link href={toolPageHref(tool)} className="card-link rounded-sm">
              {tool.label}
            </Link>
          </h3>
          <StatusBadge tool={tool} className="ml-auto" />
        </div>
        <p className="text-sm leading-relaxed text-muted [overflow-wrap:anywhere]">{pitch(tool)}</p>
        <div className="mt-auto flex items-center gap-2 pt-1">
          <a
            href={tool.liveUrl}
            aria-label={`Open ${tool.label}`}
            className="card-raise inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-md)] bg-accent px-4 text-sm font-semibold text-on-accent transition-[filter,transform] duration-[var(--dur-fast)] hover:brightness-110 active:scale-[0.98]"
          >
            Open app <span aria-hidden>↗</span>
          </a>
          <SourceLink tool={tool} />
        </div>
      </div>
    </article>
  );
}

/** Compact card for everything that isn't a live app: mark, name, status,
 *  pitch; the whole card opens the tool page, Source stays one click away. */
function CompactCard({ tool, index }: { tool: ToolEntry; index: number }) {
  return (
    <article data-reveal data-tool={filterText(tool)} style={{ "--reveal-i": index % 3 } as React.CSSProperties} className="group relative flex flex-col gap-3 rounded-[var(--radius-lg)] border border-border bg-surface p-5 transition-[border-color,transform] duration-[var(--dur-base)] ease-[var(--ease-out)] hover:border-border-strong motion-safe:hover:-translate-y-0.5">
      <div className="flex items-center gap-3">
        <ToolLogo tool={tool} size={36} />
        <h3 className="text-base font-semibold tracking-tight text-foreground">
          <Link href={toolPageHref(tool)} className="card-link rounded-sm">
            {tool.label}
          </Link>
        </h3>
      </div>
      <p className="text-sm leading-relaxed text-muted [overflow-wrap:anywhere]">{pitch(tool)}</p>
      <div className="mt-auto flex items-center justify-between gap-2">
        <StatusBadge tool={tool} />
        <SourceLink tool={tool} />
      </div>
    </article>
  );
}

/** Full-width lead card for a family umbrella (Pantheon): it isn't a tool you
 *  run, so it gets the family's story and its own page, not a status. */
export function UmbrellaCard({ tool, members }: { tool: ToolEntry; members: ToolEntry[] }) {
  return (
    <article data-tool-lead={`${tool.label} ${tool.tagline ?? ""} ${tool.description} pantheon agent`.toLowerCase()} className="group relative col-span-full flex flex-col gap-4 overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface p-6 transition-[border-color] duration-[var(--dur-base)] hover:border-border-strong sm:flex-row sm:items-center sm:gap-8">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_120%_at_0%_0%,color-mix(in_srgb,var(--accent)_10%,transparent),transparent_70%)]" />
      <div className="relative flex items-center gap-4 sm:w-64 sm:shrink-0">
        <ToolLogo tool={tool} size={48} />
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-foreground">
            <Link href={toolPageHref(tool)} className="card-link rounded-sm">
              {tool.label}
            </Link>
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
          <section key={group.id} id={group.id} data-tool-group aria-labelledby={`${group.id}-heading`} className="scroll-mt-24 pt-14 first:pt-0">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
              <h2 id={`${group.id}-heading`} className="text-2xl font-semibold tracking-tight text-foreground">
                {group.title} <span className="ml-1 align-middle font-mono text-sm font-normal text-muted">{group.tools.length}</span>
              </h2>
              {group.intro ? <div className="max-w-xl text-sm text-muted">{group.intro}</div> : null}
            </div>
            <div
              className={
                group.variant === "live"
                  ? "grid grid-cols-1 gap-5 sm:grid-cols-2"
                  : "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
              }
            >
              {group.lead}
              {group.tools.map((tool, i) =>
                group.variant === "live" ? (
                  // An odd last live card spans the row instead of leaving an empty cell.
                  <LiveCard key={tool.mount} tool={tool} index={i} wide={group.tools.length % 2 === 1 && i === group.tools.length - 1} />
                ) : (
                  <CompactCard key={tool.mount} tool={tool} index={i} />
                ),
              )}
            </div>
          </section>
        );
      })}
    </>
  );
}
