import { Composer, Repository, Mesh, Wiring } from "./models";
import { useRef, useEffect, useState } from "react";
import { guide } from "../course/paths/guide";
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
import { download } from "./play";

export function FirstFile() {
  const [text, edit] = useState('print("Harbor")\n'),
    [status, tell] = useState("");
  return (
    <details>
      <summary>Create and inspect first.py here</summary>
      <div className="st-review">
        <label>
          first.py
          <textarea
            value={text}
            maxLength={500}
            spellCheck={false}
            onChange={(e) => {
              edit(e.target.value);
              tell("");
            }}
          />
        </label>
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
                if (file.name !== "first.py")
                  throw Error(
                    "Keep the full name first.py. Remove any .txt suffix.",
                  );
                if (
                  file.size > 2000 ||
                  !/^\s*print\s*\(\s*(["'])Harbor\1\s*\)\s*$/.test(
                    await file.text(),
                  )
                )
                  throw Error(
                    "Put Harbor in quotes inside print(). Save the plain text file again.",
                  );
                tell(
                  "Checked name and print statement. Expected output · Harbor",
                );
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
function FileLab({
  f,
  record,
  loaded,
}: {
  f: Workfile;
  record: (v: WorkCopy) => void;
  loaded?: WorkCopy;
}) {
  const [source, edit] = useState(loaded?.source ?? f.source),
    [other, change] = useState(
      loaded?.second ?? '{\n  "units": 0,\n  "conflicts": []\n}',
    ),
    [status, say] = useState(""),
    [busy, wait] = useState(false),
    [ok, passed] = useState(false);
  const cancel = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => cancel.current?.(), []);
  function reset() {
    say("");
    passed(false);
  }
  function grade() {
    reset();
    const done = (answer: string) => {
      wait(false);
      passed(answer === "OK");
      say(
        answer === "OK"
          ? "Passed · " + f.name + " met the local checks."
          : answer,
      );
    };
    if (f.engine && f.run) {
      wait(true);
      cancel.current = execute(f.engine, f.run(source), done);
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
      <p>{f.instructions}</p>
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
        Only use synthetic data and code you understand. Edits stay in memory
        here. Download your file to resume later.
      </small>
      {input(f.compare ? "Response A" : f.name, source, edit)}
      {f.compare && input("Response B", other, change)}
      <div className="st-actions">
        <button className="primary" disabled={busy} onClick={grade}>
          {busy ? "Checking…" : f.engine ? "Run " + f.engine : "Check artifact"}
        </button>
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
  o,
  d,
  update,
}: {
  o: Objective;
  d: any;
  update: (patch: Record<string, unknown>) => void;
}) {
  const [copy, hold] = useState<WorkCopy>(),
    [include, attach] = useState(false),
    [pending, offer] = useState<WorkCopy>(),
    [loaded, restore] = useState<WorkCopy>(),
    [loadVersion, bump] = useState(0);
  const g = guide(o),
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
      <h3>{current.scenario}</h3>
      <small>
        Free simulation · {g.steps[0]} → {g.steps[1]} → {g.steps[2]}
      </small>
      <p>{current.rule}</p>
      <div className="lesson-surface">
        <strong>{g.steps[0]}</strong>
        <code className="lesson-case">{current.input}</code>
        <Figure input={current.input} title={current.scenario} />
        <div className="st-actions">
          {(["n", "b", "mode"] as const).map((k, i) => {
            const options = inputs[k];
            if (
              !options.some(
                (value) => run(o, { ...c, [k]: value }).input !== current.input,
              )
            )
              return null;
            return (
              <label key={k}>
                {i === 2 ? "Test condition" : labels[i] || "Input " + (i + 1)}
                <select
                  value={c[k]}
                  onChange={(e) => {
                    say("");
                    update({ controls: { ...c, [k]: Number(e.target.value) } });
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
            <strong>{g.steps[2]}</strong>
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
      {(/^(x03|t05)-/.test(o.id) || o.id === "x10-04") && <Repository />}
      {f && (
        <FileLab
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
          disabled={!ready}
          className="secondary"
          onClick={() => {
            download(
              o.id + "-runs.json",
              JSON.stringify(
                {
                  lesson: o.id,
                  format: "studio-1",
                  file: include ? copy : undefined,
                  runs: replay(o, history),
                  notes: String(d.note || "").slice(0, 1500),
                },
                null,
                2,
              ),
            );
            update({
              recordExport: {
                at: Date.now(),
                included: include ? copy?.name : undefined,
              },
            });
          }}
        >
          Save run record
        </button>
      </div>
      <small>
        Run two different outcomes to export inputs, results and your current
        lab notes. To include your work file, pass its checks, select Keep check
        in lesson and tick the box before downloading. Only share synthetic
        evidence.
      </small>
      {d.recordExport?.at && (
        <small role="status">
          Last download requested ·{" "}
          {d.recordExport.included
            ? "included " + d.recordExport.included
            : "runs and notes only"}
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
                    : "No work file attached. Verify the reasoning separately."),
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
