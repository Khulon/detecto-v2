import { sql } from "drizzle-orm";
import { connect } from "../src/db/connect";
import { puzzles } from "../src/db/schema";
import type { PuzzleInput } from "../src/lib/puzzle-input";

/** Inserts puzzles by publish date. Existing dates are skipped unless overwrite. */
export async function upsertPuzzles(items: PuzzleInput[], overwrite = false) {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const { db, close } = await connect(url);
  let written = 0;
  for (const p of items) {
    const values = { ...p };
    const q = db.insert(puzzles).values(values);
    const res = overwrite
      ? await q
          .onConflictDoUpdate({
            target: puzzles.publishDate,
            set: { ...values, updatedAt: sql`now()` },
          })
          .returning({ id: puzzles.id })
      : await q.onConflictDoNothing({ target: puzzles.publishDate }).returning({ id: puzzles.id });
    written += res.length;
  }
  await close();
  return { total: items.length, written, skipped: items.length - written };
}
