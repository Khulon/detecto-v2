"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/Icon";
import { Modal } from "@/components/ui/Modal";
import { formatClock } from "@/lib/game/rules";
import { buildShareText, summarise } from "@/lib/game/share";
import type { AskedQuestion, GameStatus } from "@/lib/game/types";
import styles from "./Results.module.css";

type Props = {
  status: Exclude<GameStatus, "playing">;
  puzzleNo: number;
  scenario: string;
  questions: AskedQuestion[];
  elapsedTime: number;
  reveals: number;
  difficulty: number;
};

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
}

function useResult(p: Props, dash: "—" | "–") {
  const summary = useMemo(
    () => summarise(p.questions, p.status, p.elapsedTime, p.reveals, p.difficulty),
    [p.questions, p.status, p.elapsedTime, p.reveals, p.difficulty],
  );
  const [copied, setCopied] = useState(false);
  const share = async () => {
    await copy(
      buildShareText({
        puzzleNo: p.puzzleNo,
        scenario: p.scenario,
        questionCount: p.questions.length,
        elapsedTime: p.elapsedTime,
        reveals: p.reveals,
        summary,
        dash,
      }),
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return { summary, copied, share };
}

const GRADE_ROWS = [
  ["🧠 Brains", "brains"],
  ["🔍 Common Sense", "commonSense"],
  ["🙈 Insight", "insight"],
  ["🔥 Finisher", "finisher"],
] as const;

/** The banner above the puzzle once it's finished. */
export function CompletionBanner(p: Props) {
  const { summary, copied, share } = useResult(p, "—");
  const { isWon, grades, personality, groups } = summary;
  const n = p.questions.length;
  const plural = n === 1 ? "question" : "questions";
  return (
    <section className={`${styles.banner} ${isWon ? styles.won : styles.gaveUp}`} aria-live="polite">
      <h2 className={styles.bannerTitle}>{isWon ? "🎉 Congratulations!" : "📖 Thanks for playing!"}</h2>
      <p className={styles.bannerText}>
        {isWon ? `You solved puzzle #${p.puzzleNo} in ${n} ${plural}` : `Puzzle #${p.puzzleNo} was given up with ${n} ${plural}`}
        {p.reveals > 0 ? `, using ${p.reveals} ${p.reveals === 1 ? "reveal" : "reveals"}` : ""}
        {"\n"}⏱️ Time: {formatClock(p.elapsedTime)}
      </p>

      <div className={styles.personality}>
        <p className={styles.caption}>Your Detective Personality</p>
        <p className={styles.personalityName}>
          {personality.emoji} {personality.name}
        </p>
      </div>

      <div className={styles.grades}>
        <p className={styles.gradesTitle}>Your Performance</p>
        <dl className={styles.gradeRows}>
          {GRADE_ROWS.map(([label, key]) => (
            <div key={key} className={styles.gradeRow}>
              <dt>{label}:</dt>
              <dd>{grades[key]}</dd>
            </div>
          ))}
        </dl>
      </div>

      {n > 0 && (
        <p className={styles.squares}>
          {groups.red > 0 && <span>🟥 {groups.red}</span>}
          {groups.yellow > 0 && <span>🟨 {groups.yellow}</span>}
          {groups.green > 0 && <span>🟩 {groups.green}</span>}
        </p>
      )}

      <button type="button" className={`press ${styles.bannerShare}`} onClick={share}>
        <Icon name={copied ? "check-line" : "share-forward-line"} size={18} color="white" />
        <span>{copied ? "COPIED!" : "SHARE"}</span>
      </button>
    </section>
  );
}

/** The pop-up shown the moment a puzzle ends. */
export function ResultModal(p: Props & { open: boolean; onClose: () => void }) {
  const { summary, copied, share } = useResult(p, "–");
  const { isWon, grades, personality } = summary;
  const accent = isWon ? "#4CAF50" : "#FF6B6B";
  return (
    <Modal open={p.open} onClose={p.onClose} label={isWon ? "Case solved" : "Case closed"} overlay="rgba(0,0,0,0.25)" className={`${styles.modal} ${isWon ? styles.modalWon : styles.modalLost}`}>
      <button type="button" className={`press ${styles.close}`} onClick={p.onClose} aria-label="Close">
        <Icon name="close-line" size={20} color="white" />
      </button>
      <div className={styles.modalScroll}>
        <h2 className={styles.modalTitle}>{isWon ? "🎉 Case Solved!" : "📖 Case Closed"}</h2>
        <div style={{ height: 20 }} />
        <div className={styles.modalPersonality}>
          <p className={styles.modalCaption}>Your Detective Personality</p>
          <p className={styles.modalName}>
            {personality.emoji} {personality.name}
          </p>
        </div>
        <div className={styles.modalGrades}>
          <p className={styles.modalGradesTitle}>Your Performance</p>
          <dl className={styles.modalGradeRows}>
            {GRADE_ROWS.map(([label, key]) => (
              <div key={key} className={styles.modalGradeRow}>
                <dt>{label}</dt>
                <dd>{grades[key]}</dd>
              </div>
            ))}
          </dl>
        </div>
        <button type="button" className={`press ${styles.modalShare}`} onClick={share} style={{ color: accent }}>
          <Icon name={copied ? "check-line" : "share-forward-line"} size={20} color={accent} />
          <span>{copied ? "COPIED!" : "SHARE RESULTS"}</span>
        </button>
        <button type="button" className={styles.continue} onClick={p.onClose}>
          Tap to continue
        </button>
      </div>
    </Modal>
  );
}
