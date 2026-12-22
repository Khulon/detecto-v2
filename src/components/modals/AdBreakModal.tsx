"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import styles from "./AdBreakModal.module.css";

const WAIT_SECONDS = 5;

type Props = {
  open: boolean;
  header: string;
  text: string;
  cancelText: string;
  onContinue: () => void;
  onCancel: () => void;
};

/**
 * "Watch a quick ad" break. Shows the same placeholder ad as the original
 * site (which never served a real one here); swap <PlaceholderAd/> for a real
 * rewarded ad unit when one is set up.
 */
export function AdBreakModal(props: Props) {
  return props.open ? <AdBreak {...props} /> : null;
}

function AdBreak({ header, text, cancelText, onContinue, onCancel }: Props) {
  const [left, setLeft] = useState(WAIT_SECONDS);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  const canContinue = left <= 0;

  return (
    <Modal open onClose={onCancel} label={header} className={styles.prompt}>
      <h2 className={styles.title}>{header}</h2>
      <p className={styles.message}>{text}</p>
      <div className={styles.adContainer}>
        <div className={styles.banner}>
          <PlaceholderAd />
        </div>
        {!canContinue && <span className={styles.countdown}>Continue in {left}s</span>}
      </div>
      <div className={styles.buttons}>
        <button type="button" className={`press ${styles.button} ${styles.cancel}`} onClick={onCancel}>
          {cancelText}
        </button>
        <button
          type="button"
          className={`press ${styles.button} ${styles.continue}`}
          onClick={() => canContinue && onContinue()}
          disabled={!canContinue}
        >
          {canContinue ? "Continue →" : `Wait ${left}s`}
        </button>
      </div>
    </Modal>
  );
}

function PlaceholderAd() {
  return (
    <div className={styles.ad} aria-label="Advertisement">
      <div className={styles.video}>
        <span className={styles.play}>▶</span>
      </div>
      <div className={styles.info}>
        <div>
          <p className={styles.adTitle}>Sponsored Content</p>
          <p className={styles.adSubtitle}>Tap to learn more</p>
        </div>
        <span className={styles.visit}>Visit</span>
      </div>
      <span className={styles.adBadge}>Ad</span>
    </div>
  );
}
