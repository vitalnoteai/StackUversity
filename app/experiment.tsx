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
  const rule = (m.normalize?.(source) ?? source)
    .split("\n")[0]
    .replace(/^rule\s*/, "");
  const update = (next: string) => change(next);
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
  const examples: number[][] = m.input.examples;
  return (
    <div className="lesson-surface st-review">
      <strong>Input and rule preview</strong>
      <small>
        Enter an expression in the editor or tap the field names to build one.
        The last column previews your result.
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
        <code className="lesson-case">{"base + extra"}</code>
        <p>
          Replace these example field names with the ones in the table. Your
          expression runs when you select Run challenge.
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
    </div>
  );
}
