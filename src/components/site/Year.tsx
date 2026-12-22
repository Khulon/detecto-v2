import { cacheLife } from "next/cache";

/** Current year, refreshed daily so pages can stay prerendered. */
export async function Year() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getUTCFullYear()}</>;
}
