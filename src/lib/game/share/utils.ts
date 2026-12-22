/** Converts a 0-100 score to a letter grade. */
export function scoreToGrade(score: number): string {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 75) return "A-";
  if (score >= 65) return "B+";
  if (score >= 55) return "B";
  if (score >= 45) return "B-";
  if (score >= 40) return "C+";
  if (score >= 30) return "C";
  if (score >= 25) return "C-";
  if (score >= 20) return "D+";
  if (score >= 15) return "D";
  if (score >= 7) return "D-";
  return "F";
}

export function calculateStdDev(scores: number[]): number {
  if (scores.length === 0) return 0;
  const avg = scores.reduce((sum, s) => sum + s, 0) / scores.length;
  const variance = scores.reduce((sum, s) => sum + (s - avg) ** 2, 0) / scores.length;
  return Math.sqrt(variance);
}

export type Scored = { score?: number };
