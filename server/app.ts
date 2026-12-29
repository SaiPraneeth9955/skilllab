import express, { type ErrorRequestHandler, type Request } from "express";
import { randomBytes, randomUUID, createHash } from "node:crypto";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import type { Pool } from "pg";
import { z } from "zod";
import { paths, lessons, lessonById } from "../domain/content.js";
import { source, revision } from "../domain/progress.js";
import { draft, save, progressFor, record } from "./storage.js";

const empty = z.strictObject({});
const attempt = z.strictObject({
  id: z.uuid(),
  exercise: z.string().max(32),
  version: z.literal(1),
  passed: z.boolean(),
});
const draftInput = z.strictObject({ source, revision });
const hash = (token: string) =>
  createHash("sha256").update(token).digest("hex");
const sessionLifetime = 30 * 86400000;
const noSession = {
  error: "Guest session expired. Start a new session to continue.",
};
const missing = { error: "Resource unavailable." };
const invalid = { error: "Check the submitted fields." };
const conflict = {
  error: "The saved record has changed. Review it before retrying.",
};
const unavailable = { error: "Storage unavailable. Retry shortly." };

async function session(pool: Pool, req: Request) {
  const token = req.headers.cookie?.match(
    /(?:^|;\s*)skilllab=([a-f0-9]{64})(?:;|$)/,
  )?.[1];
  if (!token) return null;
  const result = await pool.query<{ id: string }>(
    "SELECT id FROM guests WHERE token_hash=$1 AND expires_at>now()",
    [hash(token)],
  );
  return result.rows[0]?.id ?? null;
}

export function app(pool: Pool, origin: string) {
  const server = express();
  server.disable("x-powered-by");
  server.use(
    helmet({
      strictTransportSecurity: origin.startsWith("https:") ? undefined : false,
      contentSecurityPolicy: {
        directives: {
          "frame-src": ["'self'"],
          "upgrade-insecure-requests": null,
        },
      },
    }),
  );
  const api = express.Router();
  server.use("/api/v1", api);
  api.use(
    rateLimit({
      windowMs: 60000,
      limit: 180,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: { error: "Too many requests. Wait a minute and retry." },
    }),
  );
  api.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (req.method === "GET" || req.method === "HEAD") return next();
    if (req.get("origin") !== origin)
      return res.status(403).json({ error: "Origin rejected." });
    if (!req.is("application/json"))
      return res.status(415).json({ error: "Use JSON." });
    next();
  });
  api.use(express.json({ limit: "48kb", inflate: false }));
  api.get("/health", async (_req, res) => {
    await pool.query("SELECT 1 FROM guests LIMIT 1");
    res.json({ status: "ok" });
  });
  api.get("/paths", (_req, res) => res.json(paths));
  api.get("/paths/:id", (req, res) => {
    const path = paths.find((p) => p.id === req.params.id);
    if (!path) return res.status(404).json(missing);
    res.json({ ...path, lessons: lessons.filter((l) => l.path === path.id) });
  });
  api.get("/lessons/:id", (req, res) => {
    const lesson = lessonById(req.params.id);
    if (!lesson) return res.status(404).json(missing);
    res.json(lesson);
  });
  api.get("/exercises/:id", (req, res) => {
    const lesson = lessonById(req.params.id);
    if (!lesson) return res.status(404).json(missing);
    const { id, task, starter, hints } = lesson;
    res.json({ id, version: 1, task, starter, hints });
  });
  api.post("/session", async (req, res) => {
    if (!empty.safeParse(req.body).success)
      return res.status(400).json(invalid);
    const existing = await session(pool, req);
    if (existing) return res.json({ guest: existing });
    const guest = randomUUID();
    const token = randomBytes(32).toString("hex");
    await pool.query(
      "INSERT INTO guests(id,token_hash,expires_at) VALUES($1,$2,$3)",
      [guest, hash(token), new Date(Date.now() + sessionLifetime)],
    );
    res.cookie("skilllab", token, {
      httpOnly: true,
      sameSite: "strict",
      secure: origin.startsWith("https:"),
      path: "/api/v1",
      maxAge: sessionLifetime,
    });
    res.status(201).json({ guest });
  });
  api.use(async (req, res, next) => {
    if (
      !["/progress", "/attempts"].includes(req.path) &&
      !/^\/(drafts\/[^/]+|lessons\/[^/]+\/complete)$/.test(req.path)
    )
      return res.status(404).json(missing);
    const guest = await session(pool, req);
    if (!guest) return res.status(401).json(noSession);
    res.locals.guest = guest;
    next();
  });
  api.get("/progress", async (_req, res) =>
    res.json(await progressFor(pool, res.locals.guest)),
  );
  api.get("/drafts/:id", async (req, res) => {
    if (!lessonById(req.params.id)) return res.status(404).json(missing);
    res.json(await draft(pool, res.locals.guest, req.params.id));
  });
  api.put("/drafts/:id", async (req, res) => {
    if (!lessonById(req.params.id)) return res.status(404).json(missing);
    const input = draftInput.safeParse(req.body);
    if (!input.success) return res.status(400).json(invalid);
    const saved = await save(pool, res.locals.guest, req.params.id, input.data);
    if (!saved) return res.status(409).json(conflict);
    res.json(saved);
  });
  api.post("/attempts", async (req, res) => {
    const input = attempt.safeParse(req.body);
    if (!input.success || !lessonById(input.data.exercise))
      return res.status(400).json(invalid);
    const status = await record(pool, res.locals.guest, input.data);
    res.status(status).json(status === 409 ? conflict : { id: input.data.id });
  });
  api.post("/lessons/:id/complete", async (req, res) => {
    if (!lessonById(req.params.id)) return res.status(404).json(missing);
    if (!empty.safeParse(req.body).success)
      return res.status(400).json(invalid);
    await pool.query(
      "INSERT INTO lesson_completions(guest_id,lesson_id) VALUES($1,$2) ON CONFLICT DO NOTHING",
      [res.locals.guest, req.params.id],
    );
    res.json({ id: req.params.id });
  });
  api.use((_req, res) => res.status(404).json(missing));
  const onError: ErrorRequestHandler = (error, _req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.status === 413)
      return void res.status(413).json({ error: "Request too large." });
    if (error.status === 415)
      return void res.status(415).json({ error: "Unsupported encoding." });
    if (error.status === 400) return void res.status(400).json(invalid);
    res.status(503).json(unavailable);
  };
  api.use(onError);
  return server;
}
