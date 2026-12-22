import ExcelJS from "exceljs";
import { sheetRowToInput, type PuzzleInput } from "./puzzle-input";

function cellText(v: ExcelJS.CellValue): string {
  if (v == null) return "";
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === "object" && "richText" in v) return v.richText.map((r) => r.text).join("");
  if (typeof v === "object" && "result" in v) return String(v.result ?? "");
  if (typeof v === "object" && "text" in v) return String(v.text);
  return String(v);
}

export type ParsedWorkbook = { puzzles: PuzzleInput[]; errors: string[] };

/**
 * Reads the "Mystery Schedule" sheet of the puzzle workbook. Columns: date,
 * name, mystery, solution, keypoint and hint text, difficulty, formatted JSON.
 */
export async function parsePuzzleWorkbook(data: ArrayBuffer): Promise<ParsedWorkbook> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(data);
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
      errors.push(`Row ${n} (${c(2) || "untitled"}): ${(e as Error).message}`);
    }
  });
  return { puzzles, errors };
}
