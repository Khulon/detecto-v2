"use client";

import { forwardRef, useEffect, useRef, useState } from "react";
import { useLatest } from "@/lib/client/hooks";
import { Icon } from "@/components/Icon";
import { cluesFor, nextClueCard } from "@/lib/game/rules";
import styles from "./ClueBar.module.css";

type Props = {
  total: number;
  answered: boolean[];
  unlocked: boolean[];
  cardCount: number;
  onUnlock: (index: number) => void;
  onReveal: () => void;
  revealRef?: React.Ref<HTMLButtonElement>;
};

const GRAY = "#64748b";
const GREEN = "#10b981";

function particleColor(diff: number) {
  if (diff >= 7) return "#4CAF50";
  if (diff >= 4) return "#ff9307";
  return "#d5281c";
}

/**
 * The "Clue" progress pill. Closeness scores fill it; reaching a threshold
 * pulses it and unlocks the hint of the next card.
 */
export const ClueBar = forwardRef<HTMLDivElement, Props>(function ClueBar(
  { total, answered, unlocked, cardCount, onUnlock, onReveal, revealRef },
  ref,
) {
  const thresholds = cluesFor(cardCount);
  const next = nextClueCard(answered, unlocked, cardCount);
  const allUnlocked = next === null;
  const target = allUnlocked ? 1 : Math.min(total / thresholds[next], 1);

  const [phase, setPhase] = useState<"idle" | "fill" | "pulse">("idle");
  const [flash, setFlash] = useState<string | null>(null);
  const [instant, setInstant] = useState(false);
  const prevTotal = useRef(total);
  const prevNext = useRef(next);
  const onUnlockRef = useLatest(onUnlock);

  // Moving on to the next card: jump to its progress without animating.
  useEffect(() => {
    if (prevNext.current !== null && next !== null && prevNext.current !== next) {
      setInstant(true);
      setFlash(null);
      const id = requestAnimationFrame(() => setInstant(false));
      prevNext.current = next;
      return () => cancelAnimationFrame(id);
    }
    prevNext.current = next;
  }, [next]);

  // Score went up: tint the bar in the score's colour for a moment.
  useEffect(() => {
    const diff = total - prevTotal.current;
    prevTotal.current = total;
    if (diff <= 0 || allUnlocked) return;
    setFlash(particleColor(diff));
    const t = setTimeout(() => setFlash(null), 1600);
    return () => clearTimeout(t);
  }, [total, allUnlocked]);

  // Threshold reached: fill, pulse, then unlock the next card's hint.
  // The timers live in a ref so that re-renders during the animation
  // (phase changes, new scores) don't cancel it half way.
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const busy = useRef(false);
  useEffect(() => {
    if (busy.current || next === null || total < thresholds[next]) return;
    busy.current = true;
    const index = next;
    setPhase("fill");
    timers.current = [
      setTimeout(() => setPhase("pulse"), 500),
      setTimeout(() => {
        setFlash(null);
        onUnlockRef.current(index);
        setPhase("idle");
        busy.current = false;
      }, 1700),
    ];
    // thresholds is derived from cardCount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total, next, phase, cardCount]);
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      busy.current = false;
    },
    [],
  );

  const pulsing = phase === "pulse";
  const width = allUnlocked || phase !== "idle" ? 1 : target;
  const color = pulsing || allUnlocked ? GREEN : (flash ?? GRAY);
  const opacity = pulsing ? 0.5 : flash ? 0.6 : 0.3;

  return (
    <div className={styles.container}>
      <div ref={ref} className={`${styles.wrapper} ${pulsing ? styles.pulse : ""}`}>
        <div
          className={styles.track}
          style={{
            borderColor: pulsing || allUnlocked ? GREEN : "#334155",
            borderWidth: pulsing ? 2.5 : 1.5,
            boxShadow: flash && !pulsing ? `0 0 8px ${flash}99` : "none",
          }}
        >
          <div
            className={styles.fill}
            style={{
              width: `${width * 100}%`,
              background: color,
              opacity,
              transition: instant
                ? "none"
                : `width ${phase === "fill" ? 500 : 1500}ms ease-out, background-color 600ms ease, opacity 400ms ease`,
            }}
          />
        </div>
        <span className={styles.label} style={pulsing || allUnlocked ? { color: GREEN } : undefined}>
          {allUnlocked && !pulsing ? "MAX" : "Clue"}
        </span>
      </div>
      <button ref={revealRef} type="button" className={`press ${styles.reveal}`} onClick={onReveal} aria-label="Unlock a point">
        <Icon name="eye-fill" size={18} color="#a78bfa" />
      </button>
    </div>
  );
});
