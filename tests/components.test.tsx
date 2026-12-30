// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Catalog } from "../web/Catalog.js";
import { Workspace } from "../web/Workspace.js";
import { lessonById } from "../domain/content.js";
import { useDraft } from "../web/useDraft.js";
import { readDraft, writeDraft } from "../web/local.js";
import { api } from "../web/api.js";

vi.mock("../web/local.js", () => ({ readDraft: vi.fn(), writeDraft: vi.fn() }));
vi.mock("../web/api.js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../web/api.js")>()),
  api: vi.fn(),
}));
vi.mock("../web/Editor.js", () => ({
  loadEditor: async () => ({
    default: ({
      value,
      onEdit,
    }: {
      value: string;
      onEdit: (value: string) => void;
    }) => (
      <textarea
        aria-label="Test editor"
        value={value}
        onChange={(e) => onEdit(e.target.value)}
      />
    ),
  }),
}));
const report = { lessons: [], exercises: [], resume: null, attempts: [] };
const exercise = lessonById("toolbar")!;
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});
describe("Catalog", () => {
  it("waits for progress before offering the saved exercise", () => {
    const catalog = (ready: boolean) => (
      <MemoryRouter>
        <Catalog
          progressReady={ready}
          report={{ ...report, resume: ready ? "toolbar" : null }}
          onNavigate={() => {}}
        />
      </MemoryRouter>
    );
    const { rerender } = render(catalog(false));
    expect(screen.queryByText("Continue learning →")).toBeNull();
    rerender(catalog(true));
    expect(screen.getByText("Continue learning →").getAttribute("href")).toBe(
      "/exercises/toolbar",
    );
  });
  it("combines search and filtering and restores results", () => {
    render(
      <MemoryRouter>
        <Catalog report={report} onNavigate={() => {}} />
      </MemoryRouter>,
    );
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "Flexbox" },
    });
    fireEvent.click(screen.getByRole("button", { name: "HTML" }));
    expect(screen.getByText("No matching lessons")).toBeTruthy();
    fireEvent.click(screen.getByText("Clear filters"));
    expect(screen.getByText("Flexbox spacing")).toBeTruthy();
  });
});

function Harness() {
  const draft = useDraft("guest", "toolbar", "starter");
  return (
    <>
      <span>{draft.code}</span>
      <span>{draft.status}</span>
      <button onClick={draft.retry}>Retry</button>
      <button onClick={() => draft.edit("changed")}>Edit</button>
    </>
  );
}
describe("Draft recovery", () => {
  it("retries the server read after a failed initial request", async () => {
    vi.mocked(api).mockRejectedValueOnce(new Error()).mockResolvedValueOnce({
      source: "saved",
      revision: 1,
      savedAt: new Date().toISOString(),
    });
    render(<Harness />);
    await screen.findByText("starter");
    fireEvent.click(screen.getByText("Retry"));
    await screen.findByText("saved");
  });
  it("displays a local write failure", async () => {
    vi.mocked(api).mockResolvedValue(null);
    vi.mocked(writeDraft).mockRejectedValue(new Error("quota"));
    render(<Harness />);
    await screen.findByText("starter");
    fireEvent.click(screen.getByText("Edit"));
    await screen.findByText("Local save failed. Keep this tab open.");
  });
  it("reports and recovers corrupt data", async () => {
    vi.mocked(readDraft).mockResolvedValue({ source: 123 });
    vi.mocked(api).mockResolvedValue(null);
    render(<Harness />);
    await screen.findByText("Invalid local draft recovered from starter.");
  });
});
describe("Practice", () => {
  it("shows a preview, an unsuccessful check and a hint before accepting a solution", async () => {
    vi.mocked(api)
      .mockResolvedValueOnce(null)
      .mockResolvedValue({ id: "attempt" });
    render(
      <MemoryRouter>
        <Workspace
          lesson={exercise}
          guest="guest"
          report={report}
          reading={false}
          refresh={async () => {}}
        />
      </MemoryRouter>,
    );
    const editor = await screen.findByRole("textbox", { name: "Test editor" });
    fireEvent.click(screen.getByText("Run ▶"));
    expect(screen.getByTitle("Exercise preview").getAttribute("sandbox")).toBe(
      "",
    );
    fireEvent.click(screen.getByText("Check solution"));
    await screen.findByText("1 of 2 checks passed");
    fireEvent.click(screen.getByText("Hint 1 of 2"));
    expect(screen.getByText(exercise.hints[0])).toBeTruthy();
    await waitFor(() =>
      expect(screen.getByText("Attempt saved.")).toBeTruthy(),
    );
    fireEvent.change(editor, {
      target: { value: ".toolbar{display:flex;gap:16px}" },
    });
    fireEvent.click(screen.getByText("Check solution"));
    await screen.findByText("2 of 2 checks passed");
    await waitFor(() =>
      expect(screen.getByText("Attempt saved.")).toBeTruthy(),
    );
  });
});
