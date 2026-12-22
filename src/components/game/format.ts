/** Formats YYYY-MM-DD in UTC (the original used local time, which showed the wrong day west of UTC). */
export function formatPuzzleDate(date: string, opts: Intl.DateTimeFormatOptions): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { ...opts, timeZone: "UTC" });
}

/** "DEC 14, 2025" */
export const shortDate = (date: string) =>
  formatPuzzleDate(date, { month: "short", day: "numeric", year: "numeric" }).toUpperCase();
