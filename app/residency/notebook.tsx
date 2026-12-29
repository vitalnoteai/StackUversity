import { teacherHint } from "../teacher";
import { Editor } from "../editor";
import { useState, useRef, useEffect } from "react";
import { NotebookPen } from "lucide-react";
import type { Log } from "../../course/engine";
import { sufficient } from "../../course/residency/plan";
import { interval } from "../../course/residency/study";
import { execute } from "../lab";
import { Note, Refs, type Props } from "./shared";
const demo =
  "function trial(i, random) {\n  // Replace this worked example with your own paired experiment.\n  // Both estimators see exactly the same sample.\n  const xs = Array.from({length: 9}, () => random() * 2 - 1)\n  if (random() < .25) xs[0] += 7\n  const mean = xs.reduce((a,b) => a+b,0) / xs.length\n  const median = xs.sort((a,b) => a-b)[4]\n  return [Math.round(1000 * Math.abs(mean)), Math.round(1000 * Math.abs(median))]\n}";
export function Notebook({ log, save }: { log: Log; save: Props["save"] }) {
  const key = "draft.study.protocol",
    d = log[key]?.value || {};
  const u = (v: any) => save(key, { ...d, ...v });
  const [warning, say] = useState(""),
    [pending, set] = useState(false);
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);
  const projects = Object.keys(log)
    .filter((k) => k.startsWith("proof.study.") && !!log[k]?.value)
    .sort()
    .reverse();
  function run(k: string, project: any, holdout = false) {
    const seed = holdout ? (project.seed ^ 0x4317ab) >>> 0 : project.seed;
    const js =
      "self.onmessage=()=>{try{\n" +
      project.code +
      "\nlet state=" +
      seed +
      ";function rand(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}\npostMessage(JSON.stringify(Array.from({length:" +
      project.n +
      "},(_,i)=>trial(i,rand))))}catch(err){postMessage(String(err))}}";
    say("");
    set(true);
    stop.current = execute("JavaScript", js, (raw) => {
      set(false);
      try {
        const data = JSON.parse(raw),
          summary = interval(data, project),
          part = holdout ? "replication" : "initial";
        if (
          project[part] &&
          JSON.stringify(project[part].data) !== JSON.stringify(data)
        )
          throw Error(
            "Replay differs from the saved observations. Keep this result and fork a corrected method.",
          );
        save(k, {
          ...project,
          [part]: {
            data,
            ...summary,
            replays: (project[part]?.replays ?? -1) + 1,
          },
        });
        say("Run recorded · " + project.title);
      } catch (e) {
        teacherHint(
          "Check that trial returns one pair of losses for the supplied seed.",
          e instanceof SyntaxError ? raw : (e as Error).message,
        );
        say(
          e instanceof SyntaxError ? raw.slice(0, 120) : (e as Error).message,
        );
      }
    });
  }
  const valid =
    sufficient(d.question) &&
    sufficient(d.prior) &&
    d.title?.trim().length >= 4 &&
    (d.code ?? demo).trim() &&
    Number.isFinite(d.threshold ?? 0);
  return (
    <details className="wr-tool">
      <summary>
        <NotebookPen size={19} />
        Independent research notebook · {projects.length} protocols
      </summary>
      <div className="wr-stack">
        <p>
          Design a paired experiment in your own field. Write a deterministic
          JavaScript trial that returns two nonnegative integer losses up to
          100,000, lower is better. Use synthetic data and the supplied random()
          generator. Each row must be an independent pair. Difference = baseline
          loss − proposed loss. Use Studio for larger, multi-file research.
        </p>
        <details>
          <summary>Worked example · robustness under contamination</summary>
          <p>
            Estimate a clean distribution’s center of zero. A quarter of the
            samples are expected to contain an extreme value. Compare absolute
            error of the mean and median in thousandths. Each sample of nine
            values contributes one pair. This example practices methodology. It
            cannot establish novelty.
          </p>
          <pre>{demo}</pre>
        </details>
        <label className="wr-field">
          Study title
          <input
            value={d.title || ""}
            maxLength={110}
            onChange={(e) => u({ title: e.target.value })}
          />
        </label>
        <Note
          label="State the claim, independent unit, baseline and falsification rule."
          v={d.question}
          change={(question) => u({ question })}
        />
        <Note
          label="Identify the closest prior work and the specific contribution to test."
          v={d.prior}
          change={(prior) => u({ prior })}
        />
        <div className="wr-team">
          <label className="wr-field">
            Independent pairs
            <select
              value={d.n || 48}
              onChange={(e) => u({ n: +e.target.value })}
            >
              {[24, 48, 96].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label className="wr-field">
            Target mean gain
            <input
              type="number"
              value={d.threshold ?? 0}
              onChange={(e) => u({ threshold: +e.target.value })}
            />
          </label>
        </div>
        <div className="wr-field">
          <Editor
            label="trial.js"
            language="braces"
            symbols="compact"
            className="wr-editor"
            rows={11}
            maxLength={3800}
            value={d.code ?? demo}
            write={(code) => u({ code })}
          />
        </div>
        <button
          className="primary"
          disabled={!valid || pending}
          onClick={() => {
            const k = "proof.study." + Date.now();
            const project = {
              ...d,
              code: d.code ?? demo,
              threshold: d.threshold ?? 0,
              n: d.n || 48,
              seed: crypto.getRandomValues(new Uint32Array(1))[0],
              registered: new Date().toISOString(),
            };
            save(k, project);
            save(key, null);
            run(k, project);
          }}
        >
          Freeze & run protocol
        </button>
        <p role="status">
          {pending ? "Running in an isolated worker…" : warning}
        </p>
        {projects.map((k) => {
          const a = log[k].value;
          return (
            <details key={k}>
              <summary>
                {a.title} · {a.registered.slice(0, 10)}
              </summary>
              <div className="wr-stack">
                <p>{a.question}</p>
                <p>{a.prior}</p>
                <small>
                  {a.n} pairs · target &gt; {a.threshold} · seed {a.seed}
                </small>
                <pre>{a.code}</pre>
                {["initial", "replication"].map(
                  (v) =>
                    a[v] && (
                      <div className="wr-box" key={v}>
                        <b>
                          {v === "initial" ? "Initial sample" : "Fresh sample"}{" "}
                          · {a[v].verdict}
                        </b>
                        <p>
                          Estimated gain {a[v].mean.toFixed(3)} · 95% bootstrap
                          interval [{a[v].low.toFixed(3)},{" "}
                          {a[v].high.toFixed(3)}] · {a[v].replays} exact replays
                        </p>
                        <details>
                          <summary>Observations</summary>
                          <pre>
                            {a[v].data
                              .map((row: number[]) => row.join(", "))
                              .join("\n")}
                          </pre>
                        </details>
                      </div>
                    ),
                )}
                <div className="wr-row">
                  <button
                    className="secondary"
                    disabled={pending}
                    onClick={() => run(k, a)}
                  >
                    {a.initial ? "Verify replay" : "Retry"}
                  </button>
                  {a.initial && (
                    <button
                      className="secondary"
                      disabled={pending}
                      onClick={() => run(k, a, true)}
                    >
                      {a.replication
                        ? "Replay replication"
                        : "Replicate on fresh sample"}
                    </button>
                  )}
                  <button
                    className="link"
                    onClick={() => {
                      if (
                        !d.title ||
                        confirm("Replace your draft with this protocol?")
                      ) {
                        save(key, {
                          title: a.title + " · revision",
                          prior: a.prior,
                          question: a.question,
                          code: a.code,
                          n: a.n,
                          threshold: a.threshold,
                          parent: k,
                        });
                        say("Revision copied into the editor above.");
                      }
                    }}
                  >
                    Fork protocol
                  </button>
                </div>
                <Note
                  label="Interpretation, limitations and independent reviewer findings"
                  v={log["draft.notes." + a.seed]?.value}
                  change={(v) => save("draft.notes." + a.seed, v)}
                />
              </div>
            </details>
          );
        })}
        <Refs
          list={[
            "https://www.cos.io/initiatives/prereg",
            "https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.bootstrap.html",
          ]}
        />
      </div>
    </details>
  );
}
