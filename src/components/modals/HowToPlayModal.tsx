"use client";

import { Icon, KeyIcon } from "@/components/Icon";
import { Dial } from "@/components/game/Dial";
import { Modal } from "@/components/ui/Modal";
import styles from "./HowToPlayModal.module.css";

export function HowToPlayModal({ open, onClose, inline }: { open: boolean; onClose: () => void; inline?: boolean }) {
  return (
    <Modal open={open} onClose={onClose} label="How to Play" className={styles.modal} inline={inline}>
      <div className={styles.header}>
        <h2 className={styles.title}>How to Play</h2>
        <p className={styles.subtitle}>Solve mysteries by asking yes/no questions</p>
        <button type="button" className={`press ${styles.close}`} onClick={onClose} aria-label="Close">
          <Icon name="close-line" color="#94a3b8" size={24} />
        </button>
      </div>

      <div className={styles.scroll}>
        <section>
          <h3 className={styles.heading}>🧩 Pieces</h3>
          <div className={styles.goalRow}>
            <div className={styles.goalCard}>
              <span className={styles.goalIcon}>
                <Icon name="puzzle-fill" color="#4e8cd9" size={20} />
              </span>
              <span>
                <span className={styles.goalLabel}>Points</span>
                <span className={styles.goalCaption}>story fragments</span>
              </span>
            </div>
            <div className={styles.goalCard}>
              <span className={styles.goalIcon}>
                <KeyIcon size={22} />
              </span>
              <span>
                <span className={styles.goalLabel}>Keypoints</span>
                <span className={styles.goalCaption}>critical points</span>
              </span>
            </div>
          </div>
          <p className={styles.body}>
            Unlock all <span className={styles.key}>keypoints</span> to crack the case!
          </p>
        </section>

        <div className={styles.divider} />

        <section>
          <h3 className={styles.heading}>💬 Ask Questions</h3>
          <div className={styles.example}>
            <div className={styles.question}>
              <p className={styles.questionText}>Did the crime happen at night?</p>
              <div className={styles.questionMeta}>
                <span className={styles.yes}>YES</span>
                <span className={styles.dialTip}>🤑 On-track</span>
                <Dial score={9} size={32} />
              </div>
            </div>
            <p className={styles.body}>If your question matches a point or keypoint, it gets unlocked automatically!</p>
          </div>
        </section>

        <div className={styles.dividerLine} />

        <section>
          <h3 className={styles.heading}>💡 Clues</h3>
          <div className={styles.tip}>
            <span className={styles.dot}>•</span>
            <p className={styles.tipText}>
              Ask good questions to fill the{" "}
              <span className={styles.bar}>
                <span className={styles.barFill} />
                <span className={styles.barText}>Clue</span>
              </span>{" "}
              faster.
            </p>
          </div>
          <div className={styles.tip}>
            <span className={styles.dot}>•</span>
            <p className={styles.tipText}>
              When it&apos;s full, a{" "}
              <span className={styles.bulb}>
                <Icon name="lightbulb-fill" color="#60a5fa" size={12} />
              </span>
              appears on the point, tap it to reveal the clue!
            </p>
          </div>
        </section>
      </div>
    </Modal>
  );
}
