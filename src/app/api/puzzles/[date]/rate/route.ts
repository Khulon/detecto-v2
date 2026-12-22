import { z } from "zod";
import { rate } from "@/lib/server/game-service";
import { ratingSummary } from "@/lib/server/puzzles";
import { hit, LIMITS } from "@/lib/server/ratelimit";
import { clientIp, error, hashed, json, playerId, readJson } from "@/lib/server/request";
import { puzzleForRoute } from "@/lib/server/route-helpers";

const body = z.object({ rating: z.number().int().min(1).max(5) });

export async function POST(req: Request, ctx: RouteContext<"/api/puzzles/[date]/rate">) {
  const { date } = await ctx.params;
  const r = await puzzleForRoute(date);
  if ("response" in r) return r.response;
  const input = await readJson(req, body);
  if (input instanceof Response) return input;
  const ip = clientIp(req);
  if (!(await hit(LIMITS.rate, ip))) return error(429, "Too many requests");
  await rate(r.row.id, hashed(playerId(req) ?? `ip:${ip}`), input.rating);
  return json(await ratingSummary(r.row.id));
}
