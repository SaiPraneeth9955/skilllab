import { Client } from "pg";
const url = new URL(process.env.DATABASE_URL);
if (
  url.hostname !== "127.0.0.1" ||
  url.port !== "55437" ||
  url.pathname !== "/skilllab"
)
  throw new Error("Use the isolated SkillLab server.");
url.pathname = "/postgres";
const db = new Client({ connectionString: url.toString() });
await db.connect();
try {
  for (const name of ["skilllab", "skilllab_test"]) {
    const result = await db.query(
      "SELECT 1 FROM pg_database WHERE datname=$1",
      [name],
    );
    if (!result.rowCount) await db.query("CREATE DATABASE " + name);
  }
} finally {
  await db.end();
}
