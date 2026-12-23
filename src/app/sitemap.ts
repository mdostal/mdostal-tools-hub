import type { MetadataRoute } from "next";
import { getToolPages } from "@/lib/tools";
import { siteConfig } from "@/lib/site-config";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const tools = await getToolPages();
  return [
    { url: `${siteConfig.siteUrl}/`, changeFrequency: "weekly", priority: 1 },
    ...tools.map((t) => ({ url: `${siteConfig.siteUrl}/t/${t.mount}/`, changeFrequency: "monthly" as const, priority: 0.8 })),
    // /<mount>/ too where this host serves it (a proxied app or Pages site);
    // a redirect (off-hub app, repo, back to /t/) is not a page of its own.
    ...tools
      .filter((t) => t.open?.via === "rewrite")
      .map((t) => ({ url: `${siteConfig.siteUrl}${t.open!.open}`, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
