import { Cases, Requirements } from "../checks";
import { useState } from "react";
import { GitBranch, Users } from "lucide-react";
import { python } from "../../course/stack";
import { steps, sufficient, tag } from "../../course/residency/plan";
import { teacherHint } from "../teacher";
import {
  diff,
  regression,
  patch,
  ticketCase,
} from "../../course/residency/service";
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
  "A regression test records behavior that must survive future edits. The test receives a function called candidate. An assertion such as assert candidate([1]) == 2 fails if the result is different. Use the supplied input to distinguish the working version from the faulty one.",
  "A repair changes implementation while preserving the public contract. Read the policy file to see how raw values are interpreted. Compare added (+) and removed (−) lines, then check the output on this request.",
  "A review should catch failures that a passing test missed. Read the actual diff. State a risk, cite a changed line and give the team a measurable condition for rollback. A colleague can request changes on this device.",
  "Migrate the smallest possible interface. Start from your accepted repair. Reuse existing behavior where helpful and handle the new request. If both formats include an empty list, make its meaning unambiguous.",
];
export function Team({
  work,
  t,
  draft: d,
  update: u,
  finish,
  read,
  jump,
  practice,
}: Props) {
  const { s, i } = work,
    prior = read(0, s, 2),
    suite = read(0, s, 1),
    review = read(0, s, 3);
  const [error, warn] = useState("");
  const base = i === 4 ? review?.code || prior?.code || t.starter : t.starter;
  const row = ticketCase(t, i === 4);
  const template =
    "def test(candidate):\n    assert candidate(" + python(row[0]) + ") == ...";
  const starter = i === 1 ? template : base;
  const code = d.code ?? starter;
  const canEdit = i === 1 || i === 2 || i === 4;
  const need =
    i === 2 && !suite ? 1 : i >= 3 && !prior ? 2 : i === 4 && !review ? 3 : -1;
  const ref = "HBR-" + String(s).padStart(3, "0");
  const choose = () => {
    if (d.option !== t.plan[0]) {
      const detail =
        "This plan leaves a requirement unmet. Compare each lead’s request with the service contract.";
      warn(detail);
      teacherHint("Which tradeoff would both leads accept?", detail);
    } else finish({ plan: d.option, note: d.note, feedback: t.decision });
  };
  const submit = (code: string) =>
    finish({
      code,
      summary: d.note?.trim() || t.title,
      tests: 1,
      caseIndex: i === 4 ? t.tests.length : 1,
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
              <label className="wr-field">
                Optional note to both leads · What tradeoff are you accepting?
                <textarea
                  rows={3}
                  maxLength={900}
                  value={d.note || ""}
                  onChange={(e) => u({ note: e.target.value })}
                />
              </label>
              <Confirm
                label="Send to the simulated team"
                yes={!!d.option}
                submit={choose}
              />
            </>
          )}
          {canEdit && (
            <>
              <Requirements
                supplied={
                  i === 1
                    ? "One input and a candidate function. Run code tries your test on the original, faulty version."
                    : "The input x and a shared policy module."
                }
                write={
                  i === 1
                    ? "Print the result the contract calls for, or write a test that accepts the correct behavior and rejects the original defect."
                    : "Print the result for x or return it from solve(x)."
                }
              />
              <Cases
                showResult={practice}
                rows={[row]}
                input={i === 1 ? "candidate argument" : "x"}
                format={python}
                target="Expected result"
              />
              {i !== 1 && (
                <details>
                  <summary>Your earlier regression test</summary>
                  <pre>{suite?.code}</pre>
                </details>
              )}
              <Lab
                code={starter}
                draft={d.code}
                write={(code) => u({ code })}
                filename={(i === 1 ? "test_" : "") + t.service + ".py"}
                hint={i === 4 ? t.change : t.hint}
                preview={(v) =>
                  i === 1 ? regression(t, v, true) : patch(t, v, i === 4, true)
                }
                judge={(v) =>
                  i === 1 ? regression(t, v) : patch(t, v, i === 4)
                }
                onGrade={(out, code) => {
                  if (out.trim() === "PASS") submit(code);
                }}
              />
              {i !== 1 && (
                <details>
                  <summary>
                    Working diff · {i === 4 ? "revision 1" : "original"} → draft
                  </summary>
                  <pre>{diff(base, code)}</pre>
                </details>
              )}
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
                    supplied="The previous patch and the supplied request."
                    write="Address the review. Print the result for x or return it from solve(x)."
                  />
                  <Cases
                    showResult={practice}
                    rows={[ticketCase(t)]}
                    format={python}
                  />
                  <Lab
                    code={prior.code}
                    draft={d.revision}
                    filename={t.service + ".py"}
                    write={(revision) => u({ revision, rechecked: undefined })}
                    preview={(v) => patch(t, v, false, true)}
                    judge={(v) => patch(t, v, false)}
                    onGrade={(out, revision) =>
                      u({
                        revision,
                        rechecked: out.trim() === "PASS" ? revision : undefined,
                      })
                    }
                  />
                  <p>
                    {d.rechecked
                      ? "Revised patch passed. Ask the reviewer to inspect the diff before approval."
                      : "Make the requested change and check the result before returning to the reviewer."}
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
    accepted = log["pass." + node.id].value.code,
    previous = log["pass." + tag(0, t.s, 2)]?.value?.code;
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
          Print the result for x or return it from solve(x). Use
          service(request) to call the saved version for each request.
        </p>
        <details>
          <summary>Inspect accepted release</summary>
          <p>
            {t.contract} {t.change}
          </p>
          <pre>{t.helper}</pre>
          {previous && <pre>{previous}</pre>}
          <pre>{accepted}</pre>
        </details>
        <Cases
          showResult={false}
          rows={followups(t, r)}
          format={python}
          input="Argument x"
          target="Expected result"
        />
        {log["review." + ref] ? (
          <>
            <h3>Case passed · +25 XP</h3>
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
            preview={(v) => followupProgram(t, r, accepted, v, previous, true)}
            judge={(v) => followupProgram(t, r, accepted, v, previous)}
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
