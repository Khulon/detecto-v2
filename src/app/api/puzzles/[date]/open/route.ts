import { z } from "zod";
import { open } from "@/lib/server/game-service";
import { hit, LIMITS } from "@/lib/server/ratelimit";
import { clientIp, error, json, readJson } from "@/lib/server/request";
import { puzzleForRoute } from "@/lib/server/route-helpers";

const indexes = z.array(z.number().int().min(0).max(20)).max(20).default([]);
const body = z.object({ hints: indexes, points: indexes, solution: z.boolean().default(false) });

/** Returns hint, point or solution texts as the player unlocks them. */
export async function POST(req: Request, ctx: RouteContext<"/api/puzzles/[date]/open">) {
  const { date } = await ctx.params;
  const r = await puzzleForRoute(date);
  if ("response" in r) return r.response;
  const input = await readJson(req, body);
  if (input instanceof Response) return input;
  if (!(await hit(LIMITS.reveal, clientIp(req)))) return error(429, "Too many requests");
  return json(open(r.row, input));
}
