import { brief } from "../course/paths/practice/brief";
import { inspect } from "../course/paths/simulator";
import {
  thesis,
  type Statement,
  type PanelRecord,
  type Exchange,
} from "../course/paths/panel";
import { exercise } from "../course/paths/sequence";
import { useEffect, useState, type ReactNode } from "react";
import { api, dateText } from "./client";
import {
  byID,
  criteria,
  edition,
  type Objective,
} from "../course/paths/program";
import { download } from "./play";

type Review = {
  reviewer: number;
  at: number;
  result: string;
  finding: string;
  rerun: string;
  defense: string;
  checks: number[];
  oral?: boolean;
};
type Submission = PanelRecord & {
  studio?: boolean;
  id: string;
  revision: number;
  at: number;
  author: number;
  reviewers: number[];
  version: string;
  digest: string;
  note: string;
  token: string;
  decisions: Review[];
  edition: string;
};
export type Summary = Record<
  string,
  { revision: number; state: string; at: number; edition: string }
>;
const invite = (r: Submission) =>
  [r.author, r.id, r.revision, r.token].join("/");
const parse = (s: string) => {
  const [author, id, rev, token] = s.trim().split("/");
  return { author: Number(author), id, revision: Number(rev), token };
};
function Artifact({
  set,
  objective,
}: {
  set: (s: string) => void;
  objective?: Objective;
}) {
  const [status, say] = useState(""),
    [busy, wait] = useState(false);
  return (
    <label>
      Exact evidence archive · SHA-256 on this device
      <input
        type="file"
        disabled={busy}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          set("");
          say("");
          if (!f) return;
          if (f.size === 0 || f.size > 64 * 1024 * 1024) {
            say(
              "Select a nonempty file up to 64 MB. Larger artifacts can use a versioned checksum manifest.",
            );
            return;
          }
          wait(true);
          try {
            const hash = await crypto.subtle.digest(
              "SHA-256",
              await f.arrayBuffer(),
            );
            const value = Array.from(new Uint8Array(hash), (v) =>
              v.toString(16).padStart(2, "0"),
            ).join("");
            let outcome = "Fingerprint ready · " + value.slice(0, 12);
            if (objective && f.size <= 512000 && f.name.endsWith(".json")) {
              const raw = await f.text();
              try {
                if (["studio-1", "studio-2"].includes(JSON.parse(raw)?.format))
                  outcome +=
                    " · " +
                    inspect(objective, raw) +
                    " runs matched" +
                    (JSON.parse(raw).workshop
                      ? " · challenge actions verified"
                      : " · worked inputs only") +
                    (JSON.parse(raw).file
                      ? " · attached " +
                        JSON.parse(raw).file.name +
                        " · inspect in Apply"
                      : " · no work file included");
              } catch (err) {
                if (
                  !(err instanceof SyntaxError) ||
                  f.name.endsWith("-runs.json")
                ) {
                  set("");
                  throw err;
                }
              }
            }
            set(value);
            say(outcome);
          } catch {
            say(
              "Cannot verify this file. Check the run record and use a secure browser.",
            );
          } finally {
            wait(false);
          }
        }}
      />
      <small role="status">
        {status ||
          "Only the fingerprint is sent. Exchange the file privately. Exclude personal data, keys and production logs."}
      </small>
    </label>
  );
}
function Result({ r, share = false }: { r: Submission; share?: boolean }) {
  const o = byID.get(r.id)!;
  return (
    <div className="st-guide">
      <strong>
        Revision {r.revision} · {r.version} · {dateText(r.at)}
      </strong>
      {r.studio && (
        <small>
          Independent review of StackUversity work · no vendor credential
        </small>
      )}
      <span>{r.note}</span>
      {r.statement && (
        <details>
          <summary>Claim, contribution and replication protocol</summary>
          {Object.entries(r.statement).map(([k, v]) => (
            <p key={k}>
              <strong>{thesis[k as keyof Statement]}</strong>
              <br />
              {v}
            </p>
          ))}
        </details>
      )}
      {r.exchanges?.map((x) => (
        <div key={x.reviewer} className="jr-note">
          <strong>
            Examiner #{x.reviewer} · {dateText(x.at)}
          </strong>
          <p>{x.expertise}</p>
          <code>{x.replication}</code>
          <p>{x.observation}</p>
          <strong>{x.question}</strong>
          <p>
            {x.reply
              ? "Author · " + dateText(x.answered!) + " · " + x.reply
              : "Awaiting author response"}
          </p>
        </div>
      ))}
      <small>
        Course {r.edition} · Reviewer{" "}
        {r.reviewers.map((x) => "#" + x).join(", ")} · {r.digest.slice(0, 12)}
      </small>
      {share && (
        <label>
          Private reviewer code · share only with the named reviewers
          <input
            readOnly
            value={invite(r)}
            onFocus={(e) => e.target.select()}
          />
        </label>
      )}
      {r.decisions.map((x) => (
        <details key={x.reviewer}>
          <summary>
            #{x.reviewer} · {x.result} · {dateText(x.at)}
          </summary>
          <p>{x.rerun}</p>
          <p>{x.finding}</p>
          <p>{x.defense}</p>
          {x.oral && <small>Examiner attested to oral examination</small>}
          <ol>
            {criteria(o, r.studio).map((v, i) => (
              <li key={i}>
                {x.checks.includes(i) ? "✓" : "Open"} · {v}
              </li>
            ))}
          </ol>
        </details>
      ))}
    </div>
  );
}

function Request({
  children,
}: {
  children: (
    run: (fn: () => Promise<void>, success?: string) => void,
    busy: boolean,
  ) => ReactNode;
}) {
  const [busy, wait] = useState(false),
    [msg, say] = useState("");
  async function run(fn: () => Promise<void>, success = "") {
    if (busy) return;
    say("");
    wait(true);
    try {
      await fn();
      say(success);
    } catch (e) {
      say((e as Error).message);
    } finally {
      wait(false);
    }
  }
  return (
    <>
      {children(run, busy)}
      {msg && <p role="status">{msg}</p>}
    </>
  );
}
function Answer({
  r,
  x,
  reload,
}: {
  r: Submission;
  x: Exchange;
  reload: () => void;
}) {
  const [reply, write] = useState("");
  return (
    <div className="st-review">
      <label>
        Answer examiner #{x.reviewer} with the result, evidence location and any
        concession
        <textarea
          maxLength={900}
          value={reply}
          onChange={(e) => write(e.target.value)}
        />
      </label>
      <Request>
        {(run, busy) => (
          <button
            className="secondary"
            disabled={busy || reply.trim().length < 20}
            onClick={() =>
              run(async () => {
                await api("fieldwork", {
                  op: "respond",
                  ...parse(invite(r)),
                  reviewer: x.reviewer,
                  digest: r.digest,
                  reply,
                });
                reload();
              })
            }
          >
            Record response on revision {r.revision}
          </button>
        )}
      </Request>
    </div>
  );
}
export function SubmissionForm({
  o,
  refresh,
  prior,
}: {
  o: Objective;
  refresh: () => void;
  prior?: string;
}) {
  const [records, load] = useState<Submission[]>(),
    [problem, fail] = useState(""),
    [digest, set] = useState(""),
    [version, change] = useState("StackUversity · " + edition),
    [reviewers, select] = useState(""),
    [note, write] = useState("");
  const panel = o.id === "defense";
  const [statement, describe] = useState<Partial<Statement>>({});
  const [tick, retry] = useState(0);
  useEffect(() => {
    let alive = true;
    fail("");
    api("fieldwork", { op: "history", id: o.id })
      .then((r) => {
        if (alive) load(r.records);
      })
      .catch((e) => {
        if (alive) fail(e.message);
      });
    return () => {
      alive = false;
    };
  }, [o.id, tick]);
  const top = records?.[0];
  if (problem)
    return (
      <button className="secondary" onClick={() => retry(tick + 1)}>
        {problem} · Retry
      </button>
    );
  if (!records) return <p role="status">Checking submitted revisions…</p>;
  return (
    <section className="panel st-review">
      <h2>{panel ? "Panel review" : "Independent review"}</h2>
      {top && (
        <>
          <Result r={top} share />
          {top.exchanges
            ?.filter(
              (x) =>
                !x.reply &&
                !top.decisions.some((y) => y.reviewer === x.reviewer),
            )
            .map((x) => (
              <Answer
                key={top.token + x.reviewer}
                r={top}
                x={x}
                reload={() => retry(tick + 1)}
              />
            ))}
          <div className="st-actions">
            <button
              className="secondary"
              onClick={() => {
                refresh();
                retry(tick + 1);
              }}
            >
              Refresh decisions
            </button>
            <button
              className="secondary"
              onClick={() =>
                download(
                  o.id + "-reviews.json",
                  JSON.stringify(records, null, 2),
                )
              }
            >
              Export loaded reviews
            </button>
          </div>
        </>
      )}
      {records.slice(1).map((r) => (
        <details key={r.revision}>
          <summary>Prior revision {r.revision}</summary>
          <Result r={r} />
        </details>
      ))}
      {records.length > 0 && records.length % 10 === 0 && (
        <Request>
          {(run, busy) => (
            <button
              className="link"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  const more = await api("fieldwork", {
                    op: "history",
                    id: o.id,
                    before: records.at(-1)?.revision,
                  });
                  if (!more.records.length)
                    throw Error("All revisions loaded.");
                  load([...records, ...more.records]);
                })
              }
            >
              Earlier revisions
            </button>
          )}
        </Request>
      )}
      <details open={!top}>
        <summary>
          {top ? "Submit a new revision" : "Submit evidence for review"}
        </summary>
        <div className="st-review">
          <p>
            Submit your run record or a single evidence archive from Apply. No
            outside tool account is required.{" "}
            {panel
              ? "Two approved examiners must each rerun the archive, judge prior art and record an oral challenge."
              : "One different enrolled reviewer must reproduce the work."}{" "}
            Find reviewer numbers in Portfolio. A newer submission keeps the
            history and reopens verification.
          </p>
          <label>
            Workspace or research revision
            <input
              maxLength={90}
              value={version}
              onChange={(e) => change(e.target.value)}
            />
          </label>
          <label>
            {panel
              ? "Two examiner numbers, comma separated"
              : "Reviewer account number"}
            <input
              value={reviewers}
              onChange={(e) => select(e.target.value)}
              placeholder={panel ? "2, 3" : "2"}
            />
          </label>
          <label>
            Revision, failure, repair, independent check and remaining limits
            <textarea
              maxLength={900}
              rows={4}
              value={note}
              onChange={(e) => write(e.target.value)}
            />
          </label>
          {panel && (
            <>
              <p>
                Compare your claim with its strongest rival. State what each
                predicts under the same conditions and name the result that
                would change your decision. Write at least 20 characters per
                field. Answer each examiner on this revision, then meet for the
                oral examination. Changes require a new archive and fresh
                decisions.
              </p>
              {(Object.keys(thesis) as (keyof Statement)[]).map((k) => (
                <label key={k}>
                  {thesis[k]}
                  <textarea
                    minLength={20}
                    maxLength={450}
                    value={statement[k] || ""}
                    onChange={(e) =>
                      describe({ ...statement, [k]: e.target.value })
                    }
                  />
                </label>
              ))}
            </>
          )}
          <Artifact key={top?.revision || 0} set={set} objective={o} />
          {prior && (
            <button className="secondary" onClick={() => set(prior)}>
              {digest === prior
                ? "Using workshop fingerprint"
                : "Reuse external workshop fingerprint"}{" "}
              · {prior.slice(0, 12)}
            </button>
          )}
          <Request>
            {(run, busy) => (
              <button
                className="primary"
                disabled={
                  busy ||
                  !digest ||
                  !version.trim() ||
                  note.trim().length < 15 ||
                  (panel &&
                    (Object.keys(thesis) as (keyof Statement)[]).some(
                      (k) => (statement[k] || "").trim().length < 20,
                    )) ||
                  !reviewers
                }
                onClick={() =>
                  run(async () => {
                    const r = await api("fieldwork", {
                      op: "submit",
                      studio: true,
                      statement: panel ? statement : undefined,
                      id: o.id,
                      edition,
                      reviewers: reviewers.split(",").map(Number),
                      note,
                      version,
                      digest,
                      revision: (top?.revision || 0) + 1,
                    });
                    load([r, ...records]);
                    describe({});
                    refresh();
                    set("");
                    write("");
                  }, "Submitted. Give your reviewer the private code and the exact archive.")
                }
              >
                Submit revision {(top?.revision || 0) + 1}
              </button>
            )}
          </Request>
        </div>
      </details>
    </section>
  );
}
function Decision({ r }: { r: Submission }) {
  const o = byID.get(r.id)!,
    list = criteria(o, r.studio);
  const [digest, set] = useState(""),
    [checks, mark] = useState<number[]>([]),
    [rerun, log] = useState(""),
    [finding, write] = useState(""),
    [defense, record] = useState(""),
    [done, finish] = useState(false);
  const [expertise, qualify] = useState(""),
    [question, ask] = useState(""),
    [independent, confirm] = useState(false),
    [oral, attest] = useState(false),
    [sent, post] = useState(false);
  const exam = r.protocol === 2,
    exchange = r.exchanges?.[0];
  if (done)
    return (
      <strong role="status">
        Decision recorded for revision {r.revision}.
      </strong>
    );
  const ready =
    digest === r.digest &&
    rerun.trim().length >= 12 &&
    finding.trim().length >= 12 &&
    (o.id !== "defense" || defense.trim().length >= 20);
  return (
    <>
      <h3>
        {o.name} · author #{r.author}
      </h3>
      <p>{r.studio ? exercise(o)[0] : o.task}</p>
      <details>
        <summary>Reproduce this application</summary>
        <ol>
          {exercise(o).map((v, i) => (
            <li key={i}>{v}</li>
          ))}
        </ol>
      </details>
      {r.studio && (
        <div className="jr-note">
          <strong>Independent check</strong>
          <p>{brief(o)}</p>
          <small>
            For this edition, reproduce both predictions and record the result
            on an unseen input. Check the explanation, compare the proposed
            failure with the actual behavior and verify any required file
            independently. Request revision if the output is right for the wrong
            reason. For older work, use its original brief.
          </small>
        </div>
      )}
      <Result r={r} />
      {!r.decisions.length && (
        <>
          <Artifact set={set} objective={r.studio ? o : undefined} />
          {digest && (
            <p role="status">
              {digest === r.digest
                ? "File matches. Inspect before rerunning in isolation."
                : "Wrong revision. Ask the author for the exact archive."}
            </p>
          )}
          {list.map((v, i) => (
            <label key={i}>
              <input
                type="checkbox"
                checked={checks.includes(i)}
                onChange={(e) =>
                  mark(
                    e.target.checked
                      ? [...checks, i]
                      : checks.filter((x) => x !== i),
                  )
                }
              />{" "}
              {v}
            </label>
          ))}
          <label>
            Clean environment, rerun commands, measured result
            <textarea
              maxLength={450}
              value={rerun}
              onChange={(e) => log(e.target.value)}
            />
          </label>
          <label>
            Unseen variation, finding and remaining limitations
            <textarea
              maxLength={450}
              value={finding}
              onChange={(e) => write(e.target.value)}
            />
          </label>
          {exam &&
            (!exchange && !sent ? (
              <div className="st-review">
                <label>
                  Subject expertise and relation to this work
                  <textarea
                    maxLength={450}
                    value={expertise}
                    onChange={(e) => qualify(e.target.value)}
                  />
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={independent}
                    onChange={(e) => confirm(e.target.checked)}
                  />{" "}
                  I independently reran this archive and have no conflicts of
                  interest.
                </label>
                <label>
                  Specific objection or competing explanation for the author
                  <textarea
                    maxLength={450}
                    value={question}
                    onChange={(e) => ask(e.target.value)}
                  />
                </label>
                <Request>
                  {(run, busy) => (
                    <button
                      className="secondary"
                      disabled={
                        busy ||
                        !independent ||
                        digest !== r.digest ||
                        question.trim().length < 20 ||
                        expertise.trim().length < 12 ||
                        rerun.trim().length < 12 ||
                        finding.trim().length < 12
                      }
                      onClick={() =>
                        run(async () => {
                          await api("fieldwork", {
                            ...parse(invite(r)),
                            op: "challenge",
                            digest,
                            expertise,
                            question,
                            replication: rerun,
                            observation: finding,
                            independent,
                          });
                          post(true);
                        })
                      }
                    >
                      Record rerun and question
                    </button>
                  )}
                </Request>
              </div>
            ) : !exchange?.reply ? (
              <p role="status">
                Question recorded. Reopen this assigned review after the author
                responds.
              </p>
            ) : (
              <label>
                <input
                  type="checkbox"
                  checked={oral}
                  onChange={(e) => attest(e.target.checked)}
                />{" "}
                I conducted an oral examination and tested the reply against the
                submitted evidence.
              </label>
            ))}
          {o.id === "defense" && (
            <label>
              Expertise, closest prior art, oral question, answer, dissent and
              rationale
              <textarea
                maxLength={450}
                value={defense}
                onChange={(e) => record(e.target.value)}
              />
            </label>
          )}
          <Request>
            {(run, busy) => (
              <div className="st-actions">
                {["revise", "pass"].map((result) => (
                  <button
                    key={result}
                    className="secondary"
                    disabled={
                      busy ||
                      !ready ||
                      (result === "pass" &&
                        (checks.length !== list.length ||
                          (exam && (!exchange?.reply || !oral))))
                    }
                    onClick={() =>
                      run(async () => {
                        await api("fieldwork", {
                          op: "decide",
                          oral,
                          ...parse(invite(r)),
                          digest,
                          checks,
                          rerun,
                          finding,
                          defense,
                          result,
                        });
                        finish(true);
                      })
                    }
                  >
                    {result === "pass" ? "Approve revision" : "Request changes"}
                  </button>
                ))}
              </div>
            )}
          </Request>
        </>
      )}
    </>
  );
}
export function Examiner({
  owner,
  person,
}: {
  owner: boolean;
  person?: number;
}) {
  const [code, enter] = useState(""),
    [record, load] = useState<Submission>(),
    [candidate, select] = useState(""),
    [note, write] = useState("");
  return (
    <details className="panel criteria">
      <summary>
        Review submitted work ·{" "}
        {person
          ? "My reviewer number is " + person
          : "Connect to see your reviewer number"}
      </summary>
      <div className="st-review">
        <label>
          Private code from the author
          <input
            value={code}
            onChange={(e) => {
              enter(e.target.value);
              load(undefined);
            }}
          />
        </label>
        <Request>
          {(run, busy) => (
            <button
              className="secondary"
              disabled={!code || busy}
              onClick={() =>
                run(async () =>
                  load(await api("fieldwork", { op: "read", ...parse(code) })),
                )
              }
            >
              Open assigned review
            </button>
          )}
        </Request>
        {record && <Decision key={record.token} r={record} />}
        {owner && (
          <details>
            <summary>Manage panel eligibility</summary>
            <div className="st-review">
              <p>
                Check independent subject expertise and conflicts before
                approving an enrolled examiner. Enrollment settings remain
                unchanged.
              </p>
              <label>
                Account number
                <input
                  value={candidate}
                  onChange={(e) => select(e.target.value)}
                />
              </label>
              <label>
                Qualification check and area of expertise
                <textarea
                  maxLength={450}
                  value={note}
                  onChange={(e) => write(e.target.value)}
                />
              </label>
              <Request>
                {(run, busy) => (
                  <div className="st-actions">
                    {[true, false].map((enable) => (
                      <button
                        className="secondary"
                        key={String(enable)}
                        disabled={busy || !candidate}
                        onClick={() =>
                          run(
                            async () => {
                              await api("fieldwork", {
                                op: "approve",
                                person: Number(candidate),
                                enable,
                                note,
                              });
                            },
                            enable
                              ? "Examiner approved."
                              : "Approval withdrawn.",
                          )
                        }
                      >
                        {enable ? "Approve examiner" : "Withdraw approval"}
                      </button>
                    ))}
                  </div>
                )}
              </Request>
            </div>
          </details>
        )}
      </div>
    </details>
  );
}
