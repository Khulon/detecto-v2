import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/server/blog";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/landing`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/how-to-play`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/blog`, changeFrequency: "weekly", priority: 0.9 },
  ];
  // The sitemap still works when the blog sheet can't be reached.
  const posts = await getPosts().catch(() => []);
  for (const post of posts) {
    const lastModified = new Date(post.date);
    pages.push({
      url: `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`,
      changeFrequency: "monthly",
      priority: 0.6,
      ...(Number.isNaN(lastModified.getTime()) ? {} : { lastModified }),
    });
  }
  return pages;
}
