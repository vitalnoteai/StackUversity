"use client";
import { FieldProvider, ProgressWork, Linked, matches as matchApplication, type Selected } from "./field";
import { duePrep } from "../course/paths/preparation";
import { objectives } from "../course/paths/program";
import { OntologyLab } from "./journey/ontology";
import { useEffect, useState, useMemo } from "react";
import {
  Activity,
  BadgeCheck,
  Binary,
  BookOpen,
  Boxes,
  BrainCircuit,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleDot,
  Clock3,
  Cloud,
  Cpu,
  Database,
  FileDown,
  FileText,
  Flame,
  FlaskConical,
  FolderGit2,
  GitBranch,
  Layers3,
  LockKeyhole,
  MessagesSquare,
  Monitor,
  Network,
  Play as PlayIcon,
  RefreshCw,
  Search,
  Server,
  ShieldCheck,
  Sigma,
  Sparkles,
  SquareTerminal,
  Telescope,
  Trophy,
  Waypoints,
  X,
  Zap,
  CalendarDays,
  Terminal,
} from "lucide-react";
import curriculum from "../course/content.json";
import studio from "../course/studio.json";
import first from "../course/warm.json";
import practicals from "../course/practicals.json";
import {
  type Log,
  type Subject,
  progress,
  ranks,
  targets,
  reviews,
  stages,
} from "../course/engine";
import {
  type Entry,
  type Warm,
  type Skill,
  type Practical,
  sequence,
  noun,
  reviewable,
  rubric,
  isDone,
} from "../course/stack";
import { useLog } from "./sync";
import { Play, download } from "./play";
import { Workshop } from "./workshop";
import { Studio, savedProjects } from "./studio";
import { Catalog } from "./catalog";
import { NativeLab } from "./native-lab";
import type { Native } from "../course/native";
import advanced from "../course/advanced.json";
import extra from "../course/applied.json";
import { Maintenance } from "./residency/team";
import {
  Workplace,
  Assignment,
  Scores as ResidencyScores,
} from "./residency/workplace";
import tickets from "../course/residency/tickets.json";
import type { Ticket } from "../course/residency/plan";
import { Direction, Finish, Roadmap, PracticeResources } from "./journey/route";
import { LessonFrame } from "./lesson-frame";
import { ProjectDrawer } from "./journey/harbor";
import { blocks, syllabi, unlocked } from "../course/journey/curriculum";
import { ReviewPanel } from "./review-panel";

const subjects = curriculum as Subject[];
const path = sequence(
  subjects,
  studio as unknown as Skill[],
  first as unknown as Warm[],
  practicals as unknown as Practical[],
  [...extra, ...advanced] as unknown as Native[],
  tickets as unknown as Ticket[],
);
const subjectPaths = subjects.map((_, i) => path.filter((n) => n.si === i));
const builds = path.filter((n) => !!n.build);
const routes = [
  "Home",
  "Practice",
  "Mastery",
  "Portfolio",
  "Rewards",
  "Studio",
];
const routeGlyphs = [
  "M2 9 12 3l10 6-10 5L2 9Zm4 3v5l6 4 6-4v-5m4-3v8",
  "M8 6 2 12l6 6m8-12 6 6-6 6M14 3l-4 18",
  "M3 20v-6h4v6H3Zm7 0V9h4v11h-4Zm7 0V4h4v16h-4Z",
  "M2 7h20v13H2zM8 7V4h8v3M2 11l10 3 10-3m-10 1v4",
  "M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v6m-5 0h10",
  "M2 7l10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5",
];
const icons = [
  Terminal,
  SquareTerminal,
  Sigma,
  GitBranch,
  Cpu,
  Network,
  Database,
  Monitor,
  Server,
  Boxes,
  Binary,
  ShieldCheck,
  Cloud,
  Waypoints,
  Layers3,
  Sigma,
  BrainCircuit,
  Activity,
  Sparkles,
  MessagesSquare,
  BookOpen,
  FlaskConical,
  Telescope,
  BriefcaseBusiness,
];
const format = (n: number) => n.toLocaleString("en-US");
const date = (t: number) =>
  new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const describe = (n: Entry) =>
  n.ontology?.task ||
  n.work?.goal ||
  n.build?.brief ||
  (n.tests[0]?.teaching?.objective &&
    n.kind === "level" &&
    n.tests[0].teaching!.objective) ||
  n.independent?.goal ||
  n.deployment?.exercise ||
  n.native?.task ||
  n.warm?.task ||
  n.practical?.task ||
  (n.skill &&
    (
      {
        trace: "Trace a working example and predict what it prints.",
        break: "Identify a case that makes an implementation fail.",
        test: "Write a regression test that exposes a real defect.",
        implement:
          "Write a working function and check it against unseen inputs.",
        field: "Run a regression experiment and save your findings.",
      } as any
    )[n.part!]) ||
  (n.kind === "level"
    ? n.tests[0]?.task
    : "Apply what you’ve learned in three-question rounds.");
const desc = (n: Entry) => {
  if (n.id === "1-start-1")
    return "Use the grammar you learned to prepare a dispatch label. Your next task starts with an empty editor.";
  if (n.warm?.key === "lab1")
    return "Write a complete Python statement and test whether its output matches the request.";
  if (n.build)
    return "Extend the worked solution, wire it into Harbor and run your earlier modules against 12 dispatch scenarios.";
  if (n.practical)
    return (
      "Solve an unfamiliar " +
      subjects[n.si].name +
      " problem from scratch and pass " +
      n.practical.tests.length +
      " test cases."
    );
  const s = String(describe(n)).replaceAll(String.fromCharCode(96), "");
  if (s.length <= 138) return s;
  const first = s.split(/(?<=[.?!])\s+/)[0];
  return first.length < 136 && first.length > 34
    ? first
    : "Use the lesson’s example to write your own solution and check it against new inputs.";
};
type Start = (e: Entry, r?: number) => void;
function Bar({ value }: { value: number }) {
  return (
    <div
      className="meter"
      role="progressbar"
      aria-label="Progress"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div style={{ width: value + "%" }} />
    </div>
  );
}
function SubjectIcon({ si }: { si: number }) {
  const Icon = icons[si];
  return (
    <span className={"courseicon tone" + subjects[si].stage}>
      <Icon size={23} />
    </span>
  );
}
function UnitRow({
  n,
  current,
  log,
  open,
}: {
  n: Entry;
  current?: Entry;
  log: Log;
  open: Start;
}) {
  const done = isDone(n, log),
    here = n.id === current?.id;
  return (
    <button
      className={"unitrow " + (here ? "now" : done ? "cleared" : "future")}
      onClick={() => open(n)}
      disabled={!here && !done}
    >
      <span className="rail">
        {here ? (
          <PlayIcon size={14} fill="currentColor" />
        ) : done ? (
          <Check size={16} />
        ) : (
          <LockKeyhole size={14} />
        )}
      </span>
      <span className="unitname">
        {n.skill ? (
          <>
            <span>{noun(n)}</span> ·{" "}
          </>
        ) : null}
        {duePrep(n.id,log)?.title || n.title}
        {n.build && <small>Harbor · connected project</small>}
      </span>
      <span className="rowtype">
        {here ? "Current" : done ? "Replay" : noun(n)}
      </span>
    </button>
  );
}
function SubjectCard({
  si,
  log,
  current,
  open,
  expanded,
  toggle,
  query,
}: {
  si: number;
  log: Log;
  current?: Entry;
  open: Start;
  expanded: boolean;
  toggle: () => void;
  query: string;
}) {
  const list = subjectPaths[si],
    now = si === current?.si,
    subject = subjects[si],
    num = list.filter((n) => isDone(n, log)).length;
  const [all, show] = useState(false);
  const focusIndex = now ? list.findIndex((n) => n.id === current?.id) : 0;
  const focusFlow = list[focusIndex].flow!;
  const start = focusFlow.cursor > 1 ? focusIndex - 1 : focusIndex;
  const groups = blocks(list);
  const matches = (n: Entry) =>
    (
      subject.name +
      " " +
      n.title +
      " " +
      noun(n) +
      " " +
      [
        n.tests[0]?.primer &&
          "Python grammar syntax " +
            n.tests[0].primer.goal +
            " " +
            n.tests[0].primer.key,
        n.build?.tools,
        n.native?.tools,
        n.native?.lang,
        n.deployment?.target,
        n.skill?.tools,
        n.skill?.track,
        n.ontology &&
          "Ontology engineering RDF OWL SPARQL SHACL PROV-O " + n.ontology.name,
      ]
        .flat()
        .join(" ")
    )
      .toLowerCase()
      .includes(query);
  const selected = list.filter(matches);
  if (query && !selected.length && !objectives.some(o=>matchApplication(o,query,si))) return null;
  const entire = expanded || !!query;
  return (
    <article className={"subjectCard " + (entire ? "expanded" : "")}>
      <button
        className="subjectTop"
        onClick={toggle}
        aria-expanded={entire}
        disabled={!!query}
      >
        <SubjectIcon si={si} />
        <span className="subjecttitle">
          <strong>{subject.name}</strong>
          <small>
            {num} / {list.length} complete
          </small>
        </span>
        {now ? (
          <span className="activeflag">
            <CircleDot size={14} />
            In progress
          </span>
        ) : num === list.length ? (
          <BadgeCheck color="var(--mint)" />
        ) : (
          <LockKeyhole size={17} color="var(--dim)" />
        )}
        {!query && <ChevronDown size={19} className="fold" />}
      </button>
      {entire && (
        <div>
          {!query && (
            <div className="jr-context">
              <strong>{syllabi[si].goal}</strong>
              <p>{syllabi[si].transfer}</p>
            </div>
          )}
          <Linked si={si} query={query}/>
          {!query && !all && (
            <div className="jr-brief">
              {"Chapter " + focusFlow.chapter + " · " + focusFlow.unit.title}
            </div>
          )}
          {query
            ? selected.map((n) => (
                <UnitRow
                  key={n.id}
                  n={n}
                  current={current}
                  log={log}
                  open={open}
                />
              ))
            : !all
              ? list
                  .slice(start, start + 4)
                  .filter((n) => n.flow?.unit === focusFlow.unit)
                  .map((n) => (
                    <UnitRow
                      key={n.id}
                      n={n}
                      current={current}
                      log={log}
                      open={open}
                    />
                  ))
              : groups.map((nodes) => {
                  const f = nodes[0].flow!,
                    g = f.chapter + " · " + f.unit.title;
                  return (
                    <details
                      key={g}
                      className="unitgroup"
                      open={
                        (now && nodes.some((n) => n.id === current?.id)) ||
                        (!now && f.chapter === 1)
                      }
                    >
                      <summary>
                        {g}
                        <small>
                          {nodes.filter((n) => isDone(n, log)).length} /{" "}
                          {nodes.length}
                        </small>
                      </summary>
                      <div className="jr-aim">
                        <p>{f.unit.why}</p>
                      </div>
                      {nodes.map((n) => (
                        <UnitRow
                          key={n.id}
                          n={n}
                          current={current}
                          log={log}
                          open={open}
                        />
                      ))}
                    </details>
                  );
                })}
          {(!now || all || query) && (
            <div className="projectpreview">
              <small>
                {num === list.length
                  ? "Completed"
                  : now
                    ? "Subject project"
                    : si
                      ? "Unlock after " + subjects[si - 1].name
                      : "Subject project"}
              </small>
              <h3>{subject.project.title}</h3>
              <p>{subject.project.brief}</p>
              {subject.capstone && (
                <p>Stage capstone · {subject.capstone.title}</p>
              )}
            </div>
          )}
          {!query && (
            <button className="expandbtn" onClick={() => show(!all)}>
              <Layers3 size={17} />
              {all
                ? "Show fewer levels"
                : "View all " + list.length + " checkpoints"}
            </button>
          )}
        </div>
      )}
    </article>
  );
}
function CourseMap({
  current,
  log,
  open,
  focus,
}: {
  current?: Entry;
  log: Log;
  open: Start;
  focus: number;
}) {
  const [stage, set] = useState(subjects[focus]?.stage || 0),
    [detail, reveal] = useState(focus),
    [search, find] = useState(false),
    [q, query] = useState("");
  const trimmed = q.toLowerCase().trim();
  const visible = subjects.filter((s) =>
    trimmed
      ? objectives.some(o=>matchApplication(o,trimmed,s.id-1)) || subjectPaths[s.id - 1].some((n) =>
          (
            s.name +
            " " +
            n.title +
            " " +
            noun(n) +
            " " +
            [
              n.build?.tools,
              n.native?.tools,
              n.native?.lang,
              n.deployment?.target,
              n.skill?.tools,
              n.skill?.track,
              n.ontology &&
                "Ontology engineering RDF OWL SPARQL SHACL PROV-O " +
                  n.ontology.name,
            ]
              .flat()
              .join(" ")
          )
            .toLowerCase()
            .includes(trimmed),
        )
      : s.stage === stage,
  );
  return (
    <section id="course-map">
      <div className="maptitle">
        <h2>Course map</h2>
        <button
          className="searchbtn"
          aria-label={search ? "Close search" : "Search course"}
          aria-expanded={search}
          onClick={() => {
            find(!search);
            query("");
          }}
        >
          {search ? <X size={19} /> : <Search size={19} />}
        </button>
      </div>
      {search && (
        <input
          className="mapsearch"
          autoFocus
          placeholder="Find a subject, skill or tool"
          value={q}
          onChange={(e) => query(e.target.value)}
          type="search"
          aria-label="Search subjects and levels"
        />
      )}
      {!trimmed && (
        <div className="stageswitch" role="group" aria-label="Course stages">
          {stages.map((st, i) => (
            <button
              key={st}
              aria-pressed={i === stage}
              onClick={() => {
                set(i);
                reveal(
                  i === subjects[focus].stage
                    ? focus
                    : subjects.findIndex((s) => s.stage === i),
                );
              }}
            >
              {st}
            </button>
          ))}
        </div>
      )}
      <div className="subjectstack">
        {visible.map((s) => (
          <SubjectCard
            key={s.id}
            si={s.id - 1}
            current={current}
            log={log}
            open={open}
            expanded={detail === s.id - 1}
            toggle={() => reveal(detail === s.id - 1 ? -1 : s.id - 1)}
            query={trimmed}
          />
        ))}
        {!visible.length && (
          <p>No results. Try Python, SQL, research or a tool name.</p>
        )}
      </div>
    </section>
  );
}
function studyDays(log: Log, now: number) {
  const sessions = Object.entries(log)
    .filter(([k]) => /^(pass|review)\./.test(k))
    .map(([, v]) => new Date(v.at).toDateString());
  const active = new Set(sessions);
  const day = (i: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() + i);
    return d;
  };
  let streak = 0;
  for (
    let i = active.has(day(0).toDateString()) ? 0 : -1;
    active.has(day(i).toDateString());
    i--
  )
    streak++;
  return { streak, active, day };
}
function Pace({ log, now }: { log: Log; now: number }) {
  const { streak, active, day } = studyDays(log, now);
  return (
    <div className="panel cadence">
      <div className="between">
        <h3>Study streak</h3>
        <b>
          <Flame size={20} />
          {streak} {streak === 1 ? "day" : "days"}
        </b>
      </div>
      <div className="week">
        {Array.from({ length: 7 }, (_, i) => {
          const d = day(i - 6),
            learned = active.has(d.toDateString());
          return (
            <div
              key={i}
              className={(i === 6 ? "today " : "") + (learned ? "studied" : "")}
              title={date(d.getTime())}
            >
              <small>
                {d
                  .toLocaleDateString("en-US", { weekday: "short" })
                  .slice(0, 2)}
              </small>
              <span>{learned ? <Check size={16} /> : d.getDate()}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
function Campus({
  log,
  current,
  open,
  xp,
  rank,
  count,
  go,
  now,
  due,
  focus,
  score,
}: {
  log: Log;
  current?: Entry;
  open: Start;
  xp: number;
  rank: number;
  count: number;
  go: (i: number) => void;
  now: number;
  due: number;
  focus: number;
  score: number;
}) {
  const { streak } = studyDays(log, now);
  const prep=current && duePrep(current.id,log);
  const quest = current ? path.indexOf(current) + 1 : path.length;
  const start = Math.max(0, Math.min(path.length - 5, quest - 3));
  const n = current,
    sub = subjects[n?.si ?? 23],
    next = targets[rank + 1],
    done = builds.filter((n) => isDone(n, log)).length;
  const percent = next
    ? ((xp - targets[rank]) / (next - targets[rank])) * 100
    : 100;
  return (
    <main className="wrap campus">
      <div className="arc-board">
        <aside className="arc-links">
          <button onClick={() => go(0)}><img src="/favicon.svg" alt="" />Home</button>
          <button onClick={() => n ? open(n) : go(2)}>⚑ Logic Quests</button>
          <button onClick={() => document.getElementById("course-map")?.scrollIntoView()}>◇ Level Path</button>
          <button onClick={() => go(1)}>&lt;/&gt; Practice</button>
          <button onClick={() => go(2)}>▥ Progress</button>
          <button onClick={() => go(4)}>★ Rewards</button>
          <button onClick={() => go(5)}>▣ Studio</button>
        </aside>
        <div className="arc-game">
          <div className="arc-heading">
            <div><h2>Logic quests</h2><p>Solve coding challenges, build real skills, level up.</p></div>
            <button onClick={() => go(4)}><Zap size={17} />{format(xp)} XP <Flame size={17} />{streak} {streak === 1 ? "day" : "days"}</button>
          </div>
          <div className="arc-island" role="group" aria-label="Level path">
            <img src="/favicon.svg" alt="" />
            <span>Level Path</span>
            <div className="arc-track">
              {path.slice(start, start + 5).map((entry, i) => {
                const here = entry.id === n?.id;
                const locked = !unlocked(entry, n, log);
                const label = "Quest " + (start + i + 1) + " · " + (duePrep(entry.id,log)?.title || entry.title);
                return <button key={entry.id} disabled={locked} aria-label={label} title={label}
                  aria-current={here ? "step" : undefined} onClick={() => open(entry)}>
                  {locked ? <LockKeyhole size={17} /> : start + i + 1}
                </button>;
              })}
            </div>
          </div>
      <section className="campus-hero">
        <div className="arc-tile" aria-hidden="true"><small>Q{quest}</small><b>&lt;/&gt;</b></div>
        <div className="herocopy">
          <div className="eyebrow">
            <span className="pulse" />
            {n ? (
              <>
                {sub.name}
                <i />
                {n.kind === "level"
                  ? "Step " + n.ordinal + " of " + n.flow?.subjectSize
                  : noun(n)}
                {n.tests[0]?.primer && " · Grammar"}
                {n.skill && " · " + noun(n)}
              </>
            ) : score === 100 ? (
              "Coursework rubric complete"
            ) : (
              "Coursework complete"
            )}
          </div>
          <h1>
            {prep?.title || n?.title ||
              (score === 100
                ? "Mastery rubric complete"
                : "Finish your mastery reviews")}
          </h1>
          <p>
            {n
              ? prep ? prep.steps[0][1].split(". ")[0]+"." : desc(n)
              : score === 100
                ? "Revisit your projects and repeat a skill at any time."
                : "Complete delayed challenges and submit independent reviews for your projects."}
          </p>
          <div className="cta">
            <button className="primary" onClick={() => (n ? open(n) : go(2))}>
              <PlayIcon size={17} fill="currentColor" />
              {n ? "Continue quest" : "View mastery"}
            </button>
            {n && (
              <>
                <span>
                  <Clock3 />
                  {n.build
                    ? "Project"
                    : n.kind !== "level" || n.part === "field" || !!n.deployment
                      ? "5–10 min rounds"
                      : "5–10 min"}
                </span>
                <span>
                  <Zap fill="currentColor" />+{n.xp} XP
                </span>
              </>
            )}
          </div>
        </div>
      </section>
        </div>
      </div>
      <Roadmap n={n} log={log} go={go} />
      <div className="campusgrid">
        <CourseMap current={current} log={log} open={open} focus={focus} />
        <div className="sidebar">
          <div className="sideheading">
            <h2>Your progress</h2>
          </div>
          <section className="panel standing">
            <button onClick={() => go(4)} className="rankline">
              <span
                className="medallion"
                style={{
                  background:
                    "conic-gradient(var(--mint) " + percent + "%,#3b3b3b 0)",
                }}
              >
                <span>
                  <RankMark level={rank} />
                </span>
              </span>
              <span className="rankcopy">
                <small>Current rank</small>
                <strong>{ranks[rank]}</strong>
              </span>
              <ChevronRight size={19} />
            </button>
            <Bar value={percent} />
            <div className="between">
              <small>{format(xp)} XP</small>
              <small>
                {next
                  ? format(next - xp) + " XP to " + ranks[rank + 1]
                  : "Top rank"}
              </small>
            </div>
            <div className="stats">
              <button
                onClick={() =>
                  document.getElementById("course-map")?.scrollIntoView()
                }
              >
                <b>{format(count)}</b>
                <small>Completed</small>
              </button>
              <button onClick={() => go(2)}>
                <b>
                  {score}
                  <em>/100</em>
                </b>
                <small>Mastery</small>
              </button>
              <button onClick={() => go(3)}>
                <b>
                  {done}
                  <em>/28</em>
                </b>
                <small>Projects</small>
              </button>
            </div>
          </section>
          <Pace log={log} now={now} />
          <button className="panel recall-link" onClick={() => go(1)}>
            <RefreshCw size={22} />
            <span>
              <strong>Practice queue</strong>
              <small>
                {due ? due + " challenges due" : "No reviews due today"}
              </small>
            </span>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </main>
  );
}

type RecordSetter = (k: string, v?: any) => void;
type Scores = ReturnType<typeof rubric>[];
function PageTitle({
  title,
  text,
  category,
}: {
  title: string;
  text: string;
  category: string;
}) {
  return (
    <div className="pagetitle">
      <div className="eyebrow">{category}</div>
      <h1>{title}</h1>
      <p>{text}</p>
    </div>
  );
}
function Mastery({
  onCareer,
  log,
  scores,
  score,
  focus,
  visit,
  go,
}: {
  onCareer: (n: Entry) => void;
  log: Log;
  scores: Scores;
  score: number;
  focus: number;
  visit: (i: number) => void;
  go: (i: number) => void;
}) {
  const [selected, select] = useState(focus);
  return (
    <main className="wrap subpage">
      <PageTitle
        title={"Mastery · " + score + "/100"}
        category="Evidence of learning"
        text="Your score averages the 24 subjects. Each requires practice, working code, a project, delayed challenges and independent review. XP measures activity separately."
      />
      <div className="panel criteria">
        <h2>How to earn 100</h2>
        <p>
          Complete every requirement in each subject, including its stage exam,
          original build and capstone. Earn the final 10 points through
          independent reviews of your subject project, stage capstone and any
          blind practical in that subject. The rubric measures recorded
          evidence. It cannot guarantee workplace performance or confer a
          degree.
        </p>
        <div className="review-actions">
          <button className="secondary" onClick={() => go(1)}>
            <RefreshCw size={16} />
            Practice
          </button>
          <button className="secondary" onClick={() => go(3)}>
            <FolderGit2 size={18} />
            Project reviews
          </button>
        </div>
      </div>
      <ProgressWork/>
      <section className="wr wr-review">
        <h2>Professional evidence</h2>
        <p>
          Each area includes coursework, applied assignments and an independent
          exam review. These six scores are tracked separately from the subject
          average above.
        </p>
        <ResidencyScores log={log} path={path} launch={onCareer} />
        <button className="link" onClick={() => go(7)}>
          Open the practice labs
        </button>
      </section>
      {stages.map((stage, index) => (
        <section key={stage} className="ledger">
          <h2>{stage}</h2>
          {subjects
            .filter((s) => s.stage === index)
            .map((s) => {
              const i = s.id - 1,
                r = scores[i];
              return (
                <div className="panel" key={s.id}>
                  <button
                    className="subjectTop"
                    aria-expanded={selected === i}
                    onClick={() => select(selected === i ? -1 : i)}
                  >
                    <SubjectIcon si={i} />
                    <strong className="subjecttitle">{s.name}</strong>
                    <span>{r.score}/100</span>
                    <ChevronDown className="fold" size={19} />
                  </button>
                  {selected === i && (
                    <div className="criteria">
                      {r.breakdown.map((t) => (
                        <div className="scoreline" key={t.label}>
                          <div className="between">
                            <span>{t.label}</span>
                            <small>
                              {t.complete} / {t.total} ·{" "}
                              {
                                +(
                                  Math.floor(
                                    (10 * t.complete * t.max) / t.total,
                                  ) / 10
                                ).toFixed(1)
                              }{" "}
                              of {t.max} pts
                            </small>
                          </div>
                          <Bar value={(100 * t.complete) / t.total} />
                        </div>
                      ))}
                      <button className="link" onClick={() => visit(i)}>
                        View subject on map
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
        </section>
      ))}
    </main>
  );
}
function Practice({
  log,
  queue,
  open,
  go,
}: {
  log: Log;
  queue: ReturnType<typeof reviews>;
  open: Start;
  go: (i: number) => void;
}) {
  const [q, find] = useState(""),
    [limit, more] = useState(10);
  const due = queue.filter((v) => v.ready),
    upcoming = queue.filter((v) => !v.ready);
  const replay = path
    .filter(
      (n) =>
        !n.build &&
        isDone(n, log) &&
        (n.title + " " + subjects[n.si].name + " " + noun(n))
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    )
    .reverse();
  return (
    <main className="wrap subpage">
      <PageTitle
        title="Practice"
        category="Long-term recall"
        text="Completed skills return after 2 days, then 5 and 14 days after each successful review. Each new challenge earns 25 XP. You can replay completed work any time."
      />
      <section className="panel criteria">
        <div className="between">
          <h2>Due now</h2>
          <span className="eyebrow">{due.length} ready</span>
        </div>
        {!due.length ? (
          <p>
            {upcoming[0]
              ? "Your next review is " + date(upcoming[0].due) + "."
              : "Pass your first lesson to schedule a review."}
          </p>
        ) : (
          due.map(({ node: n, tries: t }) => (
            <button
              className="queue-item"
              key={n.id}
              onClick={() => open(n, t)}
            >
              <RefreshCw size={18} />
              <span>
                {n.title}
                <small>
                  {subjects[n.si].name} · Review {t + 1}
                </small>
              </span>
              <ChevronRight size={18} />
            </button>
          ))
        )}
        {!due.length && (
          <button className="secondary" onClick={() => go(0)}>
            Course map
          </button>
        )}
      </section>
      <ProgressWork practice/>
      {!!upcoming.length && (
        <details className="panel criteria">
          <summary>Scheduled reviews · {upcoming.length}</summary>
          {upcoming.map(({ node, due, tries }) => (
            <div className="queue-item" key={node.id}>
              <CalendarDays size={18} />
              <span>
                {node.title}
                <small>
                  {subjects[node.si].name} · Review {tries + 1}
                </small>
              </span>
              <small>{date(due)}</small>
            </div>
          ))}
        </details>
      )}
      <h2>Replay a level</h2>
      <input
        className="mapsearch"
        type="search"
        aria-label="Find completed levels"
        value={q}
        placeholder="Search completed work"
        onChange={(e) => {
          find(e.target.value);
          more(10);
        }}
      />
      {replay.length ? (
        <div className="panel criteria">
          {replay.slice(0, limit).map((n) => (
            <button className="queue-item" key={n.id} onClick={() => open(n)}>
              <CheckCircle2 size={18} />
              <span>
                {n.title}
                <small>
                  {subjects[n.si].name} · {noun(n)}
                </small>
              </span>
              <ChevronRight size={18} />
            </button>
          ))}
          {limit < replay.length && (
            <button className="link" onClick={() => more(limit + 20)}>
              Show more
            </button>
          )}
        </div>
      ) : (
        <p>No matching completed levels.</p>
      )}
    </main>
  );
}
function Portfolio({
  residency,
  viewStudio,
  log,
  save,
  visit,
  open,
}: {
  open: Start;
  residency: () => void;
  viewStudio: (id?: string) => void;
  log: Log;
  save: RecordSetter;
  visit: (i: number) => void;
}) {
  const releases = savedProjects(log, "proof.studio.live.");
  const passed = builds.filter((n) => isDone(n, log)),
    notes = path.filter((n) => n.part === "field" && isDone(n, log));
  const [filter, setFilter] = useState("completed");
  function exportWork() {
    const content = passed
      .map((n) => {
        const data = log["pass." + n.id].value;
        return (
          "## " +
          n.title +
          "\n\n" +
          (data.studio ? "StackUversity · browser project" : n.build!.tools) +
          (data.harbor
            ? "\n\nHarbor integration · " +
              data.systemTests +
              " checks at submission across twelve synthetic shifts." +
              (data.compat?.length
                ? " Partial replay of older credits · " + data.compat.join(", ")
                : "") +
              (data.originals?.length
                ? "\n\nIndependent builds replayed · " +
                  data.originals.join(", ")
                : "")
            : "") +
          "\n\n" +
          data.notes +
          "\n\n" +
          (data.url || "")
        );
      })
      .join("\n\n");
    download(
      "StackUversity-portfolio.md",
      "# Engineering portfolio\n\n" +
        content +
        releases
          .map(
            (p) =>
              "\n\n## " +
              p.title +
              " · v" +
              p.revision +
              "\n\n" +
              p.platform +
              "\n\n" +
              p.brief +
              "\n\n" +
              p.notes,
          )
          .join(""),
    );
  }
  return (
    <main className="wrap subpage">
      <PageTitle
        title="Portfolio"
        category={passed.length + " of 28 projects"}
        text="Run your releases, revisit the evidence behind each course project and invite a qualified reviewer to challenge your work."
      />
      <ProjectDrawer log={log} />
      <ProgressWork portfolio/>
      <div className="review-actions">
        <button className="secondary" onClick={residency}>
          <ShieldCheck size={17} />
          Professional evidence
        </button>
        <button
          className="secondary"
          disabled={!passed.length && !releases.length}
          onClick={exportWork}
        >
          <FileDown size={17} />
          Export portfolio
        </button>
        <button
          className="secondary"
          disabled={!notes.length}
          onClick={() =>
            download(
              "StackUversity-fieldwork.json",
              JSON.stringify(
                notes.map((n) => ({
                  subject: subjects[n.si].name,
                  skill: n.title,
                  instructions:
                    log["pass." + n.id].value?.mode === "studio"
                      ? n.skill!.task
                      : n.skill!.field,
                  evidence: log["pass." + n.id].value,
                })),
                null,
                2,
              ),
            )
          }
        >
          <FileText size={17} />
          Export lab records
        </button>
      </div>
      <div className="studio" style={{ paddingBottom: 20 }}>
        <div className="st-head">
          <h2>Private releases</h2>
          <button className="link" onClick={() => viewStudio()}>
            Project Studio <ChevronRight size={16} />
          </button>
        </div>
        {releases.length ? (
          <div className="st-grid" style={{ marginTop: 15 }}>
            {releases.map((p) => (
              <button
                className="panel st-card"
                key={p.id}
                onClick={() => viewStudio("live." + p.id)}
              >
                <div className="tag">
                  <FolderGit2 />
                  {p.platform} · v{p.revision}
                </div>
                <h3>{p.title}</h3>
                <p>{p.notes || p.brief}</p>
                <span className="link">
                  Open release <ChevronRight size={16} />
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p>Release a tested Studio draft to keep a runnable copy here.</p>
        )}
      </div>
      <div className="stageswitch libraryswitch">
        {["completed", "all projects", "lab records"].map((f) => (
          <button
            key={f}
            aria-pressed={f === filter}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>
      {filter === "lab records" ? (
        <>
          {!notes.length && <p>Your saved fieldwork will appear here.</p>}
          {notes.map((n) => {
            const d = log["pass." + n.id].value;
            return (
              <details key={n.id} className="panel criteria">
                <summary>
                  {subjects[n.si].name} · {n.title}
                </summary>
                <h3>{d.where}</h3>
                <pre>{d.command}</pre>
                <p>{d.result}</p>
                <p>{d.limit}</p>
                {d.script && <pre>{d.script}</pre>}
                {d.file && <small>SHA-256 · {d.file.hash}</small>}
              </details>
            );
          })}
        </>
      ) : (
        <>
          {!passed.length && filter === "completed" && (
            <div className="panel criteria">
              <div className="tag">
                <FolderGit2 />
                First project
              </div>
              <h2>{builds[0].title}</h2>
              <p>{builds[0].build!.brief}</p>
              <button className="secondary" onClick={() => visit(0)}>
                Explore Python
              </button>
            </div>
          )}
          {(filter === "completed" ? passed : builds).map((n) => {
            const data = log["pass." + n.id]?.value;
            return (
              <article className="panel criteria" key={n.id}>
                <div className="tag">
                  {data ? <BadgeCheck /> : <LockKeyhole />}
                  {n.kind === "cap"
                    ? stages[subjects[n.si].stage] + " capstone"
                    : subjects[n.si].name}
                </div>
                <h2>{n.title}</h2>
                <p>{n.build!.brief}</p>
                <small>Studio · Optional tools include {n.build!.tools}</small>
                {data ? (
                  <>
                    <p>{data.notes}</p>
                    {data.studio && (
                      <button
                        className="link"
                        onClick={() => viewStudio("submitted." + data.studio)}
                      >
                        Inspect submitted version · {data.tests} cases{" "}
                        <ChevronRight size={16} />
                      </button>
                    )}
                    {typeof data.url === "string" &&
                      data.url.startsWith("https://github.com/") && (
                        <a href={data.url} target="_blank" rel="noreferrer">
                          Open repository on GitHub
                        </a>
                      )}
                    {data.files && (
                      <details className="dossier">
                        <summary>Verified file fingerprints</summary>
                        {Object.entries(data.files).map(([name, hash]) => (
                          <p key={name}>
                            {name}
                            <small>{String(hash)}</small>
                          </p>
                        ))}
                      </details>
                    )}
                    <ReviewPanel n={n} log={log} save={save} />
                    <button className="link" onClick={() => open(n)}>
                      Submit revised work
                      <ChevronRight size={16} />
                    </button>
                  </>
                ) : (
                  <button className="link" onClick={() => visit(n.si)}>
                    View subject
                    <ChevronRight size={17} />
                  </button>
                )}
              </article>
            );
          })}
        </>
      )}
    </main>
  );
}
function RankMark({ level }: { level: number }) {
  return (
    <svg className="rank-mark" width="32" height="36" viewBox="0 0 32 36" aria-hidden="true">
      <path d="M16 2 30 9v17L16 34 2 26V9Z" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="m7 12 9-5 9 5-9-2Z" fill="currentColor" />
      <text x="16" y="25" textAnchor="middle" fontSize="14" fontWeight="800" fill="currentColor">{level + 1}</text>
    </svg>
  );
}

function Rewards({
  log,
  xp,
  rank,
  visit,
}: {
  log: Log;
  xp: number;
  rank: number;
  visit: (i: number) => void;
}) {
  return (
    <main className="wrap subpage">
      <PageTitle
        title="Rewards"
        category={format(xp) + " XP · " + ranks[rank]}
        text="Earn a game rank through practice. Project badges mark passed tests. Independent reviews appear separately in Mastery."
      />
      <div className="xp-track">
        <strong>{ranks[rank]}</strong>
        <span>{rank + 1 < targets.length ? format(targets[rank + 1] - xp) + " XP to " + ranks[rank + 1] : "Highest rank reached"}</span>
        <progress aria-label="Rank progress" max={1} value={rank + 1 < targets.length ? (xp - targets[rank]) / (targets[rank + 1] - targets[rank]) : 1} />
      </div>
      <h2>Ranks</h2>
      <div className="rankgrid">
        {ranks.map((r, i) => (
          <div key={r} aria-current={i === rank ? "step" : undefined} className={"panel tier " + (rank >= i ? "lit" : "")}>
            <RankMark level={i} />
            <div>
              <strong>{r}</strong>
              <small>{format(targets[i])} XP</small>
            </div>
          </div>
        ))}
      </div>
      <h2>Project collection <small className="collection-total">{builds.filter(n => isDone(n, log)).length} / {builds.length}</small></h2>
      <div className="rankgrid">
        {builds.map((n) => (
          <button
            className={"panel tier " + (isDone(n, log) ? "lit" : "")}
            key={n.id}
            onClick={() => visit(n.si)}
          >
            {isDone(n, log) ? <Trophy /> : <LockKeyhole size={21} />}
            <span>
              <strong>{n.build!.prize}</strong>
              <small>{n.title}</small>
            </span>
          </button>
        ))}
      </div>
    </main>
  );
}
export default function Trail({
  account,
  name,
  settings,
  owner,
}: {
  account: string;
  name: string;
  settings: (tab: "profile" | "admin") => void;
  owner: boolean;
}) {
  const { log, status, save, ready, sync, restore } = useLog(account);
  const [selectedWork,selectWork]=useState<Selected>();
  const [restored, restoreNote] = useState("");
  const [restartStudio, bumpStudio] = useState(0);
  const [activeId, setActiveId] = useState<string>();
  const [route, setRoute] = useState(0),
    [lane, setLane] = useState(0),
    [playing, play] = useState<{
      n: Entry;
      r?: number;
      preview?: boolean;
      newStep?: boolean;
    }>(),
    [profile, show] = useState(false),
    [now, tick] = useState(0),
    [focus, setFocus] = useState<number>();
  const { xp, index, rank } = progress(path, log),
    current = path[index],
    count = path.filter((n) => isDone(n, log)).length;
  const scores = useMemo(
      () => subjects.map((_, i) => rubric(subjects, path, log, i)),
      [log],
    ),
    score = Math.floor(scores.reduce((a, b) => a + b.score, 0) / 24);
  const queue = useMemo(
      () => reviews(path.filter(reviewable), log, now),
      [log, now],
    ),
    due = queue.filter((d) => d.ready).length;
  useEffect(() => {
    tick(Date.now());
    const t = setInterval(() => tick(Date.now()), 30000);
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") show(false);
    };
    window.addEventListener("keydown", close);
    return () => {
      clearInterval(t);
      window.removeEventListener("keydown", close);
    };
  }, []);
  function go(n: number) {
    selectWork(undefined);
    if (n === 5) bumpStudio((x) => x + 1);
    setActiveId(undefined);

    play(undefined);
    setFocus(undefined);
    setRoute(n);
    show(false);
    window.scrollTo(0, 0);
  }
  function visit(i: number) {
    go(0);
    setFocus(i);
    requestAnimationFrame(() =>
      document.getElementById("course-map")?.scrollIntoView(),
    );
  }
  function open(n: Entry, r?: number) {
    if (!unlocked(n,current,log)) return;
    const p=r===undefined&&duePrep(n.id,log);
    if(p){selectWork({key:p.id,entry:n,scroll:window.scrollY});show(false);window.scrollTo(0,0);return}
    resume(n,r);
  }
  function resume(n:Entry,r?:number) {
    selectWork(undefined);

    play({ n, r, newStep: r === undefined && !isDone(n, log) });
    show(false);
    window.scrollTo(0, 0);
  }
  const launch = (n: Entry, preview: boolean) => {
    if (!n.work) return;
    if (!preview && n.id === current?.id) {
      open(n);
      return;
    }
    setLane(n.work.lane);
    setRoute(7);
    show(false);
    play({
      n,
      preview: preview || (!log["pass." + n.id] && n.id !== current?.id),
    });
    window.scrollTo(0, 0);
  };
  const f = focus ?? current?.si ?? 23;
  const body = () => {
    if (!ready || !now)
      return (
        <main className="wrap loading" role="status">
          Opening your campus…
        </main>
      );
    const copy = (id: string, p: any) => {
      save("draft.studio." + id, p);
      go(5);
      setActiveId("draft." + id);
    };
    const studioProps = {
      log,
      save,
      builds,
      current,
      exit: () => go(route),
      next: () => (current ? open(current) : go(0)),
      catalog: () => go(6),
    };
    if (playing) {
      const { n, r } = playing,
        props = {
          node: n,
          review: r,
          log,
          save,
          exit: () => go(route),
          next: () => {
            if (current && current.id !== n.id) open(current);
            else go(0);
          },
        };
      // Recall exercises and standalone lab previews keep their independent
      // progress and scoring. Only main course entries earn lesson credit.
      if (n.work && r !== undefined)
        return (
          <Maintenance
            key={n.id + "-" + r}
            t={tickets[n.work.s - 1] as unknown as Ticket}
            r={r}
            {...props}
          />
        );
      const resources = <PracticeResources n={n} log={log} />;
      if (!n.part && !n.build)
        return (
          <Play
            key={n.id + String(r)}
            {...props}
            sub={subjects[n.si].name}
            resources={resources}
          />
        );

      const framed = r === undefined && !playing.preview;
      const workspace = n.work ? (
        <Assignment
          key={n.id + String(!!playing.preview)}
          {...props}
          framed={framed}
          path={path}
          current={current}
          launch={launch}
          preview={!!playing.preview}
        />
      ) : n.independent || n.build || n.deployment ? (
        <Studio key={n.id} {...studioProps} initial={n} openChallenge={framed} />
      ) : n.ontology ? (
        <OntologyLab key={n.id} {...props} framed={framed} />
      ) : n.native ? (
        <NativeLab copy={copy} key={n.id + String(r)} {...props} framed={framed} />
      ) : (
        <Workshop key={n.id + String(r)} {...props} framed={framed} />
      );
      return framed ? (
        <LessonFrame key={n.id} n={n} log={log} save={save} exit={props.exit} resources={resources}>
          {workspace}
        </LessonFrame>
      ) : workspace;
    }
    if (route === 7)
      return (
        <Workplace
          sync={sync}
          path={path}
          lane={lane}
          change={setLane}
          log={log}
          current={current}
          exit={() => go(0)}
          launch={launch}
          save={save}
        />
      );
    if (route === 5)
      return (
        <Studio
          key={activeId || "studio-" + restartStudio}
          {...studioProps}
          activeId={activeId}
        />
      );
    if (route === 6)
      return (
        <Catalog
          copy={copy}
          log={log}
          nodes={path}
          current={current}
          open={open}
          exit={() => go(0)}
        />
      );
    if (route === 1)
      return <Practice open={open} log={log} queue={queue} go={go} />;
    if (route === 2)
      return (
        <Mastery
          log={log}
          onCareer={(n) => launch(n, false)}
          scores={scores}
          score={score}
          focus={f}
          visit={visit}
          go={go}
        />
      );
    if (route === 3)
      return (
        <Portfolio
          residency={() => {
            setLane(6);
            go(7);
          }}
          viewStudio={(id) => {
            go(5);
            setActiveId(id);
          }}
          log={log}
          save={save}
          visit={visit}
          open={open}
        />
      );
    if (route === 4)
      return <Rewards log={log} xp={xp} rank={rank} visit={visit} />;
    return (
      <Campus
        log={log}
        current={current}
        open={open}
        xp={xp}
        rank={rank}
        count={count}
        go={go}
        now={now}
        due={due}
        focus={f}
        score={score}
      />
    );
  };
  return (
    <>
      <header className="mast">
        <div className="wrap topbar">
          <button
            className="wordmark"
            onClick={() => go(0)}
            aria-label="StackUversity campus"
          >
            <img src="/favicon.svg" width="37" height="39" alt="" />
            <span>
              Stack<b>U</b>versity
            </span>
          </button>
          <nav aria-label="Main navigation">
            {[0, 5, 1, 2, 3].map((i) => {
              const r = routes[i];
              return (
                <button
                  key={r}
                  className={route === i ? "selected" : ""}
                  aria-current={route === i ? "page" : undefined}
                  onClick={() => {
                    go(i);
                    if (i === 5) setActiveId(undefined);
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
                    <path d={routeGlyphs[i]} />
                  </svg>
                  {r}
                  {i === 1 && due > 0 && <em>{due}</em>}
                </button>
              );
            })}
          </nav>
          <div className="identity">
            <button className="balance" onClick={() => go(4)}>
              <Zap size={17} fill="currentColor" />
              {format(xp)} XP
            </button>
            <button
              className="portrait"
              aria-expanded={profile}
              aria-label="Profile and progress"
              onClick={() => show(!profile)}
            >
              <img src="/favicon.svg" width="29" height="29" alt="" />
            </button>
          </div>
          {profile && (
            <>
              <button
                className="scrim"
                aria-label="Close profile"
                onClick={() => show(false)}
              />
              <div className="panel popover">
                <div className="between">
                  <h3>{name}</h3>
                  <button aria-label="Close" onClick={() => show(false)}>
                    <X size={18} />
                  </button>
                </div>
                <small>{status}</small>
                <p>
                  Sign in with the same email on another device to continue.
                </p>
                <button
                  className="link"
                  onClick={() => {
                    show(false);
                    settings("profile");
                  }}
                >
                  <BadgeCheck size={16} />
                  Manage account
                </button>
                {owner && (
                  <button
                    className="link"
                    onClick={() => {
                      show(false);
                      settings("admin");
                    }}
                  >
                    <ShieldCheck size={16} />
                    Owner dashboard
                  </button>
                )}
                {account && (
                  <button className="link" onClick={sync}>
                    <RefreshCw size={16} />
                    Sync now
                  </button>
                )}
                <button
                  className="link"
                  onClick={() =>
                    download(
                      "StackUversity-progress.json",
                      JSON.stringify(log, null, 2),
                    )
                  }
                >
                  <FileDown size={16} />
                  Export private progress
                </button>
                <details className="restore">
                  <summary>Import a progress backup</summary>
                  <small>
                    Use your own StackUversity JSON export. Only missing entries
                    will be added.
                  </small>
                  <input
                    aria-label="Choose progress export"
                    type="file"
                    accept=".json,application/json"
                    onChange={async (e) => {
                      const file = e.currentTarget.files?.[0];
                      if (!file) return;
                      restoreNote("Checking backup…");
                      try {
                        const n = await restore(file);
                        restoreNote(
                          "Added " +
                            n +
                            " records. " +
                            (n ? "Check sync status above." : ""),
                        );
                      } catch {
                        restoreNote(
                          "Could not read that progress file. Check the export and try again.",
                        );
                      }
                    }}
                  />
                  <small role="status">{restored}</small>
                </details>
                <small>
                  {format(count)} of {format(path.length)} checkpoints ·{" "}
                  {ranks[rank]}
                </small>
              </div>
            </>
          )}
        </div>
      </header>
      <FieldProvider log={log} save={save} nodes={path} owner={owner} current={current} active={selectedWork} select={selectWork} account={account} resume={resume}>
      {playing?.newStep && log["pass." + playing.n.id] ? (
        <Finish
          key={playing.n.id}
          n={playing.n}
          log={log}
          next={current}
          advance={() => (current ? open(current) : go(2))}
          exit={() => go(0)}
        />
      ) : (
        <>
          {playing?.newStep && <Direction n={playing.n} />}
          {body()}
        </>
      )}
      </FieldProvider>
    </>
  );
}
