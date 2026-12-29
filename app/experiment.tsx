import { useState } from "react";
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
  const limits = (k: string) => m.input.bounds[k] ?? [0, 10000];
  const flag = (k: string) => /^[A-Z]/.test(k);
  const [values, set] = useState<string[]>(
    keys.map((k) => (flag(k) ? "0" : String(Math.max(1, limits(k)[0])))),
  );
  const [guess, predict] = useState("");
  const [message, tell] = useState("");
  const lines = source.split("\n"),
    row = lines.findIndex((l) => /^\s*rule\b/.test(l));
  const rule = row < 0 ? "" : lines[row].replace(/^\s*rule\s*/, "");
  function update(next: string) {
    if (row < 0) {
      change("rule " + next + "\nrun" + (source.trim() ? "\n" + source : ""));
    } else {
      lines[row] = "rule " + next;
      change(lines.join("\n"));
    }
    tell("");
  }
  function add() {
    if (
      values.some((v) => !/^\d+$/.test(v) || +v > 10000) ||
      !guess.trim() ||
      !Number.isFinite(+guess)
    )
      return tell(
        "Give each input a whole number up to 10,000 and enter a predicted result.",
      );
    if (!rule.trim()) return tell("Build the rule first.");
    const code =
      source.trimEnd() +
      (/\n\s*run\s*$/m.test(source) ? "" : "\nrun") +
      "\ntrial " +
      values.join(",") +
      " = " +
      guess;
    if (code.length > 1000)
      return tell("Remove earlier trials before adding another.");
    change(code);
    predict("");
    tell("Prediction added. Run the challenge when your trials are ready.");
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
  const [expanded, expand] = useState(false);
  const all = m.cases ?? [];
  const examples: number[][] = expanded
    ? all.map(([r, y]) => [...keys.map((k) => r[k]), y])
    : m.input.examples;
  return (
    <div className="lesson-surface st-review">
      <strong>Test a decision</strong>
      <small>
        This is a local model of a specific behavior. Use the field names
        exactly as shown. Build the rule in the editor below or tap the keys to
        append terms. Each case supplies the field values. The last two columns
        compare the required number with your rule.
      </small>
      {all.length > 0 && (
        <button
          className="link"
          aria-expanded={expanded}
          onClick={() => expand(!expanded)}
        >
          {expanded
            ? "Collapse test cases"
            : "Show all " + all.length + " test cases"}
        </button>
      )}
      {examples.length > 0 && (
        <div
          style={{ overflowX: "auto", maxWidth: "100%" }}
          tabIndex={0}
          role="region"
          aria-label="Test cases"
        >
          <table
            style={{ width: "100%", textAlign: "left", fontSize: "0.85rem" }}
          >
            <caption>
              {expanded ? "All tests in run order" : "Example cases"}
            </caption>
            <thead>
              <tr>
                {["Case", ...keys, "Expected", "Yours"].map((k, j) => (
                  <th key={j} scope="col" style={{ padding: "4px" }}>
                    {k}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {examples.map((r, i) => (
                <tr key={i}>
                  {[expanded ? i + 1 : "Example", ...r, preview(r)].map(
                    (x, j) => (
                      <td key={j} style={{ padding: "4px" }}>
                        {x}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <details>
        <summary>How to write a rule and test it</summary>
        <code className="lesson-case">
          {"rule base + extra\nrun\ntrial 2,3 = 5\ntrial 2,4 = 6"}
        </code>
        <p>
          In this example the first input stays at 2. Only the second input
          changes. The number after = is your prediction. The trial rows use the
          same order as the fields. Replace the example names and numbers for
          your problem.
        </p>
        <code className="lesson-case">{"rule Open && count > 0\nrun"}</code>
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
      <details open={m.stage > 0}>
        <summary>Design a trial</summary>
        <small>
          Enter the inputs and predict the result before testing. Add each
          trial, then select Run challenge below. Edit or delete a trial
          directly in the editor.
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
                    set(values.with(i, e.currentTarget.value));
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
                    set(values.with(i, e.currentTarget.value));
                    tell("");
                  }}
                />
              )}
            </label>
          ))}
          <label>
            Prediction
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
      </details>
    </div>
  );
}
