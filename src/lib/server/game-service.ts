import "server-only";
import { sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { questionLog, ratings } from "@/db/schema";
import type { ChatResult } from "@/lib/game/types";
import { judgeQuestion, type Completion } from "./judge";
import type { listReleased } from "./puzzles";

type Row = Awaited<ReturnType<typeof listReleased>>[number];

export async function ask(row: Row, question: string, complete: Completion): Promise<ChatResult & { latencyMs: number }> {
  const started = Date.now();
  const result = await judgeQuestion(
    { scenario: row.scenario, solution: row.solution, points: row.points.map((p) => p.point) },
    question,
    complete,
  );
  const revealed: Record<number, string> = {};
  result.points.forEach((hit, i) => {
    if (hit) revealed[i] = row.points[i].point;
  });
  return { ...result, revealed, latencyMs: Date.now() - started };
}

export async function logQuestion(puzzleId: number, question: string, r: ChatResult & { latencyMs: number }) {
  const db = await getDb();
  await db.insert(questionLog).values({
    puzzleId,
    question,
    answer: r.answer,
    points: r.points,
    closeness: r.closeness,
    latencyMs: r.latencyMs,
  });
}

/** Texts the player has earned: hints for unlocked cards, points for found ones, or everything at the end. */
export function open(row: Row, req: { hints: number[]; points: number[]; solution: boolean }) {
  const inRange = (i: number) => Number.isInteger(i) && i >= 0 && i < row.points.length;
  if (req.solution) {
    return {
      hints: Object.fromEntries(row.points.map((p, i) => [i, p.hint])),
      points: Object.fromEntries(row.points.map((p, i) => [i, p.point])),
      solution: row.solution,
    };
  }
  return {
    hints: Object.fromEntries(req.hints.filter(inRange).map((i) => [i, row.points[i].hint])),
    points: Object.fromEntries(req.points.filter(inRange).map((i) => [i, row.points[i].point])),
  };
}

/** One rating per player per puzzle; a repeat vote replaces the earlier one. */
export async function rate(puzzleId: number, voter: string, rating: number) {
  const db = await getDb();
  await db
    .insert(ratings)
    .values({ puzzleId, voter, rating })
    .onConflictDoUpdate({ target: [ratings.puzzleId, ratings.voter], set: { rating, createdAt: sql`now()` } });
}
