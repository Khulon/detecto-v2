"use client";

import { useState } from "react";
import type { AskedQuestion } from "@/lib/game/types";
import { Dial } from "./Dial";
import styles from "./QuestionList.module.css";

const REPLY_COLORS: Record<string, { text: string; bg: string }> = {
  yes: { text: "#15803d", bg: "#dcfce7" },
  no: { text: "#b91c1c", bg: "#fee2e2" },
  uncertain: { text: "#d2600f", bg: "#f3d9c7" },
  irrelevant: { text: "#305083", bg: "#c5ccf0" },
};
const DEFAULT_COLOR = { text: "#6b7280", bg: "#f3f4f6" };

function dialTooltip(score: number) {
  if (score <= 3) return "😡 Far: Off-track";
  if (score <= 7) return "😨 Close: Getting there";
  return "🤩 On-track!";
}

type Props = {
  questions: (AskedQuestion & { hint?: string })[];
  /** Ref for the newest question's dial; particles start there. */
  newestDialRef: React.Ref<HTMLButtonElement>;
};

export function QuestionList({ questions, newestDialRef }: Props) {
  const [sort, setSort] = useState<"recent" | "score">("recent");
  const [openHints, setOpenHints] = useState<Record<number, boolean>>({});
  const [tooltip, setTooltip] = useState<number | null>(null);

  const indexed = questions.map((q, i) => ({ ...q, i }));
  const sorted = sort === "recent" ? indexed.reverse() : indexed.sort((a, b) => b.score - a.score);
  const newest = questions.length - 1;

  return (
    <section className={styles.container} aria-label="Your questions">
      <div className={styles.header}>
        <h2 className={styles.title}>YOUR QUESTIONS ({questions.length})</h2>
        <button
          type="button"
          className={`press ${styles.sort}`}
          onClick={() => setSort((s) => (s === "recent" ? "score" : "recent"))}
          aria-label={sort === "recent" ? "Sorted by most recent. Sort by top score" : "Sorted by top score. Sort by most recent"}
        >
          {sort === "recent" ? "RECENT" : "TOP"}
        </button>
      </div>

      <ol className={styles.list}>
        {sorted.map((q) => {
          const c = REPLY_COLORS[q.reply?.toLowerCase()] ?? DEFAULT_COLOR;
          return (
            <li key={q.i} className={styles.card}>
              <p className={styles.text}>{q.text}</p>
              <div className={styles.meta}>
                <div className={styles.metaLeft}>
                  <span className={styles.badge} style={{ background: c.bg, color: c.text }}>
                    {q.reply?.toUpperCase()}
                  </span>
                  {q.hint && (
                    <button
                      type="button"
                      className={`press ${styles.hintButton}`}
                      onClick={() => setOpenHints((h) => ({ ...h, [q.i]: !h[q.i] }))}
                      aria-label="Show hint"
                    >
                      {openHints[q.i] ? "👀" : "💡"}
                    </button>
                  )}
                </div>
                <div className={styles.dialWrap}>
                  <button
                    ref={q.i === newest ? newestDialRef : undefined}
                    type="button"
                    className={`press ${styles.dial}`}
                    onClick={() => setTooltip((t) => (t === q.i ? null : q.i))}
                    aria-label={`Closeness ${q.score} out of 10`}
                  >
                    <Dial score={q.score} size={32} />
                  </button>
                  {tooltip === q.i && <span className={styles.tooltip}>{dialTooltip(q.score)}</span>}
                </div>
              </div>
              <div className={styles.hintSpace}>
                {openHints[q.i] && q.hint && <p className={styles.hint}>💡 {q.hint}</p>}
              </div>
            </li>
          );
        })}
      </ol>
      <p className={styles.disclaimer}>AI can make mistakes. Questions have no memory.</p>
    </section>
  );
}
