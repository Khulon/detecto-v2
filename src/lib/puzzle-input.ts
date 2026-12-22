import { z } from "zod";
import type { PuzzlePoint } from "@/db/schema";

export const MAX_POINTS = 5;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const isoDate = z
  .string()
  .regex(DATE_RE, "Use YYYY-MM-DD")
  .refine((s) => !Number.isNaN(Date.parse(`${s}T00:00:00Z`)), "Not a real date");

const pointSchema = z.object({
  point: z.string().trim().min(1, "Point text is required"),
  hint: z.string().trim().min(1, "Hint is required"),
  isKeypoint: z.boolean(),
});

export const puzzleInputSchema = z.object({
  publishDate: isoDate,
  title: z.string().trim().max(200).default(""),
  scenario: z.string().trim().min(1, "Scenario is required").max(4000),
  solution: z.string().trim().min(1, "Solution is required").max(8000),
  difficulty: z.coerce.number().int().min(1).max(5),
  points: z
    .array(pointSchema)
    .min(1)
    .max(MAX_POINTS)
    .refine((p) => p.some((x) => x.isKeypoint), "At least one keypoint is required"),
  deleted: z.boolean().default(false),
});

export type PuzzleInput = z.infer<typeof puzzleInputSchema>;

/**
 * Cards are shown normal points first, then keypoints, and the AI sees them in
 * that same order. Stable, so existing puzzles keep their order.
 */
export function orderPoints(points: PuzzlePoint[]): PuzzlePoint[] {
  return [...points.filter((p) => !p.isKeypoint), ...points.filter((p) => p.isKeypoint)];
}

/**
 * Parses the free-text "Keypoint and Hint" column used in the puzzle sheet:
 * blocks separated by blank lines, each with a "Hint:" line and a
 * "Point:" (normal) or "Key Point:" (keypoint) line. Numbers are optional.
 */
export function parseHintText(text: string): PuzzlePoint[] {
  const blocks = text.replace(/\r/g, "").split(/\n\s*\n/);
  const points: PuzzlePoint[] = [];
  for (const block of blocks) {
    let hint = "";
    let point = "";
    let isKeypoint = false;
    for (const raw of block.split("\n")) {
      const line = raw.trim();
      const hintMatch = /^hint\s*\d*\s*:\s*(.*)$/i.exec(line);
      const pointMatch = /^(key\s*)?point\s*\d*\s*:\s*(.*)$/i.exec(line);
      if (hintMatch) hint = hintMatch[1].trim();
      else if (pointMatch) {
        isKeypoint = Boolean(pointMatch[1]);
        point = pointMatch[2].trim();
      }
    }
    if (point) points.push({ point, hint, isKeypoint });
  }
  return points;
}

/** Shape of the "Formatted" JSON column in the sheet (and the old API). */
const legacyJsonSchema = z.object({
  mystery: z.string(),
  solution: z.string(),
  difficulty: z.coerce.number(),
  points: z.array(z.object({ point: z.string(), hint: z.string(), is_keypoint: z.boolean() })),
});

export type SheetRow = {
  date: string;
  name: string;
  mystery: string;
  solution: string;
  hintText: string;
  difficulty: number | string;
  formatted?: string | null;
};

/** Converts one sheet row to puzzle input. The Formatted JSON wins when present. */
export function sheetRowToInput(row: SheetRow): PuzzleInput {
  let scenario = row.mystery;
  let solution = row.solution;
  let difficulty = Number(row.difficulty);
  let points: PuzzlePoint[];
  if (row.formatted && row.formatted.trim()) {
    const json = legacyJsonSchema.parse(JSON.parse(row.formatted));
    scenario = json.mystery;
    solution = json.solution;
    difficulty = json.difficulty;
    points = json.points.map((p) => ({ point: p.point, hint: p.hint, isKeypoint: p.is_keypoint }));
  } else {
    points = parseHintText(row.hintText);
  }
  return puzzleInputSchema.parse({
    publishDate: row.date,
    title: row.name,
    scenario,
    solution,
    difficulty,
    points: orderPoints(points),
  });
}
