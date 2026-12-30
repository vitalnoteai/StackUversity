import { useLayoutEffect, useRef, useState, type ComponentProps } from "react";
import type { Log } from "../course/engine";
import { earlierFile, previous } from "../course/python";
import { rootFile, validFolder } from "../course/python/folder";
import type { Files } from "../course/python/model";
import { scripts } from "../course/python/teaching";
import { Play } from "./lesson-player";
import { saveFolder } from "./python-download";

type Props = ComponentProps<typeof Play>;
type Change = {
  key: string;
  path: string;
  before?: string;
  after?: string;
  folder?: string;
};

function changedFiles({ node, log }: Props, older: Log) {
  const id = node.id,
    lesson = node.tests[0].python;
  const list: Change[] = [];
  const compare = (
    key: string,
    path: string,
    before?: string,
    after?: string,
    folder?: string,
  ) => {
    if (before !== after) list.push({ key, path, before, after, folder });
  };
  const practice = "draft.lab." + id;
  if (log[practice] !== older[practice]) {
    const demo = node.tests[0].demo;
    compare(
      practice,
      "Practice/" + rootFile,
      older[practice]?.value ?? demo,
      log[practice]?.value ?? demo,
    );
  }
  const extra = "draft.extra." + id;
  const demo = scripts[id]?.extra?.code;
  if (demo !== undefined && log[extra] !== older[extra]) {
    compare(
      extra,
      "Extra example/extra.py",
      older[extra]?.value ?? demo,
      log[extra]?.value ?? demo,
    );
  }
  const key = "draft.studio.folder." + id;
  const a = older[key]?.value ?? {},
    b = log[key]?.value ?? {};
  if (a !== b && validFolder(a) && validFolder(b)) {
    for (const f of new Set([...Object.keys(a), ...Object.keys(b)]))
      compare(key, "Practice/" + f, a[f], b[f], f);
  }
  const challenge = "draft.pass." + id;
  const main = lesson?.file ?? "challenge.py";
  if (log[challenge]?.value !== older[challenge]?.value) {
    const starter = lesson
      ? (previous(lesson, older) ??
        earlierFile(lesson, main, older) ??
        lesson.starter)
      : node.tests[0].primer!.starter;
    compare(
      challenge,
      "Challenge/" + main,
      older[challenge]?.value?.program ?? starter,
      log[challenge]?.value?.program ??
        log["pass." + id]?.value?.code ??
        starter,
    );
  }
  if (!lesson) return list;
  Object.entries(lesson.extras ?? {}).forEach(([file, initial], i) => {
    const k = "draft.files." + id + "-" + i;
    if (log[k] === older[k]) return;
    const start = earlierFile(lesson, file, older) ?? initial;
    compare(
      k,
      "Challenge/" + file,
      older[k]?.value ?? start,
      log[k]?.value ?? start,
    );
  });
  return list;
}

// Unmount the runner while comparing drafts. An old run must never write
// its output into a folder that has since changed on a different device.
function Compare({
  changes,
  props,
  resume,
}: {
  changes: Change[];
  props: Props;
  resume: () => void;
}) {
  const { log, save, node } = props;
  const [selected, select] = useState<string[]>([]);
  const [error, warn] = useState("");
  const completed = !!log["pass." + node.id];
  function download() {
    const files: Files = {};
    for (const { path, before, after } of changes) {
      if (before !== undefined) files["earlier/" + path] = before;
      if (after !== undefined) files["synced/" + path] = after;
    }
    return saveFolder(files, "copies-" + node.id);
  }
  function apply() {
    const pending: Record<string, unknown> = {};
    for (const row of changes) {
      if (!selected.includes(row.path)) continue;
      if (row.folder) {
        const next = (pending[row.key] ??= { ...log[row.key]?.value }) as Files;
        if (row.before === undefined) delete next[row.folder];
        else next[row.folder] = row.before;
      } else if (row.key.startsWith("draft.pass.")) {
        pending[row.key] = {
          ...log[row.key]?.value,
          position: 1,
          typed: "",
          program: row.before,
        };
      } else pending[row.key] = row.before;
    }
    const folder = pending["draft.studio.folder." + node.id];
    if (folder && !validFolder(folder))
      return warn(
        "Those files do not fit together. Check for duplicate names or more than ten files. You can save both copies first.",
      );
    for (const [key, value] of Object.entries(pending)) save(key, value);
    resume();
  }
  return (
    <main className="wrap subpage py-campus">
      <section className="panel padded py-own">
        <h2>Files changed on another device or tab</h2>
        <p>
          We paused this lesson so you can compare the copies. The synced files
          stay in place unless you choose an earlier copy and confirm.
        </p>
        {changes.map((row) => {
          const old = selected.includes(row.path);
          return (
            <details key={row.path} className="steps">
              <summary>
                {row.path} · {old ? "Earlier" : "Synced"}
              </summary>
              <strong>Earlier on this device</strong>
              <pre>
                {row.before === undefined
                  ? "File absent"
                  : row.before || "Empty file"}
              </pre>
              <strong>Synced copy</strong>
              <pre>
                {row.after === undefined
                  ? "File absent"
                  : row.after || "Empty file"}
              </pre>
              {completed && row.path.startsWith("Challenge/") ? (
                <p>
                  The other device finished this challenge. Your pass is saved.
                </p>
              ) : (
                <button
                  type="button"
                  className="secondary"
                  aria-pressed={old}
                  onClick={() => {
                    warn("");
                    select(
                      old
                        ? selected.filter((p) => p !== row.path)
                        : [...selected, row.path],
                    );
                  }}
                >
                  {old
                    ? "Choose synced copy"
                    : row.before === undefined
                      ? "Choose to remove this file"
                      : "Choose earlier copy"}
                </button>
              )}
            </details>
          );
        })}
        {error && <p role="alert">{error}</p>}
        <button type="button" className="secondary" onClick={download}>
          Save both versions as ZIP
        </button>
        <button type="button" className="primary" onClick={apply}>
          {selected.length ? "Confirm my file choices" : "Open synced files"}
        </button>
      </section>
    </main>
  );
}

export default function PythonSession(props: Props) {
  const { node, log, save, review } = props;
  const previousLog = useRef(log);
  const [held, hold] = useState<Log>();
  const tracked = !!scripts[node.id] && review === undefined;

  // Compare against our own last edits, including multiple saves from one
  // input action. Unrelated progress and navigation never interrupt typing.
  function write(key: string, value: unknown = true) {
    previousLog.current = { ...previousLog.current, [key]: { at: 0, value } };
    save(key, value);
  }
  useLayoutEffect(() => {
    const old = previousLog.current;
    previousLog.current = log;
    if (held && !changedFiles(props, held).length) hold(undefined);
    if (!tracked || old === log || held) return;
    if (changedFiles(props, old).length) {
      hold(old);
      window.scrollTo(0, 0);
    }
  }, [log, tracked, held]);
  if (held) {
    const rows = changedFiles(props, held);
    if (rows.length)
      return (
        <Compare
          key={rows.map((r) => log[r.key]?.at).join("-")}
          changes={rows}
          props={{ ...props, save: write }}
          resume={() => {
            hold(undefined);
            window.scrollTo(0, 0);
          }}
        />
      );
  }
  return (
    <Play
      {...props}
      script={review === undefined ? scripts[node.id] : undefined}
      save={tracked ? write : save}
    />
  );
}
