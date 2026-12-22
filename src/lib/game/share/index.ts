import { formatClock, scoreBand } from "../rules";
import type { GameStatus } from "../types";
import { calculateAllGrades, type Grades } from "./grades";
import { calculateDetectivePersonality, type PersonalityResult } from "./personality";
import type { Scored } from "./utils";

export { calculateAllGrades, calculateDetectivePersonality };
export type { Grades, PersonalityResult };

export type ScoreGroups = { red: number; yellow: number; green: number };

export function scoreGroups(questions: Scored[]): ScoreGroups {
  const g = { red: 0, yellow: 0, green: 0 };
  for (const q of questions) g[scoreBand(q.score || 0)]++;
  return g;
}

export type ResultSummary = {
  isWon: boolean;
  grades: Grades;
  personality: PersonalityResult;
  groups: ScoreGroups;
};

export function summarise(
  questions: Scored[],
  status: GameStatus,
  elapsedTime: number,
  reveals: number,
  difficulty: number,
): ResultSummary {
  const isWon = status === "won";
  return {
    isWon,
    grades: calculateAllGrades(questions, difficulty, reveals, isWon),
    personality: calculateDetectivePersonality(questions, elapsedTime, reveals, isWon),
    groups: scoreGroups(questions),
  };
}

const SHARE_SCENARIO_LIMIT = 300;

/** Clipboard text, identical in wording to the original share message. */
export function buildShareText(opts: {
  puzzleNo: number;
  scenario: string;
  questionCount: number;
  elapsedTime: number;
  reveals: number;
  summary: ResultSummary;
  dash?: "—" | "–";
}): string {
  const { puzzleNo, scenario, questionCount, elapsedTime, reveals, summary } = opts;
  const { isWon, grades, personality, groups } = summary;
  const opener =
    scenario.length > SHARE_SCENARIO_LIMIT ? `${scenario.substring(0, SHARE_SCENARIO_LIMIT)}....` : scenario;
  let msg = `Detecto Case #${String(puzzleNo).padStart(3, "0")} ${opts.dash ?? "—"} ${isWon ? "Solved" : "Gave Up"} ${isWon ? "🕵️‍♂️" : "❌"}\n\n`;
  if (opener) msg += `"${opener}"\n\n`;
  msg += `Detective Personality: \n${personality.emoji} ${personality.name}\n\n`;
  msg += `🧠 Brains: ${grades.brains}\n`;
  msg += `🔍 Common Sense: ${grades.commonSense}\n`;
  msg += `🙈 Insight: ${grades.insight}\n`;
  msg += `🔥 Finisher: ${grades.finisher}\n\n`;
  if (groups.red > 0) msg += `🟥 ${groups.red} `;
  if (groups.yellow > 0) msg += `🟨 ${groups.yellow} `;
  if (groups.green > 0) msg += `🟩 ${groups.green}`;
  msg += `\n`;
  msg += `Attempts: ${questionCount} | Time: ${formatClock(elapsedTime)} | Reveals: ${reveals}\n\n`;
  msg += `Try this case → detecto.net`;
  return msg.trim();
}
