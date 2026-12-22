import "server-only";
import { connection } from "next/server";
import { todayUtc, DATE_RE } from "./dates";
import { findReleased } from "./puzzles";
import { error } from "./request";

/** Resolves a released puzzle for a route, or an error response. */
export async function puzzleForRoute(date: string) {
  await connection();
  if (!DATE_RE.test(date)) return { response: error(400, "Invalid date, expected YYYY-MM-DD") } as const;
  const row = await findReleased(date, todayUtc());
  if (!row) return { response: error(404, "Puzzle not found") } as const;
  return { row } as const;
}
