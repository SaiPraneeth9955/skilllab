import { z } from "zod";

// Configure Zod before the first object schema probes dynamic compilation.
z.config({ jitless: true });

export function progress(ids: string[], completed: string[]) {
  const done = new Set(completed);
  const lessons = [...new Set(ids)];
  const total = lessons.length;
  const complete = lessons.filter((id) => done.has(id)).length;
  return {
    complete,
    total,
    percent: total ? Math.round((100 * complete) / total) : 0,
    next: lessons.find((id) => !done.has(id)) ?? null,
  };
}

export const source = z
  .string()
  .max(8192)
  .refine((value) => !value.includes("\0"));
export const revision = z.int().min(0).max(2147483646);
const envelope = z.strictObject({
  schema: z.literal(1),
  guest: z.string(),
  exercise: z.string(),
  revision,
  source,
  dirty: z.boolean(),
  savedAt: z.int().nonnegative(),
});
export type Draft = z.infer<typeof envelope>;
export function recoverDraft(value: unknown, guest: string, exercise: string) {
  const parsed = envelope.safeParse(value);
  return parsed.success &&
    parsed.data.guest === guest &&
    parsed.data.exercise === exercise
    ? parsed.data
    : null;
}

export function reconcile(
  local: Draft | null,
  remote: { source: string; revision: number } | null,
) {
  if (!local) return remote ? "remote" : "starter";
  if (!remote) return local.revision === 0 ? "local" : "conflict";
  if (remote.revision < local.revision) return "conflict";
  if (remote.source === local.source) return "remote";
  if (local.dirty)
    return remote.revision === local.revision ? "local" : "conflict";
  return remote.revision > local.revision ? "remote" : "conflict";
}
