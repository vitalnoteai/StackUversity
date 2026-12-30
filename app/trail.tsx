import { lazy, Suspense, useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Clock3,
  FileDown,
  FolderGit2,
  Layers3,
  Play as PlayIcon,
  RefreshCw,
  Search,
  Zap,
} from "lucide-react";
import { type Log, reviews, ranks, targets } from "../course/engine";
import {
  course,
  doneCount,
  isPassed,
  matches,
  status,
  toolIndex,
  tracks,
} from "../course/practical/index";
import { type Step, tools } from "../course/practical/model";
import { CampusHeader, type CampusProps } from "./campus-header";
import type { useLog } from "./sync";
import { PracticalLesson } from "./practical/lesson";
import { exportWork } from "./practical/exercise";
import { ProjectActions } from "./practical/project";
import { Fieldwork, Transfer } from "./practical/transfer";
import "./practical/course.css";

const Play = lazy(() =>
  import("./play").then(({ Play }) => ({ default: Play })),
);
const Electives = lazy(() => import("./electives"));
type Selection = { step: Step; review?: number; preview?: boolean };
type Navigate = (step: Step, review?: number) => void;
const number = (n: number) => String(n).padStart(2, "0");
const label = (n: Step) =>
  n.lesson?.project
    ? "Project " + (n.si + 1)
    : tools[n.lesson?.tool ?? "python"].name;
function Row({
  n,
  log,
  current,
  open,
}: {
  n: Step;
  log: Log;
  current?: Step;
  open: Navigate;
}) {
  const done = isPassed(n, log),
    here = current === n;
  const preview = !here && !done;
  return (
    <button
      type="button"
      className={"unitrow " + (here ? "now" : done ? "cleared" : "future")}
      aria-current={here ? "step" : undefined}
      onClick={() => open(n)}
      disabled={preview && !n.lesson}
    >
      <span className="rail">
        {done ? (
          <Check size={14} />
        ) : here ? (
          <PlayIcon size={14} />
        ) : (
          <BookOpen size={14} />
        )}
      </span>
      <span className="unitname">
        <small>
          {number(n.ordinal)} · {label(n)}
        </small>
        {n.title}
      </span>
      <span className="rowtype">
        {here ? "Current" : done ? "Replay" : n.lesson ? "Preview" : "Locked"}
      </span>
    </button>
  );
}
function MapList({
  current,
  log,
  open,
}: {
  current?: Step;
  log: Log;
  open: Navigate;
}) {
  const [term, filter] = useState("");
  const found = tracks.map((t) => t.steps.filter((n) => matches(n, term)));
  return (
    <section id="course-map">
      <div className="maptitle">
        <h2>Course map</h2>
        <span>{tracks.length} projects</span>
      </div>
      <label className="skill-search">
        <Search size={17} />
        <input
          type="search"
          value={term}
          aria-label="Find a level, tool or project"
          placeholder="Find a level, tool or project"
          onChange={(e) => filter(e.target.value)}
        />
      </label>
      <div className="subjectstack">
        {tracks.map((track, i) => {
          const rows = found[i],
            here = current?.si === i,
            count = doneCount(track.steps, log);
          if (!rows.length) return null;
          return (
            <details
              key={track.title}
              open={here || !!term}
              className="subjectCard course-project"
            >
              <summary className="subjectTop">
                <span className="courseicon">{number(i + 1)}</span>
                <span className="subjecttitle">
                  <strong>{track.title}</strong>
                  <small>
                    {count} / {track.steps.length} complete
                  </small>
                </span>
                {here && <span className="activeflag">Current</span>}
                <ChevronRight size={18} />
              </summary>
              <div className="jr-context">
                <strong>{track.goal}</strong>
                <p>{track.note}</p>
              </div>
              {[...new Set(rows.map((n) => n.chapter))].map((chapter) => {
                const group = rows.filter((n) => n.chapter === chapter);
                return (
                  <details
                    key={chapter}
                    open={!!term || current?.chapter === chapter}
                    className="unitgroup"
                  >
                    <summary>
                      {chapter}
                      <small>
                        {doneCount(group, log)} / {group.length}
                      </small>
                    </summary>
                    {group.map((n) => (
                      <Row
                        key={n.id}
                        n={n}
                        log={log}
                        current={current}
                        open={open}
                      />
                    ))}
                  </details>
                );
              })}
              <div className="projectpreview">
                <small>Project goal</small>
                <p>{track.brief}</p>
              </div>
            </details>
          );
        })}
        {!found.some((g) => g.length > 0) && (
          <p>No matching steps. Try a project name or a tool like SQL.</p>
        )}
      </div>
    </section>
  );
}
function Toolbox({
  log,
  save,
  open,
  current,
}: {
  log: Log;
  save: ReturnType<typeof useLog>["save"];
  open: Navigate;
  current?: Step;
}) {
  const [s, filter] = useState("");
  const q = s.toLowerCase().trim();
  const exact = toolIndex.find((t) => t.name.toLowerCase() === q);
  const shown = exact
    ? [exact]
    : toolIndex.filter((t) =>
        [t.name, t.id, t.task, t.again].join(" ").toLowerCase().includes(q),
      );
  return (
    <main className="wrap subpage practical-page">
      <div className="pagetitle">
        <span className="eyebrow">
          {toolIndex.length} tools and technologies
        </span>
        <h1>Skills</h1>
        <p>
          Preview a lesson at any time. Earn credit in course order. Labs marked
          simulated run locally and do not access a real account.
        </p>
      </div>
      <label className="skill-search">
        <Search size={18} />
        <input
          value={s}
          placeholder="Find Git, React, Stripe…"
          aria-label="Search skills"
          type="search"
          onChange={(e) => filter(e.target.value)}
        />
      </label>
      <p role="status">{shown.length} results</p>
      <div className="subjectstack">
        {shown.map((t) => (
          <details
            key={t.id}
            className="subjectCard course-project"
            open={shown.length === 1}
          >
            <summary className="subjectTop">
              <span className="subjecttitle">
                <strong>{t.name}</strong>
                <small>
                  {doneCount(t.steps, log)} of {t.steps.length} lessons
                </small>
              </span>
              <ChevronRight size={18} />
            </summary>
            <div className="jr-context">
              <p>{t.again}</p>
              <Fieldwork id={t.id} log={log} save={save} />
            </div>
            {t.steps.map((n) => (
              <Row key={n.id} n={n} log={log} open={open} current={current} />
            ))}
          </details>
        ))}
      </div>
    </main>
  );
}

// Optional archive. The Python campus owns the one account log for both views.
export default function Trail(props: CampusProps & { leave: () => void }) {
  const { state } = props;
  const { log, save, ready } = state;
  const [route, setRoute] = useState(0),
    [active, select] = useState<Selection>(),
    [archive, show] = useState<number>();
  const [now, tick] = useState(Date.now);
  const [earned, setEarned] = useState<(l: Log) => number>();
  const { current, count, completed, practiced, xp: recent } = status(log);
  const prior = Object.keys(log).some(
    (k) => /^pass\.\d+-/.test(k) && !k.startsWith("pass.1-basics-"),
  );
  useEffect(() => {
    if (!prior || earned) return;
    void import("./electives").then((m) => setEarned(() => m.previousXP));
  }, [prior, earned]);
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const past = earned?.(log) ?? 0;
  const xp = recent + past;
  const rank = targets.filter((t) => xp >= t).length - 1;
  const queue = reviews(course, log, now);
  const due = queue.filter((r) => r.ready);
  const all = course.length;
  const jump = () => window.scrollTo(0, 0);
  function go(i: number) {
    setRoute(i);
    select(undefined);
    show(undefined);
    jump();
  }
  function open(step: Step, review?: number) {
    const preview = step !== current && !isPassed(step, log);
    if (preview && !step.lesson) return;
    select({ step, review, preview });
    jump();
  }
  function legacy(i: number) {
    show(i);
    jump();
  }
  function lesson({ step, review, preview }: Selection) {
    const common = {
      node: step,
      review,
      log,
      save,
      exit: () => go(route),
      next: () => (current && current.id !== step.id ? open(current) : go(0)),
    };
    const key = step.id + "-" + String(review);
    return step.lesson ? (
      <PracticalLesson key={key} {...common} preview={preview} />
    ) : (
      <Suspense fallback={loading}>
        <Play key={key} sub="Python" {...common} />
      </Suspense>
    );
  }
  const links = (
    <div className="panel skill-links">
      <h3>More ways to practice</h3>
      <button className="link" onClick={() => go(5)}>
        <Layers3 size={17} />
        All {toolIndex.length} skills
      </button>
      <button className="link" onClick={() => legacy(5)}>
        <FolderGit2 size={17} />
        Project Studio
      </button>
      <button className="link" onClick={() => legacy(0)}>
        <BookOpen size={17} />
        Electives & earlier work
      </button>
      {prior && (
        <p>
          Earlier passes and drafts are saved in the archive. New challenges
          have their own progress.
        </p>
      )}
    </div>
  );
  const quest = current?.ordinal ?? all;
  const start = Math.min(Math.max(quest - 3, 0), all - 5);
  const home = (
    <main className="wrap campus practical-page">
      <div className="arc-board">
        <aside className="arc-links">
          <button onClick={() => go(0)}>
            <img src="/favicon.svg" alt="" />
            Home
          </button>
          <button
            onClick={() =>
              document.getElementById("course-map")?.scrollIntoView()
            }
          >
            Course map
          </button>
          <button onClick={() => go(5)}>Skills</button>
          <button onClick={() => go(1)}>Practice</button>
          <button onClick={() => go(2)}>Progress</button>
          <button onClick={() => go(3)}>Portfolio</button>
          <button onClick={() => legacy(5)}>Studio</button>
        </aside>
        <div className="arc-game">
          <div className="arc-heading">
            <div>
              <h2>Level path</h2>
              <p>
                {completed} of {tracks.length} projects · {practiced} of{" "}
                {toolIndex.length} tools practiced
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
              {current ? "Project " + number(current.si + 1) : "Complete"}
            </span>
            <div className="arc-track">
              {course.slice(start, start + 5).map((n) => (
                <button
                  key={n.id}
                  disabled={n !== current && !isPassed(n, log)}
                  aria-current={n === current ? "step" : undefined}
                  aria-label={"Level " + n.ordinal + " · " + n.title}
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
                  ? tracks[current.si].title + " · " + label(current)
                  : "Course complete"}
              </div>
              <h1>{current?.title || "You’ve finished all ten projects"}</h1>
              <p>
                {current?.lesson?.goal ??
                  current?.tests[0]?.primer?.goal ??
                  "Review your work and return to previous challenges."}
              </p>
              <div className="cta">
                <button
                  className="primary"
                  onClick={() => (current ? open(current) : go(3))}
                >
                  <PlayIcon size={16} />
                  {current ? "Continue quest" : "Open portfolio"}
                </button>
                {current && (
                  <>
                    <span>Level {quest}</span>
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
        <MapList log={log} open={open} current={current} />
        <div className="sidebar">
          <div className="sideheading">
            <h2>Your progress</h2>
          </div>
          <section className="panel standing skill-links">
            <h3>
              {count} / {all} checkpoints
            </h3>
            <progress value={count} max={all} aria-label="Course progress" />
            <button className="link" onClick={() => go(2)}>
              View progress <ArrowRight size={15} />
            </button>
            <button className="link" onClick={() => go(1)}>
              <RefreshCw size={16} />
              {due.length} reviews due
            </button>
          </section>
          {links}
        </div>
      </div>
    </main>
  );
  function page() {
    if (route === 0) return home;
    if (route === 5)
      return <Toolbox current={current} save={save} log={log} open={open} />;
    if (route === 1)
      return (
        <main className="wrap subpage practical-page">
          <h1>Practice queue</h1>
          <p>
            Revisit skills two, five and fourteen days after the previous pass.
            Reviews add 25 XP each.
          </p>
          {!queue.length && (
            <p>No pending reviews. Open Skills for ungraded practice.</p>
          )}
          <div className="subjectstack">
            {queue.map(({ node, tries, due, ready }) => (
              <button
                className="panel between"
                key={node.id}
                disabled={!ready}
                onClick={() => open(node as Step, tries)}
              >
                <span>
                  {node.title}
                  <small>Review {tries + 1} of 3</small>
                </span>
                {ready ? (
                  <ArrowRight size={17} />
                ) : (
                  <span>
                    <Clock3 size={15} /> {new Date(due).toLocaleDateString()}
                  </span>
                )}
              </button>
            ))}
          </div>
          {links}
        </main>
      );
    if (route === 4)
      return (
        <main className="wrap subpage practical-page">
          <div className="eyebrow">
            {xp.toLocaleString()} XP · {ranks[rank]}
          </div>
          <h1>Rewards</h1>
          <p>
            Each lesson earns 50 XP. Projects earn 400 XP. Earlier coursework
            contributes {past.toLocaleString()} XP.
          </p>
          <div className="rankgrid">
            {ranks.map((r, i) => (
              <div key={r} className={"panel tier " + (rank >= i ? "lit" : "")}>
                <strong>{r}</strong>
                <small>{targets[i].toLocaleString()} XP</small>
              </div>
            ))}
          </div>
          {links}
        </main>
      );
    const portfolio = route === 3;
    return (
      <main className="wrap subpage practical-page">
        <div className="eyebrow">
          {completed} of {tracks.length} projects complete
        </div>
        <h1>{portfolio ? "Portfolio" : "Mastery"}</h1>
        <p>
          {portfolio
            ? "Download the work that passed your tests. Project tests cover the in-app behavior. Deployment and real service use require separate checks."
            : "Track the lessons, projects and delayed reviews you’ve completed. Simulated exercises count toward course progress."}
        </p>
        <div className="project-grid">
          {tracks.map((t, i) => {
            const project = t.steps.find((n) => n.lesson?.project);
            const record = project && log["pass." + project.id]?.value;
            const n = doneCount(t.steps, log),
              levels = t.steps.filter((s) => s.kind === "level");
            const recalls = levels.reduce(
              (sum, s) =>
                sum +
                [0, 1, 2].filter((r) => log["review." + s.id + "-" + r]).length,
              0,
            );
            return (
              <section className="panel skill-links" key={t.title}>
                <div className="eyebrow">Project {number(i + 1)}</div>
                <h2>{t.title}</h2>
                <p>{portfolio ? t.brief : t.goal}</p>
                <progress
                  aria-label={t.title}
                  max={t.steps.length || 1}
                  value={n}
                />
                <small>
                  {n} of {t.steps.length} steps passed
                </small>
                {!portfolio && (
                  <small>
                    {recalls} of {levels.length * 3} reviews passed
                  </small>
                )}
                {project?.lesson && record?.source && (
                  <>
                    <button
                      className="secondary"
                      onClick={() => exportWork(project.lesson!, record.source)}
                    >
                      <FileDown size={16} />
                      Download passed version
                    </button>
                    {typeof record.source === "string" && (
                      <ProjectActions
                        l={project.lesson}
                        source={record.source}
                        log={log}
                      />
                    )}
                    <details className="steps">
                      <summary>My submitted work</summary>
                      <pre>{String(record.source)}</pre>
                    </details>
                    <Transfer l={project.lesson} log={log} save={save} />
                  </>
                )}
                {project && (
                  <button className="link" onClick={() => open(project)}>
                    {record
                      ? "Practice again"
                      : current === project
                        ? "Build project"
                        : "Preview project"}
                    <ArrowRight size={16} />
                  </button>
                )}
              </section>
            );
          })}
        </div>
        {links}
      </main>
    );
  }
  const loading = (
    <main className="wrap loading" role="status">
      Opening your campus…
    </main>
  );
  if (!ready) return loading;
  if (archive !== undefined)
    return (
      <Suspense fallback={loading}>
        <Electives
          {...props}
          state={state}
          initialRoute={archive}
          leave={() => go(0)}
        />
      </Suspense>
    );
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
        total={all}
      />
      <div className="wrap elective-return">
        <button className="secondary" onClick={props.leave}>Back to Python</button>
        <span>Archived courses · Your earlier work is saved here.</span>
      </div>
      {active ? lesson(active) : page()}
    </>
  );
}
