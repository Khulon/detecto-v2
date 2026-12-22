"use client";

import { startTransition, useActionState } from "react";
import { importAction, type ImportState } from "../actions";
import styles from "../admin.module.css";

export function ImportForm() {
  const [state, action, pending] = useActionState<ImportState, FormData>(importAction, {});
  const p = state.preview;
  return (
    <form
      className={styles.form}
      onSubmit={(e) => {
        // Submit by hand so the chosen file stays selected between "Check file" and "Import".
        e.preventDefault();
        const submitter = (e.nativeEvent as SubmitEvent).submitter;
        const data = new FormData(e.currentTarget, submitter);
        startTransition(() => action(data));
      }}
    >
      <input className={styles.input} type="file" name="file" accept=".xlsx,.json,application/json" required />
      <label className={styles.check}>
        <input type="checkbox" name="overwrite" />
        Replace puzzles that already exist on the same date
      </label>
      <div className={styles.nav}>
        <button type="submit" name="mode" value="preview" className={styles.buttonGhost} disabled={pending}>
          Check file
        </button>
        <button type="submit" name="mode" value="import" className={styles.button} disabled={pending}>
          {pending ? "Working…" : "Import"}
        </button>
      </div>
      {p && (
        <div>
          <p className={styles.muted}>
            {p.count} puzzle{p.count === 1 ? "" : "s"} read{p.first ? `, ${p.first} to ${p.last}` : ""}.
          </p>
          {p.errors.length > 0 && (
            <ul className={styles.error} style={{ marginTop: 8, paddingLeft: 18 }}>
              {p.errors.slice(0, 20).map((e) => (
                <li key={e}>{e}</li>
              ))}
              {p.errors.length > 20 && <li>…and {p.errors.length - 20} more</li>}
            </ul>
          )}
        </div>
      )}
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
    </form>
  );
}
