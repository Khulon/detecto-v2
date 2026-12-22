"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "@/lib/client/api";
import {
  consumeNavigationFlag,
  getNavigationPuzzle,
  hasActiveGame,
  setNavigationPuzzle,
} from "@/lib/client/storage";
import type { PublicPuzzle, PuzzleSummary } from "@/lib/game/types";

type PuzzleContextValue = {
  /** Released puzzles, newest first. */
  list: PuzzleSummary[];
  listLoading: boolean;
  date: string | null;
  puzzle: PublicPuzzle | null;
  puzzleLoading: boolean;
  loadError: boolean;
  latestDate: string | null;
  newerDate: string | null;
  olderDate: string | null;
  numberOf: (date: string) => number | undefined;
  navigate: (date: string) => void;
  showNewPuzzlePrompt: boolean;
  acceptNewPuzzle: () => void;
  dismissNewPuzzle: () => void;
};

const PuzzleContext = createContext<PuzzleContextValue | null>(null);

export function usePuzzles(): PuzzleContextValue {
  const ctx = useContext(PuzzleContext);
  if (!ctx) throw new Error("usePuzzles must be used inside PuzzleProvider");
  return ctx;
}

/** Decides which puzzle to open on arrival, exactly like the original app. */
function pickStartDate(list: PuzzleSummary[]): { date: string | null; prompt: boolean } {
  const latest = list.find((p) => !p.deleted)?.date ?? null;
  const saved = getNavigationPuzzle();
  const intentional = consumeNavigationFlag();
  const exists = (d: string | null) => !!d && list.some((p) => p.date === d && !p.deleted);
  if (!saved || !exists(saved)) return { date: latest, prompt: false };
  if (intentional || saved === latest) return { date: saved, prompt: false };
  if (!hasActiveGame(saved)) return { date: latest, prompt: false };
  return { date: saved, prompt: true };
}

export function PuzzleProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<PuzzleSummary[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [date, setDate] = useState<string | null>(null);
  const [puzzle, setPuzzle] = useState<PublicPuzzle | null>(null);
  const [puzzleLoading, setPuzzleLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [showNewPuzzlePrompt, setShowNewPuzzlePrompt] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .puzzles()
      .then((items) => {
        if (cancelled) return;
        setList(items);
        const start = pickStartDate(items);
        setDate(start.date);
        setShowNewPuzzlePrompt(start.prompt);
        if (!start.date) setPuzzleLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError(true);
          setPuzzleLoading(false);
        }
      })
      .finally(() => !cancelled && setListLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!date) return;
    let cancelled = false;
    api
      .puzzle(date)
      .then((p) => !cancelled && (setPuzzle(p), setLoadError(false)))
      .catch(() => !cancelled && setLoadError(true))
      .finally(() => !cancelled && setPuzzleLoading(false));
    return () => {
      cancelled = true;
    };
  }, [date]);

  const navigate = useCallback((d: string) => {
    setPuzzleLoading(true);
    setNavigationPuzzle(d);
    setDate(d);
    window.scrollTo({ top: 0 });
  }, []);

  const value = useMemo<PuzzleContextValue>(() => {
    const idx = date ? list.findIndex((p) => p.date === date) : -1;
    const step = (dir: -1 | 1) => {
      if (idx < 0) return null;
      for (let i = idx + dir; i >= 0 && i < list.length; i += dir) if (!list[i].deleted) return list[i].date;
      return null;
    };
    const latestDate = list.find((p) => !p.deleted)?.date ?? null;
    return {
      list,
      listLoading,
      date,
      puzzle: puzzle && puzzle.date === date ? puzzle : null,
      puzzleLoading,
      loadError,
      latestDate,
      newerDate: step(-1),
      olderDate: step(1),
      numberOf: (d) => list.find((p) => p.date === d)?.number,
      navigate,
      showNewPuzzlePrompt,
      acceptNewPuzzle: () => {
        setShowNewPuzzlePrompt(false);
        if (latestDate) navigate(latestDate);
      },
      dismissNewPuzzle: () => setShowNewPuzzlePrompt(false),
    };
  }, [list, listLoading, date, puzzle, puzzleLoading, loadError, navigate, showNewPuzzlePrompt]);

  return <PuzzleContext.Provider value={value}>{children}</PuzzleContext.Provider>;
}
