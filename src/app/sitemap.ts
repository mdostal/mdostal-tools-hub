import type { MetadataRoute } from "next";
import { getToolPages } from "@/lib/tools";
import { siteConfig } from "@/lib/site-config";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const tools = await getToolPages();
  return [
    { url: `${siteConfig.siteUrl}/`, changeFrequency: "weekly", priority: 1 },
    ...tools.map((t) => ({ url: `${siteConfig.siteUrl}/t/${t.mount}/`, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
