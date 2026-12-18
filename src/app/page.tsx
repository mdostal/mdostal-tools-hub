import Link from "next/link";
import { getTools } from "@/lib/tools";
import { siteConfig } from "@/lib/site-config";
import GroupedToolSections, { toolPageHref, type ToolGroup } from "./GroupedToolSections";

export const revalidate = 300;

export default async function Home() {
  const TOOLS = await getTools();
  // Grouping is a caller-side decision (GroupedToolSections has no notion of
  // what a group is). Every filter keeps Sanity's sortOrder -- not re-sorted.
  // A family-only umbrella (components, nothing deployed: Pantheon today)
  // becomes the Pantheon section's intro instead of a card of its own.
  const isUmbrella = (t: (typeof TOOLS)[number]) => Boolean(t.components) && !t.live && !t.pagesUrl && !t.originUrl;
  const umbrella = TOOLS.find(isUmbrella);
  const rest = TOOLS.filter((t) => !isUmbrella(t));
  const live = rest.filter((t) => t.live);
  const pantheon = rest.filter((t) => !t.live && t.category === "pantheon");
  const oss = rest.filter((t) => !t.live && t.category !== "pantheon");

  const TOOL_GROUPS: ToolGroup[] = [
    { id: "live", title: "Live apps", variant: "live", tools: live, intro: "Running now. Open one in your browser, no account needed." },
    {
      id: "pantheon",
      title: "Pantheon agent layer",
      variant: "compact",
      tools: pantheon,
      intro: umbrella ? (
        <>
          {umbrella.tagline || "The agent layer that can pull any of these tools in."}{" "}
          <Link href={toolPageHref(umbrella)} className="font-medium text-accent-text underline underline-offset-4">
            About Pantheon
          </Link>
        </>
      ) : undefined,
    },
    { id: "oss", title: "Open-source tools", variant: "compact", tools: oss, intro: "Self-hosted apps, CLIs and frameworks. MIT licensed." },
  ];

  return (
    <main id="main">
      <section className="relative overflow-hidden border-b border-border">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_85%_-10%,color-mix(in_srgb,var(--accent)_16%,transparent),transparent_70%)]" />
        <div className="relative mx-auto w-full max-w-6xl px-5 pb-14 pt-14 sm:px-6 sm:pt-20">
          <h1 className="max-w-3xl text-4xl font-bold tracking-[-0.03em] text-foreground sm:text-6xl">
            {siteConfig.heroHeadline}{" "}
            <span className="hero-accent text-accent-text">{siteConfig.heroAccent}</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{siteConfig.heroDescription}</p>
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
              <span className="font-mono text-2xl font-semibold text-foreground">MIT</span>
              <span className="text-muted">open source</span>
            </li>
          </ul>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-5 pt-14 sm:px-6">
        <GroupedToolSections groups={TOOL_GROUPS} />
      </div>
    </main>
  );
}
