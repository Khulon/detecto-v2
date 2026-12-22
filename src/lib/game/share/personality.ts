import { calculatePlayerStats } from "./stats";
import { gaveUpPersonalities, wonPersonalities, type GaveUpStats, type Personality } from "./personalities";
import type { Scored } from "./utils";

export type PersonalityResult = { name: string; emoji: string; description: string };

function best<S>(list: Personality<S>[], stats: S) {
  const scored = list.map((p) => {
    let score = 0;
    let max = 0;
    for (const c of p.criteria) {
      max += c.weight;
      if (c.check(stats)) score += c.weight;
    }
    return { p, score, percentage: max > 0 ? (score / max) * 100 : 0 };
  });
  // Array.prototype.sort is stable, so ties keep definition order (as before).
  scored.sort((a, b) => b.score - a.score);
  return scored[0];
}

const pick = ({ name, emoji, description }: PersonalityResult): PersonalityResult => ({ name, emoji, description });

export function calculateDetectivePersonality(
  questions: Scored[],
  elapsedTime: number,
  reveals = 0,
  isWon = true,
): PersonalityResult {
  if (questions.length === 0) {
    return { name: "Deer in Headlights", emoji: "🦌", description: "Confused by many twists and turns" };
  }
  if (!isWon) {
    const scores = questions.map((q) => q.score || 0);
    const stats: GaveUpStats = {
      scores,
      avgScore: scores.reduce((s, x) => s + x, 0) / scores.length,
      highScoreCount: scores.filter((s) => s > 7).length,
      lowScoreCount: scores.filter((s) => s <= 3).length,
      lastScore: scores[scores.length - 1],
      attemptCount: questions.length,
      reveals,
    };
    return pick(best(gaveUpPersonalities, stats).p);
  }
  const top = best(wonPersonalities, calculatePlayerStats(questions, elapsedTime, reveals));
  return top.percentage >= 50
    ? pick(top.p)
    : { name: "Warm Blooded", emoji: "🌡️", description: "Solid performance, getting warmer" };
}
