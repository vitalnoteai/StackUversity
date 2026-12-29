import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import type { Lab } from "../course/engine";
import { Editor } from "./editor";

export function Rich({ s }: { s: string }) {
  return (
    <>
      {s
        .split(String.fromCharCode(96))
        .map((a, i) => (i % 2 ? <code key={i}>{a}</code> : a))}
    </>
  );
}

type Example = {
  demo: string;
  teaching?: { steps: string[]; output?: string };
  runnable?: boolean;
};

export function OriginalOutput({ l }: { l: Example }) {
  const output = l.teaching?.output;
  if (!output) return null;
  return (
    <div className="py-output">
      <small>{l.runnable ? "Original output" : "What to expect"}</small>
      <pre>{output}</pre>
    </div>
  );
}

const python: Record<string, string> = {
  print:
    "This calls Python’s display function. Look inside the parentheses to see what it receives.",
  "(": "The opening parenthesis starts the list of values passed to print.",
  ")": "The closing parenthesis ends this call. It stays out of the displayed message.",
  def: "A function definition gives a block of instructions a name. Find where the function is called.",
  return:
    "This ends the current function call and sends a value back to its caller.",
  import: "This makes code from another module available to the program.",
  if: "The condition following this word determines whether the indented block runs.",
  for: "Follow the loop variable. Which value does it take on each pass?",
  assert:
    "Python checks the condition here. A false condition raises an AssertionError.",
  len: "This function counts the items in the value it receives.",
  range: "The stop value is excluded. Which number will the loop reach last?",
};

// Match literal terms to the author's discussion. The number and order of
// teaching notes don't necessarily correspond to the lines of the example.
function inspect(l: Example) {
  const source = l.demo;
  const simple =
    l.runnable && /^print\((?:"[^"\\]*"|'[^'\\]*')\)$/.test(source);
  const pieces = simple
    ? ["print", "(", source.slice(6, -1), ")"]
    : source.split(
        /("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|[A-Za-z_]\w*|\d+(?:\.\d+)?)/g,
      );
  const tokens = [...new Set(pieces.filter((s, i) => simple || i % 2 === 1))];
  const candidates = tokens.map((token) => {
    const quoted = /^['"]/.test(token);
    const label =
      simple && quoted
        ? "Message"
        : token.length > 22
          ? token.slice(0, 20) + "…"
          : token;
    const tokenName = quoted ? token.slice(1, -1) : token;
    const notes = l.teaching?.steps ?? [];
    const word = tokenName.toLowerCase();
    const note =
      tokenName &&
      (notes.find((s) =>
        s.split("`").some((code, i) => i % 2 && code === tokenName),
      ) ||
        (word.length >= 3 &&
          notes.find((s) =>
            s
              .toLowerCase()
              .split(/[^a-z0-9_]+/)
              .includes(word),
          )));
    const syntax =
      l.runnable && Object.hasOwn(python, token) ? python[token] : undefined;
    const uses = pieces.filter((s) => s === token).length;
    const line = pieces
      .slice(0, pieces.indexOf(token))
      .join("")
      .split("\n").length;
    const tip =
      simple && quoted
        ? "The quotes mark the edges of the message. The characters between them, including the spaces, appear on screen."
        : note ||
          syntax ||
          (quoted
            ? "Compare the text inside these quotes with the surrounding instructions. What would change if you replaced that text?"
            : uses > 1
              ? "This appears " +
                uses +
                " times. Follow the highlighted occurrences and consider what would happen if you changed only one."
              : /^\d/.test(token)
                ? "This is a number in the example. How would changing its value affect the result?"
                : "Find this term on line " +
                  line +
                  ". What does the rest of that line tell you about its role?");
    return {
      token,
      label,
      tip,
      score: note || syntax ? 3 : uses > 1 ? 2 : quoted ? 1 : 0,
    };
  });
  const selected = simple
    ? candidates
    : candidates
        .sort((a, b) => b.score - a.score)
        .slice(0, 6)
        .sort((a, b) => pieces.indexOf(a.token) - pieces.indexOf(b.token));
  return { pieces, selected };
}

export function ExampleInspector({ l }: { l: Example }) {
  const { pieces, selected } = useMemo(() => inspect(l), [l]);
  const [index, pick] = useState(() =>
    Math.max(
      0,
      selected.findIndex((p) => p.score > 0),
    ),
  );
  const [spaces, toggle] = useState(false);
  const active = selected[index] ?? selected[0];
  return (
    <div className="anatomy">
      <div className="between">
        <strong>Read the example</strong>
        <button
          className="py-option"
          aria-pressed={spaces}
          onClick={() => toggle(!spaces)}
        >
          {spaces ? "Hide" : "Show"} spaces
        </button>
      </div>
      <pre className="anatomy-line">
        <code>
          {pieces.map((s, i) => {
            const j = selected.findIndex(({ token }) => token === s);
            const text = (spaces ? s.replaceAll(" ", "·") : s).replaceAll(
              "\n",
              "↵\n",
            );
            return j < 0 ? (
              text
            ) : (
              <span key={i} data-active={index === j} onClick={() => pick(j)}>
                {text}
              </span>
            );
          })}
        </code>
      </pre>
      <small>
        {spaces && "Each · marks a space. "}Choose a part to see its role.
      </small>
      <div
        className="grammar-tabs"
        role="group"
        aria-label="Parts of this example"
      >
        {selected.map(({ token, label }, i) => (
          <button
            type="button"
            key={token}
            title={token}
            aria-pressed={index === i}
            onClick={() => pick(i)}
          >
            {label}
          </button>
        ))}
      </div>
      {active && (
        <div className="py-note" aria-live="polite">
          <div className="between">
            <b>{active.label}</b>
            {selected.length > 1 && (
              <button
                className="py-option"
                onClick={() => pick((index + 1) % selected.length)}
              >
                {index === selected.length - 1 ? "Start over" : "Next part"}{" "}
                <ChevronRight size={15} />
              </button>
            )}
          </div>
          <span>
            <Rich s={active.tip} />
          </span>
        </div>
      )}
      <OriginalOutput l={l} />
    </div>
  );
}

export function Comparison({ l }: { l: Lab }) {
  const t = l.teaching!;
  const device = l.title === "Open Python on your device";
  const [other, show] = useState(!device);
  return (
    <>
      <h3>
        {device ? "Where does the command run?" : "Compare the situations"}
      </h3>
      <div className="py-switch" role="group" aria-label="Compare examples">
        <button aria-pressed={!other} onClick={() => show(false)}>
          {device ? "In the browser" : "Original"}
        </button>
        <button aria-pressed={other} onClick={() => show(true)}>
          {device ? "In PowerShell" : "What if?"}
        </button>
      </div>
      <div aria-live="polite">
        {other ? (
          <>
            {device && <pre className="py-pair">python --version</pre>}
            <p>
              <Rich s={device ? t.steps[0] : t.question} />
            </p>
            {!device && (
              <details className="steps">
                <summary>See the reasoning</summary>
                <p>
                  <Rich s={t.explanation} />
                </p>
              </details>
            )}
          </>
        ) : (
          <>
            <pre className="py-pair">{l.demo}</pre>
            <OriginalOutput l={l} />
            <p>
              <Rich s={device ? t.steps[2] : t.steps[0]} />
            </p>
          </>
        )}
      </div>
    </>
  );
}

// For examples requiring another tool, let learners change the source and
// inspect the difference without pretending the external tool ran here.
export function PracticePad({
  original,
  value,
  write,
}: {
  original: string;
  value: string;
  write: (v: string) => void;
}) {
  const [compare, show] = useState(false);
  const before = original.split("\n"),
    after = value.split("\n");
  const i = Array.from(
    { length: Math.max(before.length, after.length) },
    (_, i) => i,
  ).find((i) => before[i] !== after[i]);
  return (
    <>
      <Editor
        label="Your practice copy"
        language="plain"
        rows={Math.min(14, Math.max(4, after.length + 1))}
        value={value}
        write={write}
        spellCheck={false}
        maxLength={4000}
      />
      <button
        className="secondary"
        aria-pressed={compare}
        onClick={() => show(!compare)}
      >
        {compare ? "Hide comparison" : "Compare with original"}
      </button>
      {compare && (
        <div className="py-note" aria-live="polite">
          {i === undefined ? (
            "Your copy matches the original. Change one value or word to see the difference."
          ) : (
            <>
              <b>First change on line {i + 1}</b>
              <div className="py-output">
                <small>Original</small>
                <pre>{before[i] ?? "(no line)"}</pre>
                <small>Your version</small>
                <pre>{after[i] ?? "(no line)"}</pre>
              </div>
              <span>
                What would this change do? Check your reasoning against the
                example notes.
              </span>
            </>
          )}
        </div>
      )}
      <details className="steps">
        <summary>Original example</summary>
        <pre className="py-pair">{original}</pre>
        {original !== value && (
          <button className="secondary" onClick={() => write(original)}>
            Restore original
          </button>
        )}
      </details>
    </>
  );
}
