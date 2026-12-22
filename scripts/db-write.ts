import { connect } from "../src/db/connect";
import { upsertPuzzles as upsertWith } from "../src/db/puzzle-write";
import type { PuzzleInput } from "../src/lib/puzzle-input";

/** Upserts into DATABASE_URL; see src/db/puzzle-write.ts. */
export async function upsertPuzzles(items: PuzzleInput[], overwrite = false) {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const { db, close } = await connect(url);
  try {
    return await upsertWith(db, items, overwrite);
  } finally {
    await close();
  }
}
