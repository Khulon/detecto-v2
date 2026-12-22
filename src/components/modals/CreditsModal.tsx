"use client";

import { Modal } from "@/components/ui/Modal";
import styles from "./CreditsModal.module.css";

const SOURCES = [
  { title: "Reader's Digest", url: "https://www.rd.com/article/lateral-thinking-puzzles/", label: "www.rd.com/article/lateral-thinking-puzzles/" },
  {
    title: "Jed Hartman's Situation Puzzles",
    url: "https://www.kith.org/jed/situation-puzzles/jeds-list-of-situation-puzzles/",
    label: "www.kith.org/jed/situation-puzzles/",
  },
];

export function CreditsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} label="Credits" className={styles.modal}>
      <div className={styles.scroll}>
        <h2 className={styles.title}>Credits</h2>
        <h3 className={styles.heading}>Puzzle Sources</h3>
        <p className={styles.text}>Many of our puzzles were inspired by or adapted from the following excellent sources:</p>
        {SOURCES.map((s) => (
          <a key={s.url} className={styles.link} href={s.url} target="_blank" rel="noopener noreferrer">
            <span className={styles.linkTitle}>{s.title}</span>
            <span className={styles.linkUrl}>{s.label}</span>
          </a>
        ))}
        <h3 className={styles.heading}>About Detecto</h3>
        <p className={styles.text}>
          Detecto brings the joy of lateral thinking puzzles to your fingertips. We believe in the power of creative
          problem-solving and the fun of unraveling mysteries one question at a time.
        </p>
        <p className={styles.footer}>Thank you for playing Detecto!</p>
      </div>
      <button type="button" className={styles.close} onClick={onClose}>
        Close
      </button>
    </Modal>
  );
}
