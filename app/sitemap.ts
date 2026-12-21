import type { MetadataRoute } from "next";
import { allPosts, allProjects } from "@/lib/data";
import { abs } from "@/lib/seo";

/* /sitemap.xml: every page, so search engines find new projects and posts
   as soon as they're published in Notion. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([allProjects(), allPosts()]);
  const latest = (dates: (string | undefined)[]) =>
    dates.filter(Boolean).sort().at(-1) || undefined;

  const fixed: MetadataRoute.Sitemap = [
    { url: abs("/"), priority: 1, changeFrequency: "weekly" },
    { url: abs("/work"), priority: 0.9, changeFrequency: "weekly", lastModified: latest(projects.map((p) => p.updated)) },
    { url: abs("/blog"), priority: 0.9, changeFrequency: "weekly", lastModified: latest(posts.map((p) => p.updated || p.date)) },
    { url: abs("/about"), priority: 0.7, changeFrequency: "monthly" },
    { url: abs("/contact"), priority: 0.5, changeFrequency: "yearly" },
  ];
  return [
    ...fixed,
    ...projects.map((p) => ({
      url: abs(`/work/${p.slug}`),
      lastModified: p.updated || undefined,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...posts.map((p) => ({
      url: abs(`/blog/${p.slug}`),
      lastModified: p.updated || p.date || undefined,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
