/** Today's date in UTC as YYYY-MM-DD. Puzzles go live at midnight UTC. */
export function todayUtc(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
