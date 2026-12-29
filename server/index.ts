import express from "express";
import { Pool } from "pg";
import { resolve } from "node:path";
import { z } from "zod";
import { app } from "./app.js";

const settings = z
  .object({
    DATABASE_URL: z.url().refine((value) => /^postgres(ql)?:\/\//.test(value)),
    PORT: z.coerce.number().int().min(1).max(65535).default(4173),
    APP_ORIGIN: z.url().optional(),
  })
  .safeParse(process.env);
if (!settings.success)
  throw new Error("Check DATABASE_URL, PORT and APP_ORIGIN.");
const { PORT, DATABASE_URL, APP_ORIGIN } = settings.data;
const origin = APP_ORIGIN ?? "http://127.0.0.1:" + PORT;
const url = new URL(origin);
if (
  url.origin !== origin ||
  (url.protocol !== "https:" && url.hostname !== "127.0.0.1")
)
  throw new Error("Use a loopback or HTTPS origin.");
const pool = new Pool({
  connectionString: DATABASE_URL,
  max: 5,
  connectionTimeoutMillis: 3000,
  statement_timeout: 4000,
  idle_in_transaction_session_timeout: 5000,
});
pool.on("error", () => console.error("Database connection lost."));
const server = app(pool, origin);
server.use("/api", (_req, res) =>
  res.status(404).json({ error: "Unknown endpoint." }),
);
server.use(express.static("dist", { index: false, redirect: false }));
server.get("/{*path}", (req, res) => {
  if (!req.accepts("html") || req.path.startsWith("/assets/"))
    return res.sendStatus(404);
  res.sendFile(resolve("dist/index.html"));
});
const listener = server.listen(PORT, "127.0.0.1", () =>
  console.log("SkillLab listening on http://127.0.0.1:" + PORT),
);
for (const signal of ["SIGTERM", "SIGINT"])
  process.once(signal, () => listener.close(() => void pool.end()));
