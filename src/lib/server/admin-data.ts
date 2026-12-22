import "server-only";
import { and, asc, avg, count, desc, eq, sql } from "drizzle-orm";
import { updateTag } from "next/cache";
import { getDb } from "@/db/client";
import { upsertPuzzles } from "@/db/puzzle-write";
import { puzzles, questionLog, ratings } from "@/db/schema";
import { orderPoints, type PuzzleInput } from "@/lib/puzzle-input";
import { PUZZLES_TAG } from "./puzzles";

export type AdminPuzzleRow = {
  id: number;
  number: number;
  date: string;
  title: string;
  difficulty: number;
  deleted: boolean;
  pointCount: number;
  questions: number;
  rating: number | null;
  ratingCount: number;
};

/** Every puzzle with question and rating totals, newest first. */
export async function listAdminPuzzles(): Promise<AdminPuzzleRow[]> {
  const db = await getDb();
  const [rows, q, r] = await Promise.all([
    db
      .select({
        id: puzzles.id,
        date: puzzles.publishDate,
        title: puzzles.title,
        difficulty: puzzles.difficulty,
        deleted: puzzles.deleted,
        points: puzzles.points,
      })
      .from(puzzles)
      .orderBy(asc(puzzles.publishDate)),
    db.select({ id: questionLog.puzzleId, n: count() }).from(questionLog).groupBy(questionLog.puzzleId),
    db
      .select({ id: ratings.puzzleId, avg: avg(ratings.rating), n: count() })
      .from(ratings)
      .groupBy(ratings.puzzleId),
  ]);
  const qs = new Map(q.map((x) => [x.id, Number(x.n)]));
  const rs = new Map(r.map((x) => [x.id, x]));
  return rows
    .map((p, i) => ({
      id: p.id,
      number: i + 1,
      date: p.date,
      title: p.title,
      difficulty: p.difficulty,
      deleted: p.deleted,
      pointCount: p.points.length,
      questions: qs.get(p.id) ?? 0,
      rating: rs.get(p.id)?.avg != null ? Math.round(Number(rs.get(p.id)!.avg) * 10) / 10 : null,
      ratingCount: Number(rs.get(p.id)?.n ?? 0),
    }))
    .reverse();
}

export async function getPuzzle(id: number) {
  const db = await getDb();
  const [row] = await db.select().from(puzzles).where(eq(puzzles.id, id));
  return row ?? null;
}

/** Days with no puzzle between the first puzzle and the last one. */
export function missingDates(dates: string[]): string[] {
  if (dates.length < 2) return [];
  const have = new Set(dates);
  const sorted = [...dates].sort();
  const out: string[] = [];
  const day = new Date(`${sorted[0]}T00:00:00Z`);
  const end = new Date(`${sorted[sorted.length - 1]}T00:00:00Z`);
  while (day < end) {
    day.setUTCDate(day.getUTCDate() + 1);
    const iso = day.toISOString().slice(0, 10);
    if (!have.has(iso)) out.push(iso);
  }
  return out;
}

/** The day after the latest puzzle, or today if there are none. */
export function nextFreeDate(dates: string[], today: string): string {
  if (!dates.length) return today;
  const last = [...dates].sort().at(-1)!;
  const d = new Date(`${last}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  const next = d.toISOString().slice(0, 10);
  return next < today ? today : next;
}

export class DateTakenError extends Error {}

export async function savePuzzle(input: PuzzleInput, id?: number): Promise<number> {
  const db = await getDb();
  const values = { ...input, points: orderPoints(input.points) };
  const [clash] = await db
    .select({ id: puzzles.id })
    .from(puzzles)
    .where(
      id
        ? and(eq(puzzles.publishDate, values.publishDate), sql`${puzzles.id} <> ${id}`)
        : eq(puzzles.publishDate, values.publishDate),
    );
  if (clash) throw new DateTakenError(`Another puzzle already uses ${values.publishDate}`);
  let savedId: number;
  if (id) {
    const [row] = await db
      .update(puzzles)
      .set({ ...values, updatedAt: sql`now()` })
      .where(eq(puzzles.id, id))
      .returning({ id: puzzles.id });
    if (!row) throw new Error("Puzzle not found");
    savedId = row.id;
  } else {
    const [row] = await db.insert(puzzles).values(values).returning({ id: puzzles.id });
    savedId = row.id;
  }
  updateTag(PUZZLES_TAG);
  return savedId;
}

export async function importPuzzles(items: PuzzleInput[], overwrite: boolean) {
  const db = await getDb();
  const result = await upsertPuzzles(
    db,
    items.map((p) => ({ ...p, points: orderPoints(p.points) })),
    overwrite,
  );
  updateTag(PUZZLES_TAG);
  return result;
}

export type QuestionRow = {
  id: number;
  question: string;
  answer: string;
  points: boolean[];
  closeness: number;
  latencyMs: number;
  createdAt: Date;
};

export async function questionsFor(puzzleId: number, page: number, pageSize = 100) {
  const db = await getDb();
  const [rows, [totals]] = await Promise.all([
    db
      .select({
        id: questionLog.id,
        question: questionLog.question,
        answer: questionLog.answer,
        points: questionLog.points,
        closeness: questionLog.closeness,
        latencyMs: questionLog.latencyMs,
        createdAt: questionLog.createdAt,
      })
      .from(questionLog)
      .where(eq(questionLog.puzzleId, puzzleId))
      .orderBy(desc(questionLog.createdAt))
      .limit(pageSize)
      .offset(page * pageSize),
    db
      .select({
        n: count(),
        closeness: avg(questionLog.closeness),
        latency: avg(questionLog.latencyMs),
        invalid: sql<number>`count(*) filter (where ${questionLog.answer} = 'invalid')`,
      })
      .from(questionLog)
      .where(eq(questionLog.puzzleId, puzzleId)),
  ]);
  return {
    rows: rows as QuestionRow[],
    total: Number(totals?.n ?? 0),
    avgCloseness: totals?.closeness != null ? Math.round(Number(totals.closeness) * 10) / 10 : null,
    avgLatencyMs: totals?.latency != null ? Math.round(Number(totals.latency)) : null,
    invalid: Number(totals?.invalid ?? 0),
  };
}

/** How often each card was matched, to spot points the AI never finds. */
export async function pointHitRates(puzzleId: number, pointCount: number): Promise<number[]> {
  const db = await getDb();
  const rows = await db.select({ points: questionLog.points }).from(questionLog).where(eq(questionLog.puzzleId, puzzleId));
  const hits = Array.from({ length: pointCount }, () => 0);
  for (const r of rows) r.points.forEach((hit, i) => hit && i < pointCount && hits[i]++);
  return hits;
}
