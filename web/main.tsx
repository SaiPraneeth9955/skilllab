import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useState,
  useRef,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, useLocation, matchPath } from "react-router-dom";
import { lessons, paths, lessonById, moduleFor } from "../domain/content.js";
import { progress } from "../domain/progress.js";
import { Catalog } from "./Catalog.js";
import { api, guestSchema, report, message, type Report } from "./api.js";
import "./style.css";

const Workspace = lazy(async () => ({
  default: (await import("./Workspace.js")).Workspace,
}));

class Boundary extends Component<{ children: ReactNode }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? (
      <main>
        <h1>SkillLab encountered a problem</h1>
        <button onClick={() => location.reload()}>
          Reload and recover draft
        </button>
      </main>
    ) : (
      this.props.children
    );
  }
}

function Library({ pathId, report }: { pathId?: string; report: Report }) {
  return (
    <>
      <h1>
        {pathId ? paths.find((p) => p.id === pathId)?.name : "Learning paths"}
      </h1>
      {paths
        .filter((p) => !pathId || p.id === pathId)
        .map((path) => (
          <section className="path" key={path.id}>
            {!pathId && (
              <h2>
                <Link to={"/paths/" + path.id}>{path.name}</Link>
              </h2>
            )}
            <p>{path.description}</p>
            {path.modules.map((name, i) => (
              <section key={name}>
                <h3>{name}</h3>
                {lessons
                  .filter((l) => l.path === path.id && moduleFor(l) === i)
                  .map((l) => (
                    <Link
                      className="listItem"
                      key={l.id}
                      to={"/lessons/" + l.id}
                    >
                      <strong>{l.title}</strong>
                      <span>
                        {l.difficulty} · {l.minutes} min
                      </span>
                      <span>
                        {report.exercises.includes(l.id)
                          ? "Exercise complete"
                          : report.lessons.includes(l.id)
                            ? "Lesson complete"
                            : "Start lesson →"}
                      </span>
                    </Link>
                  ))}
              </section>
            ))}
          </section>
        ))}
    </>
  );
}

function Session() {
  const { pathname } = useLocation();
  const [guest, setGuest] = useState("");
  const [data, setData] = useState<Report>({
    lessons: [],
    exercises: [],
    resume: null,
    attempts: [],
  });
  const [status, setStatus] = useState("");
  const [offline, setOffline] = useState(!navigator.onLine);
  const [menu, setMenu] = useState(false);
  const [history, setHistory] = useState(false);
  const heading = useRef<HTMLElement>(null);
  const controller = useRef(0);
  const route = matchPath("/:mode/:id", pathname);
  const mode = route?.params.mode;
  const id = route?.params.id ?? "";
  const path = paths.find((p) => p.id === id);
  const lesson =
    mode === "lessons" || mode === "exercises" ? lessonById(id) : undefined;
  const siblings = lessons.filter((l) => l.path === lesson?.path);
  const position = lesson ? siblings.indexOf(lesson) : -1;
  const completed = progress(
    siblings.map((l) => l.id),
    data.exercises,
  );
  const prev = siblings[position - 1],
    next = siblings[position + 1];
  const library = pathname === "/" || (mode === "paths" && !!path);
  async function refresh() {
    const request = ++controller.current;
    const latest = await api("progress", report);
    if (request === controller.current) setData(latest);
  }
  async function connect() {
    setStatus("");
    try {
      const result = await api("session", guestSchema, {});
      await refresh();
      setGuest(result.guest);
    } catch (error) {
      setStatus(message(error));
    }
  }
  useEffect(() => {
    void connect();
    function online() {
      setOffline(false);
      void connect();
    }
    function lost() {
      setOffline(true);
    }
    window.addEventListener("online", online);
    window.addEventListener("offline", lost);
    return () => {
      window.removeEventListener("online", online);
      window.removeEventListener("offline", lost);
    };
  }, []);
  useEffect(() => {
    document.title =
      (lesson?.title ?? path?.name ?? "Learning paths") + " · SkillLab";
    setMenu(false);
    setHistory(false);
    heading.current?.focus();
  }, [pathname]);
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <header>
        <Link to="/" className="brand">
          <span aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          SkillLab
        </Link>
        <button
          className="mobile"
          aria-expanded={menu}
          aria-controls="paths"
          onClick={() => setMenu(!menu)}
        >
          Paths
        </button>
        <button aria-expanded={history} onClick={() => setHistory(!history)}>
          Guest learner · History
        </button>
      </header>
      {offline && (
        <p role="status" className="banner">
          Offline. Changes can be saved on this device.
        </p>
      )}
      {status && (
        <div role="alert" className="banner">
          {status} <button onClick={() => void connect()}>Retry</button>
        </div>
      )}
      {history && (
        <section className="history">
          <h2>Recent attempts</h2>
          {data.attempts.length ? (
            data.attempts.map((item) => (
              <p key={item.id}>
                {lessonById(item.exercise)?.title} ·{" "}
                {item.passed ? "Passed" : "Try again"} ·{" "}
                {new Date(item.createdAt).toLocaleString()}
              </p>
            ))
          ) : (
            <p>Check a solution to start your history.</p>
          )}
        </section>
      )}
      <div className="layout">
        <aside id="paths" className={menu ? "open" : ""}>
          <Catalog
            selected={lesson}
            progressReady={Boolean(guest)}
            report={data}
            onNavigate={() => setMenu(false)}
          />
          {lesson && (
            <div className="progress">
              <span>
                {completed.complete} of {completed.total} exercises complete
              </span>
              <progress value={completed.complete} max={completed.total} />
            </div>
          )}
        </aside>
        <main id="main" ref={heading} tabIndex={-1}>
          {!guest && !status && <p role="status">Loading guest progress…</p>}
          {library ? (
            <Library pathId={path?.id} report={data} />
          ) : lesson ? (
            <>
              <div className="title">
                <h1>{lesson.title}</h1>
                <nav aria-label="Lesson navigation">
                  {prev && <Link to={"/lessons/" + prev.id}>← Previous</Link>}
                  {next && <Link to={"/lessons/" + next.id}>Next →</Link>}
                </nav>
              </div>
              <p className="task">{lesson.task}</p>
              <p className="meta">
                Lesson {position + 1} of {siblings.length} · {lesson.difficulty}{" "}
                · {lesson.minutes} min
              </p>
              <progress
                className="mobile"
                aria-label="Exercise progress"
                value={completed.complete}
                max={completed.total}
              />
              {guest && (
                <Suspense fallback={<p role="status">Loading lesson…</p>}>
                  <Workspace
                    key={guest + lesson.id + mode}
                    guest={guest}
                    lesson={lesson}
                    report={data}
                    reading={mode === "lessons"}
                    refresh={refresh}
                  />
                </Suspense>
              )}
            </>
          ) : (
            <>
              <h1>Lesson or page unavailable</h1>
              <Link to="/">Return to learning paths</Link>
            </>
          )}
        </main>
      </div>
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <Boundary>
    <BrowserRouter>
      <Session />
    </BrowserRouter>
  </Boundary>,
);
