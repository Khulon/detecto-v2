import "server-only";
import { sql } from "drizzle-orm";
import { getDb } from "@/db/client";

export type Limit = { name: string; max: number; windowSeconds: number };

export const LIMITS = {
  /** Each question costs two LLM calls. Generous for humans, stops scripts. */
  chatPerMinute: { name: "chat-m", max: 12, windowSeconds: 60 },
  chatPerDay: { name: "chat-d", max: 400, windowSeconds: 86_400 },
  rate: { name: "rate", max: 30, windowSeconds: 3_600 },
  reveal: { name: "reveal", max: 120, windowSeconds: 3_600 },
  adminLogin: { name: "admin-login", max: 10, windowSeconds: 900 },
} satisfies Record<string, Limit>;

/**
 * Fixed-window counter in one atomic upsert. Returns false when over the limit.
 */
export async function hit(limit: Limit, subject: string, now = Date.now()): Promise<boolean> {
  const windowStart = new Date(Math.floor(now / 1000 / limit.windowSeconds) * limit.windowSeconds * 1000);
  const key = `${limit.name}:${subject}`;
  const db = await getDb();
  const res = await db.execute<{ count: number }>(sql`
    insert into rate_limits (key, window_start, count)
    values (${key}, ${windowStart.toISOString()}, 1)
    on conflict (key) do update set
      count = case when rate_limits.window_start = excluded.window_start then rate_limits.count + 1 else 1 end,
      window_start = excluded.window_start
    returning count
  `);
  const rows = (Array.isArray(res) ? res : (res as { rows: { count: number }[] }).rows) as { count: number }[];
  return Number(rows[0]?.count ?? 0) <= limit.max;
}

/** Drops counters untouched for two days. Called opportunistically. */
export async function sweep(): Promise<void> {
  const db = await getDb();
  await db.execute(sql`delete from rate_limits where window_start < now() - interval '2 days'`);
}
