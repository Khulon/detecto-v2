"use client";

import { useCallback, useState } from "react";
import { useLatest } from "@/lib/client/hooks";
import { Icon, KeyIcon } from "@/components/Icon";
import { ClueBar } from "./ClueBar";
import { OnboardingTip } from "./Onboarding";
import { PointCard } from "./PointCard";
import styles from "./PointsSection.module.css";

type Props = {
  puzzleKey: string;
  keypoints: boolean[];
  answered: boolean[];
  unlocked: boolean[];
  texts: { points: Record<number, string>; hints: Record<number, string> };
  total: number;
  isGameOver: boolean;
  onUnlock: (index: number) => void;
  onReveal: () => void;
  clueBarRef: React.Ref<HTMLDivElement>;
};

export function PointsSection({
  puzzleKey,
  keypoints,
  answered,
  unlocked,
  texts,
  total,
  isGameOver,
  onUnlock,
  onReveal,
  clueBarRef,
}: Props) {
  const count = keypoints.length;
  const [vertical, setVertical] = useState(count <= 2);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [expandedSet, setExpandedSet] = useState<Set<number>>(new Set());
  const expandedRef = useLatest(expanded);
  const verticalRef = useLatest(vertical);

  const toggle = (i: number) => {
    if (vertical) {
      setExpandedSet((prev) => {
        const s = new Set(prev);
        if (s.has(i)) s.delete(i);
        else s.add(i);
        return s;
      });
    } else {
      setExpanded((e) => (e === i ? null : i));
    }
  };

  const beforeFlip = useCallback((i: number, go: () => void) => {
    if (verticalRef.current || expandedRef.current === null || expandedRef.current === i) return go();
    setExpanded(null);
    setTimeout(go, 200);
  }, [expandedRef, verticalRef]);

  const flipped = useCallback((i: number) => {
    if (verticalRef.current) setExpandedSet((prev) => new Set(prev).add(i));
    else setExpanded(i);
  }, [verticalRef]);

  if (count === 0) return null;

  const found = keypoints.filter((k, i) => k && answered[i]).length;
  const totalKeys = keypoints.filter(Boolean).length;
  const widthOf = (i: number) => {
    if (vertical) return null;
    if (count === 1) return 100;
    if (expanded === null) return 100 / count;
    return i === expanded ? 50 : 50 / (count - 1);
  };
  const order = vertical ? [...keypoints.keys()].reverse() : [...keypoints.keys()];

  return (
    <section className={styles.section} aria-label="Points">
      <div className={styles.header}>
        <div className={styles.left}>
          <div className={styles.keys}>
            <span>
              <b className={styles.bold}>{found}</b>/ <b className={styles.bold}>{totalKeys}</b>
            </span>
            <KeyIcon size={20} />
            <span>found</span>
          </div>
          {!isGameOver && (
            <div className={styles.clueWrap}>
              <ClueBar
                ref={clueBarRef}
                total={total}
                answered={answered}
                unlocked={unlocked}
                cardCount={count}
                onUnlock={onUnlock}
                onReveal={onReveal}
              />
              <OnboardingTip step={4} style={{ top: -127, left: "30%" }} />
            </div>
          )}
        </div>
        <OnboardingTip step={1} style={{ top: -105, left: "-7%" }} />
        {count > 2 && (
          <button
            type="button"
            className={`press ${styles.chevron}`}
            aria-label={vertical ? "Show cards side by side" : "Show cards as a list"}
            onClick={() => {
              setExpanded(null);
              setExpandedSet(new Set());
              setVertical((v) => !v);
            }}
          >
            <Icon name={vertical ? "arrow-up-s-line" : "arrow-down-s-line"} size={20} color="#94a3b8" />
          </button>
        )}
      </div>

      <div className={vertical ? styles.column : styles.row}>
        {order.map((i) => {
          const isAnswered = answered[i];
          return (
            <PointCard
              key={`${puzzleKey}-${i}`}
              index={i}
              text={isAnswered ? texts.points[i] : texts.hints[i]}
              isKeypoint={keypoints[i]}
              isAnswered={isAnswered}
              isLocked={!unlocked[i]}
              isExpanded={vertical ? expandedSet.has(i) : expanded === i}
              isVertical={vertical}
              widthPercent={widthOf(i)}
              onPress={() => toggle(i)}
              onBeforeFlip={beforeFlip}
              onFlipped={flipped}
            />
          );
        })}
      </div>
    </section>
  );
}
