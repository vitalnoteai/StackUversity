import { useId, useLayoutEffect, useRef, useState } from "react";
import { ChevronRight, Code2, Eye } from "lucide-react";
import type { Primer } from "../course/basics";
import { path } from "../course/python";
import { fragments, type Script } from "../course/python/teaching";
import marks from "../course/python/teaching/marks.json";
import { CopyExample, Rich } from "./teaching";

// Select a row from the little language guide without tokenizing or modifying
// the program itself. Its source of truth is still the exact Primer fragments.
const marksIn = (text: string) => [
  /\bprint\b|[()"']/.test(text),
  /(^|[^=!><+\-])=(?!=)/.test(text),
  /==|!=|>=?|<=?/.test(text),
  /\+=|-=|=.+\+/.test(text),
  /\b(for|in)\b/.test(text),
  /(^|\n) +|:($|\n)/.test(text),
  /[\[\]{}]/.test(text),
  /\bdef\b/.test(text),
  /\breturn\b/.test(text),
  /\.\w|^\.$/.test(text),
  /\bimport\b/.test(text),
];

function MarkGuide({
  text,
  selected,
}: {
  text: string;
  selected: number | undefined;
}) {
  const [expand, all] = useState(false);
  const [row, show] = useState(selected);
  const available = marksIn(text);
  return (
    <section className="py-marks" aria-label="Read the marks in context">
      <div className="between">
        <strong>Read the marks</strong>
        <button
          className="py-option"
          type="button"
          aria-expanded={expand}
          onClick={() => all(!expand)}
        >
          {expand ? "This part" : "All marks"}
        </button>
      </div>
      <div className="py-pills">
        {marks.map(
          ([code], i) =>
            (expand || available[i] || row === i) && (
              <button
                key={i}
                type="button"
                aria-pressed={row === i}
                onClick={() => show(row === i ? undefined : i)}
              >
                <code>
                  {
                    [
                      "print(…)",
                      "=",
                      "==",
                      "+ 1",
                      "for … in",
                      "Spaces",
                      "[ ]",
                      "def",
                      "return",
                      ".method()",
                      "import",
                    ][i]
                  }
                </code>
              </button>
            ),
        )}
      </div>
      {row !== undefined && (
        <div className="py-note" aria-live="polite">
          <code>{marks[row][0]}</code>
          <span>{marks[row][1]}</span>
        </div>
      )}
    </section>
  );
}

function WordGuide({ names }: { names: Script["names"] }) {
  return (
    <details className="steps">
      <summary>Who chose these names?</summary>
      <dl className="py-terms">
        {(
          [
            ["python", "Python defines these words and built-ins."],
            [
              "chosen",
              "The writer chose these names in this example. Keep their uses together if you rename them.",
            ],
            [
              "library",
              "These names come from the modules the example imports.",
            ],
            [
              "provided",
              "In the challenge the lab supplies these names. Use them as written. The lab can change their values.",
            ],
          ] as const
        ).map(([key, desc]) =>
          names[key]?.length ? (
            <div key={key}>
              <dt>{desc}</dt>
              <dd>
                {names[key]!.map((name) => (
                  <code key={name}>{name}</code>
                ))}
              </dd>
            </div>
          ) : null,
        )}
      </dl>
      <p>
        If you rename a word here, which other lines need to change with it?
      </p>
    </details>
  );
}

function EarlierSkills({ script }: { script: Script }) {
  const [open, setOpen] = useState<number>();
  if (!script.review.length)
    return <small>Start here. No prior Python required.</small>;
  const n = open && path[open - 1];
  const b = n && n.tests[0].primer;
  return (
    <div className="py-review">
      <div className="py-pills" aria-label="Review earlier skills">
        <small>Review</small>
        {script.review.map((i) => (
          <button
            key={i}
            type="button"
            aria-expanded={open === i}
            aria-label={"Review lesson " + i + " · " + path[i - 1].title}
            onClick={() => setOpen(i === open ? undefined : i)}
          >
            {i}
          </button>
        ))}
      </div>
      {b && n && (
        <div
          className="py-note"
          role="region"
          aria-label={"Lesson " + open + " recap"}
        >
          <b>
            {open} · {b.title}
          </b>
          <span>
            <Rich s={b.idea} />
          </span>
          <pre>{n.tests[0].demo}</pre>
          <span>
            <Rich s={b.why} />
          </span>
          <button
            type="button"
            className="link"
            onClick={() => setOpen(undefined)}
          >
            Close review
          </button>
        </div>
      )}
    </div>
  );
}

// Inline labels keep the exact line breaks, punctuation and spaces. Their
// corresponding buttons provide full-size targets even for a lone quote.
function CodeReader({ b, initial }: { b: Primer; initial?: number }) {
  const [active, pick] = useState(initial ?? 0);
  const base = useId();
  const sample = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (initial === undefined) return;
    const el = sample.current?.querySelector<HTMLElement>(
      '[data-selected="true"]',
    );
    sample.current?.focus({ preventScroll: true });
    el?.scrollIntoView?.({ block: "center" });
  }, [initial]);
  const [showSpaces, spaces] = useState(false);
  const [symbol, select] = useState<number>();
  const parts = fragments(b);
  const atom = parts[active];
  const choose = (i: number, mark?: number) => {
    pick(i);
    const tiny = parts[i].value;
    const detected = tiny.trim().length <= 2 ? marksIn(tiny).indexOf(true) : -1;
    select(mark ?? (detected >= 0 ? detected : undefined));
  };
  const related = marksIn(atom.value).some(Boolean);
  return (
    <div className="anatomy py-read">
      <div className="between">
        <strong>Worked example</strong>
        <div className="py-read-actions">
          <CopyExample text={parts.map((p) => p.value).join("")} />
          <button
            type="button"
            className="py-option"
            aria-pressed={showSpaces}
            onClick={() => spaces(!showSpaces)}
          >
            {showSpaces ? "Hide" : "Show"} spaces
          </button>
        </div>
      </div>
      <pre className="anatomy-line">
        <code
          ref={sample}
          tabIndex={0}
          role="group"
          aria-label="Worked example. Use the left and right arrow keys to move between parts or Tab to their buttons."
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              choose(
                (active + (e.key === "ArrowRight" ? 1 : -1) + parts.length) %
                  parts.length,
              );
            }
          }}
        >
          {parts.map(({ value }, i) => (
            <label
              className="py-span"
              key={i}
              data-selected={active === i}
              htmlFor={base + "-control-" + i}
              id={base + "-source-" + i}
              onClick={(e) => {
                // A symbol can additionally open its matching language guide.
                e.preventDefault();
                // Text selection for copying should not change the active part.
                if (e.detail && window.getSelection()?.toString()) return;
                const s = (e.target as HTMLElement).dataset.row;
                choose(i, s === undefined ? undefined : Number(s));
              }}
            >
              {value
                .split(
                  /(==|!=|>=|<=|\+=|-=|\b(?:print|for|in|def|return|import)\b|[()[\]{}.=<>]|^ +)/gm,
                )
                .map((word, j) => {
                  const row = j % 2 ? marksIn(word).indexOf(true) : -1;
                  return (
                    <span key={j} data-row={row >= 0 ? row : undefined}>
                      {showSpaces
                        ? word.replaceAll(" ", "·").replaceAll("\n", "↵\n")
                        : word}
                    </span>
                  );
                })}
            </label>
          ))}
        </code>
      </pre>
      <small>
        {(showSpaces ||
          parts.some((p) => p.value.length <= 3 && /\s/.test(p.value))) &&
          "Each · in code marks a space. ↵ marks Enter. "}
        Tap the code or choose a part below. Run it in Practice to see the
        output.
      </small>
      <div
        role="group"
        className="grammar-tabs"
        aria-label="Parts of this example"
      >
        {parts.map(({ title, label, value }, i) => {
          const short =
            value.length <= 3
              ? value.replaceAll(" ", "·").replaceAll("\n", "↵")
              : undefined;
          const visible = i + 1 + " · " + title + (short ? " " + short : "");
          return (
            <button
              type="button"
              key={i}
              id={base + "-control-" + i}
              aria-pressed={active === i}
              aria-label={visible + " · " + label}
              aria-describedby={base + "-source-" + i}
              aria-controls={base + "-explanation"}
              onClick={() => choose(i)}
            >
              {i + 1} · {title}
              {short && (
                <>
                  {" "}
                  <code>{short}</code>
                </>
              )}
            </button>
          );
        })}
      </div>
      <div className="py-note">
        <div className="between">
          <small>{atom.label}</small>
          <button
            type="button"
            className="py-option"
            onClick={() => choose((active + 1) % parts.length)}
          >
            {active === parts.length - 1 ? "Start over" : "Next part"}{" "}
            <ChevronRight size={15} />
          </button>
        </div>
        <div id={base + "-explanation"} aria-live="polite" aria-atomic="true">
          <b>{atom.title}</b>
          <p>{atom.meaning}</p>
        </div>
      </div>
      <MarkGuide
        key={active + "-" + symbol}
        text={atom.value}
        selected={related ? symbol : undefined}
      />
    </div>
  );
}

export function ReadPython({
  b,
  script,
  go,
  initial,
}: {
  b: Primer;
  script: Script;
  go: (part: number) => void;
  initial?: number;
}) {
  return (
    <div className="split workbook basics py-script py-learn">
      <section className="card learn">
        <div className="tag">
          <Code2 />
          {script.number} · {script.topic}
        </div>
        <h2>{b.goal}</h2>
        <p>
          <Rich s={b.idea} />
        </p>
        <EarlierSkills script={script} />
        <h3>When to use it</h3>
        <p>
          <Rich s={script.when} />
        </p>
        <div className="py-note py-before">
          <div className="tag">{script.before[0]}</div>
          <p>
            <Rich s={script.before[1]} />
          </p>
        </div>
        <a className="link" href="#everyday">
          See it in everyday life
        </a>
      </section>
      <section className="card learn">
        <CodeReader b={b} initial={initial} />
        <WordGuide names={script.names} />
        <div id="everyday" className="callout clinical" tabIndex={-1}>
          <div className="tag">
            <Eye />
            In everyday life
          </div>
          <p>{b.er}</p>
        </div>
        <button type="button" className="primary advance" onClick={() => go(1)}>
          Open the practice editor
        </button>
      </section>
    </div>
  );
}
