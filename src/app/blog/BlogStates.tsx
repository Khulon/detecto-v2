import Link from "next/link";
import { Icon } from "@/components/Icon";
import styles from "./blog.module.css";

export function BlogLoading() {
  return (
    <div className={styles.center} role="status">
      <span className={styles.spinner} />
      <p className={styles.loadingText}>Loading blog posts...</p>
    </div>
  );
}

export function BlogError({ retryHref }: { retryHref: string }) {
  return (
    <div className={styles.center}>
      <Icon name="error-warning-line" color="#ef4444" size={48} />
      <p className={styles.errorText}>Failed to load blog posts. Please try again in a moment.</p>
      <a href={retryHref} className={`press ${styles.retry}`}>
        Try Again
      </a>
      <Link href="/" className={`press ${styles.home}`}>
        Back to Home
      </Link>
    </div>
  );
}
