"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import styles from "./TopNav.module.css";

export const FEEDBACK_URL = "https://forms.gle/JikW1S3Mghv1Nzwy5";

type Props = {
  isGameOver: boolean;
  onHowToPlay: () => void;
  onCredits: () => void;
  onGiveUp: () => void;
  onCalendar: () => void;
  onStatistics: () => void;
  giveUpRef?: React.Ref<HTMLButtonElement>;
};

export function TopNav({ isGameOver, onHowToPlay, onCredits, onGiveUp, onCalendar, onStatistics, giveUpRef }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !menuRef.current?.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [menuOpen]);

  const item = (label: string, icon: Parameters<typeof Icon>[0]["name"], onClick?: () => void, href?: string) => {
    const inner = (
      <>
        <Icon name={icon} size={18} color="#fff" style={{ marginTop: 2 }} />
        <span>{label}</span>
      </>
    );
    return href ? (
      <Link role="menuitem" href={href} className={styles.menuItem} onClick={() => setMenuOpen(false)}>
        {inner}
      </Link>
    ) : (
      <button
        role="menuitem"
        type="button"
        className={styles.menuItem}
        onClick={() => {
          setMenuOpen(false);
          onClick?.();
        }}
      >
        {inner}
      </button>
    );
  };

  return (
    <nav className={styles.bar} aria-label="Game">
      <div className={styles.content}>
        <div ref={menuRef} className={styles.menuWrap}>
          <button
            type="button"
            className={`${styles.icon} ${menuOpen ? styles.iconActive : ""}`}
            aria-label="Help"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <Icon name="question-line" size={22} color="#fff" />
          </button>
          {menuOpen && (
            <div role="menu" className={styles.menu}>
              {item("How to Play", "question-fill", onHowToPlay)}
              {item("About", "file-info-fill", undefined, "/about")}
              {item("Blog", "article-fill", undefined, "/blog")}
              {item("Credits", "information-fill", onCredits)}
            </div>
          )}
        </div>

        <div className={styles.right}>
          {!isGameOver && (
            <button ref={giveUpRef} type="button" className={styles.icon} aria-label="Give up" onClick={onGiveUp}>
              <Icon name="flag-fill" size={22} color="#f87171" />
            </button>
          )}
          <button type="button" className={styles.icon} aria-label="Previous puzzles" onClick={onCalendar}>
            <Icon name="calendar-fill" size={22} color="#fff" />
          </button>
          <button type="button" className={styles.icon} aria-label="Statistics" onClick={onStatistics}>
            <Icon name="bar-chart-2-fill" size={22} color="#fff" />
          </button>
          <a className={styles.feedback} href={FEEDBACK_URL} target="_blank" rel="noopener noreferrer">
            Leave feedback
          </a>
        </div>
      </div>
    </nav>
  );
}
