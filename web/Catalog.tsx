import { Link, useSearchParams } from "react-router-dom";
import { lessons, paths, type Lesson } from "../domain/content.js";
import { progress } from "../domain/progress.js";
import type { Report } from "./api.js";

export function Catalog({
  selected,
  report,
  progressReady = true,
  onNavigate,
}: {
  selected?: Lesson;
  report: Report;
  progressReady?: boolean;
  onNavigate: () => void;
}) {
  const [params, change] = useSearchParams();
  const query = params.get("q") ?? "";
  const filter = params.get("topic") ?? "";
  const matches = lessons.filter(
    (lesson) =>
      (!filter || filter === lesson.path) &&
      [
        lesson.title,
        lesson.task,
        lesson.objective,
        paths.find((p) => p.id === lesson.path)?.name,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const current = paths.find((p) => p.id === selected?.path);
  const visible =
    selected && !query && !filter
      ? matches.filter((l) => l.path === selected.path)
      : matches;
  const next =
    lessons.find((l) => l.id === report.resume) ??
    lessons.find((l) => !report.exercises.includes(l.id));
  function update(key: string, value: string) {
    const nextParams = new URLSearchParams(params);
    if (value) nextParams.set(key, value);
    else nextParams.delete(key);
    change(nextParams, { replace: key === "q" });
  }
  return (
    <nav aria-label="Learning paths" className="catalog">
      <h2>Learning paths</h2>
      <input
        name="q"
        type="search"
        placeholder="Search lessons"
        aria-label="Search lessons"
        value={query}
        onChange={(e) => update("q", e.target.value)}
      />
      <div className="filters">
        {[{ id: "", name: "All" }, ...paths].map((p) => (
          <button
            key={p.id}
            aria-pressed={filter === p.id}
            onClick={() => update("topic", p.id)}
          >
            {p.name}
          </button>
        ))}
      </div>
      {paths.map((path) => {
        const ids = lessons.filter((l) => l.path === path.id).map((l) => l.id);
        const count = progress(ids, report.exercises);
        return (
          <Link
            to={"/paths/" + path.id}
            key={path.id}
            onClick={onNavigate}
            className="pathRow"
          >
            <strong>{path.name}</strong>
            <span>
              {count.complete} / {count.total}
            </span>
          </Link>
        );
      })}
      {visible.length === 0 ? (
        <section role="status">
          <p>No matching lessons</p>
          <button onClick={() => change({})}>Clear filters</button>
        </section>
      ) : (
        <>
          <h3>
            {current && !filter && !query
              ? current.name + " lessons"
              : "Lessons"}
          </h3>
          {visible.map((l) => (
            <Link
              key={l.id}
              className="lessonRow"
              aria-current={l === selected ? "page" : undefined}
              to={"/lessons/" + l.id}
              onClick={onNavigate}
            >
              <span>
                {report.exercises.includes(l.id)
                  ? "✓"
                  : String(
                      lessons
                        .filter((item) => item.path === l.path)
                        .indexOf(l) + 1,
                    ).padStart(2, "0")}
              </span>
              {l.title}
            </Link>
          ))}
        </>
      )}
      {progressReady && next && (
        <Link
          className="continue"
          onClick={onNavigate}
          to={"/exercises/" + next.id}
        >
          Continue learning →
        </Link>
      )}
    </nav>
  );
}
