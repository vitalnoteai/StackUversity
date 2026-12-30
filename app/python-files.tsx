import { useRef, useState } from "react";
import { FileCode2, FileDown, FolderOpen } from "lucide-react";
import {
  practiceProgram,
  rootFile,
  validFolder,
  validName,
} from "../course/python/folder";
import {
  importLimit,
  importPractice,
  type Transfer,
} from "../course/python/transfer";
import type { DesktopLab } from "../course/python/desktop";
import { type Files } from "../course/python/model";
import type { Log } from "../course/engine";
import LabEditor from "./lab";

import { ComputerSteps } from "./python-computer";
import { PythonWindow } from "./python-window";
import { isWindow, type WindowView } from "../course/python/window";
import { saveFolder } from "./python-download";

export function PracticeFiles({
  desktop,
  id,
  initial,
  code,
  log,
  save,
  write,
  onGrade,
}: {
  desktop?: DesktopLab;
  id: string;
  initial: string;
  code: string;
  log: Log;
  save: (k: string, v: unknown) => void;
  write: (v: string) => void;
  onGrade: () => void;
}) {
  const key = "draft.studio.folder." + id;
  const [previewState, displayWindow] = useState<{
    initial: WindowView;
    files: Files;
    code: string;
    run: number;
  }>();
  const previewNumber = useRef(0);
  const [files, show] = useState<Files>(() =>
    validFolder(log[key]?.value) ? log[key].value : {},
  );
  const [active, pick] = useState(rootFile);
  const [proposed, type] = useState("");
  const [erase, confirm] = useState(false),
    [note, report] = useState("");
  const [busy, setBusy] = useState(false);
  const [undo, remember] = useState<{ files: Files; code?: string }>();
  const [transfer, preview] = useState<Transfer>();
  const baseline = useRef({ ...files });
  const picker = useRef<HTMLInputElement>(null);
  const main = active === rootFile;
  const isValid = (f: string) =>
    validName(f) &&
    ![rootFile, ...Object.keys(files)].some(
      (k) => k.toLowerCase() === f.toLowerCase(),
    );
  function choose(f: string) {
    pick(f);
    confirm(false);
    report("");
    type("");
    preview(undefined);
  }
  function sync(next: Files, history = false) {
    if (!validFolder(next)) {
      report(
        "Keep up to ten text files of 4,400 characters each in this practice folder. Your previous files are safe.",
      );
      return false;
    }
    displayWindow(undefined);
    if (history) remember({ files });
    show(next);
    save(key, next);
    return true;
  }
  function create(name: string, content: string, old?: string) {
    if (!isValid(name))
      return report(
        "Choose a new name like notes.txt or data/orders.csv. Use letters, digits, dashes and underscores.",
      );
    const next = { ...files, [name]: content };
    if (old) delete next[old];
    if (sync(next, true)) choose(name);
  }
  function writeFile(content: string) {
    displayWindow(undefined);
    preview(undefined);
    if (main) {
      if (undo?.code !== undefined) remember(undefined);
      write(content);
    } else {
      report("");
      remember(undefined);
      sync({ ...files, [active]: content });
    }
  }
  function receive(out: string) {
    preview(undefined);
    let value;
    try {
      value = JSON.parse(out);
    } catch {
      return out.length > 4000
        ? "This run made too much text to save. Your earlier files are safe."
        : out;
    }
    if (value?.error) return String(value.error) + " Your files are unchanged.";
    if (!value || typeof value.output !== "string" || !validFolder(value.files))
      return "Your earlier files are safe. Use small .py, .txt, .csv, .json, .md or .toml files with simple names.";
    const changed = [
      ...new Set([...Object.keys(value.files), ...Object.keys(files)]),
    ].filter((f) => files[f] !== value.files[f]);
    if (changed.length) {
      sync(value.files, true);
      if (!main && !(active in value.files)) choose(rootFile);
      report("Changed files · " + changed.join(", "));
    }
    if (desktop === "tkinter" && isWindow(value.screen))
      displayWindow({
        initial: value.screen,
        files,
        code,
        run: ++previewNumber.current,
      });
    return value.output || "Ran successfully. Use print() to show a value.";
  }
  return (
    <>
      {desktop && (
        <ComputerSteps
          id={id}
          lab={desktop}
          busy={busy}
          files={{ ...files, [rootFile]: code }}
        />
      )}
      <div className="py-files" role="group" aria-label="Practice folder">
        {[rootFile, ...Object.keys(files)].map((name) => (
          <button
            key={name}
            aria-pressed={active === name}
            disabled={busy}
            onClick={() => choose(name)}
          >
            <FileCode2 size={15} />
            {name}
          </button>
        ))}
        <small>
          Run code starts practice.py. Each lesson keeps its own files. Use
          made-up data.
        </small>
      </div>
      <details className="steps py-manage">
        <summary>
          <FolderOpen size={16} /> Manage practice files
        </summary>
        <small>
          Use a name like notes.txt or data/orders.csv. This folder syncs with
          your progress. Keep up to ten extra files of 4,400 characters each.
          Import UTF-8 text or a small source ZIP.
        </small>
        <input
          type="text"
          aria-label="New filename"
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          disabled={busy}
          maxLength={64}
          value={proposed}
          onChange={(e) => type(e.target.value)}
          placeholder="notes.txt"
        />
        <div className="py-files">
          <button
            type="button"
            disabled={busy || !proposed}
            onClick={() => create(proposed.trim(), "")}
          >
            Create file
          </button>
          {!main && (
            <button
              type="button"
              disabled={busy || !proposed}
              onClick={() => create(proposed.trim(), files[active], active)}
            >
              Rename {active}
            </button>
          )}
          <input
            type="file"
            ref={picker}
            hidden
            accept=".py,.txt,.csv,.json,.md,.toml,.zip"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              if (f.size > importLimit)
                return report(
                  "Choose a smaller file. The import limit is 256 KB.",
                );
              setBusy(true);
              preview(undefined);
              report("");
              confirm(false);
              try {
                preview(
                  await importPractice(
                    f.name,
                    new Uint8Array(await f.arrayBuffer()),
                    files,
                  ),
                );
              } catch (error) {
                report(
                  (error instanceof Error
                    ? error.message
                    : "Couldn’t open that file.") +
                    " Your files are unchanged.",
                );
              } finally {
                setBusy(false);
              }
            }}
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => picker.current?.click()}
          >
            Import a copy
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => saveFolder({ ...files, [rootFile]: code }, id)}
          >
            <FileDown size={15} />
            Save ZIP
          </button>
          {!main && !erase && (
            <button type="button" disabled={busy} onClick={() => confirm(true)}>
              Remove {active}
            </button>
          )}
          {!main && erase && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  const next = { ...files };
                  delete next[active];
                  sync(next, true);
                  choose(rootFile);
                }}
              >
                Confirm removal
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => confirm(false)}
              >
                Keep file
              </button>
            </>
          )}
          {undo && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                sync(undo.files);
                if (undo.code !== undefined) write(undo.code);
                remember(undefined);
                choose(rootFile);
              }}
            >
              Undo last file change
            </button>
          )}
        </div>
        {transfer && (
          <section className="py-note">
            <b>Review before importing</b>
            <small>
              Importing will not run any code. Read new files before you run
              them.
            </small>
            {transfer.names.map((f) => (
              <div key={f}>
                {f === rootFile || f in files ? "Replace" : "Add"} · {f}
              </div>
            ))}
            <div className="py-files">
              <button
                type="button"
                disabled={busy}
                onClick={() => preview(undefined)}
              >
                Cancel import
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (!sync(transfer.files)) return;
                  remember({
                    files,
                    code: transfer.main !== undefined ? code : undefined,
                  });
                  if (transfer.main !== undefined) write(transfer.main);
                  choose(
                    transfer.main !== undefined ? rootFile : transfer.names[0],
                  );
                  report(
                    "Imported " +
                      transfer.names.length +
                      " files. Run code starts practice.py.",
                  );
                }}
              >
                Confirm import
              </button>
            </div>
          </section>
        )}
      </details>
      {note && <small role="status">{note}</small>}
      <LabEditor
        simple
        key={active}
        code={main ? initial : (baseline.current[active] ?? "")}
        filename={active}
        draft={main ? code : files[active]}
        write={writeFile}
        onGrade={onGrade}
        workspace={{
          prepare: () => {
            displayWindow(undefined);
            return practiceProgram(code, files, desktop);
          },
          show: receive,
          onBusy: setBusy,
        }}
      />
      {previewState && (
        <PythonWindow key={previewState.run} {...previewState} />
      )}
    </>
  );
}
