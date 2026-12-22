import { sql } from "drizzle-orm";
import type { PuzzleInput } from "@/lib/puzzle-input";
import type { Db } from "./connect";
import { puzzles } from "./schema";

/** Inserts puzzles by publish date. Existing dates are skipped unless `overwrite`. */
export async function upsertPuzzles(db: Db, items: PuzzleInput[], overwrite = false) {
  let written = 0;
  for (const p of items) {
    const q = db.insert(puzzles).values(p);
    const res = overwrite
      ? await q
          .onConflictDoUpdate({ target: puzzles.publishDate, set: { ...p, updatedAt: sql`now()` } })
          .returning({ id: puzzles.id })
      : await q.onConflictDoNothing({ target: puzzles.publishDate }).returning({ id: puzzles.id });
    written += res.length;
  }
  return { total: items.length, written, skipped: items.length - written };
}
