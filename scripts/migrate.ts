import { migrate } from "../src/db/connect";

const url = process.env.DATABASE_URL;
const optional = process.argv.includes("--if-configured");

if (!url || (optional && url.startsWith("pglite:"))) {
  if (!optional) throw new Error("DATABASE_URL is not set");
  console.log("Skipping migrations (no Postgres DATABASE_URL)");
} else {
  migrate(url).then(
    () => console.log("Migrations applied"),
    (e) => {
      console.error(e);
      process.exit(1);
    },
  );
}
