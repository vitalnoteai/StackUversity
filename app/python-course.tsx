import { lazy, Suspense, useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Clock3,
  LockKeyhole,
  Play as Start,
  RefreshCw,
  Search,
  Zap,
} from "lucide-react";
import { scripts, topics } from "../course/python/teaching";
import { skillsFor } from "../course/python/mastery";
import { reviews, type Log } from "../course/engine";
import {
  groups,
  passed,
  path,
  position,
  type PythonNode,
} from "../course/python";
import { CampusHeader, type AccountProps } from "./campus-header";
import { useLog } from "./sync";
import { DesktopProject, Library, Program } from "./python-library";
import "./practical/course.css";
import "./python-work.css";
import "./python-teaching.css";

const Play = lazy(() => import("./python-session"));
const MyApp = lazy(() =>
  import("./python-app").then((m) => ({ default: m.MyApp })),
);
const Archive = lazy(() => import("./trail"));
const digit = (n: number) => String(n).padStart(2, "0");
const busy = (
  <main className="wrap loading" role="status">
    Opening your campus…
  </main>
);
const jump = () => window.scrollTo(0, 0);
const countIn = (steps: PythonNode[], log: Log) =>
  steps.filter((n) => passed(log, n)).length;
type Open = (n: PythonNode, review?: number) => void;

function LessonList({
  current,
  log,
  open,
}: {
  current?: PythonNode;
  log: Log;
  open: Open;
}) {
  const [filter, find] = useState("");
  const term = filter.trim().toLowerCase();
  const lists = groups.map((group) =>
    group.steps.filter((n) => {
      const b = n.tests[0].primer!;
      return (
        !term ||
        (/^\d+$/.test(term)
          ? Number(term) === n.ordinal
          : [
              group.name,
              topics[n.section],
              n.title,
              scripts[n.id].topic,
              scripts[n.id].extra?.title,
              scripts[n.id].extra?.code,
              b.goal,
              b.idea,
              ...skillsFor(n.tests[0].python?.key ?? ""),
              b.parts.map((p) => p[0]).join(""),
            ]
              .join(" ")
              .toLowerCase()
              .includes(term))
      );
    }),
  );
  return (
    <section id="course-map">
      <div className="maptitle">
        <h2>Course map</h2>
        <span>{path.length} lessons</span>
      </div>
      <label className="skill-search">
        <Search size={17} />
        <input
          type="search"
          value={filter}
          onChange={(e) => find(e.target.value)}
          placeholder="Number or topic"
          aria-label="Search by lesson number or topic"
        />
      </label>
      <div className="subjectstack">
        {groups.map((group, i) => {
          const here = i === current?.section;
          return (
            lists[i].length > 0 && (
              <details
                className="subjectCard course-project"
                key={group.name}
                open={here || !!term}
              >
                <summary className="subjectTop">
                  <span className="courseicon">{digit(i + 1)}</span>
                  <span className="subjecttitle">
                    <strong>{topics[i]}</strong>
                    <small>
                      Lessons {group.steps[0].ordinal}–
                      {group.steps.at(-1)!.ordinal} ·{" "}
                      {countIn(group.steps, log)} / {group.steps.length}{" "}
                      complete
                    </small>
                  </span>
                  {here && <span className="activeflag">Current</span>}
                  <ChevronRight size={18} />
                </summary>
                <div className="jr-context">
                  <p>{group.purpose}</p>
                </div>
                {lists[i].map((n) => {
                  const done = passed(log, n),
                    active = current === n;
                  return (
                    <button
                      key={n.id}
                      className={
                        "unitrow " +
                        (active ? "now" : done ? "cleared" : "future")
                      }
                      onClick={() => open(n)}
                      disabled={!active && !done}
                      aria-current={active ? "step" : undefined}
                    >
                      <span className="rail">
                        {done ? (
                          <Check size={14} />
                        ) : active ? (
                          <Start size={14} />
                        ) : (
                          <LockKeyhole size={14} />
                        )}
                      </span>
                      <span className="unitname">
                        <small>
                          Lesson {n.ordinal} · {scripts[n.id].topic}
                        </small>
                        {n.title}
                      </span>
                      <span className="rowtype">
                        {active ? "Current" : done ? "Replay" : "Locked"}
                      </span>
                    </button>
                  );
                })}
                <div className="projectpreview">
                  <small>What you’ll do on your own · {group.name}</small>
                  <p>{group.finish}</p>
                </div>
              </details>
            )
          );
        })}
        {!lists.some((ns) => ns.length) && (
          <p>No matching lessons. Try a number or a word like “list”.</p>
        )}
      </div>
    </section>
  );
}

export default function PythonCourse(props: AccountProps) {
  const state = useLog(props.account),
    { log, save, ready } = state;
  const [archive, setArchive] = useState(false),
    [route, routeTo] = useState(0);
  const [selection, select] = useState<{ node: PythonNode; review?: number }>();
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 30000);
    const resume = () => tick(Date.now());
    window.addEventListener("pageshow", resume);
    document.addEventListener("visibilitychange", resume);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pageshow", resume);
      document.removeEventListener("visibilitychange", resume);
    };
  }, []);
  if (!ready) return busy;
  const { current, count, rank, xp, waitingUntil, complete } = position(
    log,
    now,
  );
  const opens =
    waitingUntil &&
    new Date(waitingUntil).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  const queue = reviews(path, log, now),
    due = queue.filter((r) => r.ready);
  const total = path.length;
  const changeArchive = (on: boolean) => {
    setArchive(on);
    jump();
  };
  if (archive)
    return (
      <Suspense fallback={busy}>
        <Archive {...props} state={state} leave={() => changeArchive(false)} />
      </Suspense>
    );
  const go = (i: number) => {
    routeTo(i);
    select(undefined);
    jump();
  };
  const open: Open = (node, review) => {
    if (!passed(log, node) && node !== current) return;
    select({ node, review });
    jump();
  };
  const quest = current?.ordinal ?? total;
  const start = Math.min(Math.max(quest - 3, 0), total - 5);
  const list = <LessonList log={log} current={current} open={open} />;

  const home = (
    <main className="wrap campus practical-page py-campus">
      <div className="arc-board">
        <aside className="arc-links">
          <button onClick={() => go(0)}>
            <img src="/favicon.svg" alt="" />
            Home
          </button>
          <button onClick={() => go(5)}>Lessons</button>
          <button onClick={() => go(1)}>Practice</button>
          <button onClick={() => go(2)}>Mastery</button>
          <button onClick={() => go(3)}>Projects</button>
        </aside>
        <div className="arc-game">
          <div className="arc-heading">
            <div>
              <h2>Python</h2>
              <p>
                {count} of {total} lessons complete
              </p>
            </div>
            <button onClick={() => go(4)}>
              <Zap size={17} />
              {xp.toLocaleString()} XP
            </button>
          </div>
          <div className="arc-island" role="group" aria-label="Level path">
            <img src="/favicon.svg" alt="" />
            <span>
              {current
                ? "Lesson " + quest
                : complete
                  ? "Graduate"
                  : "Return week"}
            </span>
            <div className="arc-track">
              {path.slice(start, start + 5).map((n) => (
                <button
                  key={n.id}
                  disabled={n !== current && !passed(log, n)}
                  aria-current={current === n ? "step" : undefined}
                  aria-label={"Lesson " + n.ordinal + " · " + n.title}
                  onClick={() => open(n)}
                >
                  {n.ordinal}
                </button>
              ))}
            </div>
          </div>
          <section className="campus-hero">
            <div className="herocopy">
              <div className="eyebrow">
                {current
                  ? groups[current.section].name
                  : complete
                    ? "Python complete"
                    : "Release passed · 1 lesson left"}
              </div>
              <h1>
                {current?.title ??
                  (complete
                    ? "You’ve graduated Python"
                    : "Your app is ready to use")}
              </h1>
              <p>
                {current?.tests[0].primer?.goal ??
                  (opens
                    ? "Lesson " +
                      total +
                      " opens " +
                      opens +
                      ". Use your app during the week. Then come back and make a change on your own."
                    : "You built, tested and updated your own Python app. Open Projects to use it and keep a copy.")}
              </p>
              <div className="cta">
                <button
                  className="primary"
                  onClick={() => (current ? open(current) : go(3))}
                >
                  <Start size={16} />
                  {current
                    ? count
                      ? "Continue lesson"
                      : "Start lesson"
                    : "Open projects"}
                </button>
                {current && (
                  <>
                    <span>Lesson {quest}</span>
                    <span>
                      <Zap size={16} />+{current.xp} XP
                    </span>
                  </>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
      <div className="campusgrid">
        {list}
        <div className="sidebar">
          <div className="sideheading">
            <h2>Your progress</h2>
          </div>
          <section className="panel padded">
            <h3>
              {count} / {total} lessons
            </h3>
            <progress aria-label="Python progress" value={count} max={total} />
            <button className="link" onClick={() => go(2)}>
              View mastery <ArrowRight size={16} />
            </button>
            <button className="link" onClick={() => go(1)}>
              <RefreshCw size={16} />
              {due.length} reviews due
            </button>
          </section>
          <section className="panel padded">
            <h3>What you’re working toward</h3>
            <p>
              {current
                ? groups[current.section].finish
                : opens
                  ? "Your return lesson opens " + opens + "."
                  : "Revisit the programs you’ve built."}
            </p>
            <button className="link" onClick={() => go(3)}>
              My projects <ArrowRight size={16} />
            </button>
          </section>
        </div>
      </div>
    </main>
  );
  function page() {
    if (selection) {
      const { node, review } = selection;
      return (
        <Suspense fallback={busy}>
          <Play
            key={node.id + "-" + review}
            node={node}
            sub="Python"
            log={log}
            save={save}
            exit={() => go(route)}
            review={review}
            next={() => (current && node !== current ? open(current) : go(0))}
          />
        </Suspense>
      );
    }
    if (!route) return home;
    if (route === 5)
      return (
        <main className="wrap campus practical-page py-campus">{list}</main>
      );
    if (route === 1)
      return (
        <main className="wrap subpage practical-page py-campus">
          <h1>Practice</h1>
          <p>
            Review a lesson two days after you pass, then five and fourteen days
            after each review. Replay a lesson anytime.
          </p>
          <div className="subjectstack">
            {!queue.length && <p>No reviews are waiting.</p>}
            {queue.map(({ node, tries, due, ready }) => (
              <button
                key={node.id}
                className="panel between"
                disabled={!ready}
                onClick={() => open(node as PythonNode, tries)}
              >
                <span>
                  {node.ordinal} · {node.title}
                  <small>Review {tries + 1} of 3</small>
                </span>
                {ready ? (
                  <ArrowRight size={18} />
                ) : (
                  <span>
                    <Clock3 size={14} /> {new Date(due).toLocaleDateString()}
                  </span>
                )}
              </button>
            ))}
          </div>
          <button className="link" onClick={() => go(5)}>
            <BookOpen size={16} />
            All lessons
          </button>
        </main>
      );
    if (route === 4)
      return (
        <main className="wrap subpage practical-page py-campus">
          <h1>{xp.toLocaleString()} Python XP</h1>
          <p>
            Each new lesson earns 50 XP. Each review earns 25 XP. Graduation
            depends on the work you can do independently.
          </p>
          <button className="link" onClick={() => go(2)}>
            View mastery <ArrowRight size={16} />
          </button>
        </main>
      );
    const projects = route === 3;
    return (
      <main className="wrap subpage practical-page py-campus">
        <h1>{projects ? "My projects" : "Python mastery"}</h1>
        <p>
          {projects
            ? "Keep the working code you produced at the end of each section."
            : "Build, test and explain an app. Repair a bug, measure what’s slow, handle waiting tasks, publish privately and return a week later to make a change."}
        </p>
        {opens && (
          <p>
            Lesson {total} opens {opens}. Until then you can use your release
            and revisit earlier work.
          </p>
        )}
        {projects && log["pass.py-app-release"] && (
          <Suspense fallback={<p>Opening your app…</p>}>
            <MyApp log={log} save={save} />
          </Suspense>
        )}
        {projects && <DesktopProject log={log} />}
        {projects && <Library log={log} />}
        <div className="py-library">
          {groups.map((g) => {
            const n = g.steps.at(-1)!,
              done = countIn(g.steps, log);
            const record = log["pass." + n.id]?.value;
            return (
              <section key={n.id} className="panel padded">
                <div className="eyebrow">
                  Lessons {g.steps[0].ordinal}–{n.ordinal}
                </div>
                <h2>{g.name}</h2>
                <p>{g.finish}</p>
                <progress
                  value={done}
                  max={g.steps.length}
                  aria-label={g.name}
                />
                <small>
                  {done} of {g.steps.length} passed
                </small>
                {projects && <Program n={n} log={log} />}
                {(record || current?.section === n.section) && (
                  <button
                    className="link"
                    onClick={() => open(record ? n : current!)}
                  >
                    {record ? "Review your work" : "Continue lesson"}
                    <ArrowRight size={16} />
                  </button>
                )}
              </section>
            );
          })}
        </div>
      </main>
    );
  }
  return (
    <>
      <CampusHeader
        {...props}
        state={state}
        go={go}
        route={route}
        due={due.length}
        xp={xp}
        rank={rank}
        count={count}
        total={total}
        openArchive={() => changeArchive(true)}
      />
      {page()}
    </>
  );
}
