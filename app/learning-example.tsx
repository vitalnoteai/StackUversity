import { useEffect, useMemo, useState, useRef } from "react";
import { ChevronRight } from "lucide-react";
import type { Lab } from "../course/engine";
import { Editor } from "./editor";
import { execute } from "./lab";
import { terminalLesson } from "../course/playground";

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
  while:
    "The body repeats while this condition stays true. Find the update that stops it.",
  set: "Each distinct value appears once in the resulting set.",
  not: "This reverses the truth value of the expression that follows.",
  True: "This Boolean value marks a condition that holds.",
  False: "This Boolean value marks a condition that does not hold.",
  sum: "This adds values from an iterable, in order.",
  class: "A class groups the behavior and data of the objects created from it.",
  with: "Enter a context. A file opened here is closed when the indented block ends.",
  except: "Match an exception from the preceding try block and handle it here.",
  sorted: "Build a new sorted list. Ties retain their original order.",
  zip: "Pair corresponding entries. By default, stop at the shortest input.",
  lambda:
    "Define a small function in place. The expression after the colon supplies its result.",
  abs: "Return the distance from zero, ignoring the sign.",
  max: "Select the greatest value or use a key function to compare items.",
  __init__: "Initialize a new instance with its starting attributes.",
};
const tools: Record<string, string> = {
  mkdir: "Create a directory. This alone does not change the current folder.",
  cd: "Make the supplied directory your current working directory.",
  pwd: "Print the current directory’s full path.",
  cat: "Read the file and write its contents to standard output.",
  chmod: "Change the access permissions for a file.",
  git: "Git reads the subcommand that follows and acts on the current repository.",
  SELECT: "Choose the expressions to include in each result row.",
  WHERE: "Keep rows that satisfy the condition.",
  FROM: "Identify the source relation or base image for the instruction.",
  JOIN: "Combine rows from two tables using a matching condition.",
  INSERT: "Add rows to a table.",
  UPDATE: "Change existing rows. Check which ones the filter selects.",
  COMMIT: "Make the changes in the current transaction permanent.",
  BEGIN:
    "Open a transaction so changes can be committed or rolled back together.",
  GET: "Request a representation of the named resource.",
  Host: "Name the HTTP server that should handle this request.",
  PUT: "Supply a replacement representation for the resource at this path.",
  const: "Introduce a binding that cannot be reassigned.",
  await: "Pause this async operation until the promise settles.",
  querySelector: "Find the first element that matches this selector.",
  useState:
    "Keep a component value across renders and provide a function for updating it.",
  main: "Identify the main content of the page or the entry point of a C program.",
  label:
    "Give a form control an accessible name through the matching for and id values.",
  color: "Choose the text color. A competing declaration may take precedence.",
  printf: "The format string tells C how to display the following values.",
  int: "Declare an integer value.",
  backward:
    "Propagate derivatives from this result to earlier tracked quantities.",
  fit: "Learn model parameters from the supplied training examples.",
  id: "This identifier distinguishes an item from the other items around it.",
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
    const glossary = l.runnable ? python : tools;
    const syntax = Object.hasOwn(glossary, token) ? glossary[token] : undefined;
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

function PromptComparison() {
  const [shell, choose] = useState(true);
  const [flag, change] = useState("--version");
  return (
    <>
      <h3>Which program is listening?</h3>
      <p>
        At <code>PS&gt;</code>, PowerShell reads commands. The Python launcher
        accepts <code>--version</code> or <code>-V</code> with a capital V. Both
        report the version and leave you in the shell.
      </p>
      <p>
        Launch <code>py</code> alone to enter the Python REPL. At{" "}
        <code>&gt;&gt;&gt;</code> Python reads an expression, evaluates it,
        prints its value and waits for another line. Use <code>quit()</code> or{" "}
        <code>exit()</code> to return to the shell.
      </p>
      <div role="group" aria-label="Compare prompts" className="py-switch">
        <button aria-pressed={shell} onClick={() => choose(true)}>
          PS&gt; PowerShell
        </button>
        <button aria-pressed={!shell} onClick={() => choose(false)}>
          &gt;&gt;&gt; Python
        </button>
      </div>
      {shell && (
        <div role="group" className="grammar-tabs" aria-label="Version flags">
          {["--version", "-V"].map((f) => (
            <button key={f} aria-pressed={flag === f} onClick={() => change(f)}>
              {f}
            </button>
          ))}
        </div>
      )}
      <div className="py-output" aria-live="polite">
        <small>
          {shell
            ? "Example shell response · your version may differ"
            : "Interactive session"}
        </small>
        <pre>
          {shell
            ? "PS> py " + flag + "\nPython 3.13.1\nPS>"
            : "PS> py\n>>> 7 + 8\n15\n>>> quit()\nPS>"}
        </pre>
      </div>
      <small>
        Enter the commands only. The terminal supplies the prompts. On macOS or
        Linux, use python3 as the launcher.
      </small>
    </>
  );
}
export function RunExample({ l }: { l: Lab }) {
  const [out, show] = useState("");
  const [busy, wait] = useState(false);
  const stop = useRef<() => void>(() => {});
  useEffect(() => () => stop.current(), []);
  if (!l.runnable) return null;
  return (
    <>
      <button
        className="secondary"
        onClick={() => {
          if (busy) {
            stop.current();
            wait(false);
            show("Stopped.");
            return;
          }
          wait(true);
          stop.current = execute(
            "Python",
            l.demo,
            (text) => {
              show(text);
              wait(false);
            },
            show,
          );
        }}
      >
        {busy ? "Stop" : "Run this example"}
      </button>
      {out && (
        <div className="py-output" role="status">
          <small>{busy ? "Python" : "Your run"}</small>
          <pre>{out}</pre>
        </div>
      )}
    </>
  );
}
export function Comparison({ l }: { l: Lab }) {
  const t = l.teaching!;
  const [other, show] = useState(true);
  if (l.title === terminalLesson) return <PromptComparison />;
  return (
    <>
      <h3>Compare the situations</h3>
      <div className="py-switch" role="group" aria-label="Compare examples">
        <button aria-pressed={!other} onClick={() => show(false)}>
          Original
        </button>
        <button aria-pressed={other} onClick={() => show(true)}>
          What if?
        </button>
      </div>
      <div aria-live="polite">
        {other ? (
          <>
            <p>
              <Rich s={t.question} />
            </p>
            <details className="steps">
              <summary>See the reasoning</summary>
              <p>
                <Rich s={t.explanation} />
              </p>
            </details>
          </>
        ) : (
          <>
            <pre className="py-pair">{l.demo}</pre>
            <OriginalOutput l={l} />
            <p>
              <Rich s={t.steps[0]} />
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
