import { Cases, Requirements } from "../checks";
import { useState } from "react";
import { GitBranch, Users } from "lucide-react";
import { python } from "../../course/stack";
import { steps, sufficient } from "../../course/residency/plan";
import { diff, regression, patch } from "../../course/residency/service";
import {
  Note,
  Lesson,
  Refs,
  Tutor,
  Choice,
  Confirm,
  type Props,
} from "./shared";
import Lab from "../lab";
const prompts = [
  "An acceptance criterion describes an observable result. Convert a request like “make the report easier” into an input, a required outcome and a cost you refuse to hide.",
  "A regression test records behavior that must survive future edits. The test receives a function called candidate. An assertion such as assert candidate([1]) == 2 fails if the result is different. Choose an ordinary input and an input that separates the requirements.",
  "A repair changes implementation while preserving the public contract. Read the policy file to see how raw values are interpreted. Edit only the service. Compare added (+) and removed (−) lines, then run the entire contract plus your test.",
  "A review should catch failures that a passing test missed. Read the actual diff. State a risk, cite a changed line and give the team a measurable condition for rollback. A colleague can request changes on this device.",
  "Migrate the smallest possible interface. Start from your accepted repair. Branch on the new request format, reuse the existing behavior and test both clients. If both formats include an empty list, make its meaning unambiguous.",
];
export function Team({
  work,
  t,
  draft: d,
  update: u,
  finish,
  read,
  jump,
}: Props) {
  const { s, i } = work,
    prior = read(0, s, 2),
    suite = read(0, s, 1),
    review = read(0, s, 3);
  const [error, warn] = useState("");
  const base = i === 4 ? review?.code || prior?.code || t.starter : t.starter;
  const template =
    "def test(candidate):\n    # Cover two different published inputs. Expose the broken case.\n    assert candidate(" +
    python(t.tests[0][0]) +
    ") == " +
    python(t.tests[0][1]) +
    "\n    ";
  const starter = i === 1 ? template : base;
  const code = d.code ?? starter;
  const canEdit = i === 1 || i === 2 || i === 4;
  const need =
    i === 2 && !suite ? 1 : i >= 3 && !prior ? 2 : i === 4 && !review ? 3 : -1;
  const version = d.tested === code;
  const ref = "HBR-" + String(s).padStart(3, "0");
  const choose = () => {
    if (d.option !== t.plan[0])
      warn(
        "You chose " + d.option + ". Expected " + t.plan[0] + ". " + t.decision,
      );
    else finish({ plan: d.option, note: d.note, feedback: t.decision });
  };
  const submit = () =>
    finish({
      code,
      summary: d.note,
      tests: i === 1 ? 2 : t.tests.length + (i === 4 ? t.later.length : 0),
      service: t.service,
    });
  return (
    <>
      <div className="wr-label">
        <GitBranch size={15} />
        {ref} / {t.service} · {steps[i]} / {i + 1} of 5
      </div>
      <h2>{t.title}</h2>
      <p>{t.incident}</p>
      <div className="wr-team">
        <div>
          <b>Operations</b>
          <p>{t.client}</p>
        </div>
        <div>
          <b>Engineering</b>
          <p>{t.peer}</p>
        </div>
      </div>
      <small>Deadline · {t.deadline}</small>
      <Lesson why={prompts[i]} er={t.er} />
      <div className="wr-box">
        <b>What the service promises</b>
        <p>{t.contract}</p>
        {i === 4 && (
          <>
            <b>Change request</b>
            <p>{t.change}</p>
            {review && <p>Previous review · {review.note}</p>}
          </>
        )}
      </div>
      <details open={i === 1 || i === 2}>
        <summary>How the code works</summary>
        <p>{t.why}</p>
      </details>
      <details open={i === 1 || i === 0}>
        <summary>{t.service}.py · original version</summary>
        <pre>{t.starter}</pre>
      </details>
      <details open={i === 2 || i === 4}>
        <summary>{t.service}_policy.py · shared dependency</summary>
        <pre>{t.helper}</pre>
      </details>
      {need >= 0 ? (
        <div className="wr-box">
          <p>
            This round uses your saved {steps[need].toLowerCase()} work.
            Complete that round here first.
          </p>
          <button className="secondary" onClick={() => jump(0, s, need)}>
            Open {steps[need]}
          </button>
        </div>
      ) : (
        <>
          {i === 0 && (
            <>
              <h3>Which plan will you defend?</h3>
              <Choice
                items={t.plan}
                seed={s}
                selected={d.option}
                onSelect={(option) => {
                  warn("");
                  u({ option });
                }}
              />
              <Note
                label="Write a message to both leads. What tradeoff are you accepting?"
                v={d.note}
                change={(note) => u({ note })}
              />
              <Confirm
                label="Send to the simulated team"
                yes={!!d.option && sufficient(d.note)}
                submit={choose}
              />
            </>
          )}
          {canEdit && (
            <>
              <Requirements
                supplied={
                  i === 1
                    ? "A candidate function and its three permitted inputs."
                    : "The shared policy module, the values of x and the regression you saved."
                }
                write={
                  i === 1
                    ? "Write assertions inside test(candidate)."
                    : "Implement solve(x) and return the listed values. Use the policy module if helpful."
                }
              />
              <Cases
                rows={
                  i === 1
                    ? t.tests.slice(0, 3)
                    : i === 4
                      ? t.tests.concat(t.later)
                      : t.tests
                }
                input={i === 1 ? "candidate argument" : "solve argument"}
                format={python}
                target="Expected return"
              />
              {i === 1 ? (
                <p>
                  Write test(candidate) with assertions for at least two
                  different inputs shown above. The suite must accept the
                  contract and fail on the original code.
                </p>
              ) : (
                <>
                  <details>
                    <summary>Your regression test</summary>
                    <pre>{suite?.code}</pre>
                  </details>
                  <p>
                    Keep the solve(x) interface. All{" "}
                    {t.tests.length + (i === 4 ? t.later.length : 0)} service
                    cases and your saved regression must pass.
                  </p>
                </>
              )}
              <Lab
                code={starter}
                draft={d.code}
                write={(code) => u({ code, tested: undefined })}
                filename={(i === 1 ? "test_" : "") + t.service + ".py"}
                judge={(v) =>
                  i === 1 ? regression(t, v) : patch(t, v, suite.code, i === 4)
                }
                onGrade={(out, code) =>
                  u({ code, tested: out.trim() === "PASS" ? code : undefined })
                }
              />
              {i !== 1 && (
                <details>
                  <summary>
                    Working diff · {i === 4 ? "revision 1" : "original"} → draft
                  </summary>
                  <pre>{diff(base, code)}</pre>
                </details>
              )}
              <Note
                label={
                  i === 1
                    ? "What failure does your test isolate?"
                    : "Commit message · explain why the change is safe"
                }
                v={d.note}
                change={(note) => u({ note })}
                min={25}
              />
              <Confirm
                label={
                  i === 1
                    ? "Save regression"
                    : "Commit revision " + (i === 2 ? 1 : 2)
                }
                yes={version && sufficient(d.note, 25)}
                submit={submit}
              />
            </>
          )}
          {i === 3 && (
            <>
              <h3>Merge request · {prior.summary}</h3>
              <pre>{diff(t.starter, prior.code)}</pre>
              <details>
                <summary>Inspect all changed files</summary>
                <pre>{prior.code}</pre>
                <pre>{suite?.code}</pre>
              </details>
              <div className="wr-box">
                <strong>{t.review}</strong>
                <p>{t.hazard}</p>
              </div>
              <Note
                label="Answer the reviewer. Refer to the changed logic and a boundary case."
                v={d.note}
                change={(note) => u({ note })}
              />
              <Note
                label="What would make you revert this release? Specify an observable signal."
                v={d.revert}
                change={(revert) => u({ revert })}
              />
              <details open={d.verdict === "changes"}>
                <summary>Pair review · hand this screen to a colleague</summary>
                <p>
                  <Users size={15} /> Optional on-device review. Use a role or
                  alias. Your notes stay in this learner’s account.
                </p>
                <label className="wr-field">
                  Reviewer
                  <input
                    maxLength={60}
                    value={d.reviewer || ""}
                    onChange={(e) =>
                      u({ reviewer: e.target.value, verdict: undefined })
                    }
                  />
                </label>
                <Note
                  label="Flag one risk in this patch or its tests."
                  v={d.comment}
                  change={(comment) => u({ comment, verdict: undefined })}
                />
                <div className="wr-row">
                  {["changes", "approve"].map((x) => (
                    <button
                      className="secondary"
                      disabled={
                        !sufficient(d.comment) ||
                        !d.reviewer?.trim() ||
                        (x === "approve" &&
                          d.requested &&
                          (!sufficient(d.response) ||
                            !d.rechecked ||
                            d.rechecked !== d.revision))
                      }
                      key={x}
                      onClick={() =>
                        u({
                          verdict: x,
                          requested: x === "changes" || d.requested,
                        })
                      }
                    >
                      {x === "changes" ? "Request revisions" : "Approve review"}
                    </button>
                  ))}
                </div>
              </details>
              {d.verdict === "changes" && (
                <>
                  <p>
                    Revision requested. Respond, then return this screen to the
                    reviewer for another decision.
                  </p>
                  <Requirements
                    supplied="The previous patch, service inputs and saved regression."
                    write="Revise the patch in response to the reviewer. Return the results for each call to solve(x)."
                  />
                  <Cases rows={t.tests} format={python} />
                  <Lab
                    code={prior.code}
                    draft={d.revision}
                    filename={t.service + ".py"}
                    write={(revision) => u({ revision, rechecked: undefined })}
                    judge={(v) => patch(t, v, suite.code, false)}
                    onGrade={(out, revision) =>
                      u({
                        revision,
                        rechecked:
                          out.trim() === "PASS" && revision !== prior.code
                            ? revision
                            : undefined,
                      })
                    }
                  />
                  <p>
                    {d.rechecked
                      ? "Revised patch passed. Ask the reviewer to inspect the diff before approval."
                      : "Make the requested change and run the service and regression checks before returning to the reviewer."}
                  </p>
                  {d.revision && <pre>{diff(prior.code, d.revision)}</pre>}
                  <Note
                    label="Revision response"
                    v={d.response}
                    change={(response) => u({ response })}
                  />
                </>
              )}
              {d.verdict === "approve" && (
                <p>
                  Reviewed on device by {d.reviewer} · {d.comment}
                </p>
              )}
              <Confirm
                label="Record review & merge"
                yes={
                  sufficient(d.note) &&
                  sufficient(d.revert) &&
                  d.note !== d.revert &&
                  d.verdict !== "changes" &&
                  (!d.requested || d.verdict === "approve")
                }
                submit={() =>
                  finish({
                    code: d.rechecked || prior.code,
                    note: d.note,
                    revert: d.revert,
                    reviewer:
                      d.verdict === "approve" ? d.reviewer : "Practice review",
                    comment: d.comment,
                    response: d.response,
                  })
                }
              />
            </>
          )}
          {error && (
            <p className="wr-alert" role="status">
              {error}
            </p>
          )}
          <Tutor
            ask="What case distinguishes the two possible behaviors?"
            hint={
              i === 4
                ? "Keep a path that accepts an unchanged legacy request."
                : t.hint
            }
          />
        </>
      )}
      <Refs
        list={[
          ...t.refs,
          "https://docs.python.org/3/library/unittest.html",
          "https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/about-pull-request-reviews",
        ]}
      />
    </>
  );
}
import {
  recall,
  followups,
  followupProgram,
} from "../../course/residency/service";
import type { Entry } from "../../course/stack";
import type { Log } from "../../course/engine";
export function Maintenance({
  node,
  log,
  t,
  r,
  save,
  exit,
}: {
  node: Entry;
  log: Log;
  t: Props["t"];
  r: number;
  save: Props["save"];
  exit: () => void;
}) {
  const [title, task, why, er] = recall[r];
  const ref = node.id + "-" + r,
    accepted = log["pass." + node.id].value.code;
  const starter =
    "def solve(x):\n    # service(request) runs the release you committed earlier\n    ";
  const draft = "draft.review." + ref;
  return (
    <main className="wrap wr wr-task">
      <button className="link" onClick={exit}>
        Practice queue
      </button>
      <div className="wr-label">
        {t.service} · follow-up {r + 1} of 3 · 25 XP
      </div>
      <h1>{title}</h1>
      <div className="panel wr-sheet">
        <Lesson why={why} er={er} />
        <h3>New request</h3>
        <p>{task}</p>
        <p>
          Define solve(x) and call service(request) inside it. The runner loads
          your older release under that name. Keep the new adapter separate from
          the original service.
        </p>
        <details>
          <summary>Inspect accepted release</summary>
          <p>
            {t.contract} {t.change}
          </p>
          <pre>{t.helper}</pre>
          <pre>{accepted}</pre>
        </details>
        <Cases
          rows={followups(t, r)}
          format={python}
          input="Argument x"
          target="Expected return"
        />
        {log["review." + ref] ? (
          <>
            <h3>All six cases passed · +25 XP</h3>
            <button className="primary" onClick={exit}>
              Return to practice
            </button>
          </>
        ) : (
          <Lab
            code={starter}
            filename="adapter.py"
            draft={log[draft]?.value}
            write={(v) => save(draft, v)}
            judge={(v) => followupProgram(t, r, accepted, v)}
            onGrade={(out, v) => {
              if (out.trim() === "PASS") save("review." + ref, { code: v });
            }}
          />
        )}
        <Refs
          list={[...t.refs, "https://docs.python.org/3/howto/sorting.html"]}
        />
      </div>
    </main>
  );
}
