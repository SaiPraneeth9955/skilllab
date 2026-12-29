import { lessons, moduleFor, paths } from "../domain/content.js";
import { describe, expect, it } from "vitest";
import { progress, recoverDraft, reconcile } from "../domain/progress.js";

describe("E12, E14: path completion", () => {
  it("counts unique in-path completions, not attempts", () => {
    expect(progress(["a", "b", "c", "d"], ["b", "b", "unknown"])).toEqual({
      complete: 1,
      total: 4,
      percent: 25,
      next: "a",
    });
  });
  it("handles empty and finished paths", () => {
    expect(progress([], [])).toEqual({
      complete: 0,
      total: 0,
      percent: 0,
      next: null,
    });
    expect(progress(["a"], ["a"])).toEqual({
      complete: 1,
      total: 1,
      percent: 100,
      next: null,
    });
  });
});

const saved = {
  schema: 1 as const,
  guest: "guest",
  exercise: "toolbar",
  revision: 2,
  source: "draft",
  dirty: true,
  savedAt: 100,
};
describe("E13, E17: draft recovery", () => {
  it("recovers valid data and rejects malformed, misplaced or obsolete records", () => {
    expect(recoverDraft(saved, "guest", "toolbar")).toEqual(saved);
    for (const value of [
      null,
      {},
      { ...saved, revision: -1 },
      { ...saved, schema: 2 },
      { ...saved, source: 42 },
      { ...saved, source: "x".repeat(8193) },
      { ...saved, guest: "other" },
      { ...saved, exercise: "other" },
    ]) {
      expect(recoverDraft(value, "guest", "toolbar")).toBeNull();
    }
  });
  it("preserves offline edits and detects concurrent writes", () => {
    expect(reconcile({ ...saved, revision: 0 }, null)).toBe("local");
    expect(reconcile(saved, null)).toBe("conflict");
    expect(reconcile(saved, { revision: 2, source: "old" })).toBe("local");
    expect(reconcile(saved, { revision: 3, source: "other" })).toBe("conflict");
    expect(reconcile(saved, { revision: 3, source: "draft" })).toBe("remote");
    expect(
      reconcile({ ...saved, dirty: false }, { revision: 3, source: "other" }),
    ).toBe("remote");
    expect(
      reconcile({ ...saved, dirty: false }, { revision: 1, source: "old" }),
    ).toBe("conflict");
    expect(reconcile(null, null)).toBe("starter");
    expect(reconcile(null, { revision: 2, source: "old" })).toBe("remote");
  });
});
it("maps every lesson to a module and unique id", () => {
  expect(new Set(lessons.map((item) => item.id)).size).toBe(lessons.length);
  for (const lesson of lessons)
    expect(
      paths.find((path) => path.id === lesson.path)?.modules[moduleFor(lesson)],
    ).toBeTruthy();
});
it("keeps a divergent record when the clean local copy has the same revision", () => {
  expect(
    reconcile({ ...saved, dirty: false }, { revision: 2, source: "other" }),
  ).toBe("conflict");
  expect(
    reconcile({ ...saved, dirty: false }, { revision: 2, source: "draft" }),
  ).toBe("remote");
});
