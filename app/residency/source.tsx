import { teacherHint } from "../teacher";
import { useState, useEffect, useMemo, useRef } from "react";
import { strFromU8, gunzipSync } from "fflate";
import { FileCode2, Check } from "lucide-react";
import { traces } from "../../course/residency/traces";
import stats from "../../course/source-stats.json";
import {
  Note,
  Lesson,
  Refs,
  Tutor,
  Choice,
  Confirm,
  type Props,
} from "./shared";
type Index = [string, number, number, number, string];
async function packed(file: string) {
  const res = await fetch("/reading/" + file + ".pack");
  if (!res.ok) throw Error();
  const bytes = new Uint8Array(await res.arrayBuffer());
  return JSON.parse(strFromU8(bytes[0] === 31 ? gunzipSync(bytes) : bytes));
}
let cache: Index[] | undefined;
export function Reader({ work, draft: d, update: u, finish }: Props) {
  const t = traces[work.i],
    [index, set] = useState<Index[]>(cache || []),
    [file, open] = useState(t.a[0]),
    [q, search] = useState(""),
    [lines, load] = useState<string[]>([]),
    [err, warn] = useState(""),
    [line, go] = useState(1),
    [find, needle] = useState(""),
    [attempt, retry] = useState(0),
    [feedback, show] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let active = true;
    warn("");
    if (!cache)
      packed("manifest")
        .then((x) => {
          cache = x;
          if (active) set(x);
        })
        .catch(() => warn("The source index could not load."));
    return () => {
      active = false;
    };
  }, [attempt]);
  useEffect(() => {
    if (!index.length) return;
    let active = true;
    const row = index.find((r) => r[0] === file);
    load([]);
    warn("");
    go(1);
    needle("");
    if (row)
      packed("part-" + row[1])
        .then((x) => {
          if (active) load(x[row[2]].split("\n").slice(0, row[3]));
        })
        .catch(() => warn("Could not load this source page."));
    return () => {
      active = false;
    };
  }, [file, index, attempt]);
  const hits = useMemo(
    () =>
      find.trim()
        ? lines.flatMap((l, i) =>
            l.toLowerCase().includes(find.trim().toLowerCase()) ? [i + 1] : [],
          )
        : [],
    [find, lines],
  );
  useEffect(() => {
    if (box.current) box.current.scrollTop = 0;
  }, [line, file]);
  const files = q
    ? index
        .filter(([path, , , , symbols]) =>
          (path + " " + symbols).toLowerCase().includes(q.toLowerCase()),
        )
        .slice(0, 16)
    : [];
  const pick = (path: string) => {
    open(path);
    search("");
  };
  const citations = d.citations || {};
  const pins = [t.a, t.b];
  const step = (direction: number) => {
    if (!hits.length) return;
    go(
      direction === 1
        ? (hits.find((v) => v > line) ?? hits[0])
        : (hits
            .slice()
            .reverse()
            .find((v) => v < line) ?? hits.at(-1)!),
    );
  };
  function remind(detail: string) {
    show(detail);
    teacherHint(
      "Compare the claim with the lines where the decision is made.",
      detail,
    );
  }
  const check = () => {
    const bad = pins.filter(([p, n]) => citations[p] !== n);
    if (bad.length)
      return remind(
        bad
          .map(
            ([p, n, why]) =>
              p +
              " · expected line " +
              n +
              ", selected " +
              (citations[p] ?? "none") +
              ". " +
              why,
          )
          .join(" "),
      );
    if (d.answer !== t.claim)
      return remind(
        "Your claim was " +
          d.answer +
          ". The selected source lines establish " +
          t.claim +
          ".",
      );
    finish({
      answer: d.answer,
      note: d.note,
      citations,
      version: stats.version,
    });
  };
  return (
    <>
      <Lesson why={t.why} er={t.analogy} />
      <h3>Investigation</h3>
      <p>{t.prompt}</p>
      <div className="wr-box">
        <b>PyTorch {stats.version} · source reader</b>
        <p>
          Inspect {stats.files.toLocaleString("en-US")} Python files and
          headers, including generated code. Search the files or open a lead
          below. Find the exact statement in each file and select its line
          number.
        </p>
        <label className="wr-field">
          Search paths and top-level Python symbols
          <input
            value={q}
            onChange={(e) => search(e.target.value)}
            placeholder="Try Linear or distributed.py"
          />
        </label>
        {q && (
          <div className="wr-files">
            {files.map(([path]) => (
              <button key={path} onClick={() => pick(path)}>
                {path}
              </button>
            ))}
            {!files.length && "No matches"}
          </div>
        )}
        <div className="wr-row">
          {pins.map(([p]) => (
            <button
              key={p}
              className="secondary"
              aria-pressed={file === p}
              onClick={() => pick(p)}
            >
              <FileCode2 size={16} />
              {p.split("/").at(-1)} {citations[p] && "· " + citations[p]}
            </button>
          ))}
        </div>
        <code>{file}</code>
        {err ? (
          <button className="link" onClick={() => retry(attempt + 1)}>
            {err} Retry
          </button>
        ) : !lines.length ? (
          <p role="status">Opening source…</p>
        ) : (
          <>
            <div className="wr-find">
              <input
                aria-label="Find in file"
                placeholder="Find in file"
                value={find}
                onChange={(e) => needle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") step(1);
                }}
              />
              <small>{hits.length} hits</small>
              <button
                className="secondary"
                aria-label="Previous match"
                onClick={() => step(-1)}
              >
                Prev
              </button>
              <button
                className="secondary"
                aria-label="Next match"
                onClick={() => step(1)}
              >
                Next
              </button>
            </div>
            <div className="wr-code" ref={box}>
              {lines
                .slice(Math.max(0, line - 5), Math.max(0, line - 5) + 30)
                .map((l, i) => {
                  const number = Math.max(0, line - 5) + 1 + i,
                    active = citations[file] === number;
                  return (
                    <button
                      key={number}
                      aria-pressed={active}
                      className={hits.includes(number) ? "hit" : ""}
                      onClick={() => {
                        if (!pins.some(([p]) => p === file))
                          return remind(
                            "Attach a line from each of the two lead files.",
                          );
                        show("");
                        u({ citations: { ...citations, [file]: number } });
                      }}
                    >
                      <b>
                        {active && <Check size={11} />}
                        {number}
                      </b>
                      {l || " "}
                    </button>
                  );
                })}
            </div>
            <div className="wr-row">
              <button
                className="secondary"
                onClick={() => go(Math.max(1, line - 24))}
              >
                Back 24
              </button>
              <label>
                Line{" "}
                <input
                  className="wr-number"
                  aria-label="Line number"
                  type="number"
                  value={line}
                  min={1}
                  max={lines.length}
                  onChange={(e) =>
                    go(Math.min(lines.length, Math.max(1, +e.target.value)))
                  }
                />{" "}
                / {lines.length}
              </label>
              <button
                className="secondary"
                onClick={() => go(Math.min(lines.length, line + 24))}
              >
                Next 24
              </button>
            </div>
          </>
        )}
      </div>
      <details>
        <summary>Supplied source files · {pins.length} citation checks</summary>
        {pins.map(([path, , why]) => (
          <p key={path}>
            {path} · {why}
          </p>
        ))}
        <p>
          Choose one source line per file and the claim those lines support.
        </p>
      </details>
      <h3>Which claim can you defend?</h3>
      <Choice
        items={[t.claim, ...t.alternatives]}
        seed={work.i}
        selected={d.answer}
        onSelect={(answer) => u({ answer })}
      />
      <Note
        min={0}
        label="Propose a change and one test that could disprove your interpretation."
        v={d.note}
        change={(note) => u({ note })}
      />
      <Confirm
        label="Check citations & claim"
        yes={pins.every(([p]) => citations[p]) && !!d.answer}
        submit={check}
      />
      {feedback && (
        <p role="status" className="wr-alert">
          {feedback}
        </p>
      )}
      <Tutor
        ask="Which file owns the decision and which one forwards it?"
        hint={t.a[2] + " " + t.b[2]}
      />
      <Refs
        list={[
          "https://github.com/pytorch/pytorch/tree/3136e671b6655d0fc6b0ac390914ce030fdb473c/torch",
          "/reading/NOTICES.txt",
          "https://docs.pytorch.org/docs/stable/",
        ]}
      />
    </>
  );
}
