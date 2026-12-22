"use client";

import { useState } from "react";
import { MAX_QUESTION_LENGTH } from "@/lib/game/rules";
import { OnboardingTip } from "./Onboarding";
import styles from "./QuestionInput.module.css";

type Props = {
  disabled: boolean;
  /** Resolves with an error message, or null when the question was accepted. */
  onAsk: (question: string) => Promise<string | null>;
};

export function QuestionInput({ disabled, onAsk }: Props) {
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const canSend = value.trim().length > 0 && !loading && !disabled;

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!canSend) return;
    setError("");
    setLoading(true);
    const err = await onAsk(value.trim());
    setLoading(false);
    if (err) setError(err);
    else {
      setValue("");
      (document.activeElement as HTMLElement | null)?.blur();
    }
  };

  return (
    <>
      <form className={styles.row} onSubmit={submit}>
        <input
          className={styles.input}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Ask a yes/no question..."
          aria-label="Ask a yes/no question"
          maxLength={MAX_QUESTION_LENGTH}
          disabled={loading || disabled}
          enterKeyHint="send"
          autoComplete="off"
        />
        <OnboardingTip step={2} style={{ top: -140, left: "10%" }} />
        <button type="submit" className={styles.button} disabled={!canSend} aria-label="Ask">
          {loading ? (
            <span className={styles.dots} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          ) : (
            "ASK"
          )}
        </button>
      </form>
      <div className={styles.meta}>
        <span className={styles.error} role="alert">
          {error || " "}
        </span>
        <span className={`${styles.counter} ${value.length === MAX_QUESTION_LENGTH ? styles.counterLimit : ""}`}>
          {value.length > 0 ? `${value.length}/${MAX_QUESTION_LENGTH}` : " "}
        </span>
      </div>
    </>
  );
}
