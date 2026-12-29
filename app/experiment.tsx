import { useState } from "react";
import { editRule, ruleText, trials } from "../course/paths/practice/worksheet";
import type { Model } from "../course/paths/practice/route";
import { compile } from "../course/paths/practice/expression";
export function Experiment({
  model: m,
  source,
  change,
}: {
  model: Model;
  source: string;
  change: (s: string) => void;
}) {
  const keys: string[] = m.input.fields;
  const examples: number[][] = m.input.examples;
  const flag = (k: string) => /^[A-Z]/.test(k);
  const limits = (k: string) => m.input.bounds[k] ?? [0, flag(k) ? 1 : 10000];
  const [values, set] = useState(() =>
    keys.map((_, i) => String(examples[0][i])),
  );
  const [guess, predict] = useState("");
  const [message, tell] = useState("");
  const rule = ruleText(source);
  const records = trials(m, source);
  function update(next: string) {
    change(editRule(source, next));
    tell("");
  }
  function add() {
    const next =
      source.trimEnd() +
      "\ntrial " +
      values.join(",") +
      (guess.trim() ? " = " + guess : "");
    if (next.length > 1000)
      return tell("Remove an earlier trial to make room.");
    const record = trials(m, next).at(-1);
    if (record?.error) return tell(record.error);
    change(next);
    predict("");
    tell("Trial added. Change one input to compare the effect.");
  }
  let evaluate: ReturnType<typeof compile> | undefined;
  try {
    evaluate = compile(rule, keys);
  } catch {
    // An incomplete expression is normal while typing.
  }
  const preview = (r: number[]) => {
    if (!evaluate) return "…";
    try {
      return String(
        evaluate(Object.fromEntries(keys.map((k, j) => [k, r[j]]))),
      );
    } catch {
      return "…";
    }
  };
  return (
    <div className="lesson-surface st-review">
      <strong>Input and rule preview</strong>
      <small>
        The last column shows what your rule produces for the supplied input.
      </small>
      {examples.length > 0 && (
        <div
          style={{ overflowX: "auto", maxWidth: "100%" }}
          tabIndex={0}
          role="region"
          aria-label="Challenge input and output"
        >
          <table
            style={{ width: "100%", textAlign: "left", fontSize: "0.85rem" }}
          >
            <caption>Challenge input and output</caption>
            <thead>
              <tr>
                {[...keys, "Yours"].map((k, j) => (
                  <th key={j} scope="col" style={{ padding: "4px" }}>
                    {k}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {examples.map((r, i) => (
                <tr key={i}>
                  {[...r.slice(0, keys.length), preview(r)].map((x, j) => (
                    <td key={j} style={{ padding: "4px" }}>
                      {x}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <details>
        <summary>How to write a rule and test it</summary>
        <p>
          Type an expression or build one with the keys below. You can also edit
          a worksheet like this one.
        </p>
        <code className="lesson-case">
          {"rule base + extra\nrun\ntrial 2,3 = 5\ntrial 2,4 = 6"}
        </code>
        <p>
          Here only the second input changes. The number after = is a
          prediction. Use the columns in table order. Omit the prediction to
          just observe what happens.
        </p>
        <code className="lesson-case">{"Open && count > 0"}</code>
        <p>
          Comparisons give 1 for true and 0 for false. Use == for equal, != for
          different, &lt; and &gt; for less and greater. Add = to include
          equality. Combine conditions using &amp;&amp; for both, || for either
          and ! for negation.
        </p>
        <p>
          Group calculations with parentheses. Multiply with *, divide with /
          and find a remainder with %. Use choose(test, yes, no) to select a
          result. Other functions include min, max, abs, ceil, floor, trunc,
          log2 and pow.
        </p>
      </details>
      <code className="lesson-case">{"rule " + (rule || "…")}</code>
      <div className="st-actions desk-keys">
        {[
          ...keys,
          ...["(", ")", "+", "-", "*", "/", "==", ">=", "<", "&&", "||", "!"],
        ].map((k) => (
          <button
            className="secondary"
            key={k}
            onClick={() => update((rule + " " + k).trim())}
          >
            {k}
          </button>
        ))}
        <button className="link" onClick={() => update("")}>
          Clear rule
        </button>
      </div>
      <details open={m.stage > 0 || records.length > 0}>
        <summary>Design a trial</summary>
        <p>
          {m.stage === 1
            ? "Which input would make your rule behave differently from the starter?"
            : "Which field changes the result? Keep the others fixed and compare two trials."}
        </p>
        <small>
          Try your own inputs and predict what your rule will return. Both are
          optional. Edit or remove trial rows in the worksheet below. Your
          trials stay out of grading and the run record.
        </small>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,8rem),1fr))",
            gap: "0.7rem",
          }}
        >
          {keys.map((k, i) => (
            <label key={k}>
              {k}
              {flag(k) ? (
                <select
                  value={values[i]}
                  onChange={(e) => {
                    set(
                      values.map((v, j) =>
                        i === j ? e.currentTarget.value : v,
                      ),
                    );
                    tell("");
                  }}
                >
                  <option value="0">0 · No</option>
                  <option value="1">1 · Yes</option>
                </select>
              ) : (
                <input
                  type="number"
                  inputMode="numeric"
                  min={limits(k)[0]}
                  max={limits(k)[1]}
                  value={values[i]}
                  onChange={(e) => {
                    set(
                      values.map((v, j) =>
                        i === j ? e.currentTarget.value : v,
                      ),
                    );
                    tell("");
                  }}
                />
              )}
            </label>
          ))}
          <label>
            Prediction (optional)
            <input
              type="number"
              step="any"
              value={guess}
              onChange={(e) => predict(e.target.value)}
            />
          </label>
        </div>
        <button className="secondary" onClick={add}>
          Add trial
        </button>
        <small role="status">{message}</small>
        {records.map((record) => (
          <div className="jr-note" key={record.line}>
            <strong>
              Line {record.line} · {record.inputs?.join(", ")}
            </strong>
            {record.output !== undefined && (
              <div>
                {record.before !== undefined && <>Starter {record.before} · </>}
                Your rule {record.output}
                {record.prediction !== undefined && (
                  <>
                    {" "}
                    · Predicted {record.prediction} ·{" "}
                    {record.matched ? "Matched" : "Different"}
                  </>
                )}
              </div>
            )}
            {record.changed && (
              <small>
                {record.changed.length
                  ? "Changed " + record.changed.join(", ") + ". "
                  : "Same inputs. "}
                {record.difference
                  ? "The result changed."
                  : "The result stayed the same."}
                {record.changed.length > 1 &&
                  " Vary one field at a time to isolate its effect."}
              </small>
            )}
            {record.error && <span>{record.error}</span>}
            {record.inputs && (
              <button
                className="link"
                onClick={() => {
                  set(record.inputs!.map(String));
                  predict("");
                  tell("");
                }}
              >
                Use these inputs
              </button>
            )}
          </div>
        ))}
      </details>
    </div>
  );
}
