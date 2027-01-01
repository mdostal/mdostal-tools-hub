import { getTools, type ToolEntry } from "@/lib/tools";
import { siteConfig } from "@/lib/site-config";
import RevealOnScroll from "@/components/RevealOnScroll";
import ToolFilter from "@/components/ToolFilter";
import PromptPicker from "@/components/PromptPicker";
import { toolCatalog } from "@/lib/prompts";
import GroupedToolSections, { UmbrellaCard, type ToolGroup } from "./GroupedToolSections";

export const revalidate = 300;

/** Home-page structured data: who publishes the site (Organization), the site itself (WebSite), and the
 *  directory as an ItemList whose items share @ids with each tool page's SoftwareApplication (t/[mount]/page.tsx). */
function jsonLd(tools: ToolEntry[]) {
  const home = `${siteConfig.siteUrl}/`;
  const org = `${home}#organization`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": org,
        name: siteConfig.siteName,
        url: home,
        logo: { "@type": "ImageObject", url: `${siteConfig.siteUrl}/brand/icon-512.png`, width: 512, height: 512 },
        // sameAs sits on the person: the GitHub profile and personal site are the owner's, not the site's.
        founder: { "@type": "Person", name: siteConfig.ownerName, url: siteConfig.ownerUrl || undefined, sameAs: [siteConfig.githubProfileUrl, siteConfig.ownerUrl].filter(Boolean) },
      },
      {
        "@type": "WebSite",
        "@id": `${home}#website`,
        name: siteConfig.pageTitle,
        url: home,
        description: siteConfig.pageDescription,
        inLanguage: "en",
        publisher: { "@id": org },
      },
      {
        "@type": "ItemList",
        "@id": `${home}#tools`,
        name: siteConfig.pageTitle,
        numberOfItems: tools.length,
        itemListElement: tools.map((t, i) => {
          const url = `${siteConfig.siteUrl}/t/${t.mount}/`;
          return {
            "@type": "ListItem",
            position: i + 1,
            url,
            // No `url` here: the tool page gives this @id its own url (what /<mount>/ opens), so repeating the About page would conflict.
            item: { "@type": "SoftwareApplication", "@id": `${url}#software`, name: t.label, mainEntityOfPage: url, description: t.description || t.tagline, applicationCategory: "DeveloperApplication" },
          };
        }),
      },
    ],
  };
}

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

  // Short chip labels for the hero's jump links (the section headings keep the long titles).
  const chipLabel: Record<string, string> = { live: "Live apps", pantheon: "Agent layer", oss: "Open-source tools" };

  // The "Certain tools" prompt starts from these two, or the first two listed on a fork without them.
  const named = rest.filter((t) => t.mount === "portunus" || t.mount === "heimdall");
  const promptFocus = (named.length ? named : rest.slice(0, 2)).map((t) => t.label);

  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd([...live, ...(umbrella ? [umbrella] : []), ...pantheon, ...oss])).replace(/</g, "\\u003c") }} />
      <section className="relative overflow-hidden border-b border-border">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_85%_-10%,color-mix(in_srgb,var(--accent)_16%,transparent),transparent_70%)]" />
        <div className="relative mx-auto w-full max-w-6xl px-5 pt-5 sm:px-6 sm:pt-6">
          <PromptPicker catalog={toolCatalog(rest, siteConfig.siteUrl)} siteUrl={siteConfig.siteUrl} focus={promptFocus} />
        </div>
        <div className="relative mx-auto grid w-full max-w-6xl gap-8 px-5 pb-10 pt-10 sm:px-6 sm:pt-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-12 lg:pb-12">
          <div>
            <h1 className="max-w-3xl text-balance text-4xl font-bold tracking-[-0.03em] text-foreground sm:text-5xl lg:text-6xl">
              {siteConfig.heroHeadline} <span className="hero-accent text-accent-text">{siteConfig.heroAccent}</span>
            </h1>
            <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-muted sm:mt-5 sm:text-lg">{siteConfig.heroDescription}</p>
          </div>
          <div className="lg:pb-1">
            <ToolFilter total={rest.length} />
            <nav aria-label="Jump to a group" className="mt-3">
              <ul className="flex flex-wrap gap-2 text-sm">
                {TOOL_GROUPS.filter((g) => g.tools.length > 0).map((g) => (
                  <li key={g.id}>
                    <a
                      href={`#${g.id}`}
                      className="chip mk-sweep inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-surface px-4 font-medium text-foreground"
                    >
                      {chipLabel[g.id] ?? g.title}
                      <span className="font-mono text-[0.8125rem] text-muted">{g.tools.length}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-5 pt-10 sm:px-6 sm:pt-12">
        <GroupedToolSections groups={TOOL_GROUPS} />
      </div>
      <RevealOnScroll />
    </main>
  );
}
