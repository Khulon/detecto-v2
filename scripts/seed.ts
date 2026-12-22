/** Loads data/puzzles.json into DATABASE_URL. Existing dates are left alone. */
import { readFileSync } from "node:fs";
import { puzzleInputSchema } from "../src/lib/puzzle-input";
import { upsertPuzzles } from "./db-write";

const items = puzzleInputSchema.array().parse(JSON.parse(readFileSync("data/puzzles.json", "utf8")));
upsertPuzzles(items, process.argv.includes("--overwrite")).then(
  (r) => console.log(r),
  (e) => {
    console.error(e);
    process.exit(1);
  },
);
