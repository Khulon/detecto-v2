import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

/**
 * DATABASE_URL is a Neon/Postgres URL in production. For zero-setup local
 * development and tests it can be "pglite:" (in memory) or "pglite:./path"
 * (on disk), which runs Postgres in-process via PGlite.
 */
export async function connect(url: string): Promise<{ db: Db; kind: "neon" | "pglite"; close: () => Promise<void> }> {
  if (url.startsWith("pglite:")) {
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle } = await import("drizzle-orm/pglite");
    const dir = url.slice("pglite:".length);
    const client = dir ? new PGlite(dir) : new PGlite();
    const db = drizzle(client, { schema }) as unknown as Db;
    return { db, kind: "pglite", close: () => client.close() };
  }
  const db = drizzleNeon(neon(url), { schema }) as unknown as Db;
  return { db, kind: "neon", close: async () => {} };
}

/** Applies the SQL migrations in ./drizzle. */
export async function migrate(url: string, migrationsFolder = "./drizzle"): Promise<void> {
  const { db, kind, close } = await connect(url);
  if (kind === "pglite") {
    const { migrate: run } = await import("drizzle-orm/pglite/migrator");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await run(db as any, { migrationsFolder });
  } else {
    const { migrate: run } = await import("drizzle-orm/neon-http/migrator");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await run(db as any, { migrationsFolder });
  }
  await close();
}
