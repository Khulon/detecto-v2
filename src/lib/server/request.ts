import "server-only";
import { createHash } from "node:crypto";
import { z } from "zod";

/** Client IP as set by Vercel's edge (x-real-ip / first x-forwarded-for). */
export function clientIp(req: Request): string {
  return ipFromHeaders(req.headers);
}

export function ipFromHeaders(headers: Headers): string {
  return headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

/** Anonymous per-browser id sent by the app; used only to dedupe ratings. */
export function playerId(req: Request): string | undefined {
  const id = req.headers.get("x-detecto-player");
  return id && /^[a-zA-Z0-9-]{8,64}$/.test(id) ? id : undefined;
}

export function hashed(...parts: string[]): string {
  const salt = process.env.HASH_SALT ?? "detecto";
  return createHash("sha256").update([salt, ...parts].join("|")).digest("hex").slice(0, 32);
}

export function json(data: unknown, init?: ResponseInit): Response {
  return Response.json(data, { ...init, headers: { "Cache-Control": "no-store", ...init?.headers } });
}

export function error(status: number, message: string): Response {
  return json({ error: message }, { status });
}

export async function readJson<T extends z.ZodType>(req: Request, schema: T): Promise<z.infer<T> | Response> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return error(400, "Invalid JSON");
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return error(400, parsed.error.issues[0]?.message ?? "Invalid request");
  return parsed.data;
}
