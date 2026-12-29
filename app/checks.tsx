import { python } from "../course/journey/cases";
import type { Spec } from "../course/grader";
import type { ReactNode } from "react";

export function Requirements({
  supplied,
  write,
}: {
  supplied: ReactNode;
  write: ReactNode;
}) {
  return (
    <div className="check-instruction">
      <b>What’s supplied</b>
      <div>{supplied}</div>
      <b>What to write</b>
      <div>{write}</div>
    </div>
  );
}
type Pair = readonly unknown[];
const wrap = {
  display: "block",
  whiteSpace: "pre-wrap",
  overflowWrap: "anywhere",
  maxWidth: "100%",
} as const;
export function Cases({
  rows,
  label = "Test cases",
  input = "Supplied input",
  target = "Expected result",
  showResult = true,
  format = (v) => (typeof v === "string" ? v : JSON.stringify(v)),
  renderInput,
  open = rows.length <= 3,
}: {
  rows: readonly Pair[];
  label?: string;
  input?: string;
  target?: string;
  showResult?: boolean;
  format?: (v: any) => string;
  renderInput?: (v: any, i: number) => string;
  open?: boolean;
}) {
  if (!rows.length) return null;
  const list = rows.map(([x, y], i) => (
    <div
      className="st-sample"
      data-test-case={i + 1}
      key={i}
      style={{ marginBlock: "8px" }}
    >
      <small>
        Case {i + 1} of {rows.length} · {input}
      </small>
      <code style={wrap}>{renderInput ? renderInput(x, i) : format(x)}</code>
      {showResult && (
        <>
          <small>{target}</small>
          <code style={wrap}>{format(y) || "(empty)"}</code>
        </>
      )}
    </div>
  ));
  return open ? (
    <div>{list}</div>
  ) : (
    <details className="steps">
      <summary>
        {label} · {rows.length} · Show all inputs
        {showResult ? " and results" : ""}
      </summary>
      {list}
    </details>
  );
}
export function PythonChecks({
  spec,
  write,
}: {
  spec: Spec;
  write?: ReactNode;
}) {
  const warm = spec.mode === "warm",
    test = spec.mode === "test";
  const fields = warm
    ? [...new Set(spec.tests.flatMap(([x]) => Object.keys(x)))]
    : [];
  const names = fields.filter((x) => x !== "file_contents");
  return (
    <>
      {write ? (
        <p>{write}</p>
      ) : (
        <Requirements
          supplied={
            warm ? (
              fields.length ? (
                <>
                  {names.length > 0 && (
                    <>
                      The lab sets <code>{names.join(", ")}</code> before the
                      run. You can also read the values with{" "}
                      <code>input()</code>, one per line, in the order
                      shown.{" "}
                    </>
                  )}
                  {fields.includes("file_contents") && (
                    <>
                      The lab creates <code>roster.txt</code> with the contents
                      shown below for each case.
                    </>
                  )}
                </>
              ) : (
                "Use the message or values in the task and the editor."
              )
            ) : test ? (
              <>
                The input is <code>x</code>. During practice,{" "}
                <code>candidate</code> runs{" "}
                {spec.saved ? "your saved solution" : "the faulty version"}.
                When you submit, it runs the correct version.
              </>
            ) : (
              "The input is available as x or as one line from input(). You can write a script or define solve(x)."
            )
          }
          write={
            test
              ? "Print the result or return it from solve(x). You can also use an assertion that accepts the correct result and catches the defect."
              : warm
                ? "Print the required output."
                : "Print the result or return it from solve(x)."
          }
        />
      )}
      <Cases
        rows={spec.tests}
        showResult={false}
        input={
          write ? "What’s supplied" : warm ? "Supplied by the lab" : "Call"
        }
        renderInput={(v) =>
          warm
            ? Object.entries(v)
                .map(
                  ([k, x]) =>
                    (k === "file_contents" ? "roster.txt" : k) +
                    " = " +
                    python(x),
                )
                .join("\n") ||
              (write
                ? "The starter below contains the input."
                : "Use the task and editor contents.")
            : (test ? "candidate" : "solve") + "(" + python(v) + ")"
        }
      />
      {warm && !write && (
        <small>
          Any Python code that prints the required result passes. The suggested
          method is optional.
        </small>
      )}
      {spec.regression && (
        <Cases
          rows={spec.regression.tests}
          showResult={false}
          label="Inputs for your saved assertions"
          input="Saved test may call"
          target="Expected return"
          format={python}
          renderInput={(v) => "candidate(" + python(v) + ")"}
          open={false}
        />
      )}
    </>
  );
}
