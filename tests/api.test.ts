import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { Pool } from "pg";
import { randomUUID } from "node:crypto";
import { app } from "../server/app.js";
import { migrate } from "../server/migrate.js";
import { report } from "../web/api.js";

const base = "/api/v1";
const origin = "http://127.0.0.1:4173";
const write = (req: request.Test) =>
  req.set("Origin", origin).set("Content-Type", "application/json");
const getApp = (pool: Pool) => app(pool, origin);

describe("E01 E03 E16: public content and validation", () => {
  const offline = new Pool({
    connectionString: "postgres://127.0.0.1:1/skilllab_test",
    connectionTimeoutMillis: 200,
  });
  const api = getApp(offline);
  afterAll(() => offline.end());
  it("returns paths and lessons, catches missing IDs and rejects unknown routes", async () => {
    expect(
      (
        await request(api)
          .get(base + "/paths")
          .expect(200)
      ).body,
    ).toHaveLength(4);
    await request(api)
      .get(base + "/paths/css")
      .expect(200);
    await request(api)
      .get(base + "/lessons/toolbar")
      .expect(200);
    await request(api)
      .get(base + "/exercises/toolbar")
      .expect(200);
    await request(api)
      .get(base + "/lessons/invalid")
      .expect(404);
    await request(api)
      .get(base + "/progress")
      .expect(401);
    await request(api)
      .get(base + "/invalid")
      .expect(404);
  });
  it("rejects foreign origins, non-JSON requests and malformed input before persistence", async () => {
    await request(api)
      .post(base + "/session")
      .set("Origin", "https://example.invalid")
      .send({})
      .expect(403);
    await request(api)
      .post(base + "/session")
      .set("Origin", origin)
      .send("abc")
      .expect(415);
    await write(request(api).post(base + "/session"))
      .send("{broken")
      .expect(400);
    await write(request(api).post(base + "/session"))
      .send({ guest: "forced" })
      .expect(400);
    await write(request(api).post(base + "/session"))
      .send({ large: "a".repeat(50000) })
      .expect(413);
  });
  it("returns a recoverable error for an unavailable DB", async () => {
    const result = await request(api)
      .get(base + "/health")
      .expect(503);
    expect(result.body.error).toBe("Storage unavailable. Retry shortly.");
  });
});

const connectionString = process.env.TEST_DATABASE_URL;
describe.skipIf(!connectionString)(
  "E12 E13 E16 E21: isolated PostgreSQL",
  () => {
    const pool = new Pool({ connectionString });
    const api = getApp(pool);
    const one = request.agent(api),
      two = request.agent(api);
    let guest: string;
    beforeAll(async () => {
      if (
        !connectionString ||
        !new URL(connectionString).pathname.endsWith("_test")
      )
        throw new Error("Use a dedicated _test database.");
      await migrate(pool);
      await migrate(pool);
      guest = (
        await write(one.post(base + "/session"))
          .send({})
          .expect(201)
      ).body.guest;
      await write(two.post(base + "/session"))
        .send({})
        .expect(201);
    });
    afterAll(() => pool.end());
    it("isolates versioned drafts, accepts idempotent retries and rejects lost updates", async () => {
      const path = base + "/drafts/toolbar";
      const draft = { source: "draft", revision: 0 };
      await write(one.put(path)).send(draft).expect(200);
      await write(one.put(path)).send(draft).expect(200);
      await write(one.put(path))
        .send({ ...draft, source: "other" })
        .expect(409);
      await write(one.put(path))
        .send({ ...draft, guest })
        .expect(400);
      await write(one.put(path))
        .send({ ...draft, revision: -1 })
        .expect(400);
      expect((await one.get(path)).body).toMatchObject({
        revision: 1,
        source: "draft",
      });
      expect((await two.get(path)).body).toBeNull();
    });
    it("records failed attempts without progress and deduplicates successful retries", async () => {
      const attempt = {
        id: randomUUID(),
        exercise: "toolbar",
        version: 1,
        passed: false,
      };
      await write(one.post(base + "/attempts"))
        .send(attempt)
        .expect(201);
      expect((await one.get(base + "/progress")).body.exercises).toEqual([]);
      const passed = { ...attempt, passed: true, id: randomUUID() };
      await write(one.post(base + "/attempts"))
        .send(passed)
        .expect(201);
      await write(one.post(base + "/attempts"))
        .send(passed)
        .expect(200);
      await write(one.post(base + "/attempts"))
        .send({ ...passed, passed: false })
        .expect(409);
      await write(one.post(base + "/attempts"))
        .send({ ...passed, id: randomUUID() })
        .expect(201);
      // Exercise a non-UTC timestamp that crosses a calendar boundary.
      await pool.query(
        "UPDATE attempts SET created_at=$1 WHERE guest_id=$2 AND id=$3",
        ["2026-01-01T00:15:00.123+05:30", guest, attempt.id],
      );
      const progress = (await one.get(base + "/progress")).body;
      expect(progress.exercises).toEqual(["toolbar"]);
      expect(progress.attempts).toHaveLength(3);
      expect(report.safeParse(progress).success).toBe(true);
      const parsed = report.parse(progress);
      expect(
        parsed.attempts.find((row) => row.id === attempt.id)?.createdAt,
      ).toBe("2025-12-31T18:45:00.123Z");
      expect((await two.get(base + "/progress")).body.exercises).toEqual([]);
    });
    it("completes lessons idempotently and handles expiry", async () => {
      for (let i = 0; i < 2; i++)
        await write(one.post(base + "/lessons/toolbar/complete"))
          .send({})
          .expect(200);
      expect((await one.get(base + "/progress")).body.lessons).toEqual([
        "toolbar",
      ]);
      await pool.query("UPDATE guests SET expires_at=now() WHERE id=$1", [
        guest,
      ]);
      await one.get(base + "/progress").expect(401);
      await write(one.post(base + "/session"))
        .send({})
        .expect(201);
    });
  },
);
