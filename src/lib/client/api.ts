import type { Answer, PublicPuzzle, PuzzleSummary } from "@/lib/game/types";

const PLAYER_KEY = "detecto-player-id";

/** Anonymous random id per browser, used only so one browser rates a puzzle once. */
function playerId(): string {
  try {
    let id = localStorage.getItem(PLAYER_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(PLAYER_KEY, id);
    }
    return id;
  } catch {
    return "anonymous-player";
  }
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", "x-detecto-player": playerId(), ...init?.headers },
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new ApiError(data.error ?? `HTTP ${res.status}`, res.status);
  return data;
}

export type AskResponse = { answer: Answer; points: boolean[]; closeness: number; revealed: Record<string, string> };
export type OpenResponse = { hints: Record<string, string>; points: Record<string, string>; solution?: string };

export const api = {
  puzzles: () => call<PuzzleSummary[]>("/api/puzzles"),
  puzzle: (date: string) => call<PublicPuzzle>(`/api/puzzles/${date}`),
  ask: (date: string, question: string, turnstileToken?: string) =>
    call<AskResponse>(`/api/puzzles/${date}/ask`, { method: "POST", body: JSON.stringify({ question, turnstileToken }) }),
  open: (date: string, req: { hints?: number[]; points?: number[]; solution?: boolean }) =>
    call<OpenResponse>(`/api/puzzles/${date}/open`, { method: "POST", body: JSON.stringify(req) }),
  rate: (date: string, rating: number) =>
    call<{ average: number; count: number }>(`/api/puzzles/${date}/rate`, {
      method: "POST",
      body: JSON.stringify({ rating }),
    }),
};
