"use client";
import { teacherHint } from "./teacher";
import { sameOutput } from "../course/output";
import { Cases } from "./checks";
import { inputsAt } from "../course/journey/system";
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
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { ArrowLeft, ChevronRight } from "lucide-react";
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
import { preparation, prepKey, correct } from "../course/paths/preparation";
import { Examiner, SubmissionForm, type Summary } from "./field-review";
import { api, dateText } from "./client";
import { download } from "./play";
import { project, compare } from "../course/paths/bridge";
import { findProject } from "../course/journey/system";
import { ProjectDrawer } from "./journey/harbor";

import { ToolLesson, Access } from "./tool-lesson";
import {
  guide,
  exercise,
  pathway,
  carry,
  sequenceNames,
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
        : "Apply complete · finish Learn"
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
        : d.sequence.done >= 2 ? "Part 1 passed · continue" : "Start challenge";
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
}: {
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
        {anchor ? "Apply this lesson" : "Tools and applied work"} ·{" "}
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
              stages: sequenceNames,
              completed: attempt(o, c.log).sequence?.done || 0,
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
  return (
    <section className="panel st-guide">
      <small>
        {placing ? "Placement" : "Guided practice"} · {ix + 1} of{" "}
        {p.steps.length}
      </small>
      <h1>{p.title}</h1>
      <h2>{name}</h2>
      {!placing && <p>{guide}</p>}
      {!placing && p.id === "files" && ix === 0 && <FirstFile />}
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
            tell("");
            enter("");
            return;
          }
          if (!correct(a, value)) {
            teacherHint(hint);
            tell(hint);
            test(false);
            return;
          }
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
              if (!old?.done) save(draftKey, { step: ix, typed });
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
                test(!placing);
              }}
            >
              {placing ? "Show instruction" : "Try placement without help"}
            </button>
          )}
        </div>
      </form>
      {p.id === "files" && (
        <a
          href="https://www.python.org/downloads/"
          target="_blank"
          rel="noreferrer"
        >
          Python installers and setup
        </a>
      )}
    </section>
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
        : (d.trials?.length || c.log[deskKey(o)] || c.log[priorKey(o)]) &&
            d.sequence?.done === 4
          ? 1
          : 0,
    );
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
      const raw = await file.text();
      const outcome = compare(o, raw);
      const { results } = JSON.parse(raw);
      const misses = module.cases.flatMap(([input, expected], i) =>
        sameOutput(expected, results[i])
          ? []
          : [
              "Case " +
                (i + 1) +
                " on " +
                JSON.stringify(input) +
                " · expected " +
                JSON.stringify(expected) +
                ", received " +
                String(JSON.stringify(results[i])).slice(0, 300),
            ],
      );
      if (outcome.first) teacherHint("Check the first shift that returned a different result.", misses[0]);
      update({ contract: { ...outcome, at: Date.now(), module: module.id } });
      say(
        outcome.first
          ? misses.join(" · ")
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

  return (
    <>
      <div className="st-guide">
        <small>
          {subjects[o.si].name} · {area} · {o.id} · {active}
        </small>
        <h1>{o.name}</h1>
        <div className="st-tabs">
          {["Learn", "Apply", "Review"].map((label, i) => (
            <button key={i} aria-pressed={part === i} onClick={() => tab(i)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      {part === 0 && (
        <section className="panel st-guide">
          <ToolLesson
            o={o}
            d={d}
            update={update}
            select={c.select}
            completed={progress}
            previousNote={typeof priorNote === "string" ? priorNote : undefined}
            apply={() => {
              tab(1);
              window.scrollTo(0, 0);
            }}
          />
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
            <button className="secondary" onClick={() => tab(1)}>
              Resume practical
            </button>
          )}
        </section>
      )}
      {part === 1 && (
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
            <Cases
              label="Module replay"
              rows={module.cases.map(([request, result], j) => [
                inputsAt(module.id, j),
                { request, result },
              ])}
              target="Expected request and result"
            />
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
            {o.area >= 7 && o.area <= 9 && (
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
            <button className="primary" onClick={() => tab(2)}>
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
        <>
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
              onClick={() => tab(d.sequence?.done === 4 ? 1 : 0)}
            >
              {d.sequence?.done === 4
                ? finished
                  ? missing(o, d)
                  : "Finish Apply to submit · " +
                    earned(o, bench) +
                    " of " +
                    total(o) +
                    " passed"
                : "Pass the two challenge parts to submit"}
            </button>
          ) : (
            <SubmissionForm o={o} refresh={c.refresh} prior={fingerprint} />
          )}
        </>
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
