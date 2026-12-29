"use client";
import { useRef, useState } from "react";
import { useTeacher } from "../teacher";
import {
  CheckCircle2,
  Cpu,
  FileCode2,
  FlaskConical,
  GitPullRequest,
  Radio,
  ShieldCheck,
  Target,
} from "lucide-react";
import {
  lanes,
  metrics,
  steps,
  tag,
  signed,
  type Ticket,
} from "../../course/residency/plan";
import type { Entry } from "../../course/stack";
import type { Log } from "../../course/engine";
import type { Props } from "./shared";
import { Cluster } from "./cluster";
import { Notebook } from "./notebook";
import { Team } from "./team";
import { Reader } from "./source";
import { Operations, Dispatch } from "./ops";
import { Training, Shader } from "./compute";
import { Research } from "./research";
import { Blind, Panel } from "./exam";
import tickets from "../../course/residency/tickets.json";
import subjects from "../../course/content.json";
const names = [...lanes, "Scorecard"];
const icons = [
  GitPullRequest,
  FileCode2,
  Radio,
  Cpu,
  FlaskConical,
  ShieldCheck,
  Target,
];
const help = [
  "Work at Harbor Systems, a fictional logistics firm. Take one service per subject from conflicting requirements to a tested repair, review and later migration.",
  "Search 2,134,526 lines of Python and native headers from PyTorch. Follow a behavior across two files and cite the actual statements that support your conclusion.",
  "Direct a simulated response to six failures. Then stage, probe and roll back a real policy on the private training endpoint using synthetic orders.",
  "Check GPU kernels against serial results and train across local workers. The lab labels CPU emulation, browser WebGPU and single-device training separately.",
  "Register a claim, write the policy, reproduce every observation, test it under a workload shift and defend what survived. Continue original research in your doctoral Studio project.",
  "Solve six individual coding exams with fresh inputs and server-held grading keys. The separate examiner view hides the author and the recorded scores.",
  "Each area awards 40 points for the related coursework, 40 for applied assignments and 20 for a separate examiner’s approval. Practice carries no credit. A score records evidence, without conferring a degree or guaranteeing professional ability.",
];
const data = tickets as unknown as Ticket[];
type Base = {
  log: Log;
  path: Entry[];
  current?: Entry;
  save: Props["save"];
  exit: () => void;
  launch: (n: Entry, practice: boolean) => void;
};
const suffix = (n: Entry, log: Log) =>
  log["pass." + n.id]
    ? "Recorded"
    : log["draft.try." + n.id]?.value
      ? "Practiced"
      : "Practice";
export function Scores({
  log,
  path,
  launch,
}: {
  log: Log;
  path: Entry[];
  launch: (n: Entry) => void;
}) {
  return (
    <div className="wr-scores">
      {metrics(path, log).map((a) => (
        <button
          className="wr-score"
          key={a.area}
          onClick={() => launch(a.paper)}
        >
          <div className="wr-line">
            <strong>{a.area}</strong>
            <b>
              {a.total}
              <small>/100</small>
            </b>
          </div>
          <div className="meter">
            <div style={{ width: a.total + "%" }} />
          </div>
          <small>
            {a.complete}/{a.core} coursework · {a.earned}/{a.possible} applied
          </small>
          <span>
            {a.review
              ? "Examiner approval recorded"
              : log["pass." + a.paper.id]
                ? "Open examiner review"
                : "View blind practical"}
          </span>
        </button>
      ))}
    </div>
  );
}
export function Workplace({
  path,
  log,
  current,
  exit,
  launch,
  lane,
  change,
  save,
  sync,
}: { sync: () => void; lane: number; change: (n: number) => void } & Base) {
  const [filter, query] = useState("");
  const tasks = path.filter((n) => n.work?.lane === lane);
  const open = (n: Entry) =>
    launch(n, !log["pass." + n.id] && n.id !== current?.id);
  const visible = tasks.filter((n) =>
    (
      n.title +
      " " +
      subjects[n.work!.s - 1].name +
      " " +
      data[n.work!.s - 1].service
    )
      .toLowerCase()
      .includes(filter.toLowerCase()),
  );
  const subjectsVisible = [...new Set(visible.map((n) => n.work!.s))];
  const made = tasks.filter((n) => log["pass." + n.id]).length;
  return (
    <main className="wrap wr wr-home">
      <button onClick={exit} className="link">
        Campus
      </button>
      <div className="wr-intro">
        <div className="wr-label">
          <span className="pulse" />
          Course tools · 24 subjects
        </div>
        <h1>Practice labs</h1>
        <p>
          Use these tools to rehearse assignments from your course. Practice
          saves separately. Continue on Campus opens the next required step.
        </p>
      </div>
      <div className="wr-tabs">
        {names.map((name, i) => {
          const Icon = icons[i];
          return (
            <button
              key={i}
              aria-pressed={lane === i}
              onClick={() => {
                change(i);
                query("");
              }}
            >
              <Icon size={18} />
              {name}
            </button>
          );
        })}
      </div>
      <div className="wr-line">
        <h2>{names[lane]}</h2>
        {lane < 6 && (
          <small>
            {made} / {tasks.length} passed
          </small>
        )}
      </div>
      <p>{help[lane]}</p>
      {lane === 3 && <Cluster log={log} save={save} sync={sync} />}
      {lane === 4 && <Notebook log={log} save={save} />}
      {lane === 6 ? (
        <Scores path={path} log={log} launch={open} />
      ) : lane === 0 ? (
        <>
          <input
            aria-label="Find an assignment"
            type="search"
            className="wr-search"
            value={filter}
            onChange={(e) => query(e.target.value)}
            placeholder="Search by subject, service or issue"
          />
          <div className="wr-list">
            {subjectsVisible.map((s) => {
              const t = data[s - 1];
              return (
                <div className="wr-box" key={s}>
                  <div className="wr-label">
                    HBR-{String(s).padStart(3, "0")} · {subjects[s - 1].name}
                  </div>
                  <h3>{t.title}</h3>
                  <p>{t.incident}</p>
                  <div className="wr-steps">
                    {steps.map((step, i) => {
                      const n = tasks.find((a) => a.id === tag(0, s, i))!,
                        pass = log["pass." + n.id],
                        active = n.id === current?.id;
                      return (
                        <button
                          key={step}
                          className={pass || active ? "active" : ""}
                          onClick={() => open(n)}
                        >
                          <span>
                            {pass ? <CheckCircle2 size={15} /> : i + 1}
                          </span>
                          {step}
                          <small>{active ? "Begin" : suffix(n, log)}</small>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          {!visible.length && (
            <p>No tickets matched. Try a subject like Python.</p>
          )}
        </>
      ) : (
        <div className="wr-list">
          {visible.map((n) => {
            const Icon = icons[lane];
            return (
              <button
                className="wr-box wr-link"
                key={n.id}
                onClick={() => open(n)}
              >
                <span className="wr-label">
                  <Icon size={16} />
                  {subjects[n.si].name}
                </span>
                <strong>{n.title}</strong>
                <p>{n.work!.goal}</p>
                <em>
                  {current?.id === n.id
                    ? "Start assignment"
                    : suffix(n, log)}{" "}
                </em>
              </button>
            );
          })}
        </div>
      )}
    </main>
  );
}
function assignmentHints(lane: number, step: number) {
  switch (lane) {
    case 0:
      return [
        "Read each lead’s proposal and list the constraints it preserves.",
        "Choose a boundary input on which the proposals disagree. What would each customer see?",
        "Compare those outcomes with the contract. Which proposal keeps the guarantees the team already made?",
      ];
    case 1:
      return [
        "Read the two lead files side by side. Find the statement in each one that changes or uses the value.",
        "Follow the operands from the first file to the second. Check the exact line you attached in each.",
        "Which part of your claim can a reviewer verify from those two lines alone?",
      ];
    case 2:
      return step === 6
        ? [
            "Check which policy is live and which is staged before changing the route.",
            "Trace an order near the cutoff through the two policies. Where do the routes diverge?",
            "Probe the latest revision after every change. Compare routing errors before proceeding.",
          ]
        : [
            "Read the intervals in time order. Which metric changed first?",
            "Compare attempted load, version changes and regional health before and after that interval.",
            "Check the units of your impact estimate. Does it cover the whole incident?",
          ];
    case 3:
      return step % 2 === 0
        ? [
            "Follow a single invocation from its index to its output.",
            "Compare the calculation with the serial operation. Which input values contribute to this output?",
            "Trace the last, partly filled group. Check the first index outside the valid range.",
          ]
        : [
            "Trace which shard IDs reach the update. Compare them with the original manifest.",
            "Compare a small partition with a large one. How much should each example contribute?",
            "Check the first update before tracing the whole run. Look for omitted or repeated observations.",
          ];
    case 4:
      return step === 4
        ? [
            "Read the registered claim again and locate the comparison threshold.",
            "Compare the lower and upper ends of the shifted interval with that threshold.",
            "Would the same conclusion hold at either endpoint? Limit your claim to the evidence.",
          ]
        : [
            "Review your policy on two jobs with different deadlines. Which job is scheduled first?",
            "Compare that ordering with the baseline and check the registered metric.",
            "Replay from the saved plan. Look for any inputs or state that change between executions.",
          ];
    default:
      return [];
  }
}
export function Assignment({
  node: n,
  log,
  path,
  current,
  save,
  exit,
  launch,
  framed = false,
  preview: practice,
  next,
}: Base & {
  node: Entry;
  preview: boolean;
  framed?: boolean;
  next: () => void;
}) {
  const teacher = useTeacher();
  const work = n.work!,
    { s, i, lane } = work,
    t = data[s - 1];
  const [panel, review] = useState(false),
    [again, repeat] = useState(false);
  const pk = (practice ? "draft.try." : "pass.") + n.id,
    dk = (practice ? "draft.sim." : "draft.task.") + n.id;
  const state = useRef(log[dk]?.value || {}),
    draft = log[dk]?.value || {},
    approved = log[pk]?.value;
  const update = (patch: any) => {
    state.current = { ...state.current, ...patch };
    save(dk, state.current);
  };
  const read = (lane: number, s: number, i: number) => {
    const id = tag(lane, s, i);
    return (
      (practice && log["draft.try." + id]?.value) || log["pass." + id]?.value
    );
  };
  const jump = (lane: number, s: number, i: number) => {
    const target = path.find((a) => a.id === tag(lane, s, i))!;
    launch(
      target,
      practice || (target.id !== current?.id && !log["pass." + target.id]),
    );
  };
  const finish = (result: any) => {
    teacher.clear();
    save(pk, result);
    save(dk, null);
    state.current = {};
    repeat(false);
    window.scrollTo(0, 0);
  };
  const props = {
    entry: n,
    work,
    t,
    draft,
    update,
    read,
    save,
    log,
    practice,
    coach:
      practice || lane === 5
        ? undefined
        : () => teacher.hint(assignmentHints(lane, i)),
    finish,
    jump,
  };
  const Component = [
    Team,
    Reader,
    i === 6 ? Dispatch : Operations,
    i % 2 === 0 ? Shader : Training,
    Research,
    Blind,
  ][lane];
  const until = path.filter(
    (a) => a.work?.lane === lane && (lane !== 0 || a.work.s === s),
  );
  const following = until[until.indexOf(n) + 1];
  const proof = log["proof." + n.id]?.value;
  const Icon = icons[lane];
  if (panel)
    return (
      <Panel
        entry={n}
        save={save}
        log={log}
        close={() => {
          review(false);
          window.scrollTo(0, 0);
        }}
      />
    );
  return (
    <main className="wrap wr wr-task">
      {teacher.popup}
      {!framed && (
        <div className="wr-line">
          <button className="link" onClick={exit}>
            Back
          </button>
          <small>
            {practice ? "Practice · no XP" : "Course · " + n.xp + " XP"} · 5–10
            min
          </small>
        </div>
      )}
      <div className="wr-intro">
        <div className="wr-label">
          <Icon size={16} />
          {lanes[lane]} · {subjects[s - 1].name}
        </div>
        {!framed && <h1>{n.title}</h1>}
        <p>{work.goal}</p>
      </div>
      <div className="panel wr-sheet">
        {approved && !again ? (
          <>
            <div className="wr-label">
              <CheckCircle2 size={20} />
              {practice ? "Practice saved" : "Assignment passed"}
            </div>
            <h2>
              {approved.feedback ||
                approved.status ||
                approved.decision ||
                "Evidence recorded"}
            </h2>
            <p>
              {approved.note ||
                approved.summary ||
                approved.task ||
                "Open this record in Practice labs."}
            </p>
            {approved.code && (
              <details>
                <summary>Submitted code</summary>
                <pre>{approved.code}</pre>
              </details>
            )}
            <details>
              <summary>View full record</summary>
              <pre>{JSON.stringify(approved, null, 2)}</pre>
            </details>
            {lane === 5 && !practice && (
              <div className="wr-box">
                <b>
                  {signed(n, log)
                    ? "Independent approval recorded"
                    : proof?.decision === "revise"
                      ? "Revisions requested"
                      : "Human review pending"}
                </b>
                {proof?.revision === log[pk].at &&
                  proof.notes?.map((v: string, j: number) => (
                    <p key={j}>{v}</p>
                  ))}
                <p>
                  For an examiner who can use this device, open the
                  author-hidden view and hand over the screen. A new submission
                  invalidates the earlier sign-off.
                </p>
                <button
                  className="secondary"
                  onClick={() => {
                    review(true);
                    window.scrollTo(0, 0);
                  }}
                >
                  Open examiner view
                </button>
              </div>
            )}
            <div className="wr-row">
              {practice ? (
                following ? (
                  <button
                    className="primary"
                    onClick={() => launch(following, true)}
                  >
                    Practice next{" "}
                  </button>
                ) : (
                  <button className="primary" onClick={exit}>
                    Return to desk
                  </button>
                )
              ) : (
                <button className="primary" onClick={next}>
                  Continue{" "}
                </button>
              )}
              {practice || lane === 5 ? (
                <button className="secondary" onClick={() => repeat(true)}>
                  New attempt
                </button>
              ) : (
                <button className="secondary" onClick={() => launch(n, true)}>
                  Practice again
                </button>
              )}
            </div>
          </>
        ) : (
          <Component {...props} />
        )}
      </div>
    </main>
  );
}
