import "server-only";
import { connect, type Db } from "./connect";

export type { Db };

// Kept on globalThis because Next can load this module more than once per
// process (pages and route handlers are bundled separately), and a local
// PGlite database must only be opened once.
const store = globalThis as typeof globalThis & { __detectoDb?: Promise<Db> };

/** Lazily connects once per server instance, so builds work without DATABASE_URL. */
export function getDb(): Promise<Db> {
  let pending = store.__detectoDb;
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
    pending.catch(() => {
      if (store.__detectoDb === pending) store.__detectoDb = undefined;
    });
    store.__detectoDb = pending;
  }
  return pending;
}

/** Tests inject an in-memory database. */
export function setDb(instance: Db | undefined): void {
  store.__detectoDb = instance ? Promise.resolve(instance) : undefined;
}
