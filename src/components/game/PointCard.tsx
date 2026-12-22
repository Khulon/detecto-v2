"use client";

import { useEffect, useRef, useState } from "react";
import { useLatest } from "@/lib/client/hooks";
import { Icon, KeyIcon } from "@/components/Icon";
import { OnboardingTip, useOnboarding } from "./Onboarding";
import styles from "./PointCard.module.css";

type Props = {
  index: number;
  text: string | undefined;
  isKeypoint: boolean;
  isAnswered: boolean;
  isLocked: boolean;
  isExpanded: boolean;
  isVertical: boolean;
  widthPercent: number | null;
  onPress: () => void;
  /** Called before the flip so the row can collapse first; must call `go`. */
  onBeforeFlip: (index: number, go: () => void) => void;
  onFlipped: (index: number) => void;
};

/**
 * One story card. States: locked, clue unlocked (lightbulb), answered
 * (flips over), and expanded to show the clue or the point text.
 */
export function PointCard({
  index,
  text,
  isKeypoint,
  isAnswered,
  isLocked,
  isExpanded,
  isVertical,
  widthPercent,
  onPress,
  onBeforeFlip,
  onFlipped,
}: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const prevAnswered = useRef(isAnswered);
  const prevLocked = useRef(isLocked);
  const [iconVisible, setIconVisible] = useState(true);
  const [popped, setPopped] = useState(!isLocked && !isAnswered);
  const onboarding = useOnboarding();
  const callbacks = useLatest({ onBeforeFlip, onFlipped });

  // Flip when the card becomes answered.
  useEffect(() => {
    if (isAnswered && !prevAnswered.current) {
      callbacks.current.onBeforeFlip(index, () => {
        const el = cardRef.current;
        if (!el) return;
        const axis = isVertical ? "rotateX" : "rotateY";
        setIconVisible(false);
        const first = el.animate(
          [{ transform: `perspective(1000px) ${axis}(0deg)` }, { transform: `perspective(1000px) ${axis}(90deg)` }],
          { duration: 200, easing: "ease-in" },
        );
        first.onfinish = () => {
          setIconVisible(true);
          const second = el.animate(
            [{ transform: `perspective(1000px) ${axis}(-90deg)` }, { transform: `perspective(1000px) ${axis}(0deg)` }],
            { duration: 200, easing: "ease-out" },
          );
          second.onfinish = () => setTimeout(() => callbacks.current.onFlipped(index), 900);
        };
      });
    }
    prevAnswered.current = isAnswered;
  }, [isAnswered, index, isVertical, callbacks]);

  // Pop the lightbulb in when a clue unlocks.
  useEffect(() => {
    if (prevLocked.current && !isLocked && !isAnswered) setPopped(true);
    prevLocked.current = isLocked;
  }, [isLocked, isAnswered]);

  const press = () => {
    if (onboarding.step === 3 && !isLocked && !isAnswered && !isExpanded) onboarding.next();
    if (isLocked && !isAnswered) {
      wrapRef.current?.animate(
        [
          { transform: "translateX(0)" },
          { transform: "translateX(1.5px)" },
          { transform: "translateX(-1.5px)" },
          { transform: "translateX(1.5px)" },
          { transform: "translateX(0)" },
        ],
        { duration: 280 },
      );
      return;
    }
    onPress();
  };

  const tone = isAnswered
    ? isKeypoint
      ? styles.answeredKey
      : styles.answered
    : isKeypoint
      ? styles.availableKey
      : styles.available;
  const showBadge = !isLocked && !isAnswered && !isExpanded;
  const label = `${isKeypoint ? "Keypoint" : "Point"} ${index + 1}: ${
    isAnswered ? "found" : isLocked ? "locked" : "clue available"
  }`;

  return (
    <div
      ref={wrapRef}
      className={styles.wrap}
      style={{
        width: widthPercent === null ? undefined : `${widthPercent}%`,
        zIndex: showBadge ? 1000 : 1,
      }}
    >
      <div
        ref={cardRef}
        role="button"
        tabIndex={0}
        aria-label={label}
        aria-expanded={isAnswered || !isLocked ? isExpanded : undefined}
        className={`${styles.card} ${tone}`}
        style={{ minHeight: isVertical ? 60 : 90 }}
        onClick={press}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), press())}
      >
        {showBadge && (
          <span className={styles.badgeWrap}>
            <span className={`${styles.badge} ${isKeypoint ? styles.badgeKey : ""} ${popped ? styles.pop : ""}`}>
              <Icon name="lightbulb-fill" size={14} color={isKeypoint ? "#fbbf24" : "#60a5fa"} />
            </span>
          </span>
        )}

        {showBadge && (
          <span className={styles.onboarding}>
            <OnboardingTip step={3} style={{ top: -145, left: -77 }} showButtons={false} showClickIndicator />
          </span>
        )}

        {isExpanded ? (
          <p
            key={`${isAnswered}`}
            className={`${styles.expanded} ${isAnswered ? styles.expandedAnswered : ""} ${isKeypoint ? styles.expandedKey : ""}`}
          >
            {text ?? (isAnswered ? "…" : "No hint available")}
          </p>
        ) : (
          <span className={styles.icon} style={{ opacity: iconVisible ? 1 : 0 }}>
            {isKeypoint ? <KeyIcon size={23} /> : <Icon name="puzzle-fill" size={23} color="#4e8cd9" />}
          </span>
        )}

        {(!isLocked || isAnswered) && (
          <span className={`${styles.indicator} ${isAnswered || popped ? styles.pop : ""}`}>
            <Icon name={isExpanded ? "arrow-up-s-line" : "arrow-down-s-line"} size={16} color="rgba(148,163,184,0.2)" />
          </span>
        )}
      </div>
    </div>
  );
}
