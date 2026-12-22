"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";
import styles from "./ScenarioBox.module.css";

const ANSWER_PREVIEW = 200;

type Props = {
  scenario: string | null;
  difficulty: number | null;
  solution: string | undefined;
  showAnswer: boolean;
};

export function ScenarioBox({ scenario, difficulty, solution, showAnswer }: Props) {
  const [tooltip, setTooltip] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const long = !!solution && solution.length > ANSWER_PREVIEW;
  const shown = long && !expanded ? `${solution!.substring(0, ANSWER_PREVIEW)}...` : solution;

  return (
    <section className={styles.box} aria-label="The mystery">
      <div className={styles.labelRow}>
        <h2 className={styles.label}>THE MYSTERY</h2>
        {difficulty ? (
          <button
            type="button"
            className={`press ${styles.chip}`}
            onClick={() => setTooltip((v) => !v)}
            aria-label={`Difficulty ${difficulty} out of 5`}
            aria-expanded={tooltip}
          >
            <Icon name="brain-2-fill" size={12} color="#e8a7a7" style={{ marginBottom: 1 }} />
            <span className={styles.chipText}> {difficulty}</span>
            <Icon name="star-fill" size={12} color="#fbbf24" style={{ marginBottom: 1 }} />
          </button>
        ) : null}
      </div>

      {tooltip && difficulty ? (
        <>
          <div className={styles.dismiss} onPointerDown={() => setTooltip(false)} />
          <div className={styles.tooltip} role="tooltip">
            <span className={styles.tooltipTitle}>Difficulty Rating</span>
            <span className={styles.stars}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Icon key={s} name="star-fill" size={16} color={s <= difficulty ? "#fbbf24" : "#334155"} />
              ))}
            </span>
            <span className={styles.tooltipText}>{difficulty} out of 5 stars</span>
          </div>
        </>
      ) : null}

      <p className={styles.text}>
        {scenario ??
          "Detecto is getting things ready… We're setting up the puzzle pieces - this isn't part of the mystery...."}
      </p>
      <div style={{ height: 10 }} />

      {showAnswer && (
        <div className={styles.answer}>
          <h3 className={styles.answerTitle}>THE ANSWER</h3>
          <p className={styles.answerText}>
            {shown ??
              "The answer is almost within reach... fingerprints match, motives align, and the final puzzle piece is about to click into place..."}
          </p>
          {long && (
            <button type="button" className={`press ${styles.expand}`} onClick={() => setExpanded((v) => !v)}>
              <span>{expanded ? "Show Less" : "Full Answer"}</span>
              <Icon name={expanded ? "arrow-up-s-line" : "arrow-down-s-line"} size={16} color="#cbe4c4" />
            </button>
          )}
        </div>
      )}
    </section>
  );
}
