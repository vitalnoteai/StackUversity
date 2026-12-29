import { explainMiss } from "./teacher";
import { Cases, Requirements } from "./checks";
import { brief } from "../course/paths/practice/brief";
import { missing } from "../course/paths/practice/continuity";
import { Composer, Repository, Mesh, Wiring } from "./models";
import { useRef, useEffect, useState } from "react";
import { Workbench, total, earned, type Work } from "./workbench";
import { certify } from "../course/paths/practice/route";
import type { Objective } from "../course/paths/program";
import {
  run,
  replay,
  inspect,
  checkedFile,
  type WorkCopy,
  initial,
  inputs,
  valid,
  type Controls,
} from "../course/paths/simulator";
import { workfile, type Workfile } from "../course/paths/workfile";
import names from "../course/paths/controls.json";
import { execute } from "./lab";
import { judge } from "../course/grader";
import { download } from "./play";

export function FirstFile() {
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);
  const [text, edit] = useState('print("Harbor")\n'),
    [explored, observe] = useState(false),
    [status, tell] = useState("");
  function runFile(preview: boolean) {
    stop.current();
    stop.current = execute(
      "Python",
      judge(
        text,
        {
          mode: "warm",
          tests: [[{}, "Harbor"]],
          hint: "Check the spelling, capitalization and quotes in your print statement.",
        },
        preview,
      ),
      (result) => {
        if (preview) {
          observe(true);
          tell("Your output · " + (result || "No output."));
        } else if (result.trim() === "PASS") tell("Passed · Harbor");
        else {
          explainMiss(
            result,
            "Check the spelling, capitalization and quotes in your print statement.",
          );
          tell(result);
        }
      },
      tell,
    );
  }
  return (
    <details>
      <summary>Create and inspect first.py here</summary>
      <div className="st-review">
        <label>
          first.py · No supplied input. Print Harbor on one line.
          <textarea
            value={text}
            maxLength={500}
            spellCheck={false}
            onChange={(e) => {
              stop.current();
              edit(e.target.value);
              tell("");
            }}
          />
        </label>
        <button className="primary" onClick={() => runFile(true)}>
          Part 1 · Run file
        </button>
        {explored && (
          <button className="primary" onClick={() => runFile(false)}>
            Part 2 · Check file
          </button>
        )}
        <button
          className="secondary"
          onClick={() => download("first.py", text)}
        >
          Save first.py
        </button>
        <label>
          Inspect saved file
          <input
            type="file"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              try {
                if (file.size > 2000)
                  throw Error(
                    "Use a Python practice file of up to 2,000 bytes.",
                  );
                const program = await file.text();
                stop.current();
                observe(false);
                edit(program);
                tell("Loaded. Choose Run file to compare the printed output.");
              } catch (x) {
                tell((x as Error).message);
              }
            }}
          />
        </label>
        <small role="status">
          {status || "Only this practice file is read on the device."}
        </small>
      </div>
    </details>
  );
}
export function Figure({ input, title }: { input: string; title: string }) {
  const values = input.match(/\d+/g)?.map(Number) || [];
  if (title === "Ground a visual comparison")
    return (
      <svg
        role="img"
        aria-label={input}
        viewBox="0 0 280 80"
        style={{ maxWidth: 500, width: "100%" }}
      >
        {values.map((n, i) => (
          <g key={i} transform={"translate(0 " + i * 38 + ")"}>
            <rect
              x={20}
              y={4}
              width={n * 10}
              height={22}
              fill={i ? "#e0a858" : "#51cfc2"}
            />
            <text y={22} fill="white">
              {i ? "B" : "A"}
            </text>
            <text x={n * 10 + 25} y={22} fill="white">
              {n}
            </text>
          </g>
        ))}
      </svg>
    );
  if (title === "Synchronize a cue")
    return (
      <svg
        role="img"
        aria-label={input}
        viewBox="0 0 300 85"
        style={{ width: "100%", maxWidth: 600 }}
      >
        {[0, 2].map((i) => (
          <g key={i} transform={"translate(0 " + i * 19 + ")"}>
            <text y="22" fill="white">
              {i ? "Text" : "Voice"}
            </text>
            <rect
              x={54 + values[i] * 7}
              y={6}
              width={(values[i + 1] - values[i]) * 7}
              height={21}
              fill={i ? "#e0a858" : "#51cfc2"}
            />
          </g>
        ))}
      </svg>
    );
  if (title === "Inspect a constrained design revision")
    return (
      <svg
        viewBox="0 0 314 106"
        style={{ width: "100%", maxWidth: 610 }}
        role="img"
        aria-label={input}
      >
        {values.slice(1).map((n, i) => (
          <g key={i} transform={"translate(" + i * 105 + " 0)"}>
            <rect width="100" height="105" fill="#234862" />
            <text fill="white" x="9" y="17">
              {"ABC"[i]}
            </text>
            <rect x="15" y="23" width="72" height="78" fill="#3c3f43" />
            {i === 1 ? (
              <circle cx="77" cy="11" r="7" fill="#f2ba54" />
            ) : (
              <rect x="70" y="4" width="14" height="14" fill="#f2ba54" />
            )}
            {Array.from({ length: n }, (_, k) => (
              <rect
                key={k}
                width={9}
                height={8}
                fill="#fde8ba"
                x={19 + (k % 5) * 14}
                y={30 + Math.floor(k / 5) * 14}
              />
            ))}
          </g>
        ))}
      </svg>
    );
  return null;
}
function loadPractice(key: string) {
  try {
    const data = JSON.parse(sessionStorage.getItem(key) || "null");
    if (
      typeof data?.source === "string" &&
      typeof data?.second === "string" &&
      data.source.length <= 32000 &&
      data.second.length <= 32000
    )
      return data as { source: string; second: string };
  } catch {}
}
function FileLab({
  draftKey,
  f,
  record,
  loaded,
}: {
  draftKey: string;
  f: Workfile;
  record: (v: WorkCopy) => void;
  loaded?: WorkCopy;
}) {
  const [retained] = useState(() => loadPractice(draftKey));
  const [stored, mark] = useState(true);
  const [source, edit] = useState(
      loaded?.source ?? retained?.source ?? f.source,
    ),
    [other, change] = useState(
      loaded?.second ??
        retained?.second ??
        '{\n  "units": 0,\n  "conflicts": []\n}',
    ),
    [status, say] = useState(""),
    [explored, observe] = useState(false),
    [busy, wait] = useState(false),
    [ok, passed] = useState(false);
  const cancel = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => cancel.current?.(), []);
  useEffect(() => {
    try {
      sessionStorage.setItem(
        draftKey,
        JSON.stringify({ source, second: other }),
      );
      mark(true);
    } catch {
      mark(false);
    }
  }, [draftKey, source, other]);
  function reset() {
    say("");
    passed(false);
  }
  function grade(preview = false) {
    reset();
    const done = (answer: string) => {
      wait(false);
      if (preview) {
        observe(true);
        say("Your result · " + (answer || "No output."));
        return;
      }
      passed(answer === "OK");
      if (answer === "OK") {
        say("Passed · " + f.name + " met the local checks.");
        return;
      }
      const hints: Record<string, string> = {
        "handler.py":
          "Trace what happens to the saved quantity when a request is retried.",
        "save.js": "Inspect the IDs already in the store before changing it.",
        "jobs.sql":
          "Compare counting rows with counting values in a nullable column.",
        "response.json":
          "Trace paid rows in order. Which IDs repeat, and which quantities change?",
      };
      const hint =
        hints[f.name] ||
        "Review the file against the task and check its structure.";
      const details = /\bexpected\b/i.test(answer)
        ? "The output does not match the task."
        : answer;
      explainMiss(details, hint);
      say(details === answer ? details : hint);
    };
    if (f.engine && f.run) {
      wait(true);
      cancel.current = execute(
        f.engine,
        f.run(source, preview),
        done,
        say,
        (error) => {
          wait(false);
          say(error);
        },
      );
    } else if (preview) {
      try {
        if (f.name === "triangle.obj") {
          const vertices = source.match(/^\s*v\s+/gm)?.length || 0;
          const faces = source.match(/^\s*f\s+/gm)?.length || 0;
          done(
            vertices +
              " vertices · " +
              faces +
              " faces. Inspect the mesh above.",
          );
        } else done(JSON.stringify(JSON.parse(source), null, 2));
      } catch {
        done("Check the JSON syntax and try again.");
      }
    } else {
      const issues = (s: string) => {
        try {
          return f.check!(s);
        } catch {
          return ["Check the file format and JSON syntax."];
        }
      };
      const a = issues(source),
        b = f.compare ? issues(other) : [];
      done(
        a.length || b.length
          ? f.compare
            ? [
                "A · " + (a.join(" ") || "passed"),
                "B · " + (b.join(" ") || "passed"),
              ].join("\n")
            : a.join("\n")
          : "OK",
      );
    }
  }
  const input = (label: string, s: string, set: (v: string) => void) => (
    <label>
      {label}
      <textarea
        rows={f.compare ? 4 : 10}
        maxLength={32000}
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        value={s}
        disabled={busy}
        onChange={(e) => {
          set(e.target.value);
          reset();
        }}
      />
      <small>Load a saved practice file</small>
      <input
        disabled={busy}
        type="file"
        accept={"." + f.name.split(".").pop()}
        onChange={async (e) => {
          const item = e.target.files?.[0];
          e.target.value = "";
          if (!item) return;
          reset();
          if (item.size > 32000) {
            say("Use a practice file up to 32 KB.");
            return;
          }
          wait(true);
          try {
            set(await item.text());
          } catch {
            say("Could not read that file.");
          } finally {
            wait(false);
          }
        }}
      />
    </label>
  );
  return (
    <div className="st-review">
      <h3>{f.title}</h3>
      <Requirements
        supplied={
          f.name === "save.js"
            ? "The set already contains the ID 01. The editor tries to save it again."
            : f.engine === "SQL"
              ? "A fresh jobs(id, label) table with seven rows."
              : f.name === "handler.py"
                ? "One call to apply with saved=4, qty=2 and seen=True."
                : "The " + f.name + " starter and the stated file requirements."
        }
        write={f.instructions}
      />
      {f.cases && <Cases rows={f.cases} showResult={false} />}
      {f.compare && (
        <>
          <code className="lesson-case">{f.compare}</code>
          <Composer
            brief={f.compare}
            send={(s) => {
              reset();
              change(s);
            }}
          />
        </>
      )}
      {f.name === "workflow.json" && (
        <Wiring
          send={(s) => {
            reset();
            edit(s);
          }}
        />
      )}
      {f.name === "triangle.obj" && <Mesh source={source} />}
      <small>
        Only use synthetic data and code you understand.{" "}
        {stored
          ? "File edits recover in this tab for this account. Save a copy before closing the tab."
          : "Tab storage unavailable. Save a copy before leaving."}
      </small>
      <p>
        {explored
          ? "Part 2 of 2 · Review your result, revise if needed and submit this file."
          : "Part 1 of 2 · Try your idea and inspect the result before submitting."}
      </p>
      {input(f.compare ? "Response A" : f.name, source, edit)}
      {f.compare && input("Response B", other, change)}
      <div className="st-actions">
        <button
          className={explored ? "secondary" : "primary"}
          disabled={busy}
          onClick={() => grade(true)}
        >
          {busy
            ? "Working…"
            : f.engine
              ? "Run " + f.engine
              : "Preview artifact"}
        </button>
        {explored && (
          <button className="primary" disabled={busy} onClick={() => grade()}>
            {f.engine ? "Submit solution" : "Check artifact"}
          </button>
        )}
        <button className="secondary" onClick={() => download(f.name, source)}>
          Save {f.name}
        </button>
        {f.compare && (
          <button
            className="secondary"
            onClick={() => download("response-b.json", other)}
          >
            Save response B
          </button>
        )}
      </div>
      <code role="status">{status}</code>
      {ok && (
        <button
          className="secondary"
          onClick={() => {
            record({
              name: f.name,
              source,
              ...(f.compare ? { second: other } : {}),
            });
            passed(false);
            say(
              "Check recorded. You can now include this checked copy in your download.",
            );
          }}
        >
          Keep check in lesson
        </button>
      )}
    </div>
  );
}
export function Simulator({
  work,
  save,
  account,
  o,
  d,
  update,
}: {
  account: string;
  work: Work;
  save: (v: Work) => void;
  o: Objective;
  d: any;
  update: (patch: Record<string, unknown>) => void;
}) {
  const [copy, hold] = useState<WorkCopy>(),
    [include, attach] = useState(false),
    [pending, offer] = useState<WorkCopy>(),
    [loaded, restore] = useState<WorkCopy>(),
    [loadVersion, bump] = useState(0);
  const finished = earned(o, work) === total(o),
    f = workfile(o);
  const c: Controls = valid(d.controls) ? d.controls : initial;
  const current = run(o, c);
  const history: Controls[] = Array.isArray(d.trials)
    ? d.trials.filter(valid).slice(-8)
    : [];
  const results = history.map((x) => run(o, x));
  const [message, say] = useState("");
  const labels =
    (names as Record<string, string[]>)[current.scenario] ||
    (current.scenario.endsWith("target graph")
      ? ["Source time", "Build offset"]
      : ["Restore seconds", "Compile seconds"]);
  const prior = results.at(-1),
    before = results.at(-2);
  const ready = new Set(results.map((x) => JSON.stringify(x.output))).size >= 2;
  const recorded = prior && prior.input === current.input;
  return (
    <div className="st-review">
      <Workbench o={o} work={work} save={save} />
      <details>
        <summary>Explore worked inputs · {current.scenario}</summary>
        <div className="st-review">
          <p>{current.rule}</p>
          <div className="lesson-surface">
            <strong>Scenario input</strong>
            <code className="lesson-case">{current.input}</code>
            <Figure input={current.input} title={current.scenario} />
            <div className="st-actions">
              {(["n", "b", "mode"] as const).map((k, i) => {
                const options = inputs[k];
                if (
                  !options.some(
                    (value) =>
                      run(o, { ...c, [k]: value }).input !== current.input,
                  )
                )
                  return null;
                return (
                  <label key={k}>
                    {i === 2
                      ? "Test condition"
                      : labels[i] || "Input " + (i + 1)}
                    <select
                      value={c[k]}
                      onChange={(e) => {
                        say("");
                        update({
                          controls: { ...c, [k]: Number(e.target.value) },
                        });
                      }}
                    >
                      {options.map((value) => (
                        <option key={value} value={value}>
                          {i === 2 ? (value ? "Changed" : "Baseline") : value}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              })}
            </div>
          </div>
          <div className="st-actions">
            <button
              className="primary"
              onClick={() => {
                say("");
                update({ controls: c, trials: [...history, c].slice(-8) });
              }}
            >
              Run simulation
            </button>
            <button
              className="secondary"
              onClick={() => {
                say("");
                update({ controls: initial });
              }}
            >
              Restore inputs
            </button>
          </div>
          <div className="jr-note" role="status">
            {recorded ? (
              <>
                <strong>{current.scenario} · result</strong>
                {Object.entries(prior.output).map(([k, v]) => (
                  <code key={k}>
                    {k} ·{" "}
                    {before && before.output[k] !== v
                      ? String(before.output[k]) + " → "
                      : ""}
                    {String(v)}
                  </code>
                ))}
              </>
            ) : (
              <span>Predict the result, then run the current input.</span>
            )}
            {recorded && !ready && (
              <p>Change one setting and run again to compare effects.</p>
            )}
          </div>
        </div>
      </details>
      {(/^(x03|t05)-/.test(o.id) || o.id === "x10-04") && (
        <Repository value={d.repo} onChange={(repo) => update({ repo })} />
      )}
      {f && (
        <FileLab
          draftKey={"su.tab.file:" + account + ":" + o.id}
          f={f}
          key={loadVersion}
          loaded={loaded}
          record={(v) => {
            hold(v);
            attach(false);
            update({ fileCheck: { name: f.name, at: Date.now() } });
          }}
        />
      )}
      {d.fileCheck?.name && (
        <small>Local practice check saved · {d.fileCheck.name}</small>
      )}
      {history.length > 0 && (
        <details>
          <summary>Replay history · {history.length} of 8 retained</summary>
          {results.map((r, i) => (
            <div key={i}>
              <code>
                {r.input}
                {"\n"}
                {JSON.stringify(r.output)}
              </code>
              <button
                className="link"
                onClick={() => update({ controls: r.controls })}
              >
                Load run {i + 1}
              </button>
            </div>
          ))}
        </details>
      )}
      {d.mode && <small>Previous work setting · {d.mode}</small>}
      <h3>Explain your result</h3>
      <p>{brief(o)}</p>
      <small>
        Describe what changed and a real constraint the model leaves out.
        Include a test that could challenge your explanation.
      </small>
      <label>
        Optional notes · version, output, failure, repair and transfer
        <textarea
          maxLength={1500}
          rows={5}
          value={typeof d.note === "string" ? d.note : ""}
          onChange={(e) => update({ note: e.target.value })}
        />
      </label>
      {finished && (
        <small role="status">
          {missing(o, d) ||
            "Checks and explanation recorded. Save the evidence for review."}
        </small>
      )}
      {copy && (
        <label>
          <input
            type="checkbox"
            checked={include}
            onChange={(e) => attach(e.target.checked)}
          />{" "}
          Include the last checked copy of {copy.name}
          {copy.second !== undefined ? " and response B" : ""} in the downloaded
          record. Exclude private information. Later edits require a new check.
        </label>
      )}
      <div className="st-actions">
        <button
          disabled={!finished && (!ready || !!d.workspaceEdition)}
          className="secondary"
          onClick={() => {
            download(
              o.id + "-runs.json",
              JSON.stringify(
                {
                  lesson: o.id,
                  format: finished ? "studio-2" : "studio-1",
                  file: include ? copy : undefined,
                  runs: ready ? replay(o, history) : [],
                  workshop: finished
                    ? {
                        format: "workshop-3",
                        lesson: o.id,
                        tasks: certify(o, work.solutions, false, work.runs),
                      }
                    : undefined,
                  notes: String(d.note || "").slice(0, 1500),
                },
                null,
                2,
              ),
            );
            update({
              recordExport: {
                at: Date.now(),
                workshop: finished,
                included: include ? copy?.name : undefined,
              },
            });
          }}
        >
          Save run record
        </button>
      </div>
      <small>
        {finished
          ? "The record includes your passing actions, effects and any current notes. Review requires your explanation and any assigned file check."
          : ready && !d.workspaceEdition
            ? "This partial record includes worked inputs and notes. Finish the challenges to include your actions."
            : "Complete the challenges to export passed actions, effects and notes."}{" "}
        To include your work file, pass its checks, select Keep check in lesson
        and tick the box before downloading. Only share synthetic evidence.
      </small>
      {d.recordExport?.at && (
        <small role="status">
          Last download requested ·{" "}
          {d.recordExport.included
            ? "included " + d.recordExport.included
            : d.recordExport.workshop
              ? "challenge actions and notes"
              : "worked inputs and notes only"}
          . Confirm the saved copy on your device before review.
        </small>
      )}
      <label>
        Reproduce saved runs
        <input
          type="file"
          accept=".json"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            try {
              offer(undefined);
              if (file.size > 512000) throw Error("Use a small run record.");
              const raw = await file.text(),
                count = inspect(o, raw);
              const fileCopy = checkedFile(o, JSON.parse(raw));
              offer(fileCopy);
              say(
                count +
                  " runs reproduced. " +
                  (fileCopy
                    ? "Review the attached source before running any code."
                    : "No extra file attached. Verify the reasoning separately."),
              );
            } catch (err) {
              say(
                err instanceof SyntaxError
                  ? "Choose a valid JSON run record."
                  : (err as Error).message,
              );
            }
          }}
        />
      </label>
      <span role="status">{message}</span>
      {pending && (
        <details>
          <summary>Inspect attached {pending.name}</summary>
          <code className="lesson-case">{pending.source}</code>
          {pending.second && (
            <code className="lesson-case">{pending.second}</code>
          )}
          <p>
            Loading replaces the current editor text only. Save any local edits
            first. Imported code never runs automatically.
          </p>
          <button
            className="secondary"
            onClick={() => {
              restore(pending);
              bump(loadVersion + 1);
              hold(undefined);
              attach(false);
              offer(undefined);
              say("Loaded in the editor. Review before running the checks.");
            }}
          >
            Load into editor
          </button>
        </details>
      )}
    </div>
  );
}
