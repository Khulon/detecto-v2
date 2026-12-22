"use client";

import Image from "next/image";
import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { getCompletedPuzzles } from "@/lib/client/storage";
import { shortDate } from "./format";
import { usePuzzles } from "./PuzzleProvider";
import styles from "./Header.module.css";

export type HeaderHandle = { openPicker: () => void };

export const Header = forwardRef<HeaderHandle>(function Header(_props, ref) {
  const { date, list, listLoading, puzzle, puzzleLoading, newerDate, olderDate, navigate } = usePuzzles();
  const [pickerTop, setPickerTop] = useState<number | null>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  const openPicker = () => {
    const rect = headerRef.current?.getBoundingClientRect();
    // Keep the list under the sticky top bar when the page is scrolled.
    setPickerTop(Math.max(rect ? rect.bottom + 8 : 0, 64));
  };
  useImperativeHandle(ref, () => ({ openPicker }));

  const arrow = (target: string | null, dir: "left" | "right") =>
    target ? (
      <button
        type="button"
        className={`press ${styles.arrow}`}
        aria-label={dir === "left" ? "Previous puzzle" : "Next puzzle"}
        onClick={() => navigate(target)}
      >
        <Icon name={dir === "left" ? "arrow-left-long-line" : "arrow-right-long-line"} size={20} color="#FF6B35" />
      </button>
    ) : (
      <span className={`${styles.arrow} ${styles.arrowDisabled}`} aria-hidden="true">
        <Icon name={dir === "left" ? "arrow-left-long-line" : "arrow-right-long-line"} size={20} color="#FF6B35" />
      </span>
    );

  return (
    <>
      <header ref={headerRef} className={styles.header}>
        <div className={styles.titleRow}>
          <h1 className={styles.title}>DETECTO</h1>
          <Image src="/mglass.webp" alt="" width={32} height={32} className={styles.glass} priority />
        </div>
        <div className={styles.subtitleRow}>
          {arrow(olderDate, "left")}
          <button type="button" className={`press ${styles.pill}`} onClick={openPicker} aria-haspopup="dialog">
            PUZZLE {puzzleLoading || !puzzle ? "" : puzzle.number} • {date ? shortDate(date) : ""}
          </button>
          {arrow(newerDate, "right")}
        </div>
      </header>
      {pickerTop !== null && (
        <DatePicker
          top={pickerTop}
          loading={listLoading}
          list={list}
          current={date}
          onSelect={(d) => {
            setPickerTop(null);
            if (d !== date) navigate(d);
          }}
          onClose={() => setPickerTop(null)}
        />
      )}
    </>
  );
});

function DatePicker({
  top,
  loading,
  list,
  current,
  onSelect,
  onClose,
}: {
  top: number;
  loading: boolean;
  list: ReturnType<typeof usePuzzles>["list"];
  current: string | null;
  onSelect: (date: string) => void;
  onClose: () => void;
}) {
  const [completed] = useState(() => new Map(getCompletedPuzzles().map((c) => [c.puzzleId, c.status])));
  return (
    <div className={styles.pickerOverlay} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-label="Choose a puzzle" className={styles.picker} style={{ top }}>
        {loading ? (
          <div className={styles.spinnerWrap}>
            <span className={styles.spinner} />
          </div>
        ) : (
          <div className={styles.pickerScroll}>
            {list.map((m) => {
              const status = completed.get(m.date);
              const isCurrent = m.date === current;
              const cls = m.deleted
                ? styles.deleted
                : isCurrent && status
                  ? styles.currentCompleted
                  : isCurrent
                    ? styles.current
                    : status
                      ? styles.completed
                      : "";
              return (
                <button
                  key={m.date}
                  type="button"
                  disabled={m.deleted}
                  className={`${styles.card} ${cls}`}
                  onClick={() => onSelect(m.date)}
                >
                  <span>{m.deleted ? `#${m.number} • Mystery Deleted` : `#${m.number} • ${shortDate(m.date)}`}</span>
                  {!m.deleted && status && <span className={styles.status}>{status === "won" ? "🏆" : "❌"}</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
