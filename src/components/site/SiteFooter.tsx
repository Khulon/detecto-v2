import Link from "next/link";
import styles from "./SiteFooter.module.css";
import { Year } from "./Year";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <nav className={styles.links} aria-label="Footer">
        <Link href="/about">About</Link>
        <span aria-hidden="true">•</span>
        <Link href="/blog">Blog</Link>
        <span aria-hidden="true">•</span>
        <Link href="/how-to-play">How to Play</Link>
        <span aria-hidden="true">•</span>
        <a href="/privacy.html">Privacy Policy</a>
      </nav>
      <div style={{ height: 16 }} />
      <p className={styles.small}>Created with ❤️ by Dopamint Team</p>
      <p className={styles.small}>© <Year /> Dopamint. All rights reserved.</p>
    </footer>
  );
}
