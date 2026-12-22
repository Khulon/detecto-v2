"use client";

import { useState } from "react";
import { api } from "@/lib/client/api";
import { getSavedRating, saveRating } from "@/lib/client/storage";
import styles from "./PuzzleRating.module.css";

export function PuzzleRating({ date }: { date: string }) {
  // Keyed by date by the parent, and only rendered in the browser.
  const [rating, setRating] = useState(() => getSavedRating(date));
  const [hover, setHover] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const rated = rating > 0;

  const rate = async (value: number) => {
    if (rated || submitting) return;
    setSubmitting(true);
    try {
      await api.rate(date, value);
      setRating(value);
      saveRating(date, value);
    } catch {
      /* leave unrated so the player can try again */
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className={styles.container} aria-label="Rate this puzzle">
      <h2 className={styles.title}>{rated ? "Thanks for rating!" : "Rate this puzzle"}</h2>
      <div className={styles.stars} onMouseLeave={() => !rated && setHover(0)}>
        {[1, 2, 3, 4, 5].map((i) => {
          const filled = i <= (hover || rating);
          return (
            <button
              key={i}
              type="button"
              className={`${styles.star} ${filled ? styles.filled : ""} ${rated ? styles.rated : ""} ${hover && i <= hover ? styles.hover : ""}`}
              disabled={rated || submitting}
              onMouseEnter={() => !rated && setHover(i)}
              onClick={() => rate(i)}
              aria-label={`${i} star${i > 1 ? "s" : ""}`}
            >
              {filled ? "★" : "☆"}
            </button>
          );
        })}
      </div>
      <p className={styles.submitting}>{submitting ? "Submitting..." : " "}</p>
    </section>
  );
}
