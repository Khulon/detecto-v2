import { Icon, KeyIcon } from "@/components/Icon";
import styles from "./HowToPlayCard.module.css";

/** Short rules shown under the puzzle before the first question. */
export function HowToPlayCard() {
  return (
    <section className={styles.card} aria-label="How to play">
      <div className={styles.titleRow}>
        <span className={styles.qmark} aria-hidden="true">
          ?
        </span>
        <h2 className={styles.title}>How to Play</h2>
      </div>
      <p className={styles.text}>
        {" "}Each mystery has points <Icon name="puzzle-fill" color="#4e8cd9" size={20} style={inline} /> and keypoints{" "}
        <KeyIcon size={21} style={inline} /> — story fragments arranged in order.
      </p>
      <p className={styles.text}>
        Ask <span style={{ color: "#60a5fa" }}>yes/no</span> questions — when your question answers one, it unlocks!
      </p>
      <p className={styles.text}>Uncover all keypoints to solve the mystery!</p>
      <p className={styles.text}>
        Fill the{" "}
        <span className={styles.bar}>
          <span className={styles.barFill} />
          <span className={styles.barText}>Clue</span>
        </span>{" "}
        to unlock a{" "}
        <span className={styles.bulb}>
          <Icon name="lightbulb-fill" color="#60a5fa" size={12} />
        </span>
        , tap it to reveal a clue.
      </p>
    </section>
  );
}

const inline = { display: "inline-block", verticalAlign: "-3px" } as const;
