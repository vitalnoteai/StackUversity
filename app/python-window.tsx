import { useEffect, useRef, useState } from "react";
import { practiceProgram } from "../course/python/folder";
import type { Files } from "../course/python/model";
import {
  isWindow,
  type WindowClick,
  type WindowView,
} from "../course/python/window";
import { executePython } from "./python";

// Each click gets a fresh offline worker. Replay just the short interaction
// history so callbacks can keep Python state without a live desktop process.
export function PythonWindow({
  code,
  files,
  initial,
}: {
  code: string;
  files: Files;
  initial?: WindowView;
}) {
  const [screen, setScreen] = useState(initial);
  const [clicks, setClicks] = useState<WindowClick[]>([]);
  const [notice, report] = useState("");
  const [busy, running] = useState(false);
  const cancel = useRef<() => void>(() => {});
  useEffect(() => () => cancel.current(), []);
  function run(events: WindowClick[]) {
    cancel.current();
    if (events.length > 16) {
      report("Choose Restart preview to try another set of entries.");
      return;
    }
    let source;
    try {
      source = practiceProgram(code, files, "tkinter", events);
    } catch {
      report(
        "Open the earlier project files and check their sizes before previewing.",
      );
      return;
    }
    function fail(message: string) {
      report(message);
      running(false);
    }
    report("Running the window code…");
    running(true);
    cancel.current = executePython(
      source,
      (text) => {
        let out;
        try {
          out = JSON.parse(text);
        } catch {
          fail(text.slice(-350));
          return;
        }
        if (!isWindow(out?.screen)) {
          fail(
            typeof out?.error === "string"
              ? out.error
              : "Create a Tk window and start mainloop() to try it here.",
          );
          return;
        }
        setScreen(out.screen);
        setClicks(events);
        running(false);
        report("");
      },
      report,
      fail,
    );
  }
  return (
    <section
      className="py-window"
      aria-label="Tkinter preview"
      aria-busy={busy}
    >
      <div className="between">
        <b>Tkinter preview</b>
        <button
          className="link"
          type="button"
          disabled={busy || !code.trim()}
          onClick={() => run([])}
        >
          {screen ? "Restart preview" : "Try my window"}
        </button>
      </div>
      <small>
        This preview runs your Python callbacks with simple controls. Try
        invented data. Restarting clears preview entries.
      </small>
      {screen && (
        <div className="py-controls">
          <strong>{screen.title}</strong>
          {screen.widgets.map((w, i) => {
            if (w.kind === "label")
              return (
                <span key={i} aria-live="polite">
                  {w.text}
                </span>
              );
            if (w.kind === "entry") {
              const label = screen.widgets[i - 1];
              return (
                <input
                  key={i}
                  type="text"
                  maxLength={240}
                  disabled={busy}
                  aria-label={
                    label?.kind === "label" && label.text
                      ? label.text
                      : "Window input " + (i + 1)
                  }
                  value={w.text}
                  onChange={(e) =>
                    setScreen({
                      ...screen,
                      widgets: screen.widgets.map((item, k) =>
                        k === i
                          ? { ...item, text: e.currentTarget.value }
                          : item,
                      ),
                    })
                  }
                />
              );
            }
            return (
              <button
                className="primary"
                key={i}
                type="button"
                disabled={busy}
                onClick={() => {
                  const entries = screen.widgets
                    .filter((item) => item.kind === "entry")
                    .map((item) => item.text);
                  run([...clicks, { button: i, entries }]);
                }}
              >
                {w.text || "Button"}
              </button>
            );
          })}
        </div>
      )}
      {notice && <small role="status">{notice}</small>}
    </section>
  );
}
