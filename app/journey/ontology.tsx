"use client";
import { Cases, Requirements } from "../checks";
import { graphCases } from "../../course/ontology/checks";
import { useState } from "react";
import {
  FileCode2,
  Download,
  CheckCircle2,
  Map,
  Network,
  Stethoscope,
} from "lucide-react";
import { zipSync, strToU8 } from "fflate";
import type { Log } from "../../course/engine";
import type { Entry } from "../../course/stack";
import {
  files,
  graphFiles,
  checkpoint,
  manuals,
} from "../../course/ontology/exercise";
import { assignmentProgram } from "../../course/ontology/verify";
import Lab from "../lab";
import { Snippet } from "../snippet";
import { Sources } from "../teaching";
import { Focus } from "../focus";

export function GraphFiles({
  log,
  through = 24,
}: {
  log: Log;
  through?: number;
}) {
  const bundle = graphFiles(log, through),
    count = Object.keys(bundle).length;
  if (!count) return null;
  function download() {
    const items = Object.fromEntries(
      Object.entries(bundle).map(([key, src]) => [key, strToU8(src)]),
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([new Uint8Array(zipSync(items))], { type: "application/zip" }),
    );
    a.download = "Harbor-ontology.zip";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  return (
    <details className="jr-drawer">
      <summary>
        <Network size={17} />
        <strong>Harbor ontology</strong>
        <small>
          {count} / {files.length} files
        </small>
      </summary>
      <div className="jr-stack">
        <p>
          These are the files your projects run. Reopen the original checkpoint
          from the map to test a change.
        </p>
        <div className="jr-log">
          {files
            .filter((a) => bundle[a.name])
            .map((f) => (
              <details key={f.name}>
                <summary>
                  <FileCode2 size={15} />
                  <b>{f.name}</b>
                  <small>Subject {f.s}</small>
                </summary>
                <small>{f.title}</small>
                <pre>{bundle[f.name]}</pre>
              </details>
            ))}
        </div>
        <button className="secondary" onClick={download}>
          <Download size={14} />
          Export saved graph files
        </button>
      </div>
    </details>
  );
}

export function OntologyLab({
  node,
  log,
  save,
  exit,
}: {
  node: Entry;
  log: Log;
  save: (k: string, v: any) => void;
  exit: () => void;
}) {
  const f = node.ontology!,
    position = files.findIndex((a) => a.key === f.key),
    pk = "pass." + checkpoint(f),
    dk = "draft." + pk;
  const [prior] = useState(log[pk]?.value?.code),
    [done, setDone] = useState(false);
  return (
    <main className="wrap lesson studio">
      <div className="lessonhead">
        <button className="link" onClick={exit}>
          <Map size={18} />
          Course map
        </button>
        <span className="meta">
          Ontology engineering · File {position + 1} of {files.length}
        </span>
      </div>
      <h1>{f.title}</h1>
      <div className="metadata">
        <span>5–10 min</span>
        <span>{prior ? "Revise saved work" : "+" + node.xp + " XP"}</span>
        <Focus />
      </div>
      <div className="split workbook trace">
        <section className="card learn">
          <div className="tag">
            <Network />
            How it works
          </div>
          <p>{f.why}</p>
          <div className="callout clinical">
            <div className="tag">
              <Stethoscope />
              At the bedside
            </div>
            <p>{f.er}</p>
          </div>
          <h3>Worked example</h3>
          <Snippet text={f.demo} />
          <p>{f.checks}</p>
          <Sources refs={manuals(f)} />
        </section>
        <section className="card learn">
          <div className="tag">
            <FileCode2 />
            {f.name}
          </div>
          <h2>Change the graph</h2>
          <Requirements
            supplied={
              "Local graphs and bindings below, plus earlier saved files. The editor starts from " +
              f.name +
              "."
            }
            write={f.task}
          />
          {files
            .slice(0, position + 1)
            .reverse()
            .map((row) => (
              <details key={row.key} className="steps">
                <summary>
                  {row.name} · {graphCases[row.name].length} cases
                </summary>
                <p>{row.checks}</p>
                <Cases rows={graphCases[row.name]} open />
              </details>
            ))}
          {position > 0 && <GraphFiles log={log} through={f.s} />}
          <Lab
            code={f.starter}
            filename={f.name}
            draft={log[dk]?.value?.code ?? prior}
            write={(code) => {
              save(dk, { code });
              setDone(false);
            }}
            judge={(src) => assignmentProgram(f, src, log)}
            onGrade={(out, code) => {
              const m = out.match(/^PASS (\d+)$/);
              if (!m) return;
              if (!prior || code !== prior) save(pk, { code, checks: +m[1] });
              save(dk, {});
              setDone(true);
            }}
          />
          {done && (
            <div className="jr-green">
              <CheckCircle2 size={16} />
              Revision checked and saved. Reopen My Harbor build to replay the
              project.
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
