import Link from "next/link";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <p className={styles.info}>New puzzle released daily at midnight UTC.</p>
      <p className={styles.copyright}>© {new Date().getUTCFullYear()} Dopamint. All rights reserved.</p>
      <nav className={styles.links} aria-label="Footer">
        <Link href="/about">About</Link>
        <span aria-hidden="true">•</span>
        <Link href="/blog">Blog</Link>
        <span aria-hidden="true">•</span>
        <Link href="/how-to-play">How to Play</Link>
        <span aria-hidden="true">•</span>
        <a href="/privacy.html">Privacy Policy</a>
      </nav>
    </footer>
  );
}
