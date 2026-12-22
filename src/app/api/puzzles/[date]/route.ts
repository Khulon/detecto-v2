import { toPublic } from "@/lib/server/puzzles";
import { json } from "@/lib/server/request";
import { puzzleForRoute } from "@/lib/server/route-helpers";

/** Scenario and card layout only. Answers are fetched as the player earns them. */
export async function GET(_req: Request, ctx: RouteContext<"/api/puzzles/[date]">) {
  const { date } = await ctx.params;
  const r = await puzzleForRoute(date);
  if ("response" in r) return r.response;
  return json(toPublic(r.row), { headers: { "Cache-Control": "public, max-age=300, s-maxage=300" } });
}
