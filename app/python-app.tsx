import { useEffect, useRef, useState } from "react";
import { FileDown, Play, Undo2 } from "lucide-react";
import type { Log } from "../course/engine";
import { path, submittedFiles } from "../course/python";
import {
  appRecordKey,
  launchApp,
  type AppData,
} from "../course/python/run-app";
import { getWheel } from "../course/python/wheel";
import { executePython } from "./python";
import { download } from "./download";

function readPlan(source: string) {
  try {
    const plan = JSON.parse(source);
    if (
      ["title", "purpose", "prompt"].every(
        (k) => typeof plan?.[k] === "string" && plan[k].trim(),
      )
    )
      return plan as Record<string, string>;
  } catch {}
}
export function MyApp({
  log,
  save,
}: {
  log: Log;
  save: (key: string, value: unknown) => void;
}) {
  const [entry, type] = useState("");
  const [notice, say] = useState("");
  const [busy, start] = useState(false);
  const [reset, confirm] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  const record: AppData | undefined = log[appRecordKey]?.value;
  const seen = useRef(record);
  const revision = useRef<number>(0);
  revision.current = log[appRecordKey]?.at ?? 0;

  function storeRecord(next: AppData) {
    seen.current = next;
    save(appRecordKey, next);
  }

  useEffect(() => {
    if (seen.current === record) return;
    seen.current = record;
    // Another device or tab changed the record. Retain any unsent entry,
    // but expire messages and reset confirmations tied to the older data.
    confirm(false);
    if (stop.current) {
      stop.current();
      stop.current = null;
      start(false);
      say("Another device changed this record. Check it and try again.");
    } else {
      say("");
    }
  }, [record]);
  useEffect(
    () => () => {
      stop.current?.();
    },
    [],
  );
  const release = [...path]
    .reverse()
    .find(
      (n) =>
        n.tests[0].python?.wheel?.module === "my_app" && log["pass." + n.id],
    );
  if (!release) return null;
  const plan = release.tests[0].python!.wheel!;
  const files = submittedFiles(release, log);
  const info = readPlan(files["plan.json"]);
  const wheel = getWheel(log, plan);
  if (!info || !wheel)
    return (
      <section className="panel padded">
        <h2>Your app</h2>
        <p>Sync the project files and release to use your app here.</p>
      </section>
    );
  const data = record ?? {};
  const current = typeof data.text === "string" ? data.text : undefined;
  const backup = typeof data.backup === "string" ? data.backup : undefined;
  const cancel = () => {
    stop.current?.();
    stop.current = null;
    start(false);
    say("Stopped. Your record is unchanged.");
  };
  function run(preview: boolean) {
    if (!wheel || stop.current) return;
    confirm(false);
    start(true);
    const revisionAtStart = revision.current;
    const failed = (s: string) => {
      stop.current = null;
      start(false);
      say(s + " Your last record is unchanged.");
    };
    stop.current = executePython(
      launchApp(plan, wheel, entry, current, preview),
      (out) => {
        let result;
        try {
          result = JSON.parse(out);
        } catch {
          return failed(out.slice(0, 260));
        }
        if (typeof result?.error === "string") return failed(result.error);
        if (
          typeof result?.reply !== "string" ||
          (!preview &&
            (typeof result.text !== "string" || result.text.length > 24000))
        )
          return failed("Check the app’s reply and saved data.");
        if (revision.current !== revisionAtStart)
          return failed(
            "Another tab or device changed this record. Try the entry again.",
          );
        if (!preview) {
          const next: AppData = {
            text: result.text,
            reply: result.reply,
            backup: current ?? "",
          };
          if (JSON.stringify(next).length > 60000)
            return failed("Save a copy and start a new record first.");
          storeRecord(next);
          type("");
        }
        say((preview ? "Preview · " : "Saved · ") + result.reply);
        stop.current = null;
        start(false);
      },
      say,
      failed,
    );
  }
  return (
    <section className="panel padded py-own">
      <div className="eyebrow">Your Python app · {plan.version}</div>
      <h2>{info.title}</h2>
      <p>{info.purpose}</p>
      <label htmlFor="app-entry">{info.prompt}</label>
      <input
        id="app-entry"
        maxLength={100}
        autoCorrect="off"
        autoCapitalize="off"
        autoComplete="off"
        disabled={busy}
        value={entry}
        onChange={(e) => {
          type(e.target.value);
          confirm(false);
          say("");
        }}
      />
      <div className="py-files">
        {plan.version !== "1.0.0" && (
          <button type="button" onClick={() => run(true)} disabled={busy}>
            Preview
          </button>
        )}
        <button
          type="button"
          className="primary"
          onClick={() => run(false)}
          disabled={busy}
        >
          <Play size={15} />
          Submit
        </button>
        {busy && (
          <button type="button" onClick={cancel}>
            Stop
          </button>
        )}
      </div>
      <div role="status">
        {notice ||
          (typeof data.reply === "string" && data.reply
            ? "Last saved · " + data.reply
            : "")}
      </div>
      <small>
        Use fictional data. Submitting runs your installed Python and saves the
        record with your progress.
      </small>
      <details className="steps">
        <summary>Saved record</summary>
        <pre>{current ?? "No entries yet."}</pre>
        {current && (
          <button
            className="link"
            onClick={() => download("saved.json", current)}
          >
            <FileDown size={16} />
            Save a copy
          </button>
        )}
        {backup !== undefined && (
          <button
            type="button"
            className="link"
            disabled={busy}
            onClick={() => {
              storeRecord(backup ? { text: backup } : {});
              confirm(false);
              say("Restored the previous record.");
            }}
          >
            <Undo2 size={16} />
            Undo last change
          </button>
        )}
        {current && !reset && (
          <button
            className="link"
            disabled={busy}
            onClick={() => confirm(true)}
          >
            Start a new record
          </button>
        )}
        {reset && (
          <>
            <p>
              Start over? Save a copy first if you want to keep this record.
            </p>
            <button
              className="secondary"
              onClick={() => {
                storeRecord({ backup: current });
                confirm(false);
                say("Started a new record.");
              }}
            >
              Confirm new record
            </button>
            <button className="link" onClick={() => confirm(false)}>
              Keep this record
            </button>
          </>
        )}
      </details>
      <details className="steps">
        <summary>My instructions</summary>
        <pre>{files["README.md"]}</pre>
      </details>
    </section>
  );
}
