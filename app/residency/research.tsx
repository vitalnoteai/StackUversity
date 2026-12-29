import { teacherHint } from "../teacher";
import { Editor } from "../editor";
import { useState, useEffect, useRef } from "react";
import { FlaskConical } from "lucide-react";
import {
  interval,
  experiment,
  program,
  schedule,
  verdicts,
  type Plan,
} from "../../course/residency/study";
import { sufficient } from "../../course/residency/plan";
import { execute } from "../lab";
import {
  Confirm,
  Note,
  Lesson,
  Tutor,
  Refs,
  Choice,
  type Props,
} from "./shared";
const lessons = [
  [
    "A useful claim needs a baseline and a cutoff. If a dispatch rule saves two minutes per shift, is that enough to justify retraining staff? Write a minimum worthwhile effect first. Your plan freezes before it can see any outcomes.",
    "Choose the handoff measure before looking at which shift performed best.",
  ],
  [
    "A paired comparison runs two policies on identical shifts. A short job might deserve to go first because it frees capacity. A costly late job could justify delaying several smaller ones. Express your own choice with a numeric priority.",
    "Compare two shift plans on exactly the same arrivals.",
  ],
  [
    "Reproducibility requires the same inputs, algorithm, ordering and measurement rule. An average can match even when individual shifts differ. Compare every pair. A matching replay alone cannot confirm the effect on new observations.",
    "Replay the same dispatch log and compare each recorded event, including ties.",
  ],
  [
    "A different workload can reverse an apparent gain. Here the new shifts use longer jobs and a wider range of penalties. A paired bootstrap resamples whole shifts 2,000 times to estimate uncertainty about the mean change. It does not address systematic bias.",
    "A rule tuned to day shift can fail on nights. Treat each shift as one observation.",
  ],
  [
    "Evidence for a prespecified target requires the lower 95% interval bound to exceed it. If the upper bound is at or below the target, the effect falls short. Other intervals are inconclusive. An unfavorable outcome is valid research.",
    "A small improvement can be real and still too small to justify a workflow change.",
  ],
  [
    "A reviewer should be able to run your method and inspect the assumptions with the author's name hidden. Compare a fresh run with the archived observations and log any differences. An independent person must judge originality and external validity.",
    "Hand the same de-identified shift packet to a second lead and have them calculate the measure before revealing your result.",
  ],
];
const starter =
  "function priority(job) {\n  // Larger priorities run earlier. Replace the placeholder.\n  return 0\n}";
function Table({ data, plan }: { data: number[][]; plan: Plan }) {
  const r = interval(data, plan);
  return (
    <div className="wr-box">
      <div className="wr-metrics">
        <div>
          <small>Mean gain</small>
          <b>{r.mean.toFixed(2)}</b>
        </div>
        <div>
          <small>95% low</small>
          <b>{r.low.toFixed(2)}</b>
        </div>
        <div>
          <small>95% high</small>
          <b>{r.high.toFixed(2)}</b>
        </div>
      </div>
      <small>
        Target &gt; {plan.threshold} weighted minutes · {plan.n} shifts ·
        percentile bootstrap
      </small>
      <details>
        <summary>Paired data</summary>
        <pre>
          {"Shift   Baseline   Policy   Gain\n" +
            data
              .map(
                ([v, y], i) =>
                  String(i + 1).padEnd(8) +
                  String(v).padEnd(11) +
                  String(y).padEnd(9) +
                  (v - y),
              )
              .join("\n")}
        </pre>
      </details>
    </div>
  );
}
function StudyInputs({
  plan,
  shifted,
  expected,
}: {
  plan: Plan;
  shifted: boolean;
  expected?: number[][];
}) {
  const jobs: unknown[] = [];
  const baseline = experiment(
    shifted ? (plan.seed ^ 0xa37280c) >>> 0 : plan.seed,
    plan.n,
    plan.baseline,
    shifted,
    (job) => {
      jobs.push(job);
      return 0;
    },
  );
  return (
    <>
      {baseline.map(([b], j) => (
        <details key={j}>
          <summary>
            Shift {j + 1} · baseline {b}
            {expected && " · expected pair " + JSON.stringify(expected[j])}
          </summary>
          <pre>{JSON.stringify(jobs.slice(18 * j, 18 * j + 18), null, 2)}</pre>
        </details>
      ))}
    </>
  );
}
export function Research({
  work,
  draft: d,
  update: u,
  finish,
  read,
  jump,
}: Props) {
  const i = work.i,
    [why, er] = lessons[i];
  const saved = (v: number) => read(4, schedule[v], v);
  const plan: Plan = saved(0),
    base = saved(1),
    shift = saved(3),
    defense = saved(4);
  const [running, wait] = useState(false),
    [warning, say] = useState(""),
    [result, set] = useState<number[][]>(),
    [blind, hide] = useState(false);
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);
  const required = schedule.findIndex((_, j) => j < i && !saved(j));
  if (required >= 0)
    return (
      <div className="wr-box">
        This round builds on a saved study. Complete round {required + 1} to
        open the next part of your own experiment.
        <button
          className="secondary"
          onClick={() => jump(4, schedule[required], required)}
        >
          Open study · {required + 1}
        </button>
      </div>
    );
  const code = i === 1 ? (d.code ?? starter) : base?.code;
  function remind(detail: string) {
    say(detail);
    teacherHint(
      "Check the paired results and the decision rule you chose before the run.",
      detail,
    );
  }
  const run = () => {
    wait(true);
    say("");
    set(undefined);
    stop.current = execute(
      "JavaScript",
      program(plan, code, i === 3 || i === 5),
      (v) => {
        wait(false);
        try {
          const data = JSON.parse(v);
          interval(data, plan);
          if (
            (i === 2 || i === 5) &&
            JSON.stringify(data) !==
              JSON.stringify(i === 2 ? base.data : shift.data)
          )
            throw Error(
              (() => {
                const expected = i === 2 ? base.data : shift.data;
                const j = data.findIndex(
                  (row: unknown, k: number) =>
                    JSON.stringify(row) !== JSON.stringify(expected[k]),
                );
                return (
                  "Replay differed on shift " +
                  (j + 1) +
                  ". Check the seed and look for uncontrolled randomness."
                );
              })(),
            );
          set(data);
        } catch (e) {
          remind(
            e instanceof SyntaxError ? v.slice(0, 230) : (e as Error).message,
          );
        }
      },
    );
  };
  const check = () => {
    if (!result) return;
    if (i === 1) {
      if (result.every(([a, b]) => a === b))
        return remind(
          "The policy made exactly the baseline decisions in every shift. Try a different ordering.",
        );
      wait(true);
      stop.current = execute(
        "JavaScript",
        program(plan, code, false),
        (raw) => {
          wait(false);
          try {
            if (JSON.stringify(JSON.parse(raw)) !== JSON.stringify(result))
              throw Error();
            finish({ code, data: result, note: d.note });
          } catch {
            remind(
              "Two executions produced different results. Make the policy deterministic.",
            );
          }
        },
      );
      return;
    }
    if (i === 2) return finish({ reproduced: result.length, note: d.note });
    if (i === 3) return finish({ data: result, note: d.note });
    if (i === 5)
      return finish({
        reproduced: result.length,
        note: d.note,
        reviewer: d.reviewer || "Rehearsal",
        blind: !!d.reviewer && blind,
      });
  };
  const validate = () => {
    if (d.decision !== interval(shift.data, plan).verdict)
      return remind(
        "Reconsider your decision. Compare both endpoints of the shifted interval with the registered target.",
      );
    finish({
      decision: d.decision,
      note: d.note,
      counter: d.counter,
      scope: d.scope,
    });
  };
  return (
    <>
      <div className={"wr-label" + (blind ? " wr-blind" : "")}>
        <FlaskConical size={17} />
        Paired scheduling study · {i + 1} of 6
      </div>
      <Lesson why={why} er={er} />
      <details open={i < 2}>
        <summary>Study protocol · synthetic dispatch</summary>
        <p>
          One crew works through 18 available jobs without interruption. Each
          has id, duration, deadline and weight. Job loss is weight × max(0,
          finish time − deadline). For a job completed at minute 9 with deadline
          6 and weight 4, that is 12 weighted minutes. Sum per shift. Gain
          equals baseline loss minus candidate loss. Larger is better. Ties use
          the lower ID first.
        </p>
        <p>
          Initial duration 1–7, weight 1–4. Under shift, duration 1–14, weight
          1–9. Deadlines are 5–72 minutes. A seeded generator draws synthetic
          integer values. All simulated shifts are separate experimental units.
        </p>
      </details>
      {i === 0 ? (
        <>
          <Note
            label="State your proposed mechanism and falsifiable prediction."
            v={d.note}
            change={(note) => u({ note })}
            min={60}
          />
          <Note
            label="Name a competing explanation and a control that would test it."
            v={d.confound}
            change={(confound) => u({ confound })}
          />
          <div className="wr-team">
            <label className="wr-field">
              Baseline
              <select
                value={d.baseline || "FIFO"}
                onChange={(e) => u({ baseline: e.target.value })}
              >
                <option value="FIFO">Arrival order by ID</option>
                <option value="EDD">Earliest deadline</option>
              </select>
            </label>
            <label className="wr-field">
              Paired shifts
              <select
                value={d.n || 48}
                onChange={(e) => u({ n: +e.target.value })}
              >
                {[24, 48, 96].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="wr-field">
            Meaningful gain, in weighted minutes per shift
            <input
              min={1}
              max={500}
              type="number"
              value={d.threshold ?? 10}
              onChange={(e) => u({ threshold: +e.target.value })}
            />
          </label>
          <p>
            The next step freezes these settings. A negative or inconclusive
            result earns full credit when reported honestly.
          </p>
          <Confirm
            label="Register protocol"
            yes={
              sufficient(d.note, 60) &&
              sufficient(d.confound) &&
              d.note !== d.confound &&
              (d.threshold ?? 10) >= 1 &&
              (d.threshold ?? 10) <= 500
            }
            submit={() =>
              finish({
                threshold: d.threshold ?? 10,
                n: d.n || 48,
                baseline: d.baseline || "FIFO",
                seed: crypto.getRandomValues(new Uint32Array(1))[0],
                note: d.note,
                confound: d.confound,
              })
            }
          />
        </>
      ) : (
        <>
          <div className="wr-box">
            <b>
              {plan.baseline} · {plan.n} shifts · target &gt; {plan.threshold} ·
              seed {plan.seed}
            </b>
            <p>{plan.note}</p>
            {i !== 5 && <small>Alternative · {plan.confound}</small>}
          </div>
          <details>
            <summary>All {plan.n} supplied shifts and comparison rules</summary>
            <p>
              Return one finite priority per job. Compare weighted delay with
              the baseline. A replay must reproduce the saved pair for each
              shift.
            </p>
            <StudyInputs
              plan={plan}
              shifted={i >= 3}
              expected={
                i === 2 ? base?.data : i === 5 ? shift?.data : undefined
              }
            />
          </details>
          {i === 1 ? (
            <div className="wr-field">
              <p>
                {result
                  ? "Part 2 of 2 · Review the same run, revise your policy or freeze the results."
                  : "Part 1 of 2 · Run your policy on the registered workload and inspect the result."}
              </p>
              <Editor
                label="policy.js · return a finite priority for each job"
                language="braces"
                symbols="compact"
                className="wr-editor"
                rows={7}
                maxLength={3000}
                value={code ?? ""}
                disabled={running}
                write={(code) => {
                  u({ code });
                  set(undefined);
                  say("");
                }}
              />
            </div>
          ) : (
            <details open={i === 2 || i === 5}>
              <summary>Frozen policy.js</summary>
              <pre>{code}</pre>
            </details>
          )}
          {i === 5 && !blind ? (
            <>
              <p>
                Hand this screen to another investigator. A solo rehearsal is
                available. The separate human assessment still requires another
                person.
              </p>
              <button className="secondary" onClick={() => hide(true)}>
                Open anonymous packet
              </button>
            </>
          ) : i === 4 ? (
            <>
              <h3>Discovery workload</h3>
              <Table data={base.data} plan={plan} />
              <h3>Shifted workload</h3>
              <Table data={shift.data} plan={plan} />
              <h3>Does the result transfer?</h3>
              <Choice
                items={verdicts}
                selected={d.decision}
                seed={plan.seed}
                onSelect={(decision) => u({ decision })}
              />
              <Note
                label="Defend your claim using both intervals and the registered threshold."
                v={d.note}
                change={(note) => u({ note })}
                min={75}
              />
              <Note
                label="A reviewer says the gain comes from a weak baseline. What comparison would challenge that?"
                v={d.counter}
                change={(counter) => u({ counter })}
              />
              <Note
                label="Identify an untested setting and state what evidence would reverse your conclusion."
                v={d.scope}
                change={(scope) => u({ scope })}
              />
              <Confirm
                label="File defense"
                yes={
                  !!d.decision &&
                  sufficient(d.note, 75) &&
                  sufficient(d.counter) &&
                  sufficient(d.scope) &&
                  new Set([d.note, d.counter, d.scope]).size === 3
                }
                submit={validate}
              />
            </>
          ) : (
            <>
              <button
                className="primary"
                disabled={running || (i === 1 && !code?.trim())}
                onClick={run}
              >
                {running
                  ? "Executing…"
                  : i === 1
                    ? "Run paired experiment"
                    : i === 3
                      ? "Test shifted workload"
                      : i === 5
                        ? "Replicate shifted workload"
                        : "Reproduce frozen run"}
              </button>
              {result && (
                <>
                  <Table data={result} plan={plan} />
                  {[2, 5].includes(i) && (
                    <p role="status">
                      Verified every observation against the frozen record.
                    </p>
                  )}
                </>
              )}
              {i === 5 && result && (
                <>
                  <p>Submitted conclusion · {defense.decision}</p>
                  <label className="wr-field">
                    Reviewer alias · leave blank for solo rehearsal
                    <input
                      maxLength={70}
                      value={d.reviewer || ""}
                      onChange={(e) => u({ reviewer: e.target.value })}
                    />
                  </label>
                </>
              )}
              <Note
                min={0}
                label={
                  [
                    "",
                    "Document the rule and a failure you expect.",
                    "Explain why replay alone cannot establish generalization.",
                    "How did the new workload affect the estimate?",
                    "",
                    "Record a reproducibility finding and one concern the author must address.",
                  ][i]
                }
                v={d.note}
                change={(note) => u({ note })}
              />
              <Confirm
                label={
                  i === 1
                    ? "Freeze policy and results"
                    : i === 5
                      ? "Archive replication"
                      : "Record result"
                }
                yes={!!result && !running}
                submit={check}
              />
            </>
          )}
        </>
      )}
      {warning && (
        <p className="wr-alert" role="status">
          {warning}
        </p>
      )}
      <Tutor
        ask="What is one observation in this experiment?"
        hint="A shift contributes one paired difference. A favorable result on one workload cannot settle transfer to another."
      />
      <Refs
        list={[
          "https://www.cos.io/initiatives/prereg",
          "https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.bootstrap.html",
          "https://scikit-learn.org/stable/modules/cross_validation.html",
          "https://docs.pytorch.org/docs/stable/notes/randomness.html",
          "https://www.cs.stanford.edu/phd-program-requirements-university-oral-examination",
        ]}
      />
    </>
  );
}
