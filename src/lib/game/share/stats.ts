import { calculateStdDev, type Scored } from "./utils";

export type PlayerStats = ReturnType<typeof calculatePlayerStats>;

const avgOf = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;

export function calculatePlayerStats(questions: Scored[], elapsedTime: number, reveals: number) {
  const scores = questions.map((q) => q.score || 0);
  const attemptCount = questions.length;
  const firstHighScoreIndex = scores.findIndex((s) => s > 8);
  let peaksAndValleys = 0;
  for (let i = 1; i < scores.length - 1; i++) {
    const [prev, curr, next] = [scores[i - 1], scores[i], scores[i + 1]];
    if ((curr > prev && curr > next) || (curr < prev && curr < next)) peaksAndValleys++;
  }
  const half = Math.floor(scores.length / 2);
  const third = Math.floor(scores.length / 3);
  let lastThreeImproving = false;
  if (scores.length >= 3) {
    const [a, b, c] = scores.slice(-3);
    lastThreeImproving = a < b && b <= c;
  }
  return {
    scores,
    attemptCount,
    avgScore: avgOf(scores),
    lowScoreCount: scores.filter((s) => s <= 3).length,
    highScoreCount: scores.filter((s) => s > 7).length,
    midScoreCount: scores.filter((s) => s >= 4 && s <= 7).length,
    timePerAttempt: elapsedTime / questions.length,
    lastScore: scores[scores.length - 1],
    stdDev: calculateStdDev(scores),
    // NaN when empty, exactly like the original; comparisons are then false.
    firstHalfAvg: avgOf(scores.slice(0, half)),
    secondHalfAvg: avgOf(scores.slice(half)),
    firstHighScoreIndex,
    guessesAfterFirstHigh: firstHighScoreIndex >= 0 ? attemptCount - firstHighScoreIndex - 1 : 0,
    peaksAndValleys,
    // slice(-0) is the whole array; kept as in the original.
    earlyLowScoreCount: scores.slice(0, third).filter((s) => s < 3).length,
    latehighScoreCount: scores.slice(-third).filter((s) => s > 8).length,
    lastThreeImproving,
    reveals,
  };
}
