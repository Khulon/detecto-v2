/**
 * Game rules, kept identical to the original Detecto.
 */

/** Cumulative closeness totals that unlock the next card's hint. */
export const CLUE_THRESHOLDS = [5, 15, 30, 50, 75] as const;

/** "Out of questions?" appears after every this many questions. */
export const QUESTION_BATCH = 10;

export const MAX_QUESTION_LENGTH = 150;

export function cluesFor(cardCount: number): number[] {
  return CLUE_THRESHOLDS.slice(0, cardCount);
}

/** First card that is neither answered nor hint-unlocked, or null. */
export function nextClueCard(answered: boolean[], unlocked: boolean[], cardCount: number): number | null {
  for (let i = 0; i < cardCount; i++) {
    if (!answered[i] && !unlocked[i]) return i;
  }
  return null;
}

/**
 * The eye button reveals the first unanswered card, but only while at least
 * two remain; revealing the last one would solve the puzzle for the player.
 */
export function revealableCard(answered: boolean[], cardCount: number): number | null {
  const open: number[] = [];
  for (let i = 0; i < cardCount; i++) if (!answered[i]) open.push(i);
  return open.length >= 2 ? open[0] : null;
}

export function allKeypointsFound(answered: boolean[], keypoints: boolean[]): boolean {
  return keypoints.length > 0 && keypoints.every((isKey, i) => !isKey || answered[i]);
}

export function mergeAnswered(prev: boolean[], next: boolean[], cardCount: number): boolean[] {
  return Array.from({ length: cardCount }, (_, i) => Boolean(prev[i] || next[i]));
}

export function shouldOfferMoreQuestions(questionCount: number): boolean {
  return questionCount >= QUESTION_BATCH && questionCount % QUESTION_BATCH === 0;
}

/** Score colour bands used by the dial, particles, share squares and tooltips. */
export function scoreBand(score: number): "red" | "yellow" | "green" {
  if (score >= 7) return "green";
  if (score >= 4) return "yellow";
  return "red";
}

export function formatClock(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
