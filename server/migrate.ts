import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { Pool } from "pg";
import { lessons, paths, moduleFor } from "../domain/content.js";

export async function migrate(pool: Pool) {
  const sql = await readFile("db/001.sql", "utf8");
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(761234)");
    await client.query(sql);
    for (const path of paths) {
      await client.query(
        "INSERT INTO paths VALUES($1,$2,$3) ON CONFLICT DO NOTHING",
        [path.id, path.name, path.description],
      );
      for (const [index, title] of path.modules.entries())
        await client.query(
          "INSERT INTO modules VALUES($1,$2,$3) ON CONFLICT DO NOTHING",
          [path.id, index, title],
        );
    }
    for (const [index, lesson] of lessons.entries()) {
      const { id, path, starter, ...content } = lesson;
      await client.query(
        "INSERT INTO lessons VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING",
        [id, path, moduleFor(lesson), index, content],
      );
      await client.query(
        "INSERT INTO exercises VALUES($1,$1) ON CONFLICT DO NOTHING",
        [id],
      );
      const existing = await client.query(
        "INSERT INTO exercise_versions VALUES($1,1,$2,$1) ON CONFLICT(exercise_id,version) DO UPDATE SET starter=EXCLUDED.starter WHERE exercise_versions.starter=EXCLUDED.starter AND exercise_versions.validation_id=EXCLUDED.validation_id RETURNING version",
        [id, starter],
      );
      if (!existing.rowCount)
        throw new Error("Exercise version differs from the installed seed.");
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required.");
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    await migrate(pool);
    console.log("SkillLab schema and curriculum ready.");
  } finally {
    await pool.end();
  }
}
