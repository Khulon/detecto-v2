import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Icon } from "@/components/Icon";
import { formatPostDate, postImageUrl, type BlogPost } from "@/lib/blog";
import { getPosts } from "@/lib/server/blog";
import { BlogError, BlogLoading } from "./BlogStates";
import styles from "./blog.module.css";

export const metadata: Metadata = {
  title: "Detecto Blog - Tips and updates!",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  return (
    <Suspense fallback={<BlogLoading />}>
      <BlogList />
    </Suspense>
  );
}

async function BlogList() {
  await connection();
  let posts: BlogPost[];
  try {
    posts = await getPosts();
  } catch {
    return <BlogError retryHref="/blog" />;
  }
  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <header className={styles.listHeader}>
          <Link href="/" className={`press ${styles.squareBack}`} aria-label="Back to the game">
            <Icon name="arrow-left-line" color="#e2e8f0" size={20} />
          </Link>
        </header>

        <section className={styles.hero}>
          <p className={styles.heroLabel}>DETECTO BLOG</p>
          <h1 className={styles.heroTitle}>Mystery &amp; Insights</h1>
          <p className={styles.heroSubtitle}>Behind-the-scenes stories, tips, and updates from the Detecto team</p>
        </section>

        <div className={styles.grid}>
          {posts.map((post) => {
            const image = postImageUrl(post.imageId);
            return (
              <Link key={post.slug} href={`/blog/${post.slug}`} className={styles.card}>
                <div className={styles.imageBox}>
                  <span className={styles.placeholder} aria-hidden="true">
                    🔍
                  </span>
                  {image && (
                    // Drive thumbnails are already sized; skipping the optimizer keeps image quota free.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={image} alt="" loading="lazy" referrerPolicy="no-referrer" />
                  )}
                </div>
                <div className={styles.cardBody}>
                  <p className={styles.date}>{formatPostDate(post.date)}</p>
                  <h2 className={styles.cardTitle}>{post.title}</h2>
                  <p className={styles.cardSubtitle}>{post.subTitle}</p>
                  <span className={styles.readMore}>
                    Read More <Icon name="arrow-right-line" color="#60a5fa" size={16} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {posts.length === 0 && <p className={styles.empty}>No blog posts yet. Check back soon!</p>}
      </div>
    </main>
  );
}
