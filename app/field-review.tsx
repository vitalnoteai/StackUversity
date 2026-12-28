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
};
type Submission = {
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
function Artifact({ set }: { set: (s: string) => void }) {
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
            set(value);
            say("Fingerprint ready · " + value.slice(0, 12));
          } catch {
            say("Cannot fingerprint this file. Use a secure browser.");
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
      <span>{r.note}</span>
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
          <ol>
            {criteria(o).map((v, i) => (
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
    [version, change] = useState(""),
    [reviewers, select] = useState(""),
    [note, write] = useState("");
  const panel = o.id === "defense";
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
      {o.retired ? (
        <p>
          Archived. Keep migration notes here. Submit actual use under the
          receiving product.
        </p>
      ) : (
        <details open={!top}>
          <summary>
            {top ? "Submit a new revision" : "Submit evidence for review"}
          </summary>
          <div className="st-review">
            <p>
              Use your own enrolled account.{" "}
              {panel
                ? "Two approved examiners must each rerun the archive, judge prior art and record an oral challenge."
                : "One different enrolled reviewer must reproduce the work."}{" "}
              Find reviewer numbers in Portfolio. A newer submission keeps the
              history and reopens verification.
            </p>
            <label>
              Tool, version or dated service build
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
            <Artifact key={top?.revision || 0} set={set} />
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
                    !reviewers
                  }
                  onClick={() =>
                    run(async () => {
                      const r = await api("fieldwork", {
                        op: "submit",
                        id: o.id,
                        edition,
                        reviewers: reviewers.split(",").map(Number),
                        note,
                        version,
                        digest,
                        revision: (top?.revision || 0) + 1,
                      });
                      load([r, ...records]);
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
      )}
    </section>
  );
}
function Decision({ r }: { r: Submission }) {
  const o = byID.get(r.id)!,
    list = criteria(o);
  const [digest, set] = useState(""),
    [checks, mark] = useState<number[]>([]),
    [rerun, log] = useState(""),
    [finding, write] = useState(""),
    [defense, record] = useState(""),
    [done, finish] = useState(false);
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
      <p>{o.task}</p>
      <details>
        <summary>Reproduce this application</summary>
        <ol>
          {exercise(o).map((v, i) => (
            <li key={i}>{v}</li>
          ))}
        </ol>
      </details>
      <Result r={r} />
      {!r.decisions.length && (
        <>
          <Artifact set={set} />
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
                      (result === "pass" && checks.length !== list.length)
                    }
                    onClick={() =>
                      run(async () => {
                        await api("fieldwork", {
                          op: "decide",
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
