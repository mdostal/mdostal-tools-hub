import { getTools, type ToolEntry } from "@/lib/tools";
import { siteConfig } from "@/lib/site-config";
import RevealOnScroll from "@/components/RevealOnScroll";
import ToolFilter from "@/components/ToolFilter";
import GroupedToolSections, { UmbrellaCard, type ToolGroup } from "./GroupedToolSections";

export const revalidate = 300;

export default async function Home() {
  const TOOLS = await getTools();
  // Grouping is a caller-side decision (GroupedToolSections has no notion of
  // what a group is). Every filter keeps the source order: Sanity's sortOrder
  // first, then local-only tools by name -- not re-sorted.
  // A family-only umbrella (components, nothing deployed: Pantheon today)
  // leads the Pantheon section as a wide card instead of a tool card.
  const isUmbrella = (t: ToolEntry) => Boolean(t.components) && !t.live && !t.pagesUrl && !t.originUrl;
  const umbrella = TOOLS.find(isUmbrella);
  const rest = TOOLS.filter((t) => !isUmbrella(t));
  const live = rest.filter((t) => t.liveUrl);
  const pantheon = rest.filter((t) => !t.liveUrl && t.category === "pantheon");
  const oss = rest.filter((t) => !t.liveUrl && t.category !== "pantheon");
  const openSource = rest.filter((t) => t.repoUrl).length;

  const TOOL_GROUPS: ToolGroup[] = [
    { id: "live", title: "Live apps", variant: "live", tools: live, intro: "Running now. Open one in your browser, no account needed." },
    {
      id: "pantheon",
      title: "Pantheon agent layer",
      variant: "compact",
      tools: pantheon,
      intro: "Memory, secrets, routing, planning and review for AI agents. Each one works on its own.",
      lead: umbrella ? <UmbrellaCard tool={umbrella} members={pantheon} /> : undefined,
    },
    {
      id: "oss",
      title: "Open-source tools and frameworks",
      variant: "compact",
      tools: oss,
      intro: "Self-hosted apps, CLIs and frameworks you can run yourself. MIT licensed.",
    },
  ];

  return (
    <main id="main">
      <section className="relative overflow-hidden border-b border-border">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_85%_-10%,color-mix(in_srgb,var(--accent)_16%,transparent),transparent_70%)]" />
        <div className="relative mx-auto w-full max-w-6xl px-5 pb-14 pt-14 sm:px-6 sm:pt-20">
          <h1 className="max-w-3xl text-balance text-4xl font-bold tracking-[-0.03em] text-foreground sm:text-6xl">
            {siteConfig.heroHeadline} <span className="hero-accent text-accent-text">{siteConfig.heroAccent}</span>
          </h1>
          <p className="mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-muted">{siteConfig.heroDescription}</p>
          <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm" aria-label="At a glance">
            <li className="flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-foreground">{rest.length}</span>
              <span className="text-muted">tools</span>
            </li>
            <li className="flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-foreground">{live.length}</span>
              <span className="text-muted">live apps</span>
            </li>
            <li className="flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-foreground">{openSource}</span>
              <span className="text-muted">open-source repos</span>
            </li>
          </ul>
          <nav aria-label="Sections" className="mt-8 flex flex-wrap gap-2 text-sm">
            {TOOL_GROUPS.filter((g) => g.tools.length > 0).map((g) => (
              <a
                key={g.id}
                href={`#${g.id}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-surface px-4 font-medium text-foreground transition-colors hover:border-border-strong"
              >
                {g.title}
                <span className="font-mono text-xs text-muted">{g.tools.length}</span>
              </a>
            ))}
          </nav>
          <ToolFilter total={rest.length} />
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-5 pt-14 sm:px-6">
        <GroupedToolSections groups={TOOL_GROUPS} />
      </div>
      <RevealOnScroll />
    </main>
  );
}
