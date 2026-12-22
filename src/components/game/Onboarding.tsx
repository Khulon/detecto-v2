"use client";

import { createContext, useCallback, useContext, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { getCompletedPuzzles, getOnboardingStep, setOnboardingStep } from "@/lib/client/storage";
import styles from "./Onboarding.module.css";

const LAST_STEP = 5;

type Ctx = { step: number; next: () => void; skip: () => void; start: () => void };
const OnboardingContext = createContext<Ctx>({ step: 0, next() {}, skip() {}, start() {} });

export const useOnboarding = () => useContext(OnboardingContext);

/** First-visit tips, one step at a time (0 = off). Stored like the original. */
export function OnboardingProvider({ children }: { children: ReactNode }) {
  // Rendered only in the browser (inside the game), so storage is readable here.
  const [step, setStep] = useState(getOnboardingStep);

  const set = useCallback((s: number) => {
    setOnboardingStep(s);
    setStep(s);
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      step,
      next: () => set(step > 0 && step < LAST_STEP ? step + 1 : 0),
      skip: () => set(0),
      start: () => {
        if (getOnboardingStep() === 0 && getCompletedPuzzles().length === 0) set(1);
      },
    }),
    [step, set],
  );
  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

const CONTENT: Record<number, { title: string; description: string }> = {
  1: { title: "How to win! 🏆", description: "Uncover all Key Points to win!" },
  2: { title: "Ask Questions 💬", description: "Ask yes/no questions to \nunravel the mystery!" },
  3: { title: "Open Clues 💡", description: "Look out for the lightbulb badge.\nTap to open!" },
  4: { title: "Unlock Points 🔑", description: "Unlock a point if you are stuck!" },
  5: { title: "Give up? ❌", description: "Feel free to give up\nif you're stuck!" },
};

type TipProps = {
  step: number;
  style: CSSProperties;
  arrow?: "top" | "bottom";
  showButtons?: boolean;
  showClickIndicator?: boolean;
  fixed?: boolean;
};

export function OnboardingTip({ step, style, arrow = "bottom", showButtons = true, showClickIndicator, fixed }: TipProps) {
  const { step: current, next, skip } = useOnboarding();
  if (current !== step) return null;
  const c = CONTENT[step];
  return (
    <>
      <div
        role="status"
        className={`${styles.tip} ${arrow === "top" ? styles.arrowTop : styles.arrowBottom}`}
        style={{ position: fixed ? "fixed" : "absolute", ...style }}
      >
        <p className={styles.title}>{c.title}</p>
        <p className={styles.description}>{c.description}</p>
        {showButtons && (
          <div className={styles.actions}>
            <button type="button" className={`press ${styles.next}`} onClick={next}>
              {step === LAST_STEP ? "Finish" : "Got it"}
            </button>
            <button type="button" className={`press ${styles.skip}`} onClick={skip}>
              Skip
            </button>
          </div>
        )}
      </div>
      {showClickIndicator && <span className={styles.ring} aria-hidden="true" />}
    </>
  );
}
