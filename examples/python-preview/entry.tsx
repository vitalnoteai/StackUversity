// Independent static preview. This entry is never imported by the account app.
// A jump opens the real session without creating synthetic passes or solutions.
import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { useLog } from "../../app/sync";
import PythonCourse from "../../app/python-course";
import PythonSession from "../../app/python-session";
import {
  path,
  groups,
  position,
  passed,
  returnDelay,
} from "../../course/python";
import { scripts, topics } from "../../course/python/teaching";

const number = Number(new URLSearchParams(location.search).get("lesson"));
const node = Number.isInteger(number) ? path[number - 1] : undefined;

function TestLesson() {
  const { log, save, ready } = useLog("");
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  if (!ready || !node)
    return (
      <main className="wrap" role="status">
        Opening your lesson…
      </main>
    );
  const last = log["pass.py-app-release"];
  if (
    node.tests[0].python?.lab === "return" &&
    !passed(log, node) &&
    (!last ||
      now < last.at + returnDelay ||
      position(log, now).current !== node)
  ) {
    return (
      <main className="wrap card learn">
        <h1>Return and upgrade</h1>
        <p>
          Finish the earlier lessons and release your app in lesson 199. This
          lesson opens seven days after your release.
        </p>
        {last && (
          <p>Return on {new Date(last.at + returnDelay).toLocaleString()}.</p>
        )}
        <a href="/" className="link">
          Back to the course
        </a>
      </main>
    );
  }
  const needed = [
    ...new Set(Object.values(node.tests[0].python?.context ?? {})),
  ].filter((n) => !passed(log, path[n - 1]));
  return (
    <>
      {!!needed.length && (
        <aside className="preview-missing wrap">
          This assignment uses your own saved work from{" "}
          {needed.length === 1 ? "lesson" : "lessons"} {needed.join(", ")}. You
          can still try Learn and Practice here.{" "}
          <a href={"?lesson=" + Math.min(...needed)}>Open the earlier work</a>
        </aside>
      )}
      <PythonSession
        node={node}
        sub="Python"
        log={log}
        save={save}
        exit={() => location.assign("/")}
        next={() =>
          location.assign(number >= 199 ? "/" : "?lesson=" + (number + 1))
        }
      />
    </>
  );
}

function Preview() {
  return (
    <>
      <div className="preview-bar" role="navigation" aria-label="Preview tools">
        <form className="wrap" method="get">
          <a href="/" aria-label="Private preview · Course home">
            Private preview
          </a>
          <span>Saved on this device</span>
          <select
            aria-label="Choose a Python lesson"
            name="lesson"
            defaultValue={node?.ordinal ?? ""}
            required
          >
            <option value="" disabled>
              Jump to a lesson
            </option>
            {groups.map((group, i) => (
              <optgroup key={group.name} label={topics[i]}>
                {group.steps.map((item) => (
                  <option key={item.id} value={item.ordinal}>
                    {item.ordinal} · {scripts[item.id].topic}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <button type="submit">Open</button>
        </form>
      </div>
      {node ? (
        <TestLesson />
      ) : (
        <PythonCourse
          account=""
          name="Private preview"
          owner={false}
          settings={() => {}}
        />
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<Preview />);
