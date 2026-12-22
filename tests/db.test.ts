import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { connect, type Db } from "@/db/connect";
import { setDb } from "@/db/client";
import { puzzles, questionLog, ratings } from "@/db/schema";
import { hit } from "@/lib/server/ratelimit";
import { logQuestion, open, rate } from "@/lib/server/game-service";

let db: Db;
let puzzleId: number;

beforeAll(async () => {
  const conn = await connect("pglite:");
  db = conn.db;
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await migrate(db as any, { migrationsFolder: "./drizzle" });
  setDb(db);
  const [row] = await db
    .insert(puzzles)
    .values({
      publishDate: "2026-01-01",
      scenario: "M",
      solution: "S",
      difficulty: 2,
      points: [
        { point: "p1", hint: "h1", isKeypoint: false },
        { point: "p2", hint: "h2", isKeypoint: true },
      ],
    })
    .returning();
  puzzleId = row.id;
});

describe("database", () => {
  it("enforces one puzzle per day", async () => {
    await expect(
      db.insert(puzzles).values({ publishDate: "2026-01-01", scenario: "x", solution: "y", difficulty: 1, points: [] }),
    ).rejects.toThrow();
  });

  it("rate limits per window", async () => {
    const limit = { name: "t", max: 2, windowSeconds: 60 };
    const t = Date.UTC(2026, 0, 1, 0, 0, 10);
    expect(await hit(limit, "ip", t)).toBe(true);
    expect(await hit(limit, "ip", t)).toBe(true);
    expect(await hit(limit, "ip", t)).toBe(false);
    expect(await hit(limit, "other", t)).toBe(true);
    expect(await hit(limit, "ip", t + 60_000)).toBe(true);
  });

  it("keeps one rating per voter", async () => {
    await rate(puzzleId, "v1", 3);
    await rate(puzzleId, "v1", 5);
    await rate(puzzleId, "v2", 4);
    const rows = await db.select().from(ratings).where(eq(ratings.puzzleId, puzzleId));
    expect(rows.map((r) => r.rating).sort()).toEqual([4, 5]);
  });

  it("logs questions", async () => {
    await logQuestion(puzzleId, "Is it?", { answer: "yes", points: [false, true], closeness: 9, revealed: {}, latencyMs: 5 });
    const rows = await db.select().from(questionLog);
    expect(rows[0]).toMatchObject({ question: "Is it?", answer: "yes", points: [false, true], closeness: 9 });
  });
});

describe("open", () => {
  const row = {
    id: 1, number: 1, date: "2026-01-01", scenario: "M", solution: "S", difficulty: 2, deleted: false,
    points: [
      { point: "p1", hint: "h1", isKeypoint: false },
      { point: "p2", hint: "h2", isKeypoint: true },
    ],
  };
  it("returns only what was asked for", () => {
    expect(open(row, { hints: [1, 9], points: [0], solution: false })).toEqual({ hints: { 1: "h2" }, points: { 0: "p1" } });
  });
  it("returns everything with the solution", () => {
    expect(open(row, { hints: [], points: [], solution: true })).toEqual({
      hints: { 0: "h1", 1: "h2" }, points: { 0: "p1", 1: "p2" }, solution: "S",
    });
  });
});
