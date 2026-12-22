import { scoreToGrade, type Scored } from "./utils";

/** Fewer attempts on harder puzzles with fewer reveals is better. Gave up caps at C-. */
export function calculateBrainsGrade(attempts: number, difficulty = 3, reveals = 0, isWon = true): string {
  if (!isWon) return "C-";
  const difficultyMultiplier = difficulty / 2.5;
  const idealAttempts = 5 * difficultyMultiplier;
  const attemptsPenalty = Math.max(0, attempts - idealAttempts) / idealAttempts;
  const revealsPenalty = reveals * 0.3;
  let score = 100 - attemptsPenalty * 50 - revealsPenalty * 100;
  score = Math.max(0, Math.min(100, score));
  return scoreToGrade(score);
}

/** Average closeness across questions. Gave up caps the score at 30. */
export function calculateCommonSenseGrade(questions: Scored[], isWon = true): string {
  if (questions.length === 0) return "F";
  const avg = questions.reduce((sum, q) => sum + (q.score || 0), 0) / questions.length;
  let score = (avg / 10) * 100;
  if (!isWon) score = Math.min(score, 30);
  return scoreToGrade(score);
}

/** Share of questions scoring 3 or less. Gave up caps the score at 30. */
export function calculateInsightGrade(questions: Scored[], isWon = true): string {
  if (questions.length === 0) return "F";
  const low = questions.filter((q) => (q.score || 0) <= 3).length;
  let score = (1 - low / questions.length) * 100;
  if (!isWon) score = Math.min(score, 30);
  return scoreToGrade(score);
}

/** Fewer high scores (>7) right before the finish is more decisive. Gave up is F. */
export function calculateFinisherGrade(questions: Scored[], isWon = true): string {
  if (questions.length === 0) return "F";
  if (!isWon) return "F";
  let streak = 0;
  for (let i = questions.length - 2; i >= 0; i--) {
    if ((questions[i].score || 0) > 7) streak++;
    else break;
  }
  const table = [95, 90, 85, 80, 75, 65, 55];
  const score = streak < table.length ? table[streak] : 35;
  return scoreToGrade(score);
}

export type Grades = { brains: string; commonSense: string; insight: string; finisher: string };

export function calculateAllGrades(questions: Scored[], difficulty = 3, reveals = 0, isWon = true): Grades {
  return {
    brains: calculateBrainsGrade(questions.length, difficulty, reveals, isWon),
    commonSense: calculateCommonSenseGrade(questions, isWon),
    insight: calculateInsightGrade(questions, isWon),
    finisher: calculateFinisherGrade(questions, isWon),
  };
}
