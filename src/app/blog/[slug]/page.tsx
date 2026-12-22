import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/components/Icon";
import { formatPostDate, paragraphs, parseInline, postImageUrl, type BlogPost } from "@/lib/blog";
import { getPost } from "@/lib/server/blog";
import { BlogError, BlogLoading } from "../BlogStates";
import styles from "../blog.module.css";

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug).catch(() => null);
  return {
    title: post ? `${post.title} - Detecto Blog` : "Detecto Blog - Tips and updates!",
    description: post?.subTitle || undefined,
    alternates: { canonical: `/blog/${slug}` },
  };
}

export default function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<BlogLoading />}>
      <Post params={params} />
    </Suspense>
  );
}

async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let post: BlogPost | null;
  try {
    post = await getPost(slug);
  } catch {
    return <BlogError retryHref={`/blog/${slug}`} />;
  }
  if (!post) redirect("/blog");
  const image = postImageUrl(post.imageId);

  return (
    <main className={styles.page}>
      <article className={styles.content}>
        <header className={styles.postHeader}>
          <Link href="/blog" className={styles.back} aria-label="Back to Blog">
            <Icon name="arrow-left-line" color="#94a3b8" size={24} />
          </Link>
          <span className={styles.headerTitle}>Back to Blog</span>
          <span className={styles.spacer} />
        </header>

        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" className={styles.articleImage} referrerPolicy="no-referrer" />
        )}

        <div className={styles.articleHeader}>
          <p className={styles.date}>{formatPostDate(post.date)}</p>
          <h1 className={styles.articleTitle}>{post.title}</h1>
          <p className={styles.articleSubtitle}>{post.subTitle}</p>
          <p className={styles.author}>By {post.author}</p>
        </div>

        <div className={styles.body}>
          {paragraphs(post.body).map((p, i) => (
            <p key={i}>
              {parseInline(p).map((part, j) =>
                part.style === "bold" ? (
                  <strong key={j}>{part.text}</strong>
                ) : part.style === "italic" ? (
                  <em key={j}>{part.text}</em>
                ) : (
                  part.text
                ),
              )}
            </p>
          ))}
        </div>

        <footer className={styles.footer}>
          <span className={styles.divider} />
          <p className={styles.footerCta}>Ready to solve today&apos;s mystery?</p>
          <Link href="/" className={`press ${styles.cta}`}>
            Play Detecto <Icon name="arrow-right-line" color="#ffffff" size={20} />
          </Link>
        </footer>
      </article>
    </main>
  );
}
