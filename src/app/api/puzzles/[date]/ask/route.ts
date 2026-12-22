import { after } from "next/server";
import { z } from "zod";
import { MAX_QUESTION_LENGTH } from "@/lib/game/rules";
import { ask, logQuestion } from "@/lib/server/game-service";
import { complete } from "@/lib/server/llm";
import { hit, LIMITS, sweep } from "@/lib/server/ratelimit";
import { clientIp, error, json, readJson } from "@/lib/server/request";
import { puzzleForRoute } from "@/lib/server/route-helpers";
import { verifyTurnstile } from "@/lib/server/turnstile";

const body = z.object({
  question: z.string().trim().min(1, "Question is required").max(MAX_QUESTION_LENGTH, "Question is too long"),
  turnstileToken: z.string().max(4096).optional(),
});

export async function POST(req: Request, ctx: RouteContext<"/api/puzzles/[date]/ask">) {
  const { date } = await ctx.params;
  const r = await puzzleForRoute(date);
  if ("response" in r) return r.response;
  const input = await readJson(req, body);
  if (input instanceof Response) return input;

  const ip = clientIp(req);
  if (!(await hit(LIMITS.chatPerMinute, ip)) || !(await hit(LIMITS.chatPerDay, ip))) {
    return error(429, "You're asking very fast. Please wait a moment and try again.");
  }
  if (!(await verifyTurnstile(input.turnstileToken, ip))) {
    return error(403, "Security check failed. Please refresh the page and try again.");
  }

  try {
    const result = await ask(r.row, input.question, complete);
    if (process.env.LOG_QUESTIONS !== "false") {
      after(() => logQuestion(r.row.id, input.question, result).catch((e) => console.error("log failed", e)));
    }
    if (Math.random() < 0.01) after(() => sweep().catch(() => {}));
    const { latencyMs: _latency, ...payload } = result;
    void _latency;
    return json(payload);
  } catch (e) {
    console.error("ask failed", e);
    return error(502, "Service temporarily unavailable. Please try again.");
  }
}
