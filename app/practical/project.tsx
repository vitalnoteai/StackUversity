import { useState } from "react";
import { FileArchive, Play, X } from "lucide-react";
import { projectFiles, standalone } from "../../course/practical/portable";
import type { Lesson } from "../../course/practical/model";
import type { Log } from "../../course/engine";
import { compileInWorker, databaseLibrary, renderLibrary } from "./runtime";
import { Preview } from "./exercise";

async function build(l: Lesson, source: string) {
  if (l.lab.kind === "python") return;
  const jsx = l.lab.kind === "react";
  const [compiled, runtime] = await Promise.all([
    jsx ? compileInWorker(source, true) : source,
    jsx ? renderLibrary() : l.lab.kind === "inventory" ? databaseLibrary() : "",
  ]);
  return standalone(l, compiled, runtime);
}

const ignore = () => {};
export function ProjectActions({
  l,
  source,
  log,
}: {
  l: Lesson;
  source: string;
  log: Log;
}) {
  const [html, show] = useState<string>();
  const [pending, start] = useState(false);
  const [message, tell] = useState("");
  async function open(zip: boolean) {
    start(true);
    tell("");
    try {
      const page = html || (await build(l, source));
      if (!zip) {
        show(page);
        return;
      }
      const { zipSync, strToU8 } = await import("fflate");
      const files = projectFiles(l, source, log, page);
      const entries = Object.fromEntries(
        Object.entries(files).map(([name, body]) => [name, strToU8(body)]),
      );
      const archive = zipSync(entries, { level: 5 });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob([Uint8Array.from(archive)], { type: "application/zip" }),
      );
      link.download = l.key + ".zip";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
      tell("ZIP prepared. Extract it and follow README.txt.");
    } catch (e) {
      tell(
        e instanceof Error
          ? e.message
          : "Could not build your project. Reconnect and try again.",
      );
    } finally {
      start(false);
    }
  }
  return (
    <div className="project-actions">
      <button
        className="secondary"
        disabled={pending}
        onClick={() => open(true)}
      >
        <FileArchive size={17} />
        Download runnable project
      </button>
      {l.lab.kind !== "python" && (
        <button
          className="secondary"
          disabled={pending}
          onClick={() => (html ? show(undefined) : open(false))}
        >
          {html ? <X size={17} /> : <Play size={17} />}
          {html ? "Close demo" : "Try my project"}
        </button>
      )}
      <small role="status">
        {pending ? "Building your project…" : message}
      </small>
      {html && (
        <div className="lab">
          <Preview html={html} receive={ignore} />
          <small>
            This demo starts fresh each time. Your submitted code is saved
            separately.
          </small>
        </div>
      )}
    </div>
  );
}
