import "server-only";
import { connect, type Db } from "./connect";

export type { Db };

let pending: Promise<Db> | undefined;

/** Lazily connects once per server instance, so builds work without DATABASE_URL. */
export function getDb(): Promise<Db> {
  if (!pending) {
    const url = process.env.DATABASE_URL;
    if (!url) return Promise.reject(new Error("DATABASE_URL is not set"));
    pending = connect(url).then(async ({ db, kind }) => {
      // In-process PGlite starts empty unless it's on disk, so migrate on boot.
      if (kind === "pglite") {
        const { migrate } = await import("drizzle-orm/pglite/migrator");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await migrate(db as any, { migrationsFolder: "./drizzle" });
      }
      return db;
    });
  }
  return pending;
}

/** Tests inject an in-memory database. */
export function setDb(instance: Db | undefined): void {
  pending = instance ? Promise.resolve(instance) : undefined;
}
