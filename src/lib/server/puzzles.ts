import "server-only";
import { asc, avg, count, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "@/db/client";
import { puzzles, ratings, type PuzzlePoint } from "@/db/schema";
import type { PublicPuzzle, PuzzleSummary } from "@/lib/game/types";

export const PUZZLES_TAG = "puzzles";

type PuzzleRow = {
  id: number;
  date: string;
  scenario: string;
  solution: string;
  points: PuzzlePoint[];
  difficulty: number;
  deleted: boolean;
};

/** Every puzzle row, cached until an admin edit revalidates the tag. */
async function allPuzzles(): Promise<PuzzleRow[]> {
  "use cache";
  cacheTag(PUZZLES_TAG);
  cacheLife("max");
  const db = await getDb();
  return db
    .select({
      id: puzzles.id,
      date: puzzles.publishDate,
      scenario: puzzles.scenario,
      solution: puzzles.solution,
      points: puzzles.points,
      difficulty: puzzles.difficulty,
      deleted: puzzles.deleted,
    })
    .from(puzzles)
    .orderBy(asc(puzzles.publishDate));
}

/** Released puzzles (on or before `today`), oldest first, numbered from 1. */
export async function listReleased(today: string): Promise<(PuzzleRow & { number: number })[]> {
  const rows = await allPuzzles();
  return rows.filter((r) => r.date <= today).map((r, i) => ({ ...r, number: i + 1 }));
}

export async function listSummaries(today: string): Promise<PuzzleSummary[]> {
  return (await listReleased(today)).map(({ number, date, deleted }) => ({ number, date, deleted }));
}

/** A released, not deleted puzzle by date, with its number. */
export async function findReleased(date: string, today: string) {
  const row = (await listReleased(today)).find((r) => r.date === date);
  return row && !row.deleted ? row : undefined;
}

export function toPublic(row: PuzzleRow & { number: number }): PublicPuzzle {
  return {
    number: row.number,
    date: row.date,
    scenario: row.scenario,
    difficulty: row.difficulty,
    cards: row.points.map((p) => ({ isKeypoint: p.isKeypoint })),
  };
}

export async function ratingSummary(puzzleId: number) {
  const db = await getDb();
  const [r] = await db
    .select({ average: avg(ratings.rating), count: count() })
    .from(ratings)
    .where(eq(ratings.puzzleId, puzzleId));
  return { average: r?.average ? Number(r.average) : 0, count: r?.count ?? 0 };
}
