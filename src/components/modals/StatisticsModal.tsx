"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { formatPuzzleDate } from "@/components/game/format";
import { usePuzzles } from "@/components/game/PuzzleProvider";
import { getCompletedPuzzles, getStatistics, resetAllData } from "@/lib/client/storage";
import { formatClock } from "@/lib/game/rules";
import styles from "./StatisticsModal.module.css";

export function StatisticsModal({ open, onClose, onCleared }: { open: boolean; onClose: () => void; onCleared: () => void }) {
  return open ? <StatisticsContent onClose={onClose} onCleared={onCleared} /> : null;
}

function StatisticsContent({ onClose, onCleared }: { onClose: () => void; onCleared: () => void }) {
  const { numberOf, latestDate } = usePuzzles();
  const [stats] = useState(() => getStatistics(numberOf, latestDate ? numberOf(latestDate) : undefined));
  const [history] = useState(() =>
    getCompletedPuzzles()
      .map((p) => ({ ...p, puzzle_no: numberOf(p.puzzleId) ?? p.puzzle_no }))
      .sort((a, b) => b.puzzle_no - a.puzzle_no),
  );
  const [showHistory, setShowHistory] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <Modal open onClose={onClose} label="Statistics" overlay="rgba(0,0,0,0.75)" className={styles.modal}>
      <div className={styles.header}>
        <h2 className={styles.title}>📊 STATISTICS</h2>
        <div className={styles.headerButtons}>
          <div className={styles.clearWrap}>
            <button type="button" className={`press ${styles.clear}`} onClick={() => setConfirmClear((v) => !v)}>
              Clear Data
            </button>
            {confirmClear && (
              <>
                <div className={styles.bubbleOverlay} onClick={() => setConfirmClear(false)} />
                <div className={styles.bubble}>
                  <button
                    type="button"
                    className={`press ${styles.confirm}`}
                    onClick={() => {
                      resetAllData();
                      onCleared();
                      onClose();
                    }}
                  >
                    Clear all data
                  </button>
                </div>
              </>
            )}
          </div>
          <button type="button" className={`press ${styles.x}`} onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
      </div>

      <div className={styles.scroll}>
        <div className={styles.grid}>
          {[
            [stats.totalPuzzles, "Played"],
            [`${stats.winRate}%`, "Win Rate"],
            [stats.wonPuzzles, "Solved"],
            [stats.avgQuestions, "Avg Questions"],
          ].map(([value, label]) => (
            <div key={label} className={styles.stat}>
              <span className={styles.statValue}>{value}</span>
              <span className={styles.statLabel}>{label}</span>
            </div>
          ))}
        </div>

        {(stats.currentStreak > 0 || stats.bestStreak > 0) && (
          <div className={styles.streaks}>
            {stats.currentStreak > 0 && (
              <div className={`${styles.streak} ${styles.current}`}>
                <span className={styles.streakLabel}>🔥 CURRENT STREAK</span>
                <span className={styles.streakValue}>{stats.currentStreak}</span>
                <span className={styles.days}>{stats.currentStreak === 1 ? "day" : "days"}</span>
              </div>
            )}
            {stats.bestStreak > 0 && (
              <div className={`${styles.streak} ${styles.best}`}>
                <span className={styles.streakLabel}>⭐ BEST STREAK</span>
                <span className={styles.streakValue}>{stats.bestStreak}</span>
                <span className={styles.days}>{stats.bestStreak === 1 ? "day" : "days"}</span>
              </div>
            )}
          </div>
        )}

        {history.length > 0 ? (
          <>
            <div className={styles.sectionHeader}>
              <h3 className={styles.sectionTitle}>PUZZLE HISTORY</h3>
              <button type="button" className={`press ${styles.toggle}`} onClick={() => setShowHistory((v) => !v)}>
                {showHistory ? "HIDE" : "SHOW"}
              </button>
            </div>
            {showHistory && (
              <ul className={styles.history}>
                {history.map((p) => (
                  <li key={p.puzzleId} className={styles.historyCard}>
                    <span className={styles.puzzleNo}>Puzzle #{p.puzzle_no}</span>
                    <span className={`${styles.badge} ${p.status === "won" ? styles.wonBadge : styles.lostBadge}`}>
                      {p.status === "won" ? "✓" : "✗"}
                    </span>
                    <span className={styles.historyStat}>{p.questionCount} questions</span>
                    {p.elapsedTime ? (
                      <>
                        <span className={styles.divider}>•</span>
                        <span className={styles.historyStat}>{formatClock(p.elapsedTime)}</span>
                      </>
                    ) : null}
                    <span className={styles.date}>{formatPuzzleDate(p.completedDate, { month: "short", day: "numeric" })}</span>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <p className={styles.empty}>
            No completed puzzles yet.
            <br />
            Start playing to see your stats!
          </p>
        )}
      </div>

      <button type="button" className={styles.bottomClose} onClick={onClose}>
        CLOSE
      </button>
    </Modal>
  );
}
