import { z } from "zod";
import { revision, source } from "../domain/progress.js";

export const report = z.strictObject({
  lessons: z.array(z.string()),
  exercises: z.array(z.string()),
  resume: z.string().nullable(),
  attempts: z.array(
    z.strictObject({
      id: z.uuid(),
      exercise: z.string(),
      version: z.literal(1),
      passed: z.boolean(),
      createdAt: z.iso.datetime(),
    }),
  ),
});
export type Report = z.infer<typeof report>;
export const remoteDraft = z.strictObject({
  source,
  revision,
  savedAt: z.iso.datetime(),
});
export type Remote = z.infer<typeof remoteDraft>;
export const guestSchema = z.strictObject({ guest: z.uuid() });
export const receipt = z.strictObject({ id: z.string() });
export class RequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}
export async function api<T>(
  path: string,
  schema: z.ZodType<T>,
  body?: object,
  method = "POST",
) {
  const response = await fetch("/api/v1/" + path, {
    method: body ? method : "GET",
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(6000),
    cache: "no-store",
  });
  const data: unknown = await response.json();
  if (!response.ok)
    throw new RequestError(
      z.object({ error: z.string() }).safeParse(data).data?.error ??
        "Request failed.",
      response.status,
    );
  const result = schema.safeParse(data);
  if (!result.success) throw new Error("Unexpected server response.");
  return result.data;
}
export function message(error: unknown) {
  return error instanceof RequestError
    ? error.message
    : "Connection interrupted. Retry when you are online.";
}
