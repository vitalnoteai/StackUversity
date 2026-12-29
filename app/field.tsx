import { earned, total } from "./workbench";
import {
  resume as currentWork,
  priorKey,
  deskKey,
  history,
  prepare,
  missing,
} from "../course/paths/practice/continuity";
import {
  lesson,
  original,
  executeModel,
  certify,
} from "../course/paths/practice/route";

import { FirstFile, Simulator } from "./operations";
("use client");
import {
  Activity,
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Lightbulb,
  Play,
} from "lucide-react";
import { type Log } from "../course/engine";
import { type Entry } from "../course/stack";
import { unlocked } from "../course/journey/curriculum";
import subjects from "../course/content.json";
import {
  byID,
  byAnchor,
  objectives,
  related,
  guard,
  workshops,
  groups,
  criteria,
  teaching,
  transfer,
  edition,
  planning,
  type Objective,
} from "../course/paths/program";
import { experiments } from "../course/paths/practice-prep";
import { challengeParts, challengeInfo } from "../course/paths/practice-lesson";
import { useTeacher } from "./teacher";
import { preparation, prepKey, correct } from "../course/paths/preparation";
import { Examiner, SubmissionForm, type Summary } from "./field-review";
import { api, dateText } from "./client";
import { download } from "./play";
import { project, compare } from "../course/paths/bridge";
import { findProject } from "../course/journey/system";
import { ProjectDrawer } from "./journey/harbor";

import { ToolGuide, ToolLesson } from "./tool-lesson";
import { Journey } from "./teaching";
import {
  guide,
  exercise,
  pathway,
  carry,
  hasLegacyAccess,
} from "../course/paths/sequence";
type Context = {
  account: string;
  log: Log;
  save: (k: string, v: any) => void;
  latest?: Summary;
  person?: number;
  owner: boolean;
  select: (key: string) => void;
  refresh: () => void;
};
const Course = createContext<Context>(null!);
const logKey = (o: Objective) => "draft.field." + o.id;
const attempt = (o: Objective, log: Log) => log[logKey(o)]?.value || {};
function state(o: Objective, c: Context) {
  const submitted = c.latest?.[o.id];
  if (submitted) return submitted.state;
  const d = attempt(o, c.log);
  const work = currentWork(o, c.log);
  if (
    history(o, c.log)?.passed &&
    d.sequence?.done === 4 &&
    earned(o, work) < total(o)
  )
    return "Previous practice complete · new tasks available";
  if (work) {
    const n = earned(o, work);
    return n === total(o)
      ? d.sequence?.done === 4
        ? missing(o, d) || "Practice complete"
        : "Apply complete · finish the challenge"
      : "Apply " + n + "/" + total(o);
  }
  if (
    d.sequence?.done &&
    (!d.mode ||
      (d.mode === "actual" && d.practiceEdition && d.sequence.done < 4))
  )
    return d.sequence.done === 4 && !d.workspaceEdition
      ? "Practice complete"
      : d.sequence.done === 4
        ? "Ready for Apply"
        : "Challenge · Part " +
          (challengeInfo(d.sequence).firstRun ||
          challengeInfo(d.sequence).step === 1
            ? 2
            : 1) +
          " of 2";
  if (d.fileCheck?.name) return "Artifact practiced";
  if (d.trials?.length) return "Simulation started";
  return o.retired
    ? "Archived"
    : d.mode === "unavailable"
      ? "Unavailable"
      : d.mode === "migration"
        ? "Migration"
        : d.mode === "simulation"
          ? "Rehearsed"
          : d.mode === "actual"
            ? "Awaiting submission"
            : d.contract
              ? "Contract practiced"
              : d.correct
                ? "Concept checked"
                : d.note || d.steps?.length
                  ? "In progress"
                  : "Start";
}
export function matches(o: Objective, query: string, si = -1) {
  const search = [
    o.id,
    o.name,
    o.group,
    groups[o.area - 1][0],
    subjects[o.si].name,
  ]
    .join(" ")
    .toLowerCase();
  return (
    (si < 0 || si === o.si) &&
    query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .every((w) => search.includes(w))
  );
}
export function FieldItems({
  items,
  limit = 6,
}: {
  items: Objective[];
  limit?: number;
}) {
  const c = useContext(Course);
  const [max, more] = useState(limit);
  if (!c || !items.length) return null;
  return (
    <>
      <div className="catalog-list">
        {items.slice(0, max).map((o) => (
          <details key={o.id} className="panel">
            <summary>
              <span>
                <small>
                  {subjects[o.si].name} · {o.group} · {state(o, c)}
                </small>
                {o.name}
              </span>
              <ChevronRight size={17} />
            </summary>
            <p>{guide(o).about}</p>
            <small>
              Free practice ·{" "}
              {guide(o).legacy
                ? "Migration"
                : guide(o).url
                  ? "Setup available"
                  : guide(o).provider
                    ? "Provider optional"
                    : "In course"}
            </small>
            <button className="secondary" onClick={() => c.select(o.id)}>
              Open {o.name}
            </button>
          </details>
        ))}
      </div>
      {max < items.length && (
        <button className="link" onClick={() => more(max + 15)}>
          More · {items.length - max} remaining
        </button>
      )}
    </>
  );
}
export function Linked({
  anchor,
  si,
  query = "",
  label,
}: {
  label?: string;
  anchor?: string;
  si?: number;
  query?: string;
}) {
  const c = useContext(Course);
  if (!c) return null;
  const rows = anchor
    ? byAnchor.get(anchor) || []
    : objectives.filter((o) => matches(o, query, si));
  const prep = preparation.filter((p) =>
    anchor
      ? p.anchor === anchor
      : p.anchor.startsWith(String((si ?? 0) + 1) + "-") &&
        (!query || p.title.toLowerCase().includes(query)),
  );
  if (!rows.length && !prep.length) return null;
  const verified = rows.filter(
    (o) => c.latest?.[o.id]?.state === "Verified",
  ).length;
  return (
    <details className="jr-stack" open={query ? true : undefined}>
      <summary>
        {label ?? (anchor ? "Apply this lesson" : "Tools and applied work")} ·{" "}
        {rows.length + prep.length}{" "}
        {verified > 0 ? "· " + verified + " verified" : ""}
      </summary>
      <div className="st-actions">
        {prep.map((p) => (
          <button
            key={p.id}
            className="secondary"
            onClick={() => c.select(p.id)}
          >
            {p.title}
            {c.log[prepKey(p.id)]?.value?.done ? " ✓" : ""}
          </button>
        ))}
      </div>
      <FieldItems items={rows} />
    </details>
  );
}
export function ProgressWork({
  portfolio = false,
  practice = false,
}: {
  portfolio?: boolean;
  practice?: boolean;
}) {
  const c = useContext(Course);
  const [filter, pick] = useState("");
  if (!c) return null;
  const rows = objectives.filter(
    (o) =>
      c.latest?.[o.id] ||
      c.log[logKey(o)] ||
      c.log[deskKey(o)] ||
      c.log[priorKey(o)],
  );
  const now = Date.now();
  const due = rows.filter((o) => {
    const d = attempt(o, c.log);
    return d.due && d.due <= now;
  });
  const count = rows.filter(
    (o) => c.latest?.[o.id]?.state === "Verified",
  ).length;
  if (practice && due.length === 0) return null;
  const items = practice
    ? due
    : rows.filter((o) => !filter || state(o, c) === filter);
  const report = () =>
    download(
      "StackUversity-competencies.json",
      JSON.stringify(
        {
          edition,
          objectives: objectives.map((o) => ({
            ...o,
            subject: subjects[o.si].name,
            prerequisite: groups[groups[o.area - 1][2] - 1]?.[0] || "None",
            method: criteria(o, true),
            previousObjective: pathway(o).prior?.id,
            practice: {
              stages: challengeParts,
              completed: challengeInfo(attempt(o, c.log).sequence).step,
              application: exercise(o),
              challengesPassed: earned(o, currentWork(o, c.log)),
              challengesAssigned: total(o),
              replayedFrom: currentWork(o, c.log)?.reused,
              previousPracticePassed: history(o, c.log)?.passed,
              simulatorRuns: attempt(o, c.log).trials?.length || 0,
              fileCheck: attempt(o, c.log).fileCheck,
              exportRequested: attempt(o, c.log).recordExport,
            },
            teachingStages: teaching(o).map(([name], index) => ({
              name,
              practiced: attempt(o, c.log).steps?.includes?.(index) === true,
            })),
            record: c.log[logKey(o)],
            review: c.latest?.[o.id],
            status: state(o, c),
          })),
        },
        null,
        2,
      ),
    );
  return (
    <>
      {portfolio && <Examiner owner={c.owner} person={c.person} />}
      <section className="panel criteria">
        <h2>
          {practice
            ? "Transfer practice"
            : portfolio
              ? "Work under review"
              : "Applied mastery"}
        </h2>
        {practice ? (
          <p>{due.length} ready. Revisit your result in a different domain.</p>
        ) : (
          <>
            <p>
              {rows.length} started ·{" "}
              {c.latest
                ? count + " independently verified exercises"
                : "Review records unavailable"}{" "}
              ·{" "}
              {state(byID.get("defense")!, c) === "Verified"
                ? "Defense approved"
                : "Defense pending"}
              . Existing course scores and XP stay intact. Only enrolled
              reviewers can verify these applications.
            </p>
            {!portfolio && (
              <details>
                <summary>Evidence by course subject</summary>
                {subjects.map((subject, si) => {
                  const list = objectives.filter((x) => x.si === si);
                  const started = list.filter(
                    (x) =>
                      c.log[logKey(x)] ||
                      c.latest?.[x.id] ||
                      c.log[deskKey(x)] ||
                      c.log[priorKey(x)],
                  );
                  const reviewed = list.filter(
                    (x) => c.latest?.[x.id]?.state === "Verified",
                  );
                  return (
                    <details key={si}>
                      <summary>
                        {subject.name} · {started.length} started ·{" "}
                        {reviewed.length} verified
                      </summary>
                      <FieldItems items={list} limit={3} />
                    </details>
                  );
                })}
              </details>
            )}
            <div className="st-actions">
              <button className="secondary" onClick={c.refresh}>
                Refresh
              </button>
              <button
                className="secondary"
                disabled={!c.latest}
                onClick={report}
              >
                Export skills and evidence
              </button>
              <button className="secondary" onClick={() => c.select("defense")}>
                Research defense
              </button>
            </div>
            {!!rows.length && (
              <div className="st-review">
                <label>
                  Show work
                  <select value={filter} onChange={(e) => pick(e.target.value)}>
                    <option value="">All started work</option>
                    {[...new Set(rows.map((o) => state(o, c)))].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </>
        )}
        <FieldItems items={items} limit={4} />
      </section>
    </>
  );
}
function Primer({
  p,
  finish,
}: {
  p: (typeof preparation)[number];
  finish: () => void;
}) {
  const { log, save } = useContext(Course),
    key = prepKey(p.id);
  const old = log[key]?.value;
  const draftKey = "draft.prep." + p.id;
  const pending = log[draftKey]?.value;
  const [ix, move] = useState<number>(
      old?.done
        ? 0
        : Math.min(p.steps.length - 1, Math.max(0, Number(old?.step) || 0)),
    ),
    [value, enter] = useState<string>(() =>
      !old?.done && pending?.step === ix && typeof pending?.typed === "string"
        ? pending.typed.slice(0, 250)
        : "",
    ),
    [result, tell] = useState(""),
    [placing, test] = useState(false);
  const [name, guide, q, a, hint] = p.steps[ix];
  const passed = result === "correct";
  // Existing placement and typed-answer drafts can resume the original
  // question without having to repeat its interpretation.
  const [interpreted, setInterpreted] = useState(
    () =>
      !!value || (!old?.done && pending?.step === ix && !!pending?.interpreted),
  );
  const [part, switchPart] = useState(() => (interpreted ? 2 : 0));
  const teacher = useTeacher();
  const [sample, choose] = useState(0);
  const experiment = experiments[p.id][ix];
  const [input, output] = experiment.run(experiment.values[sample]);
  const why = experiment.method;
  const choices =
    ix % 2 ? [...experiment.choices].reverse() : experiment.choices;
  function navigate(next: number, placement = false) {
    teacher.clear();
    switchPart(next);
    test(placement);
    window.scrollTo(0, 0);
  }
  return (
    <>
      <div className="st-guide">
        <small>
          Preparation · {ix + 1} of {p.steps.length} · {name}
        </small>
        <h1>{p.title}</h1>
        <Journey primer part={part} go={navigate} />
      </div>
      {part === 0 && (
        <div className="split workbook basics">
          <section className="card learn">
            <div className="tag">
              <BookOpen /> Learn
            </div>
            <h2>{name}</h2>
            <p>{guide}</p>
            {p.id === "files" && (
              <details>
                <summary>Optional setup on your own computer</summary>
                <p>
                  You can do the practice here. If you prefer a local
                  interpreter, choose the installer for your platform.
                </p>
                <a
                  href="https://www.python.org/downloads/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Python installers and setup
                </a>
              </details>
            )}
          </section>
          <section className="card learn">
            <div className="tag">
              <Lightbulb /> Why it works
            </div>
            <p>{why}</p>
            <div className="first-road">
              <strong>Try it in three steps</strong>
              <ol>
                <li>Read the example.</li>
                <li>Change an input in practice.</li>
                <li>Interpret and solve a new problem.</li>
              </ol>
            </div>
            <button className="primary advance" onClick={() => navigate(1)}>
              <Play size={16} /> Open practice
            </button>
            {!passed && (
              <button className="link" onClick={() => navigate(2, true)}>
                Try placement without help
              </button>
            )}
          </section>
        </div>
      )}
      {part === 1 && (
        <div className="split workbook basics">
          <section className="card learn">
            <div className="tag">
              <Play /> Practice · Ungraded
            </div>
            <h2>{name}</h2>
            <label className="st-review">
              {experiment.label}
              <select
                value={sample}
                onChange={(e) => choose(Number(e.target.value))}
              >
                {experiment.values.map((value, i) => (
                  <option value={i} key={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
            <code className="lesson-case">{input}</code>
            <div className="st-actions">
              <button
                className="secondary"
                onClick={() => choose((sample + 1) % experiment.values.length)}
              >
                Change input
              </button>
              <button className="link" onClick={() => choose(0)}>
                Reset example
              </button>
            </div>
          </section>
          <section className="card learn">
            <div className="tag">
              <Lightbulb /> Worked result
            </div>
            <pre className="py-output" aria-live="polite">
              {output}
            </pre>
            <p>{why}</p>
            {p.id === "files" && ix === 0 && (
              <FirstFile filename={output} key={output} />
            )}
            <button className="primary advance" onClick={() => navigate(2)}>
              Start challenge <ArrowRight size={17} />
            </button>
          </section>
        </div>
      )}
      {part === 2 && (
        <section className="panel st-guide">
          <div className="tag">
            {placing ? "Placement" : "Challenge"} · {ix + 1} of {p.steps.length}
          </div>
          <h2>{name}</h2>
          <p>{experiment.situation}</p>
          {!placing && !interpreted && !passed ? (
            <>
              <h3>1. Interpret</h3>
              <p>{experiment.question}</p>
              <div className="st-actions">
                {choices.map((choice) => (
                  <button
                    key={choice}
                    className="secondary"
                    onClick={() => {
                      if (choice !== experiment.choices[0]) {
                        teacher.hint([why, experiment.tip]);
                        return;
                      }
                      teacher.clear();
                      setInterpreted(true);
                      if (!old?.done)
                        save(draftKey, {
                          step: ix,
                          typed: value,
                          interpreted: true,
                        });
                    }}
                  >
                    {choice}
                  </button>
                ))}
              </div>
              <button className="link" onClick={() => navigate(2, true)}>
                Try placement without help
              </button>
            </>
          ) : (
            <>
              {!placing && !passed && <h3>2. Perform</h3>}
              <form
                className="st-review"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (passed) {
                    if (ix === p.steps.length - 1) {
                      finish();
                      return;
                    }
                    move(ix + 1);
                    choose(0);
                    setInterpreted(false);
                    navigate(placing ? 2 : 0, placing);
                    tell("");
                    enter("");
                    return;
                  }
                  if (!correct(a, value)) {
                    teacher.hint([experiment.tip, why]);
                    setInterpreted(true);
                    test(false);
                    return;
                  }
                  teacher.clear();
                  tell("correct");
                  save(key, {
                    step: ix + 1,
                    done: old?.done || ix === p.steps.length - 1,
                    edition,
                  });
                }}
              >
                <label>
                  {q}
                  <input
                    key={ix}
                    autoCapitalize="off"
                    autoCorrect="off"
                    disabled={passed}
                    value={value}
                    maxLength={250}
                    onChange={(e) => {
                      const typed = e.target.value;
                      enter(typed);
                      if (!old?.done)
                        save(draftKey, { step: ix, typed, interpreted });
                    }}
                  />
                </label>
                <div role="status">{passed ? "Correct. " + hint : result}</div>
                <div className="st-actions">
                  <button className="primary" disabled={!value.trim()}>
                    {passed
                      ? ix === p.steps.length - 1
                        ? "Continue"
                        : "Next"
                      : "Check"}
                  </button>
                  {!passed && (
                    <button
                      type="button"
                      className="link"
                      onClick={() => {
                        tell("");
                        if (placing) navigate(0);
                        else test(true);
                      }}
                    >
                      {placing
                        ? "Show instruction"
                        : "Try placement without help"}
                    </button>
                  )}
                </div>
              </form>
            </>
          )}
          {teacher.popup}
          {!placing && !passed && (
            <button className="link" onClick={() => navigate(1)}>
              Revisit practice
            </button>
          )}
        </section>
      )}
    </>
  );
}
async function kit(o: Objective, log?: Log) {
  const { archive } = await import("../course/paths/kit");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([new Uint8Array(archive(o, log))], { type: "application/zip" }),
  );
  link.download = "Harbor-" + o.id + ".zip";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 3000);
}
function Application({
  o,
  anchor,
  go,
}: {
  o: Objective;
  anchor: Entry;
  go?: () => void;
}) {
  const c = useContext(Course),
    d = attempt(o, c.log);
  const [initial] = useState(() => prepare(o, c.log));
  const bench = c.log[deskKey(o)]?.value ?? initial;
  const previous = c.log[priorKey(o)]?.value;
  const oldPassed = history(o, c.log)?.passed;
  const finished = earned(o, bench) === total(o);
  const [error, tell] = useState(""),
    [part, tab] = useState(
      (d.mode === "actual" && (hasLegacyAccess(d) || d.sequence?.done === 4)) ||
        c.latest?.[o.id]
        ? 2
        : c.log[deskKey(o)] ||
            c.log[priorKey(o)] ||
            (d.trials?.length && d.sequence?.done === 4)
          ? 1
          : 0,
    );
  const [stage, setStage] = useState(() =>
    d.sequence ||
    d.mode ||
    d.attempts ||
    d.trials?.length ||
    d.note ||
    c.log[deskKey(o)] ||
    previous ||
    c.latest?.[o.id]
      ? 2
      : 0,
  );
  const navigate = (n: number) => {
    setStage(n);
    window.scrollTo(0, 0);
  };
  const challenge = (n: number) => {
    tab(n);
    navigate(2);
  };
  const work = typeof d.note === "string" ? d.note : "";
  const update = (patch: Record<string, unknown>) =>
    c.save(logKey(o), {
      ...d,
      edition,
      ...(!d.sequence && !d.trials?.length && !d.mode
        ? { workspaceEdition: 1 }
        : {}),
      ...patch,
    });

  const [include, optIn] = useState(false),
    [message, say] = useState("");
  const module = project(o);
  const saved = findProject(module.id, c.log);
  const [checkBusy, wait] = useState(false);
  async function read(file?: File) {
    if (!file) return;
    wait(true);
    try {
      if (file.size > 32000)
        throw Error("Select the small results.json file only.");
      const outcome = compare(o, await file.text());
      update({ contract: { ...outcome, at: Date.now(), module: module.id } });
      say(
        outcome.first
          ? "Check the connection and output for " + outcome.first
          : "All shifts match. This checks project behavior only. A reviewer must verify tool use.",
      );
    } catch (e) {
      say(
        e instanceof SyntaxError
          ? "Expected JSON from the module replay."
          : (e as Error).message,
      );
    } finally {
      wait(false);
    }
  }
  const path = pathway(o);
  const priorNote = path.prior && attempt(path.prior, c.log).note;
  const progress = (v: Objective) => {
    const old = attempt(v, c.log);
    return (
      old.sequence?.done === 4 &&
      (!old.workspaceEdition ||
        history(v, c.log)?.passed ||
        (earned(v, currentWork(v, c.log)) === total(v) && !missing(v, old)))
    );
  };
  const wasInReview = !!c.latest?.[o.id];
  const isLegacy = hasLegacyAccess(d);
  const authorized = wasInReview || isLegacy || progress(o);
  const stages = teaching(o),
    steps: number[] = Array.isArray(d.steps) ? d.steps : [];
  const linked = related(o);
  const [area, subjectsForArea, prior, , goal] = groups[o.area - 1];
  const other = objectives.filter(
    (v) => v.area === o.area && v.doc && v.id !== o.id && !v.retired,
  );
  const active = state(o, c);
  const fieldID = o.anchor.replace(/-trace$/, "-field");
  const field = c.log["pass." + fieldID]?.value;
  const fingerprint =
    field?.mode === "external" && typeof field?.file?.hash === "string"
      ? field.file.hash
      : undefined;

  const route = {
    o,
    select: c.select,
    completed: progress,
    previousNote: typeof priorNote === "string" ? priorNote : undefined,
  };
  return (
    <>
      <div className="st-guide">
        <small>
          {subjects[o.si].name} · {area} · {o.id} · {active}
        </small>
        <h1>{o.name}</h1>
        <Journey primer part={stage} go={navigate} />
      </div>
      {stage !== 2 && (
        <ToolGuide {...route} practice={stage === 1} go={navigate} />
      )}
      {stage === 0 && (
        <details className="panel st-guide">
          <summary>Course connections and requirements</summary>
          <details>
            <summary>Workspace and cost limits</summary>
            <p>{guard(o)}</p>
          </details>
          {field && fieldID.endsWith("-field") && (
            <p>
              Workshop completed ·{" "}
              {field.mode === "external"
                ? "external evidence retained"
                : "Studio practice retained"}
              . Use the same work if it demonstrates this task. It still needs
              an independent check.
            </p>
          )}
          <strong>Course lesson · {anchor.title}</strong>
          {go ? (
            <button className="secondary" onClick={go}>
              Return to lesson
            </button>
          ) : (
            <p>
              Available when you reach this lesson on your course map. You can
              practice here now.
            </p>
          )}
          <p>
            {prior
              ? "Prior skills · " + groups[prior - 1][0]
              : "No prior setup required"}{" "}
            · Related subjects {subjectsForArea.join(", ")}
          </p>
          {(d.trials?.length || d.mode || d.steps?.length || d.note) && (
            <button className="secondary" onClick={() => challenge(1)}>
              Resume practical
            </button>
          )}
        </details>
      )}
      {stage === 2 && (
        <div className="py-switch" role="group" aria-label="Challenge sections">
          {["Two-part challenge", "Apply", "Review"].map((label, i) => (
            <button
              key={i}
              aria-pressed={part === i}
              onClick={() => challenge(i)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {stage === 2 && part === 0 && (
        <section className="panel st-guide">
          <ToolLesson
            {...route}
            d={d}
            update={update}
            apply={() => challenge(1)}
          />
        </section>
      )}
      {stage === 2 && part === 1 && (
        <section className="panel st-guide">
          <h2>{o.name} · practical</h2>
          {previous && (
            <details>
              <summary>
                Previous practice ·{" "}
                {oldPassed ? "completed with credit retained" : "saved work"}
              </summary>
              <p>
                Matching work carries forward. You can still inspect your
                earlier drafts and replay the original passing actions.
              </p>
              {Array.from({ length: original(o).length * 3 }, (_, i) => {
                const m = lesson(o, i, true);
                const draft = previous.drafts?.[i],
                  solution = previous.solutions?.[i];
                if (typeof draft !== "string" && typeof solution !== "string")
                  return null;
                return (
                  <details key={i}>
                    <summary>
                      {i + 1}. {m.title} · {previous.tries?.[i] || 0} attempts
                    </summary>
                    <p>{m.task}</p>
                    {[solution, draft].map(
                      (src, k) =>
                        typeof src === "string" &&
                        (k === 0 || src !== solution) && (
                          <div key={k}>
                            <b>{k ? "Draft" : "Passed work"}</b>
                            <code className="lesson-case">{src}</code>
                            <small>
                              {executeModel(m, src).pass
                                ? "Replay passed"
                                : "Unfinished draft"}
                            </small>
                          </div>
                        ),
                    )}
                  </details>
                );
              })}
              <button
                className="secondary"
                onClick={() =>
                  download(
                    o.id + "-previous.json",
                    JSON.stringify(previous, null, 2),
                  )
                }
              >
                Save previous drafts
              </button>
              {oldPassed && (
                <button
                  className="secondary"
                  onClick={() =>
                    download(
                      o.id + "-previous-runs.json",
                      JSON.stringify({
                        lesson: o.id,
                        format: "studio-2",
                        runs: [],
                        workshop: {
                          lesson: o.id,
                          format: "workshop-1",
                          tasks: certify(o, previous.solutions, true),
                        },
                      }),
                    )
                  }
                >
                  Save previous run record
                </button>
              )}
            </details>
          )}
          {path.prior && (
            <details>
              <summary>Use your previous result · {path.prior.name}</summary>
              {typeof priorNote === "string" && <p>{priorNote}</p>}
              <code className="lesson-case">
                {currentWork(path.prior, c.log)?.solutions?.at(-1) ||
                  guide(path.prior).example}
              </code>
              <small>
                Take one assumption or output from this work. Explain what
                happens if it changes before the current task begins. Use the
                worked example if this is your first visit.
              </small>
            </details>
          )}
          <Simulator
            key={o.id}
            o={o}
            d={d}
            update={update}
            work={bench}
            save={(v) => c.save(deskKey(o), v)}
            account={c.account}
          />
          <h3>Independent assignment</h3>
          <ol>
            {exercise(o).map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
          <p>{guard(o)}</p>
          <p>{carry(o)}</p>
          <details className="lesson-kit">
            <summary>Shared course project · optional reference files</summary>
            <small>
              Reference material for the same skill. Review uses the workspace
              above. No hosting, external login or purchase is required.
            </small>
            {o.doc && <p>{goal}</p>}
            {o.doc && <p>{workshops[o.area - 1]}</p>}
            <ProjectDrawer log={c.log} />
            <h3>Harbor · {module.key}</h3>
            <p>{module.instructions}</p>
            <p>
              Use module/inputs.json to take your current project into the tool.
              Read module/README.txt to replay its contract. The shared release
              exercise in README.txt introduces a retry bug to trace through the
              interface, API and database.
            </p>
            {saved?.files?.["main.py"] && (
              <label>
                <input
                  type="checkbox"
                  checked={include}
                  onChange={(e) => optIn(e.target.checked)}
                />{" "}
                Include my saved main.py and available connect.py in the local
                ZIP. Inspect before sharing.
              </label>
            )}
            <button
              className="secondary"
              onClick={() =>
                kit(o, include ? c.log : undefined).catch(() =>
                  tell("Reconnect and try the download again."),
                )
              }
            >
              Download assignment and test files
            </button>
            {error && <span role="alert">{error}</span>}
            <label>
              Check returned project results locally
              <input
                type="file"
                accept=".json"
                disabled={checkBusy}
                onChange={(e) => {
                  read(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            {d.contract && (
              <strong>
                {d.contract.passed} / {d.contract.total} shifts matched ·{" "}
                {dateText(d.contract.at)}
              </strong>
            )}
            {message && <p role="status">{message}</p>}
            {d.contract && o.area >= 7 && o.area <= 9 && (
              <details>
                <summary>Check the order fixture after your run</summary>
                <p>
                  Accept 001 for three units once. Flag its changed retry as a
                  conflict. Deny 002, accept 003 for two units and reject 004.
                  The total is five units across two accepted orders.
                </p>
              </details>
            )}
          </details>
          <details>
            <summary>
              Learning steps · {steps.length} of {stages.length} practiced
            </summary>
            {stages.map(([name, instruction], i) => (
              <div key={name}>
                <label>
                  <input
                    type="checkbox"
                    checked={steps.includes(i)}
                    onChange={(e) =>
                      update({
                        steps: e.target.checked
                          ? [...steps, i]
                          : steps.filter((x) => x !== i),
                      })
                    }
                  />{" "}
                  {i + 1}. {name}
                </label>
                <p>{instruction}</p>
              </div>
            ))}
          </details>
          {o.doc && (
            <details>
              <summary>Discuss a transfer scenario</summary>
              <p>
                Explain how this case would differ. No outside setup is
                required.
              </p>
              <p>{transfer[o.area - 1]}</p>
            </details>
          )}
          {d.due && <p>Next independent practice · {dateText(d.due)}</p>}
          <div className="st-actions">
            <button
              className="secondary"
              disabled={!work.trim() || d.due > Date.now()}
              onClick={() =>
                update({
                  due:
                    Date.now() +
                    [2, 5, 14][Math.min(2, d.round || 0)] * 86400000,
                  round: (d.round || 0) + 1,
                })
              }
            >
              Schedule another practice
            </button>
            <button className="primary" onClick={() => challenge(2)}>
              Check evidence
            </button>
            {finished &&
              !missing(o, d) &&
              d.sequence?.done === 4 &&
              path.next && (
                <button
                  className="secondary"
                  onClick={() => c.select(path.next!.id)}
                >
                  Next · {path.next.name}
                </button>
              )}
          </div>
          {other.length > 0 && (
            <details>
              <summary>Compare another tool in {area}</summary>
              <FieldItems items={other} />
            </details>
          )}
        </section>
      )}
      {part === 2 && (
        <Activity mode={stage === 2 ? "visible" : "hidden"}>
          <div className="panel st-guide">
            <h2>Evidence required</h2>
            <p>{exercise(o)[0]}</p>
            <ol>
              {criteria(o, true).map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ol>
            <small>
              Course {edition} · {planning(o)}
            </small>
          </div>
          {!authorized ? (
            <button
              className="secondary"
              onClick={() => challenge(d.sequence?.done === 4 ? 1 : 0)}
            >
              {d.sequence?.done === 4
                ? finished
                  ? missing(o, d)
                  : "Finish Apply to submit · " +
                    earned(o, bench) +
                    " of " +
                    total(o) +
                    " passed"
                : "Finish both challenge parts to submit"}
            </button>
          ) : (
            <SubmissionForm o={o} refresh={c.refresh} prior={fingerprint} />
          )}
        </Activity>
      )}
      {!!linked.length && (
        <details className="panel st-guide" open={o.id === "defense"}>
          <summary>
            {o.id === "defense" ? "Defense requirements" : "Related practice"} ·{" "}
            {linked.length}
          </summary>
          <FieldItems items={linked} />
        </details>
      )}
    </>
  );
}
export type Selected = { key: string; entry?: Entry; scroll: number };
export function FieldProvider({
  log,
  save,
  nodes,
  current,
  owner,
  active,
  select,
  resume,
  children,
  account,
}: {
  log: Log;
  save: Context["save"];
  nodes: Entry[];
  current?: Entry;
  owner: boolean;
  active?: Selected;
  select: (s?: Selected) => void;
  resume: (n: Entry) => void;
  children: ReactNode;
  account: string;
}) {
  const [data, load] = useState<{ person: number; latest: Summary }>(),
    [count, refresh] = useState(0);
  useEffect(() => {
    if (!account) return;
    let alive = true;
    api("fieldwork", { op: "summary" })
      .then((x) => {
        if (alive) load(x);
      })
      .catch(() => {
        if (alive) load(undefined);
      });
    return () => {
      alive = false;
    };
  }, [account, count]);
  const context: Context = {
    account,
    log,
    save,
    owner,
    ...data,
    select: (key) => {
      select({ key, scroll: active?.scroll ?? window.scrollY });
      window.scrollTo(0, 0);
    },
    refresh: () => refresh((i) => i + 1),
  };
  const o = active && byID.get(active.key),
    p = active && preparation.find((v) => v.id === active.key);
  const anchor = o && nodes.find((n) => n.id === o.anchor);
  const exit = () => {
    select(undefined);
    requestAnimationFrame(() => window.scrollTo(0, active?.scroll || 0));
  };
  return (
    <Course.Provider value={context}>
      <div hidden={!!active} style={{ display: active ? "none" : "contents" }}>
        {children}
      </div>
      {active && (
        <main className="wrap studio st-native" key={active.key}>
          <div className="st-bar">
            <button className="link" onClick={exit}>
              <ArrowLeft size={16} />
              Back
            </button>
            <span>StackUversity</span>
          </div>
          {p && (
            <Primer
              p={p}
              finish={() => (active.entry ? resume(active.entry) : exit())}
            />
          )}
          {o && anchor && (
            <Application
              key={account + ":" + o.id}
              o={o}
              anchor={anchor}
              go={
                unlocked(anchor, current, log)
                  ? () => resume(anchor)
                  : undefined
              }
            />
          )}
        </main>
      )}
    </Course.Provider>
  );
}
