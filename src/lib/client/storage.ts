/**
 * Browser storage. Keeps the original Detecto keys and record shapes so
 * existing players keep their history, and adds per-puzzle progress.
 */
import type { AskedQuestion, GameStatus } from "@/lib/game/types";

const GAME_KEY = "wdih-game-data";
const NAV_KEY = "wdih-navigation-puzzle";
const NAV_FLAG_KEY = "wdih-navigation-intentional";
const HAS_PLAYED_KEY = "wdih-has-played";
const SESSION_KEY = "wdih-session-started";
const ONBOARDING_KEY = "wdih-onboarding-step";
const RATING_PREFIX = "rating_";

export type Texts = { points: Record<number, string>; hints: Record<number, string>; solution?: string };

export type Progress = {
  puzzleId: string;
  questions: AskedQuestion[];
  bestScore: number;
  totalClosenessScore: number;
  gameStatus: GameStatus;
  elapsedTime: number;
  answeredPoints: boolean[];
  unlockedHintPoints: boolean[];
  pointReveals: number;
  texts?: Texts;
};

export type CompletedRecord = {
  puzzleId: string;
  puzzle_no: number;
  completedDate: string;
  questionCount: number;
  bestScore: number;
  status: "won" | "gave_up";
  elapsedTime: number;
  pointReveals: number;
  answeredPoints: boolean[];
  unlockedHintPoints: boolean[];
  questions: AskedQuestion[];
  totalClosenessScore?: number;
  texts?: Texts;
};

type GameData = { version: 2; progress: Record<string, Progress>; completedPuzzles: CompletedRecord[] };

const isBrowser = () => typeof window !== "undefined";

function read<T>(store: Storage | undefined, key: string): T | null {
  try {
    const raw = store?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function local(): Storage | undefined {
  return isBrowser() ? window.localStorage : undefined;
}
function session(): Storage | undefined {
  return isBrowser() ? window.sessionStorage : undefined;
}

function safeSet(store: Storage | undefined, key: string, value: string) {
  try {
    store?.setItem(key, value);
  } catch {
    /* storage full or blocked: play continues without saving */
  }
}

/** Loads game data, upgrading the original single-progress format. */
export function loadGameData(): GameData {
  const raw = read<Record<string, unknown>>(local(), GAME_KEY);
  if (!raw) return { version: 2, progress: {}, completedPuzzles: [] };
  const completedPuzzles = Array.isArray(raw.completedPuzzles) ? (raw.completedPuzzles as CompletedRecord[]) : [];
  if (raw.version === 2) {
    return { version: 2, progress: (raw.progress as Record<string, Progress>) ?? {}, completedPuzzles };
  }
  const progress: Record<string, Progress> = {};
  const legacy = raw.currentProgress as Progress | null | undefined;
  if (legacy?.puzzleId && !completedPuzzles.some((c) => c.puzzleId === legacy.puzzleId)) {
    progress[legacy.puzzleId] = { ...legacy, pointReveals: Number(legacy.pointReveals) || 0 };
  }
  return { version: 2, progress, completedPuzzles };
}

function saveGameData(data: GameData) {
  safeSet(local(), GAME_KEY, JSON.stringify(data));
}

/** Saved state for a puzzle: a finished record wins over in-progress state. */
export function loadPuzzleState(date: string): Progress | null {
  const data = loadGameData();
  const done = data.completedPuzzles.find((c) => c.puzzleId === date);
  if (done) {
    return {
      puzzleId: date,
      questions: done.questions ?? [],
      bestScore: done.bestScore ?? 0,
      totalClosenessScore:
        done.totalClosenessScore ?? (done.questions ?? []).reduce((s, q) => s + (q.score || 0), 0),
      gameStatus: done.status,
      elapsedTime: done.elapsedTime ?? 0,
      answeredPoints: done.answeredPoints ?? [],
      unlockedHintPoints: done.unlockedHintPoints ?? [],
      pointReveals: Number(done.pointReveals) || 0,
      texts: done.texts,
    };
  }
  return data.progress[date] ?? null;
}

export function saveProgress(p: Progress) {
  const data = loadGameData();
  data.progress[p.puzzleId] = p;
  saveGameData(data);
}

export function saveCompleted(p: Progress, puzzleNo: number) {
  if (p.gameStatus === "playing") return;
  const data = loadGameData();
  const record: CompletedRecord = {
    puzzleId: p.puzzleId,
    puzzle_no: puzzleNo,
    completedDate: p.puzzleId,
    questionCount: p.questions.length,
    bestScore: p.bestScore,
    status: p.gameStatus,
    elapsedTime: p.elapsedTime,
    pointReveals: p.pointReveals,
    answeredPoints: p.answeredPoints,
    unlockedHintPoints: p.unlockedHintPoints,
    questions: p.questions,
    totalClosenessScore: p.totalClosenessScore,
    texts: p.texts,
  };
  data.completedPuzzles = [...data.completedPuzzles.filter((c) => c.puzzleId !== p.puzzleId), record].sort(
    (a, b) => b.puzzle_no - a.puzzle_no,
  );
  delete data.progress[p.puzzleId];
  saveGameData(data);
}

export function getCompletedPuzzles(): CompletedRecord[] {
  return loadGameData().completedPuzzles;
}

export function resetAllData() {
  try {
    local()?.removeItem(GAME_KEY);
    local()?.removeItem(NAV_KEY);
    session()?.removeItem(NAV_FLAG_KEY);
  } catch {
    /* ignore */
  }
}

/** True when there are questions on an unfinished puzzle. */
export function hasActiveGame(date: string): boolean {
  const data = loadGameData();
  if (data.completedPuzzles.some((c) => c.puzzleId === date)) return false;
  return (data.progress[date]?.questions?.length ?? 0) > 0;
}

// --- navigation -----------------------------------------------------------

export const getNavigationPuzzle = (): string | null => {
  try {
    return local()?.getItem(NAV_KEY) ?? null;
  } catch {
    return null;
  }
};

export function setNavigationPuzzle(date: string) {
  safeSet(local(), NAV_KEY, date);
  safeSet(session(), NAV_FLAG_KEY, "true");
}

/** Whether the player picked this puzzle earlier in this browser session. */
export function consumeNavigationFlag(): boolean {
  try {
    const was = session()?.getItem(NAV_FLAG_KEY) === "true";
    session()?.removeItem(NAV_FLAG_KEY);
    return was;
  } catch {
    return false;
  }
}

// --- session, first visit, onboarding, ratings ------------------------------

export const hasStartedSession = () => {
  try {
    return session()?.getItem(SESSION_KEY) === "true";
  } catch {
    return false;
  }
};
export const markSessionStarted = () => safeSet(session(), SESSION_KEY, "true");

export const isFirstTimeUser = () => {
  try {
    return !local()?.getItem(HAS_PLAYED_KEY);
  } catch {
    return false;
  }
};
export const markUserAsPlayed = () => safeSet(local(), HAS_PLAYED_KEY, "true");

export function getOnboardingStep(): number {
  try {
    return Number.parseInt(local()?.getItem(ONBOARDING_KEY) ?? "0", 10) || 0;
  } catch {
    return 0;
  }
}
export const setOnboardingStep = (step: number) => safeSet(local(), ONBOARDING_KEY, String(step));

export function getSavedRating(date: string): number {
  try {
    return Number.parseInt(local()?.getItem(RATING_PREFIX + date) ?? "0", 10) || 0;
  } catch {
    return 0;
  }
}
export const saveRating = (date: string, rating: number) => safeSet(local(), RATING_PREFIX + date, String(rating));

// --- statistics --------------------------------------------------------------

export type Statistics = {
  totalPuzzles: number;
  wonPuzzles: number;
  avgQuestions: number;
  winRate: string | number;
  currentStreak: number;
  bestStreak: number;
};

/**
 * Same numbers as the original. Streaks count consecutive puzzle numbers won;
 * the current streak must include the latest puzzle. Numbers are re-derived
 * from dates so they stay right if numbering changes.
 */
export function getStatistics(numberOf: (date: string) => number | undefined, latestNumber: number | undefined): Statistics {
  const completed = getCompletedPuzzles();
  const total = completed.length;
  const won = completed.filter((p) => p.status === "won");
  const avg = total > 0 ? completed.reduce((s, p) => s + (p.questionCount || 0), 0) / total : 0;

  const nums = won
    .map((p) => numberOf(p.puzzleId) ?? p.puzzle_no)
    .filter((n): n is number => typeof n === "number")
    .sort((a, b) => a - b);

  let bestStreak = 0;
  let run = 0;
  let prev: number | undefined;
  for (const n of nums) {
    run = prev !== undefined && n === prev + 1 ? run + 1 : n === prev ? run : 1;
    bestStreak = Math.max(bestStreak, run);
    prev = n;
  }

  let currentStreak = 0;
  if (latestNumber !== undefined && nums.includes(latestNumber)) {
    const set = new Set(nums);
    for (let n = latestNumber; set.has(n); n--) currentStreak++;
  }

  return {
    totalPuzzles: total,
    wonPuzzles: won.length,
    avgQuestions: Math.round(avg * 10) / 10,
    winRate: total > 0 ? ((won.length / total) * 100).toFixed(1) : 0,
    currentStreak,
    bestStreak,
  };
}
