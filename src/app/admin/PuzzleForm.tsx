"use client";

import { useActionState, useState } from "react";
import type { PuzzlePoint } from "@/db/schema";
import { MAX_POINTS } from "@/lib/puzzle-input";
import { savePuzzleAction, type FormState } from "./actions";
import styles from "./admin.module.css";

export type PuzzleFormValues = {
  publishDate: string;
  title: string;
  scenario: string;
  solution: string;
  difficulty: number;
  points: PuzzlePoint[];
  deleted: boolean;
};

export function PuzzleForm({ id, initial, released }: { id?: number; initial: PuzzleFormValues; released?: boolean }) {
  const [values, setValues] = useState(initial);
  const [state, action, pending] = useActionState<FormState, FormData>(savePuzzleAction, {});
  const set = <K extends keyof PuzzleFormValues>(key: K, value: PuzzleFormValues[K]) =>
    setValues((v) => ({ ...v, [key]: value }));
  const setPoint = (i: number, patch: Partial<PuzzlePoint>) =>
    set(
      "points",
      values.points.map((p, j) => (j === i ? { ...p, ...patch } : p)),
    );

  return (
    <form action={action} className={styles.form}>
      {id && <input type="hidden" name="id" value={id} />}
      <input type="hidden" name="data" value={JSON.stringify(values)} />

      <div className={styles.row}>
        <label className={styles.label}>
          Publish date (UTC)
          <input
            className={styles.input}
            type="date"
            required
            value={values.publishDate}
            onChange={(e) => set("publishDate", e.target.value)}
          />
        </label>
        <label className={styles.label}>
          Title (admin only)
          <input className={styles.input} value={values.title} onChange={(e) => set("title", e.target.value)} />
        </label>
        <label className={styles.label}>
          Difficulty
          <select
            className={styles.select}
            value={values.difficulty}
            onChange={(e) => set("difficulty", Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {"★".repeat(n)} ({n})
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className={styles.label}>
        Mystery (shown to players)
        <textarea
          className={styles.textarea}
          required
          value={values.scenario}
          onChange={(e) => set("scenario", e.target.value)}
        />
      </label>
      <label className={styles.label}>
        Solution
        <textarea
          className={styles.textarea}
          required
          value={values.solution}
          onChange={(e) => set("solution", e.target.value)}
        />
      </label>

      <div>
        <h2 className={styles.h2}>Points</h2>
        <p className={styles.muted} style={{ marginBottom: 10 }}>
          Players see normal points first, then keypoints. They win when every keypoint is found.
          {released && " This puzzle is live, so changing its points can confuse players who are part way through."}
        </p>
        <div className={styles.form}>
          {values.points.map((p, i) => (
            <div key={i} className={`${styles.point} ${p.isKeypoint ? styles.pointKey : ""}`}>
              <div className={styles.pointHead}>
                <span>
                  {p.isKeypoint ? "Keypoint" : "Point"} {i + 1}
                </span>
                <span style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <label className={styles.check}>
                    <input
                      type="checkbox"
                      checked={p.isKeypoint}
                      onChange={(e) => setPoint(i, { isKeypoint: e.target.checked })}
                    />
                    Keypoint
                  </label>
                  {values.points.length > 1 && (
                    <button
                      type="button"
                      className={styles.buttonGhost}
                      onClick={() =>
                        set(
                          "points",
                          values.points.filter((_, j) => j !== i),
                        )
                      }
                    >
                      Remove
                    </button>
                  )}
                </span>
              </div>
              <label className={styles.label}>
                Point (what the AI checks questions against)
                <input
                  className={styles.input}
                  required
                  value={p.point}
                  onChange={(e) => setPoint(i, { point: e.target.value })}
                />
              </label>
              <label className={styles.label}>
                Clue
                <input
                  className={styles.input}
                  required
                  value={p.hint}
                  onChange={(e) => setPoint(i, { hint: e.target.value })}
                />
              </label>
            </div>
          ))}
          {values.points.length < MAX_POINTS && (
            <button
              type="button"
              className={styles.buttonGhost}
              onClick={() => set("points", [...values.points, { point: "", hint: "", isKeypoint: false }])}
            >
              Add point
            </button>
          )}
        </div>
      </div>

      <label className={styles.check}>
        <input type="checkbox" checked={values.deleted} onChange={(e) => set("deleted", e.target.checked)} />
        Hidden (players see it as removed)
      </label>

      {state.error && (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p className={styles.ok} role="status">
          {state.ok}
        </p>
      )}
      <div>
        <button type="submit" className={styles.button} disabled={pending}>
          {pending ? "Saving…" : id ? "Save changes" : "Create puzzle"}
        </button>
      </div>
    </form>
  );
}
