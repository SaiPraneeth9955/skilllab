import { lazy, Suspense, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { type Lesson, separator } from "../domain/content.js";
import { check, preview } from "../domain/exercises.js";
import { api, receipt, message, type Report } from "./api.js";
import { useDraft } from "./useDraft.js";
import type { Language } from "./Editor.js";

const editors = {
  html: lazy(() =>
    import("./Editor.js").then((module) => module.loadEditor("html")),
  ),
  css: lazy(() =>
    import("./Editor.js").then((module) => module.loadEditor("css")),
  ),
  js: lazy(() =>
    import("./Editor.js").then((module) => module.loadEditor("js")),
  ),
};
const filenames = { html: "index.html", css: "style.css", js: "script.js" };
type Attempt = { id: string; exercise: string; version: 1; passed: boolean };

function LessonText({
  lesson,
  report,
  onComplete,
}: {
  lesson: Lesson;
  report: Report;
  onComplete: () => void;
}) {
  return (
    <section className="reading">
      <h2>Learning objective</h2>
      <p>{lesson.objective}</p>
      <p>{lesson.explanation}</p>
      <h3>Example</h3>
      <pre>{lesson.example}</pre>
      <button
        disabled={report.lessons.includes(lesson.id)}
        onClick={onComplete}
      >
        {report.lessons.includes(lesson.id)
          ? "Lesson complete"
          : "Mark lesson complete"}
      </button>
      <Link to={"/exercises/" + lesson.id}>Practice this lesson →</Link>
    </section>
  );
}

export function Workspace({
  guest,
  lesson,
  report,
  reading,
  refresh,
}: {
  guest: string;
  lesson: Lesson;
  report: Report;
  reading: boolean;
  refresh: () => Promise<void>;
}) {
  const draft = useDraft(guest, lesson.id, lesson.starter);
  const [tab, setTab] = useState<"Code" | "Preview" | "Lesson">(
    reading ? "Lesson" : "Code",
  );
  const [file, setFile] = useState<Language>(
    lesson.path === "challenge" ? "html" : lesson.path,
  );
  const [result, setResult] = useState<ReturnType<typeof check>>();
  const [doc, setDoc] = useState<string>();
  const [error, setError] = useState("");
  const [hint, setHint] = useState(0);
  const [clicks, setClicks] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const [plain, setPlain] = useState(false);
  const [recording, setRecording] = useState(false);
  const [pending, setPending] = useState<Attempt>();
  const [saved, setSaved] = useState(false);
  const reset = useRef<HTMLDialogElement>(null);
  const code = draft.code;
  if (code === undefined) return <p role="status">Recovering draft…</p>;
  const files = lesson.path === "challenge" ? code.split(separator) : [code];
  const index =
    lesson.path === "challenge"
      ? (["html", "css", "js"] as Language[]).indexOf(file)
      : 0;
  const editable = files[index] ?? "";
  const Editor = editors[file];
  function edit(value: string) {
    const next = [...files];
    next[index] = value;
    draft.edit(next.join(separator));
    setResult(undefined);
    setError("");
    setSaved(false);
  }
  function run(count = 0) {
    try {
      setDoc(preview(lesson.id, code!, count));
      setError("");
      setClicks(count);
    } catch (error) {
      setDoc(undefined);
      setError(
        error instanceof Error
          ? error.message
          : "Check the example and run again.",
      );
    }
    setTab("Preview");
  }
  async function submit(attempt: Attempt) {
    setRecording(true);
    setPending(attempt);
    try {
      await api("attempts", receipt, attempt);
      await refresh();
      setSaved(true);
      setPending(undefined);
    } catch (error) {
      setError(message(error));
    } finally {
      setRecording(false);
    }
  }
  async function complete() {
    try {
      await api("lessons/" + lesson.id + "/complete", receipt, {});
      await refresh();
    } catch (error) {
      setError(message(error));
    }
  }
  function validate() {
    const outcome = check(lesson.id, code!);
    setResult(outcome);
    setSaved(false);
    setError("");
    void submit({
      id: crypto.randomUUID(),
      exercise: lesson.id,
      version: 1,
      passed: outcome.passed,
    });
  }
  return (
    <>
      <div className="tabs" role="group" aria-label="Workspace views">
        {(["Code", "Preview", "Lesson"] as const).map((label) => (
          <button
            key={label}
            aria-pressed={tab === label}
            onClick={() => setTab(label)}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "Lesson" && (
        <LessonText lesson={lesson} report={report} onComplete={complete} />
      )}
      {tab !== "Lesson" && (
        <>
          <div className="work" data-tab={tab}>
            <section
              className="code"
              aria-label="Code editor"
              onKeyDown={(e) => {
                if (e.ctrlKey && e.key === "Enter") {
                  e.preventDefault();
                  run();
                }
              }}
            >
              <div className="bar">
                {lesson.path === "challenge" ? (
                  (["html", "css", "js"] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setFile(lang)}
                      aria-pressed={file === lang}
                    >
                      {lang.toUpperCase()}
                    </button>
                  ))
                ) : (
                  <strong>{filenames[file]}</strong>
                )}
                <button onClick={() => setPlain(!plain)}>
                  {plain ? "Highlight code" : "Plain text"}
                </button>
              </div>
              {plain ? (
                <textarea
                  value={editable}
                  onChange={(e) => edit(e.target.value)}
                  aria-label="Code"
                  aria-describedby="keyboard-help"
                  spellCheck={false}
                />
              ) : (
                <Suspense fallback={<p role="status">Loading editor…</p>}>
                  <Editor
                    key={file}
                    language={file}
                    value={editable}
                    onEdit={edit}
                  />
                </Suspense>
              )}
            </section>
            <section className="output" aria-label="Preview">
              <div className="bar">
                <strong>Preview</strong>
                <button onClick={() => setNarrow(!narrow)}>
                  {narrow ? "Full width" : "Phone width"}
                </button>
              </div>
              <div className="stage">
                {doc ? (
                  <iframe
                    sandbox=""
                    title="Exercise preview"
                    srcDoc={doc}
                    className={narrow ? "narrow" : ""}
                  />
                ) : (
                  <p>Run your code to see the result.</p>
                )}
              </div>
              {doc && (
                <div className="actions">
                  {(lesson.id === "events" || lesson.id === "counter") && (
                    <button
                      disabled={clicks === 100}
                      onClick={() => run(clicks + 1)}
                    >
                      Simulate click ({clicks})
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setDoc(undefined);
                      setClicks(0);
                    }}
                  >
                    Stop preview
                  </button>
                </div>
              )}
            </section>
          </div>
          <section className="feedback" aria-live="polite">
            {result && (
              <>
                <strong>
                  {result.checks.filter((c) => c.ok).length} of{" "}
                  {result.checks.length} checks passed
                </strong>
                {result.checks.map((c) => (
                  <p key={c.message}>
                    {c.ok ? "✓ Met" : "Try this"} · {c.message}
                  </p>
                ))}
                <p>
                  {recording
                    ? "Recording attempt…"
                    : saved
                      ? "Attempt saved."
                      : "Attempt pending."}
                </p>
              </>
            )}
            {hint > 0 && <p>{lesson.hints[hint - 1]}</p>}
          </section>
          <div className="actions">
            <button className="primary" onClick={() => run()}>
              Run ▶
            </button>
            <button onClick={() => reset.current?.showModal()}>Reset</button>
            <button onClick={() => setHint(hint === 2 ? 0 : hint + 1)}>
              {hint === 2 ? "Hide hints" : "Hint " + (hint + 1) + " of 2"}
            </button>
            <button
              className="primary"
              disabled={recording || !!pending}
              onClick={validate}
            >
              Check solution
            </button>
            {pending && !recording && (
              <button onClick={() => void submit(pending)}>
                Retry attempt
              </button>
            )}
          </div>
          <p id="keyboard-help">
            Tab moves focus out of the editor · Ctrl + Enter runs the preview
          </p>
          <dialog ref={reset} aria-labelledby="reset-title">
            <h2 id="reset-title">Reset exercise?</h2>
            <p>Replace your draft with the starter code.</p>
            <div className="actions">
              <button autoFocus onClick={() => reset.current?.close()}>
                Cancel
              </button>
              <button
                className="primary"
                onClick={() => {
                  draft.edit(lesson.starter);
                  setHint(0);
                  setDoc(undefined);
                  setResult(undefined);
                  setError("");
                  setTab("Code");
                  reset.current?.close();
                }}
              >
                Restore starter
              </button>
            </div>
          </dialog>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="save">
        <span role="status">{draft.status}</span>
        {draft.failed && <button onClick={draft.retry}>Retry save</button>}
      </div>
      {draft.conflict !== undefined && (
        <section role="alert">
          <h3>Choose a draft</h3>
          <p>
            Another edit changed this draft. Compare the server version with
            your local code.
          </p>
          <pre>{draft.conflict?.source ?? "No server draft"}</pre>
          <button onClick={() => draft.resolveConflict(true)}>
            Keep my version
          </button>
          <button onClick={() => draft.resolveConflict(false)}>
            Restore server version
          </button>
        </section>
      )}
    </>
  );
}
