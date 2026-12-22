import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { parseCsv, rowsToPosts, type BlogPost } from "@/lib/blog";

export const BLOG_TAG = "blog";

/** The public sheet the original site reads posts from. Override with BLOG_SHEET_ID. */
const DEFAULT_SHEET_ID = "12r7bKm8oedMFdy9Q6_xGguqGj5z5qxooLxz8fjcEA9s";

/**
 * All posts, fetched on the server and cached for an hour, so readers never
 * wait on Google and search engines see the full text. A failed fetch throws
 * and is not cached.
 */
export async function getPosts(): Promise<BlogPost[]> {
  "use cache";
  cacheTag(BLOG_TAG);
  cacheLife("hours");
  const id = process.env.BLOG_SHEET_ID || DEFAULT_SHEET_ID;
  // BLOG_CSV_URL points at any CSV with the same columns (handy for local testing).
  const url = process.env.BLOG_CSV_URL || `https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=0`;
  const res = await fetch(url, {
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Blog sheet returned ${res.status}`);
  return rowsToPosts(parseCsv(await res.text()));
}

export async function getPost(slug: string): Promise<BlogPost | null> {
  return (await getPosts()).find((p) => p.slug === slug) ?? null;
}
