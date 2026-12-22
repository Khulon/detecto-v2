import Link from "next/link";
import { logout } from "./actions";
import styles from "./admin.module.css";

export function AdminNav() {
  return (
    <header className={styles.topbar}>
      <Link href="/admin" className={styles.brand}>
        DETECTO admin
      </Link>
      <nav className={styles.nav}>
        <Link href="/admin" className={styles.buttonGhost}>
          Puzzles
        </Link>
        <Link href="/admin/puzzles/new" className={styles.buttonGhost}>
          New puzzle
        </Link>
        <Link href="/admin/import" className={styles.buttonGhost}>
          Import
        </Link>
        <Link href="/" className={styles.buttonGhost}>
          View site
        </Link>
        <form action={logout}>
          <button type="submit" className={styles.buttonGhost}>
            Log out
          </button>
        </form>
      </nav>
    </header>
  );
}

export function AdminLoading() {
  return <p className={styles.muted}>Loading…</p>;
}
