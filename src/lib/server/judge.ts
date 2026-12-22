/**
 * Turns a player's question into an answer label, matched cards and a
 * closeness score, exactly as the original backend did: two LLM calls in
 * parallel, strict validation, then overrides for invalid/irrelevant.
 */
import { ANSWERS, type Answer } from "@/lib/game/types";
import { answerPrompt, pointsPrompt } from "./prompts";

export type Completion = (system: string, user: string) => Promise<string>;

export class JudgeError extends Error {}

/** Trailing whitespace and periods removed, "?" appended if missing. */
export function normalizeQuestion(question: string): string {
  let q = question.replace(/\s+$/, "");
  while (q.endsWith(".")) q = q.slice(0, -1);
  if (!q.endsWith("?")) q += "?";
  return q;
}

/** Python repr() of a str, so the points list matches what the model was tuned on. */
export function pyRepr(s: string): string {
  const quote = s.includes("'") && !s.includes('"') ? '"' : "'";
  let out = quote;
  for (const ch of s) {
    const code = ch.codePointAt(0)!;
    if (ch === "\\") out += "\\\\";
    else if (ch === quote) out += `\\${quote}`;
    else if (ch === "\n") out += "\\n";
    else if (ch === "\r") out += "\\r";
    else if (ch === "\t") out += "\\t";
    else if (code < 0x20 || code === 0x7f) out += `\\x${code.toString(16).padStart(2, "0")}`;
    else out += ch;
  }
  return out + quote;
}

/** `{1: 'first point', 2: 'second point'}` */
export function formatPoints(points: string[]): string {
  return `{${points.map((p, i) => `${i + 1}: ${pyRepr(p)}`).join(", ")}}`;
}

export function parseJsonResponse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    const match = /\{[\s\S]*\}/.exec(text);
    if (match) return JSON.parse(match[0]);
    throw new JudgeError("Model did not return JSON");
  }
}

export function validateAnswer(raw: string): Answer {
  const a = raw.trim().toLowerCase();
  if (!(ANSWERS as readonly string[]).includes(a)) throw new JudgeError(`Invalid answer '${raw}'`);
  return a as Answer;
}

export function validatePoints(data: unknown, count: number): { points: boolean[]; closeness: number } {
  if (typeof data !== "object" || data === null || Array.isArray(data)) throw new JudgeError("Expected object");
  const { points, closeness } = data as Record<string, unknown>;
  if (typeof points !== "object" || points === null || Array.isArray(points)) {
    throw new JudgeError("Expected 'points' object");
  }
  const map = points as Record<string, unknown>;
  if (Object.keys(map).length !== count) throw new JudgeError("Wrong number of points");
  const list: boolean[] = [];
  for (let i = 1; i <= count; i++) {
    if (!(String(i) in map)) throw new JudgeError(`Missing point index '${i}'`);
    const v = map[String(i)];
    list.push(v === true || v === "true");
  }
  if (typeof closeness !== "number" || !Number.isInteger(closeness)) throw new JudgeError("closeness must be int");
  if (closeness < 0 || closeness > 10) throw new JudgeError("closeness out of range");
  return { points: list, closeness };
}

export function combine(answer: Answer, judged: { points: boolean[]; closeness: number }, count: number) {
  if (answer === "invalid") return { answer, points: Array<boolean>(count).fill(false), closeness: 1 };
  if (answer === "irrelevant") return { answer, points: Array<boolean>(count).fill(false), closeness: 3 };
  return { answer, points: judged.points, closeness: judged.closeness };
}

export async function judgeQuestion(
  puzzle: { scenario: string; solution: string; points: string[] },
  question: string,
  complete: Completion,
): Promise<{ answer: Answer; points: boolean[]; closeness: number }> {
  const q = normalizeQuestion(question);
  const count = puzzle.points.length;
  const [answerText, pointsText] = await Promise.all([
    complete(answerPrompt(puzzle.scenario, puzzle.solution), q),
    complete(pointsPrompt(puzzle.scenario, puzzle.solution, formatPoints(puzzle.points)), q),
  ]);
  const answer = validateAnswer(answerText);
  const judged = validatePoints(parseJsonResponse(pointsText), count);
  return combine(answer, judged, count);
}
