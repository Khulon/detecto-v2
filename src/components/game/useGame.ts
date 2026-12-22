"use client";

import { useCallback, useEffect, useReducer, useRef } from "react";
import { useLatest } from "@/lib/client/hooks";
import { api, ApiError } from "@/lib/client/api";
import { loadPuzzleState, saveCompleted, saveProgress, type Progress, type Texts } from "@/lib/client/storage";
import { getTurnstileToken } from "@/lib/client/turnstile";
import { allKeypointsFound, mergeAnswered } from "@/lib/game/rules";
import type { AskedQuestion, GameStatus, PublicPuzzle } from "@/lib/game/types";

export type GameState = Progress & { texts: Texts; loaded: boolean };

type Action =
  | { type: "load"; state: GameState }
  | { type: "asked"; question: AskedQuestion; revealed: Record<string, string>; cardCount: number }
  | { type: "texts"; texts: Partial<Texts> & { points?: Record<string, string>; hints?: Record<string, string> } }
  | { type: "unlock"; index: number }
  | { type: "reveal"; index: number; cardCount: number }
  | { type: "finish"; status: Exclude<GameStatus, "playing">; cardCount: number }
  | { type: "tick"; elapsed: number };

const emptyTexts = (): Texts => ({ points: {}, hints: {} });

function fresh(date: string, cardCount: number): GameState {
  return {
    puzzleId: date,
    questions: [],
    bestScore: 0,
    totalClosenessScore: 0,
    gameStatus: "playing",
    elapsedTime: 0,
    answeredPoints: Array(cardCount).fill(false),
    unlockedHintPoints: Array(cardCount).fill(false),
    pointReveals: 0,
    texts: emptyTexts(),
    loaded: true,
  };
}

function fit(arr: boolean[] | undefined, n: number): boolean[] {
  return Array.from({ length: n }, (_, i) => Boolean(arr?.[i]));
}

function reducer(s: GameState, a: Action): GameState {
  switch (a.type) {
    case "load":
      return a.state;
    case "asked": {
      const q = a.question;
      return {
        ...s,
        questions: [...s.questions, q],
        totalClosenessScore: s.totalClosenessScore + q.score,
        bestScore: Math.max(s.bestScore, q.score),
        answeredPoints: mergeAnswered(s.answeredPoints, q.points, a.cardCount),
        texts: { ...s.texts, points: { ...s.texts.points, ...a.revealed } },
      };
    }
    case "texts":
      return {
        ...s,
        texts: {
          points: { ...s.texts.points, ...a.texts.points },
          hints: { ...s.texts.hints, ...a.texts.hints },
          solution: a.texts.solution ?? s.texts.solution,
        },
      };
    case "unlock":
      return { ...s, unlockedHintPoints: s.unlockedHintPoints.map((v, i) => v || i === a.index) };
    case "reveal":
      return {
        ...s,
        answeredPoints: s.answeredPoints.map((v, i) => v || i === a.index),
        pointReveals: s.pointReveals + 1,
      };
    case "finish":
      return { ...s, gameStatus: a.status, answeredPoints: Array(a.cardCount).fill(true) };
    case "tick":
      return { ...s, elapsedTime: a.elapsed };
  }
}

const toProgress = ({ loaded: _l, ...p }: GameState): Progress => (void _l, p);

/**
 * All game state for one puzzle: questions, found cards, clues, reveals,
 * timer and persistence. Texts are fetched from the server only as earned.
 */
export function useGame(puzzle: PublicPuzzle | null) {
  const cardCount = puzzle?.cards.length ?? 0;
  const keypoints = puzzle?.cards.map((c) => c.isKeypoint) ?? [];
  const [state, dispatch] = useReducer(reducer, undefined, () => ({ ...fresh("", 0), loaded: false }));
  const stateRef = useLatest(state);
  const timerBase = useRef<{ startedAt: number; base: number } | null>(null);

  // Load saved state when the puzzle changes, then fetch any texts not cached.
  useEffect(() => {
    if (!puzzle) return;
    const saved = loadPuzzleState(puzzle.date);
    const n = puzzle.cards.length;
    const state: GameState = saved
      ? {
          ...fresh(puzzle.date, n),
          ...saved,
          answeredPoints: fit(saved.answeredPoints, n),
          unlockedHintPoints: fit(saved.unlockedHintPoints, n),
          texts: { ...emptyTexts(), ...saved.texts },
        }
      : fresh(puzzle.date, n);
    timerBase.current = null;
    dispatch({ type: "load", state });

    const finished = state.gameStatus !== "playing";
    const missingPoints = state.answeredPoints.flatMap((v, i) => (v && !state.texts.points[i] ? [i] : []));
    const missingHints = state.unlockedHintPoints.flatMap((v, i) => (v && !state.texts.hints[i] ? [i] : []));
    if ((finished && !state.texts.solution) || missingPoints.length || missingHints.length) {
      api
        .open(puzzle.date, { points: missingPoints, hints: missingHints, solution: finished })
        .then((t) => dispatch({ type: "texts", texts: t }))
        .catch(() => {});
    }
  }, [puzzle]);

  // Persist every change for the loaded puzzle.
  useEffect(() => {
    if (!state.loaded || !puzzle || state.puzzleId !== puzzle.date) return;
    const p = toProgress(state);
    if (p.gameStatus === "playing") {
      if (p.questions.length || p.pointReveals || p.unlockedHintPoints.some(Boolean)) saveProgress(p);
    } else {
      saveCompleted(p, puzzle.number);
    }
  }, [state, puzzle]);

  // Timer: starts with the first question, runs while playing.
  const playing = state.loaded && state.gameStatus === "playing" && state.questions.length > 0;
  useEffect(() => {
    if (!playing) {
      timerBase.current = null;
      return;
    }
    timerBase.current ??= { startedAt: Date.now(), base: stateRef.current.elapsedTime };
    const id = setInterval(() => {
      const t = timerBase.current;
      if (t) dispatch({ type: "tick", elapsed: t.base + Math.floor((Date.now() - t.startedAt) / 1000) });
    }, 1000);
    return () => clearInterval(id);
  }, [playing, state.puzzleId, stateRef]);

  const fetchSolution = useCallback((date: string) => {
    api
      .open(date, { solution: true })
      .then((t) => dispatch({ type: "texts", texts: t }))
      .catch(() => {});
  }, []);

  const finish = useCallback(
    (status: "won" | "gave_up") => {
      if (!puzzle || stateRef.current.gameStatus !== "playing") return;
      dispatch({ type: "finish", status, cardCount });
      fetchSolution(puzzle.date);
    },
    [puzzle, cardCount, fetchSolution, stateRef],
  );

  /** Sends a question. Resolves with an error message, or null on success. */
  const ask = useCallback(
    async (text: string): Promise<{ error: string } | { score: number; won: boolean }> => {
      if (!puzzle) return { error: "Puzzle not loaded" };
      if (stateRef.current.gameStatus !== "playing") {
        return { error: "This puzzle is already completed. Navigate to a different puzzle to play a new one." };
      }
      try {
        const token = await getTurnstileToken();
        const r = await api.ask(puzzle.date, text, token);
        const question: AskedQuestion = { text, reply: r.answer, score: r.closeness, points: r.points };
        dispatch({ type: "asked", question, revealed: r.revealed, cardCount });
        const answered = mergeAnswered(stateRef.current.answeredPoints, r.points, cardCount);
        const won = allKeypointsFound(answered, keypoints);
        return { score: r.closeness, won };
      } catch (e) {
        if (e instanceof ApiError && e.status < 500) return { error: e.message };
        return { error: "Service temporarily unavailable. Please try again." };
      }
    },
    // keypoints is derived from puzzle
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [puzzle, cardCount, stateRef],
  );

  const unlockHint = useCallback(
    (index: number) => {
      if (!puzzle) return;
      dispatch({ type: "unlock", index });
      if (!stateRef.current.texts.hints[index]) {
        api
          .open(puzzle.date, { hints: [index] })
          .then((t) => dispatch({ type: "texts", texts: t }))
          .catch(() => {});
      }
    },
    [puzzle, stateRef],
  );

  const reveal = useCallback(
    async (index: number) => {
      if (!puzzle) return;
      dispatch({ type: "reveal", index, cardCount });
      try {
        dispatch({ type: "texts", texts: await api.open(puzzle.date, { points: [index] }) });
      } catch {
        /* text appears on next load */
      }
    },
    [puzzle, cardCount],
  );

  return { state, keypoints, cardCount, ask, finish, unlockHint, reveal };
}
