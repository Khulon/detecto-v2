import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  smallint,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/** One story fragment of a puzzle. Keypoints must all be found to win. */
export type PuzzlePoint = {
  point: string;
  hint: string;
  isKeypoint: boolean;
};

export const puzzles = pgTable(
  "puzzles",
  {
    id: serial("id").primaryKey(),
    /** Day the puzzle goes live (UTC). One puzzle per day. */
    publishDate: date("publish_date", { mode: "string" }).notNull(),
    /** Internal name, shown in admin only. */
    title: text("title").notNull().default(""),
    scenario: text("scenario").notNull(),
    solution: text("solution").notNull(),
    points: jsonb("points").$type<PuzzlePoint[]>().notNull(),
    difficulty: smallint("difficulty").notNull(),
    /** Soft delete: still counts for numbering, shown as "Mystery Deleted". */
    deleted: boolean("deleted").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("puzzles_publish_date_key").on(t.publishDate),
    check("puzzles_difficulty_range", sql`${t.difficulty} between 1 and 5`),
  ],
);

export const ratings = pgTable(
  "ratings",
  {
    id: serial("id").primaryKey(),
    puzzleId: integer("puzzle_id")
      .notNull()
      .references(() => puzzles.id, { onDelete: "cascade" }),
    /** Hash of the player's anonymous browser id; one rating per browser per puzzle. */
    voter: text("voter").notNull(),
    rating: smallint("rating").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("ratings_puzzle_voter_key").on(t.puzzleId, t.voter),
    check("ratings_rating_range", sql`${t.rating} between 1 and 5`),
  ],
);

/** Every question asked, for puzzle tuning. No personal data is stored. */
export const questionLog = pgTable(
  "question_log",
  {
    id: serial("id").primaryKey(),
    puzzleId: integer("puzzle_id")
      .notNull()
      .references(() => puzzles.id, { onDelete: "cascade" }),
    question: text("question").notNull(),
    answer: text("answer").notNull(),
    points: jsonb("points").$type<boolean[]>().notNull(),
    closeness: smallint("closeness").notNull(),
    latencyMs: integer("latency_ms").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("question_log_puzzle_idx").on(t.puzzleId, t.createdAt)],
);

/** Fixed-window counters for rate limiting. */
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
  count: integer("count").notNull(),
});

export type Puzzle = typeof puzzles.$inferSelect;
export type NewPuzzle = typeof puzzles.$inferInsert;
