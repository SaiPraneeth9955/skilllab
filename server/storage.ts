import type { Pool, PoolClient } from "pg";

type Attempt = {
  id: string;
  exercise: string;
  passed: boolean;
  version: number;
};

export async function transaction<T>(
  pool: Pool,
  guest: string,
  work: (client: PoolClient) => Promise<T>,
) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT id FROM guests WHERE id=$1 FOR UPDATE", [guest]);
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function draft(
  db: Pool | PoolClient,
  guest: string,
  exercise: string,
) {
  const result = await db.query<{
    source: string;
    revision: number;
    savedAt: Date;
  }>(
    'SELECT source,revision,saved_at AS "savedAt" FROM drafts WHERE guest_id=$1 AND exercise_id=$2',
    [guest, exercise],
  );
  return result.rows[0] ?? null;
}

export async function save(
  pool: Pool,
  guest: string,
  exercise: string,
  input: { source: string; revision: number },
) {
  return transaction(pool, guest, async (client) => {
    const current = await draft(client, guest, exercise);
    if (current?.source === input.source) return current;
    if ((current?.revision ?? 0) !== input.revision) return null;
    const result = await client.query(
      `INSERT INTO drafts(guest_id,exercise_id,version,source,revision)
 VALUES($1,$2,1,$3,1) ON CONFLICT(guest_id,exercise_id) DO UPDATE SET
 source=EXCLUDED.source,revision=drafts.revision+1,saved_at=now() RETURNING source,revision,saved_at AS "savedAt"`,
      [guest, exercise, input.source],
    );
    return result.rows[0];
  });
}

export async function record(pool: Pool, guest: string, input: Attempt) {
  return transaction(pool, guest, async (client) => {
    const params = [
      guest,
      input.id,
      input.exercise,
      input.version,
      input.passed,
    ];
    const inserted = await client.query(
      "INSERT INTO attempts(guest_id,id,exercise_id,version,passed) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING RETURNING id",
      params,
    );
    if (!inserted.rowCount) {
      const existing = await client.query(
        "SELECT id FROM attempts WHERE guest_id=$1 AND id=$2 AND exercise_id=$3 AND version=$4 AND passed=$5",
        params,
      );
      return existing.rowCount ? 200 : 409;
    }
    if (input.passed)
      await client.query(
        "INSERT INTO exercise_completions(guest_id,exercise_id) VALUES($1,$2) ON CONFLICT DO NOTHING",
        [guest, input.exercise],
      );
    return 201;
  });
}

export async function progressFor(pool: Pool, guest: string) {
  const result = await pool.query(
    `SELECT
 ARRAY(SELECT lesson_id FROM lesson_completions WHERE guest_id=$1 ORDER BY lesson_id) AS lessons,
 ARRAY(SELECT exercise_id FROM exercise_completions WHERE guest_id=$1 ORDER BY exercise_id) AS exercises,
 (SELECT d.exercise_id FROM drafts d WHERE d.guest_id=$1
 AND NOT EXISTS(SELECT 1 FROM exercise_completions c WHERE c.guest_id=d.guest_id AND c.exercise_id=d.exercise_id)
 ORDER BY d.saved_at DESC,d.exercise_id LIMIT 1) AS resume,
 COALESCE((SELECT json_agg(recent) FROM (SELECT id,exercise_id AS exercise,version,passed,
 to_char(created_at AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS "createdAt"
 FROM attempts WHERE guest_id=$1 ORDER BY created_at DESC,id LIMIT 50) recent),'[]') AS attempts`,
    [guest],
  );
  return result.rows[0];
}
