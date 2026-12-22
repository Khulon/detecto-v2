/**
 * Reads the "Mystery Schedule" sheet of the puzzle workbook and writes
 * data/puzzles.json (default) or upserts into DATABASE_URL (--write).
 *
 *   npm run puzzles:from-xlsx -- "Mystery Creation.xlsx"
 *   npm run puzzles:from-xlsx -- "Mystery Creation.xlsx" --write [--overwrite]
 */
import { writeFileSync } from "node:fs";
import ExcelJS from "exceljs";
import { sheetRowToInput, type PuzzleInput } from "../src/lib/puzzle-input";

function cellText(v: ExcelJS.CellValue): string {
  if (v == null) return "";
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === "object" && "richText" in v) return v.richText.map((r) => r.text).join("");
  if (typeof v === "object" && "result" in v) return String(v.result ?? "");
  if (typeof v === "object" && "text" in v) return String(v.text);
  return String(v);
}

async function main() {
  const [file, ...flags] = process.argv.slice(2);
  if (!file) throw new Error("Usage: import-xlsx <file.xlsx> [--write] [--overwrite]");
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(file);
  const ws = wb.getWorksheet("Mystery Schedule");
  if (!ws) throw new Error('Sheet "Mystery Schedule" not found');

  const puzzles: PuzzleInput[] = [];
  const errors: string[] = [];
  ws.eachRow((row, n) => {
    if (n === 1) return;
    const c = (i: number) => cellText(row.getCell(i).value).trim();
    if (!c(3)) return;
    try {
      puzzles.push(
        sheetRowToInput({
          date: c(1),
          name: c(2),
          mystery: c(3),
          solution: c(4),
          hintText: c(5),
          difficulty: c(6),
          formatted: c(7),
        }),
      );
    } catch (e) {
      errors.push(`Row ${n} (${c(2)}): ${(e as Error).message}`);
    }
  });

  console.log(`Parsed ${puzzles.length} puzzles, ${errors.length} errors`);
  errors.forEach((e) => console.error(e));
  if (errors.length) process.exitCode = 1;

  if (flags.includes("--write")) {
    const { upsertPuzzles } = await import("./db-write");
    const result = await upsertPuzzles(puzzles, flags.includes("--overwrite"));
    console.log(result);
  } else {
    writeFileSync("data/puzzles.json", JSON.stringify(puzzles, null, 2) + "\n");
    console.log("Wrote data/puzzles.json");
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
