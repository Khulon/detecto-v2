/**
 * Reads the "Mystery Schedule" sheet of the puzzle workbook and writes
 * data/puzzles.json (default) or upserts into DATABASE_URL (--write).
 *
 *   npm run puzzles:from-xlsx -- "Mystery Creation.xlsx"
 *   npm run puzzles:from-xlsx -- "Mystery Creation.xlsx" --write [--overwrite]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { parsePuzzleWorkbook } from "../src/lib/puzzle-xlsx";

async function main() {
  const [file, ...flags] = process.argv.slice(2);
  if (!file) throw new Error("Usage: import-xlsx <file.xlsx> [--write] [--overwrite]");
  const buf = readFileSync(file);
  const { puzzles, errors } = await parsePuzzleWorkbook(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));

  console.log(`Parsed ${puzzles.length} puzzles, ${errors.length} errors`);
  errors.forEach((e) => console.error(e));
  if (errors.length) process.exitCode = 1;

  if (flags.includes("--write")) {
    const { upsertPuzzles } = await import("./db-write");
    console.log(await upsertPuzzles(puzzles, flags.includes("--overwrite")));
  } else {
    writeFileSync("data/puzzles.json", JSON.stringify(puzzles, null, 2) + "\n");
    console.log("Wrote data/puzzles.json");
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
