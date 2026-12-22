import { connection } from "next/server";
import { todayUtc } from "@/lib/server/dates";
import { listSummaries } from "@/lib/server/puzzles";
import { json } from "@/lib/server/request";

/** Released puzzles, newest first. */
export async function GET() {
  await connection();
  const list = await listSummaries(todayUtc());
  return json(list.reverse(), { headers: { "Cache-Control": "public, max-age=60, s-maxage=60" } });
}
