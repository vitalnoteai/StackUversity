"use client";
import { explainMiss } from "./teacher";
import { Cases, Requirements } from "./checks";
import { languageFor } from "./editing";
import { Editor } from "./editor";
import { parseAllDocuments } from "yaml";
import { zipSync, strToU8 } from "fflate";
import { graphProject } from "../course/ontology/project";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
  SquareTerminal,
  BookOpen,
  Code2,
  Files,
  FlaskConical,
  Cloud,
  Play,
  FileDown,
  FilePlus2,
  Plus,
  Rocket,
  History,
  CheckCircle2,
  FolderCode,
  Layers,
  Search,
  Monitor,
  Database,
  Braces,
  Lightbulb,
} from "lucide-react";
import type { Log } from "../course/engine";
import type { Entry } from "../course/stack";
import {
  type Platform,
  type Project,
  type Example,
  homefile,
  buildProgram,
  checkPage,
  siteDocument,
  studyProject,
  usableName,
} from "../course/projects";
import {
  recipes,
  newProject,
  exampleKit,
  deployID,
  scenarioKit,
} from "../course/deployments";
import solutions from "../course/solutions.json";
import subjects from "../course/content.json";
import { execute } from "./lab";
import { Connection, ProjectDrawer } from "./journey/harbor";
import { integrate } from "./journey/runner";
import { originalKey } from "../course/journey/originals";
import {
  withWire,
  wireFile,
  signatureFor,
  type Report,
} from "../course/journey/system";
import {
  briefs,
  startOriginal,
  readyOriginal,
  documentation,
  inputLabels,
  type Brief,
} from "../course/independent";
import {
  configurationCheck,
  preflight,
  drills,
  connections,
} from "../course/flight";
const platforms: Platform[] = [
  "Python",
  "Web",
  "JavaScript",
  "SQL",
  "TensorFlow.js",
  "WebAssembly",
  "Yjs",
];
const platformIcons = {
  Python: SquareTerminal,
  Web: Monitor,
  SQL: Database,
  JavaScript: Braces,
  "TensorFlow.js": Layers,
  WebAssembly: Code2,
  Yjs: Files,
};
const info = {
  "TensorFlow.js":
    "Write JavaScript with tf loaded. The real CPU backend trains and evaluates models on this device. Return a value from solve(line). Convert a tensor to numbers with arraySync().",
  WebAssembly:
    "Use the preloaded wabt compiler to turn WebAssembly text into a binary, instantiate it and call its exports in async solve(line). Tests can await solve().",
  Yjs: "The Yjs library is loaded as Y. Build documents and exchange updates between replicas inside one worker. These documents live for one run.",
  Python:
    "Write a Python script in main.py. Studio supplies standard input and also calls solve(line) if defined. Import local modules by name. In checks.py, use assert with your functions. Standard library only.",
  JavaScript:
    "Write solve(line) in main.js. Return a value or use console.log. Extra .js helpers load first. In checks.js, throw an Error if a check fails. This worker has no DOM.",
  SQL: "Every run creates a fresh SQLite database from schema.sql and seed.sql. Run query.sql to view results. In checks.sql each SELECT must return 1 for every assertion. For a query check, save its result as a view in query.sql.",
  Web: "Connect local scripts and styles in index.html. Preview runs the page inside an isolated frame without external resources. Check tests document structure and linked assets. Verify interactions by hand in Preview.",
};
const answer = (id: string) =>
  (solutions as Example[]).find((x) => x.id === id)!;
export function savedProjects(log: Log, key = "draft.studio."): Project[] {
  return Object.entries(log)
    .filter(
      ([k, r]) =>
        k.startsWith(key) &&
        r.value?.files &&
        platforms.includes(r.value.platform),
    )
    .sort((a, b) => b[1].at - a[1].at)
    .map(([, r]) => r.value);
}
type Props = {
  log: Log;
  save: (k: string, v: any) => void;
  builds: Entry[];
  initial?: Entry;
  activeId?: string;
  current?: Entry;
  exit: () => void;
  next: () => void;
  catalog: () => void;
};
async function archive(project: Project) {
  // ZIP helpers use the same library as the ontology editor.
  const safe = Object.fromEntries(
    Object.entries(project.files)
      .filter(([name]) => usableName(name))
      .map(([name, text]) => [name, strToU8(text)]),
  );
  if (project.specs)
    safe["studio-cases.json"] = strToU8(JSON.stringify(project.specs, null, 2));
  safe["studio-notes.md"] = strToU8(
    "# " +
      project.title +
      "\n\n" +
      project.brief +
      "\n\n" +
      project.notes +
      "\n\n" +
      info[project.platform],
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([new Uint8Array(zipSync(safe))], { type: "application/zip" }),
  );
  a.download =
    (project.title.replace(/[^A-Za-z0-9]+/g, "-").slice(0, 58) || "project") +
    ".zip";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function Frame({ p }: { p: Project }) {
  return (
    <iframe
      title="Project preview"
      sandbox="allow-scripts"
      key={siteDocument(p.files)}
      src="/preview.html"
      onLoad={(event) =>
        event.currentTarget.contentWindow?.postMessage(
          siteDocument(p.files),
          "*",
        )
      }
      referrerPolicy="no-referrer"
      className="webframe"
    />
  );
}
export function Studio(props: Props) {
  const { log, save, initial, builds, activeId } = props;
  const drafts = savedProjects(log);
  const [graphChoice, setGraphChoice] = useState("plain");
  const [challenge, selectBrief] = useState<Brief | undefined>(
    initial?.independent,
  );
  const [tab, switchTo] = useState(drafts.length ? 0 : 1),
    [query, search] = useState(""),
    [making, make] = useState(false),
    [engine, setEngine] = useState<Platform>("Python");
  const [active, show] = useState<Project | undefined>(() =>
    initial?.independent
      ? log["draft.studio." + initial.id]?.value
      : initial?.deployment
        ? (log["draft.studio." + initial.id]?.value ??
          exampleKit(initial.deployment))
        : initial
          ? (log["draft.studio.mission-" + initial.id]?.value ??
            studyProject(initial, answer(initial.id), false))
          : activeId?.startsWith("draft.")
            ? log["draft.studio." + activeId.slice(6)]?.value
            : activeId
              ? log["proof.studio." + activeId]?.value
              : undefined,
  );
  const [version, setVersion] = useState(
    activeId ? activeId.split(".")[0] : "draft",
  );
  function choose(p?: Project, mode = "draft") {
    if (p && p.kind !== "example" && mode === "new") {
      save("draft.studio." + p.id, p);
      switchTo(0);
      search("");
    }
    show(p);
    selectBrief(undefined);
    make(false);
    setVersion(mode === "new" ? "draft" : mode);
    window.scrollTo(0, 0);
  }
  function create(
    title: string,
    brief: string,
    platform: Platform,
    base?: Project,
  ) {
    choose(newProject(title, brief, platform, base), "new");
  }
  if (active)
    return (
      <Desk
        {...props}
        key={active.id + version}
        p={version === "draft" ? withWire(active)! : active}
        version={version}
        close={() => (initial ? props.exit() : choose())}
        choose={choose}
        create={create}
        change={(p) => {
          show(p);
          save("draft.studio." + p.id, p);
        }}
      />
    );
  if (challenge)
    return (
      <main className="wrap subpage studio st-native">
        <button
          className="link"
          onClick={() => (initial ? props.exit() : selectBrief(undefined))}
        >
          <ArrowLeft size={16} />
          Back
        </button>
        <form
          className="panel st-create"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            choose(
              startOriginal(
                challenge,
                String(data.get("lang")) as Platform,
                String(data.get("name")),
              ),
              "new",
            );
          }}
        >
          <div className="tag">
            <Layers />
            Original build · Stage {briefs.indexOf(challenge) + 1}
          </div>
          <h1>{challenge.title}</h1>
          <p>{challenge.goal}</p>
          <p>{challenge.analogy}</p>
          {challenge.prompts.map((t, i) => (
            <p key={i}>
              {i + 1}. {t}
            </p>
          ))}
          <p>
            Plan several 5–10 minute sessions. You choose the problem, expected
            behavior and tests. Your work saves as you go.
          </p>
          <label>
            Project name
            <input
              name="name"
              maxLength={80}
              required
              placeholder="Name your invention"
            />
          </label>
          <label>
            Runtime
            <select name="lang">
              {challenge.languages.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <button className="primary">
            Start original build <ChevronRight size={16} />
          </button>
        </form>
      </main>
    );
  const matches = (text: string) =>
    text.toLowerCase().includes(query.toLowerCase().trim());
  const hits =
    tab === 0
      ? drafts.filter((p) => matches([p.title, p.brief, p.platform].join(" ")))
      : tab === 1
        ? builds.filter((n) =>
            matches(
              [
                n.title,
                n.build!.brief,
                subjects[n.si].name,
                n.build!.tools,
                n.kind === "cap" ? "capstone" : "",
              ].join(" "),
            ),
          )
        : tab === 3
          ? briefs.filter((b) =>
              matches([b.title, b.goal, b.languages].flat().join(" ")),
            )
          : recipes.filter((r) =>
              matches([r.target, r.title, r.platform, r.lesson].join(" ")),
            );
  return (
    <main className="wrap subpage studio">
      <div className="st-head">
        <div>
          <div className="tag">
            <FolderCode />
            Engineering workspace
          </div>
          <h1>Project Studio</h1>
          <p>
            Run a complete solution, adapt it to a new brief, or build something
            of your own.
          </p>
        </div>
        <button className="primary" onClick={() => make(!making)}>
          <Plus size={19} />
          {making ? "Cancel" : "New project"}
        </button>
      </div>
      {making && (
        <form
          className="panel st-create"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            if (engine === "Python" && graphChoice !== "plain") {
              choose(
                graphProject(
                  String(fd.get("title")),
                  String(fd.get("brief")),
                  graphChoice === "fork" ? log : undefined,
                ),
                "new",
              );
            } else
              create(String(fd.get("title")), String(fd.get("brief")), engine);
          }}
        >
          <h2>What are you building?</h2>
          <div className="st-actions">
            {platforms.map((v) => {
              const Icon = platformIcons[v];
              return (
                <button
                  key={v}
                  type="button"
                  className="secondary"
                  aria-pressed={engine === v}
                  onClick={() => setEngine(v)}
                >
                  <Icon size={17} />
                  {v === "Web" ? "HTML, CSS & JS" : v}
                </button>
              );
            })}
          </div>
          <small>{info[engine]}</small>
          {engine === "Python" && (
            <label>
              Starting files
              <select
                value={graphChoice}
                onChange={(e) => setGraphChoice(e.target.value)}
              >
                <option value="plain">Python script and tests</option>
                <option value="graph">
                  Ontology engineering · worked catalog
                </option>
                {log["pass.15-graph-devices"] && (
                  <option value="fork">
                    Ontology engineering · copy my Harbor registry
                  </option>
                )}
              </select>
              {graphChoice !== "plain" && (
                <small>
                  Edit Turtle files, validate with SHACL, infer relationships
                  and run SPARQL. Your copy is independent of course credit.
                </small>
              )}
            </label>
          )}
          <label>
            Project name
            <input
              name="title"
              placeholder="Shift handoff board"
              maxLength={80}
              required
              autoFocus
            />
          </label>
          <label>
            Your brief
            <textarea
              name="brief"
              rows={2}
              maxLength={1800}
              placeholder="Who needs this? Which problem will it solve? How will you know it works?"
            />
          </label>
          <button className="primary">
            Create workspace <ChevronRight size={17} />
          </button>
        </form>
      )}
      {!making && (
        <div className="st-feature">
          <div className="st-orbit">
            <Layers size={36} />
          </div>
          <div>
            <small>GUIDED START / PYTHON</small>
            <h2>{builds[0].title}</h2>
            <p>
              Follow the answer file by file, run its tests, then try a new
              requirement.
            </p>
          </div>
          <button
            className="secondary"
            onClick={() =>
              choose(studyProject(builds[0], answer(builds[0].id), false))
            }
          >
            Open walkthrough <ArrowUpRight size={18} />
          </button>
        </div>
      )}
      <ProjectDrawer log={log} />
      <div className="st-tabs">
        {[
          "My projects",
          "Solved projects",
          "Deployment lab",
          "Original builds",
        ].map((v, i) => (
          <button
            key={i}
            aria-pressed={tab === i}
            onClick={() => {
              switchTo(i);
              search("");
            }}
          >
            {v}{" "}
            <span>
              {[drafts.length, builds.length, recipes.length, briefs.length][i]}
            </span>
          </button>
        ))}
        <button onClick={props.catalog}>
          Skill catalog <ArrowUpRight size={16} />
        </button>
      </div>
      <div className="st-search">
        <p>
          {
            [
              "Open a saved draft or revisit a private release. Changes save automatically.",
              "Study any project now. Earn course credit by solving its new scenario when you reach it.",
              "Run the application here. Inspect the included adapters and rehearse an external rollout without a cloud account.",
              "Each stage requires an original build before the capstone. Choose your own problem and demonstrate it here.",
            ][tab]
          }
        </p>
        <label>
          <Search size={17} />
          <input
            type="search"
            aria-label="Search Studio"
            placeholder="Search projects"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      <div className="st-grid">
        {tab === 3
          ? (hits as Brief[]).map((b) => (
              <button
                className="panel st-card"
                key={b.id}
                onClick={() => {
                  const prior = log["draft.studio." + b.id]?.value;
                  if (prior) choose(prior);
                  else {
                    selectBrief(b);
                    window.scrollTo(0, 0);
                  }
                }}
              >
                <div className="tag">
                  <Layers />
                  Stage {briefs.indexOf(b) + 1}
                </div>
                <h3>{b.title}</h3>
                <p>{b.goal}</p>
                <span className="link">
                  {log["draft.studio." + b.id]
                    ? "Continue building"
                    : "Read the brief"}{" "}
                  <ChevronRight size={16} />
                </span>
              </button>
            ))
          : tab === 0
            ? (hits as Project[]).map((p) => {
                const live = log["proof.studio.live." + p.id]?.value;
                return (
                  <article className="panel st-card" key={p.id}>
                    <div className="tag">
                      <Files />
                      {p.platform} · {Object.keys(p.files).length} files
                    </div>
                    <h3>{p.title}</h3>
                    <p>{p.brief || "Personal project"}</p>
                    <div className="st-actions">
                      <button className="link" onClick={() => choose(p)}>
                        Edit draft <ChevronRight size={16} />
                      </button>
                      {live && (
                        <button
                          className="link"
                          onClick={() => choose(live, "live")}
                        >
                          <Rocket size={16} />
                          Release {live.revision}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })
            : tab === 1
              ? (hits as Entry[]).map((n) => (
                  <button
                    key={n.id}
                    className="panel st-card"
                    onClick={() => choose(studyProject(n, answer(n.id), false))}
                  >
                    <div className="tag">
                      {n.kind === "cap" ? <Layers /> : <BookOpen />}
                      {n.kind === "cap"
                        ? "Stage capstone"
                        : String(n.si + 1).padStart(2, "0") +
                          " / " +
                          subjects[n.si].name}
                    </div>
                    <h3>{n.title}</h3>
                    <p>{answer(n.id)?.scope}</p>
                    <span className="link">
                      View solution <ChevronRight size={16} />
                    </span>
                  </button>
                ))
              : (hits as typeof recipes).map((k) => (
                  <button
                    className="panel st-card"
                    key={k.key}
                    onClick={() => choose(exampleKit(k))}
                  >
                    <div className="tag">
                      <Cloud />
                      {k.target}
                    </div>
                    <h3>{k.title}</h3>
                    <p>{k.lesson}</p>
                    <span className="link">
                      {k.platform} · {Object.keys(k.files).length} files{" "}
                      <ChevronRight size={16} />
                    </span>
                  </button>
                ))}
      </div>
      {!hits.length && (
        <div className="panel st-create">
          <h2>{query ? "No matches" : "Your first draft starts here"}</h2>
          <p>
            {query
              ? "Try a different name or tool."
              : "Choose a solved example and try its scenario, or start a new project."}
          </p>
          <button
            className="link"
            onClick={() => {
              search("");
              switchTo(1);
            }}
          >
            Browse worked examples <ChevronRight size={16} />
          </button>
        </div>
      )}
    </main>
  );
}
type DeskProps = Props & {
  p: Project;
  version: string;
  close: () => void;
  choose: (p: Project, mode?: string) => void;
  create: (
    name: string,
    brief: string,
    platform: Platform,
    base?: Project,
  ) => void;
  change: (p: Project) => void;
};
// Inspect a deployment file without ever running its commands or starting a
// service. Keep YAML aliases as references in the preview.
function inspectConfiguration(name: string, source: string) {
  if (!source.trim()) return "No settings yet in " + name + ".";
  if (/\.ya?ml$/.test(name)) {
    const docs = parseAllDocuments(source);
    return docs
      .map((doc) =>
        doc.errors.length ? doc.errors[0].message : doc.toString(),
      )
      .join("\n---\n");
  }
  return (
    source
      .replace(/\\\r?\n/g, " ")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !/^[#;]/.test(line))
      .join("\n") || "No active settings."
  );
}

function Desk({
  p,
  log,
  save,
  change,
  choose,
  create,
  version,
  close,
  builds,
  current,
  next,
}: DeskProps) {
  const example = p.kind === "example",
    mission = p.kind === "mission",
    draft = version === "draft",
    editing = draft && !example,
    web = p.platform === "Web";
  const [file, open] = useState(() => {
      const taskFile = p.variation && p.kit && drills[p.kit]?.file;
      return taskFile && taskFile in p.files ? taskFile : homefile(p.platform);
    }),
    [adding, add] = useState(false),
    [notice, say] = useState(""),
    [output, result] = useState(""),
    [running, busy] = useState(false),
    [integrated, record] = useState<Report>(),
    [checked, approve] = useState(""),
    [preview, render] = useState(0),
    [explored, observe] = useState(false),
    [hint, reveal] = useState(false),
    [entry, setEntry] = useState(p.input);
  const [remove, confirmRemove] = useState(false),
    [wrap, setWrap] = useState(false);
  const cancel = useRef<() => void>(() => {});
  useEffect(() => () => cancel.current(), []);
  const node = builds.find((n) => n.id === p.origin),
    a = p.origin ? answer(p.origin) : undefined,
    kit = recipes.find((r) => r.key === p.kit),
    drill = kit && drills[kit.key];
  const live = log["proof.studio.live." + p.id]?.value as Project | undefined,
    prev = log["proof.studio.prev." + p.id]?.value as Project | undefined;
  const original = briefs.find((b) => p.original && b.id === p.id),
    docIssue = original ? documentation(p) : "";
  const signature = JSON.stringify([
      p.files,
      p.specs,
      mission && node ? signatureFor(node.id, log) : "",
    ]),
    passed = signature === checked,
    locked = node && node.id !== current?.id && !log["pass." + node.id];
  const deploy = kit && p.variation && p.id === deployID(kit),
    eligible =
      (deploy || !!original) && (current?.id === p.id || !!log["pass." + p.id]);
  const all =
    p.specs ??
    (node
      ? [...node.build!.cases, ...(mission ? a!.cases : [])]
      : (p.variation ? drill?.cases : undefined) || []);
  const sample =
    p.variation && drill?.cases
      ? drill.cases[0]
      : node
        ? (mission ? a!.cases : node.build!.cases)[0]
        : kit
          ? [kit.input, kit.expected]
          : undefined;
  const saved = log["draft.studio." + p.id]?.value;
  const update = (patch: Partial<Project>) => {
    const next = { ...p, ...patch };
    if (JSON.stringify(next).length > 58000) {
      say(
        "This project is at its 58,000-character storage limit. Shorten a file or move an experiment to another project.",
      );
      return false;
    }
    if (patch.specs && patch.specs[0]?.[0] !== p.specs?.[0]?.[0])
      observe(false);
    if (patch.files || patch.specs) {
      cancel.current();
      busy(false);
      approve("");
      record(undefined);
      result("");
      render(0);
    }
    change(next);
    say("");
    return true;
  };
  function input(v: string) {
    setEntry(v);
    if (editing) update({ input: v });
  }
  function edit(v: string) {
    update({ files: { ...p.files, [file]: v } });
  }
  function scenario() {
    if (node) {
      const target = withWire(studyProject(node, a!, true))!,
        earlier = log["draft.studio." + target.id]?.value;
      choose(earlier || target, earlier ? "draft" : "new");
    } else if (kit) {
      const prior = log["draft.studio." + deployID(kit)]?.value;
      choose(prior || scenarioKit(kit, drill!.goal), prior ? "draft" : "new");
    }
  }
  const guided = !!(mission || deploy || original);
  const single = original ? p.specs?.[0] : sample;
  const settings = guided && !web && p.kit !== "db" && drill?.file;
  function run(test = false, diagnostics = false) {
    const grade = test && guided && !diagnostics;
    const fail = (text: string) => {
      result(text);
      explainMiss(text, a?.hint || drill?.goal);
    };
    cancel.current();
    say("");
    result("");
    if (test && !diagnostics) approve("");
    if (test && original) {
      const bad = readyOriginal(p);
      if (bad) {
        fail(bad);
        return;
      }
    }
    const finish = (msg: string) => {
      busy(false);
      if (!test && guided) observe(true);
      if (test && msg.trim() === "PASS") {
        if (grade) {
          approve(signature);
          result(
            web
              ? "Page check passed."
              : "Challenge passed. Your result matches the supplied case.",
          );
          return;
        }
        const issue = preflight(p);
        if (issue) {
          fail(issue);
          return;
        }
        if (mission && node) {
          busy(true);
          cancel.current = integrate(node.id, log, p, (raw, receipt) => {
            busy(false);
            if (!receipt) {
              record(undefined);
              fail(
                "Module checks passed. The dispatch run stopped. " +
                  (raw.slice(0, 3600) || "Run the checks again."),
              );
              if (raw.includes("connect.py")) open(wireFile);
              return;
            }
            record(receipt);
            result(
              node.build!.cases.length +
                a!.cases.length +
                " project cases passed. " +
                receipt.tests +
                " integrated checks passed across all " +
                receipt.rows.length +
                " dispatch scenarios." +
                (receipt.study
                  ? " Your frozen trial returned " + receipt.study + "."
                  : ""),
            );
          });
          return;
        }
        if (!diagnostics) approve(signature);
        result(
          web
            ? "Structure checks passed. Try the controls in Preview before release."
            : (node
                ? String(
                    node.build!.cases.length + (mission ? a!.cases.length : 0),
                  ) + " contract cases and project checks passed."
                : "Project checks passed.") +
                (kit
                  ? " Package checks cover files and selected settings. Rehearse the remaining steps manually."
                  : ""),
        );
      } else if (test) fail(msg);
      else if (msg.startsWith("OK\n")) result(msg.slice(3));
      else fail(msg);
    };
    if (grade) {
      const check = configurationCheck(p);
      if (check !== undefined) {
        finish(check);
        return;
      }
    }
    if (!test && settings) {
      observe(true);
      try {
        result(
          "Local preview · " +
            settings +
            "\n" +
            inspectConfiguration(settings, p.files[settings] || ""),
        );
      } catch (error) {
        result("Check " + settings + ". " + String(error).slice(0, 300));
      }
      return;
    }
    if (p.platform === "Web") {
      if (test) finish(checkPage(p.files));
      else {
        observe(true);
        render((v) => v + 1);
      }
      return;
    }
    busy(true);
    cancel.current = execute(
      p.platform,
      buildProgram(
        { ...p, input: guided ? (single?.[0] ?? "") : entry },
        grade ? "challenge" : test ? "test" : "run",
        !test ? [] : grade ? (single ? [single] : []) : all,
      ),
      finish,
      result,
      (message) => {
        busy(false);
        result(message);
      },
    );
  }
  function release(forCourse = false) {
    if (!passed || !editing) return;
    if (forCourse && eligible && original) {
      const version = Math.max(live?.revision || 0, prev?.revision || 0) + 1;
      save(originalKey(p.id), { ...p, revision: version });
      save("pass." + p.id, {
        studio: p.id,
        mode: "original",
        pinned: true,
        notes: p.notes,
        version,
        tests: 1,
        challenge: true,
      });
    }
    if (forCourse && eligible && deploy)
      save("pass." + p.id, {
        studio: p.id,
        mode: "deployment",
        notes: p.notes,
        version: Math.max(live?.revision || 0, prev?.revision || 0) + 1,
      });
    if (live) save("proof.studio.prev." + p.id, live);
    const snapshot = {
      ...p,
      revision: Math.max(live?.revision || 0, prev?.revision || 0) + 1,
    };
    save("proof.studio.live." + p.id, snapshot);
    choose(snapshot, "live");
  }
  function submit() {
    if (!node || !mission || locked || !passed) return;
    save("proof.studio.submitted." + p.id, p);
    save("pass." + node.id, {
      notes: p.notes,
      url: "",
      studio: p.id,
      mode: "browser",
      challenge: true,
      tests: 1,
      ...(integrated
        ? {
            harbor: true,
            graphChecks: integrated.ontology,
            originals: integrated.originals,
            systemTests: integrated.tests,
            dependencies: signatureFor(node.id, log),
            compat: integrated.compat,
          }
        : {}),
    });
    say(
      "Scenario passed. " +
        node.build!.prize +
        " earned. Work saved in Portfolio.",
    );
  }
  const mode =
    original && draft
      ? "Original build"
      : example
        ? "Worked solution"
        : !draft
          ? (version === "prev"
              ? "Previous release"
              : version === "submitted"
                ? "Submitted version"
                : "Private release") +
            " " +
            (p.revision ?? "")
          : mission
            ? "Course scenario"
            : p.variation
              ? "Deployment scenario"
              : "Personal project";
  return (
    <main className="wrap studio desk">
      <div className="st-bar">
        <button className="link" onClick={close}>
          <ArrowLeft size={17} />
          Back
        </button>
        <span>
          {mode} · {p.platform}
        </span>
        <button
          className="link"
          onClick={() =>
            archive(p).catch(() =>
              say(
                "Could not prepare this archive. Retry with a smaller project.",
              ),
            )
          }
        >
          <FileDown size={17} />
          ZIP
        </button>
      </div>
      <div className="st-head">
        <h1>{p.title}</h1>
        <div className="st-actions">
          {example && (
            <button className="primary" onClick={scenario}>
              <FlaskConical size={18} />
              Try the scenario
            </button>
          )}
          {!draft && saved && (
            <button className="secondary" onClick={() => choose(saved)}>
              Edit draft
            </button>
          )}
          <button
            className="secondary"
            onClick={() =>
              create(
                (p.title.replace(" · Worked example", "") + " · Copy").slice(
                  0,
                  80,
                ),
                p.brief,
                p.platform,
                { ...p, variation: false },
              )
            }
          >
            <Files size={17} />
            Make a copy
          </button>
        </div>
      </div>
      <div className="st-mobile">
        <button
          className="link"
          onClick={() =>
            document.getElementById("project-source")?.scrollIntoView()
          }
        >
          <Code2 size={16} />
          Go to code
        </button>
        <button
          className="link"
          onClick={() =>
            document.getElementById("project-checks")?.scrollIntoView()
          }
        >
          Run &amp; test <ChevronRight size={16} />
        </button>
      </div>
      <div className="st-desk">
        <aside className="panel st-guide">
          <div className="tag">
            {example ? <BookOpen /> : <Code2 />}
            {kit?.target || mode}
          </div>
          {original && (
            <>
              <p>{original.goal}</p>
              <details open>
                <summary>Build plan · 5–10 min rounds</summary>
                <ol>
                  {original.prompts.map((v, i) => (
                    <li key={i}>{v}</li>
                  ))}
                </ol>
                <p>
                  Complete the evidence files in your editor. The tests check
                  your declared behavior. A mentor assesses originality, scope
                  and research quality.
                </p>
                <a href={original.guide} target="_blank" rel="noreferrer">
                  Reference <ArrowUpRight size={14} />
                </a>
              </details>
            </>
          )}
          {editing && p.kind === "personal" ? (
            <>
              <label>
                Name
                <input
                  value={p.title}
                  maxLength={80}
                  onChange={(e) => update({ title: e.target.value })}
                />
              </label>
              <label>
                Project brief
                <textarea
                  rows={5}
                  value={p.brief}
                  maxLength={1800}
                  onChange={(e) => update({ brief: e.target.value })}
                />
              </label>
            </>
          ) : (
            <p>{p.brief}</p>
          )}
          {a && <p>{a.scope}</p>}
          {original && (
            <details open>
              <summary>Define your own checks</summary>
              <p>
                Enter one input and its expected output. Additional saved
                examples and your own tests are available in the optional
                project checks.
              </p>
              {p.specs?.map((pair, i) => (
                <div className="st-sample" style={{ marginTop: 12 }} key={i}>
                  <small>
                    {i === 0
                      ? "Challenge case"
                      : "Optional · " + inputLabels[i]}
                  </small>
                  {pair.map((v, k) => (
                    <Editor
                      key={k}
                      rows={2}
                      aria-label={inputLabels[i] + (k ? " expected" : " input")}
                      readOnly={!editing}
                      value={v}
                      maxLength={240}
                      placeholder={k ? "Expected output" : "Input"}
                      write={(entry) =>
                        update({
                          specs: p.specs?.map((r, j) =>
                            i === j
                              ? r.map((cell, c) => (c === k ? entry : cell))
                              : r,
                          ),
                        })
                      }
                    />
                  ))}
                </div>
              ))}
            </details>
          )}
          {deploy && (
            <>
              <h3>Acceptance criteria</h3>
              <p>{drill?.goal}</p>
              <button className="link" onClick={() => choose(exampleKit(kit!))}>
                Reopen worked answer <ChevronRight size={16} />
              </button>
            </>
          )}
          {mission && node && (
            <>
              <p>
                Extend the function at the bottom of main.py. The name original
                keeps the supplied function available. Preserve its behavior for
                ordinary inputs.
              </p>
              <button
                className="link"
                onClick={() => choose(studyProject(node!, a!, false))}
              >
                Reopen worked answer <ChevronRight size={15} />
              </button>
              <button className="link" onClick={() => reveal(!hint)}>
                <Lightbulb size={15} />
                Think it through
              </button>
              {hint && <p>{a!.hint}</p>}
              {!editing && !p.files[wireFile] ? (
                <p>
                  An earlier version earned this credit. Reopen the challenge on
                  the map to add the connection.
                </p>
              ) : (
                <Connection
                  node={node}
                  log={log}
                  open={(name) => {
                    open(name);
                    confirmRemove(false);
                    document.getElementById("project-source")?.scrollIntoView();
                  }}
                  result={passed ? integrated : undefined}
                />
              )}
            </>
          )}
          {sample && !drill?.file && !guided && (
            <div className="st-sample">
              {sample[0] && (
                <>
                  <small>EXAMPLE INPUT</small>
                  <code>{sample[0]}</code>
                </>
              )}
              <small>EXPECTED RESULT</small>
              <code>{sample[1]}</code>
            </div>
          )}
          {example && (
            <p>
              This copy stays intact. Use <b>Try the scenario</b> for a fresh
              challenge or <b>Make a copy</b> to experiment freely.
            </p>
          )}
          {a && (
            <details open={example}>
              <summary>Walk through the answer</summary>
              <ol>
                {a.walk.map((v, i) => (
                  <li key={i}>{v}</li>
                ))}
              </ol>
            </details>
          )}
          {kit && (
            <>
              <div className="callout clinical">
                <small>AT THE BEDSIDE</small>
                <p>{connections[kit.key]}</p>
              </div>
              <details open={example}>
                <summary>Deployment walkthrough</summary>
                <ol>
                  {kit.steps.map((v, i) => (
                    <li key={i}>{v}</li>
                  ))}
                </ol>
              </details>
              <p>
                The app runs the {web ? "page" : "application logic"} here.
                Service adapters, packaging and infrastructure are rehearsals.
                No external resources are provisioned.
              </p>
            </>
          )}
          {example && (
            <details>
              <summary>Your next scenario</summary>
              <p>{a?.assignment || kit?.exercise}</p>
            </details>
          )}
          {(a || kit) && (
            <details>
              <summary>Documentation</summary>
              {(a?.refs || [kit!.doc]).map((r, i) => (
                <a href={r} key={i} rel="noreferrer" target="_blank">
                  {new URL(r).hostname} · {i + 1} <ArrowUpRight size={14} />
                </a>
              ))}
            </details>
          )}
        </aside>
        <section className="panel st-editor" id="project-source">
          <div className="st-files">
            <select
              aria-label="Project file"
              value={file}
              onChange={(e) => {
                open(e.target.value);
                confirmRemove(false);
              }}
            >
              {Object.keys(p.files).map((n, i) => (
                <option key={n} value={n}>
                  {i + 1} / {Object.keys(p.files).length}　{n}
                </option>
              ))}
            </select>
            {editing && (
              <button className="link" onClick={() => add(!adding)}>
                <FilePlus2 size={16} />
                {adding ? "Cancel" : "Add file"}
              </button>
            )}
          </div>
          {mission && wireFile in p.files && (
            <div className="jr-filebar">
              <button
                aria-pressed={file === "main.py"}
                onClick={() => open("main.py")}
              >
                1 · Change the module
              </button>
              <button
                aria-pressed={file === "connect.py"}
                onClick={() => open("connect.py")}
              >
                2 · Connect to Harbor
              </button>
            </div>
          )}
          <div className="st-filelist">
            {Object.keys(p.files).map((f) => (
              <button
                key={f}
                aria-pressed={file === f}
                onClick={() => {
                  open(f);
                  confirmRemove(false);
                }}
              >
                {f}
              </button>
            ))}
          </div>
          {file === wireFile && mission && node && (
            <p className="jr-editor-hint">
              Return the text that solve needs. See “Connect {node.title}” for
              examples.
            </p>
          )}
          {adding && notice && <p role="alert">{notice}</p>}
          {adding && (
            <form
              className="st-actions"
              onSubmit={(e) => {
                e.preventDefault();
                const name = String(
                  new FormData(e.currentTarget).get("name"),
                ).trim();
                if (
                  !usableName(name) ||
                  Object.keys(p.files).some(
                    (f) => f.toLowerCase() === name.toLowerCase(),
                  ) ||
                  name === "studio-notes.md"
                ) {
                  say(
                    "Choose a new filename beginning with a letter. Use letters, digits, dots, underscores or hyphens.",
                  );
                  return;
                }
                if (update({ files: { ...p.files, [name]: "" } })) {
                  open(name);
                  add(false);
                  confirmRemove(false);
                }
              }}
            >
              <input
                aria-label="Filename"
                name="name"
                placeholder="helpers.py"
                maxLength={54}
                required
                autoFocus
              />
              <button className="secondary">Create file</button>
            </form>
          )}
          <button
            className="link"
            aria-pressed={wrap}
            onClick={() => setWrap(!wrap)}
          >
            {wrap ? "Use horizontal scroll" : "Wrap long lines"}
          </button>
          <Editor
            key={file}
            style={{
              whiteSpace: wrap ? "pre-wrap" : "pre",
              overflowWrap: wrap ? "anywhere" : "normal",
            }}
            className="st-source"
            aria-label={"Source code for " + file}
            readOnly={!editing}
            value={p.files[file]}
            write={edit}
            language={languageFor(file)}
            symbols="compact"
          />
          {editing && (
            <div className="st-actions st-symbols">
              {file !== homefile(p.platform) &&
                (!mission || file !== wireFile) && (
                  <button
                    onClick={() => {
                      if (!remove) {
                        confirmRemove(true);
                        return;
                      }
                      const files = { ...p.files };
                      delete files[file];
                      update({ files });
                      open(homefile(p.platform));
                      confirmRemove(false);
                    }}
                  >
                    {remove ? "Confirm removal" : "Remove file"}
                  </button>
                )}
            </div>
          )}
          <small>
            {info[p.platform]} Use fictional data and keep secrets out of saved
            work.
          </small>
          {!guided && !web && p.platform !== "SQL" && (
            <Editor
              label="Run input"
              rows={2}
              maxLength={1800}
              value={entry}
              write={input}
            />
          )}
          <Requirements
            supplied={
              guided && drill?.file && p.kit !== "db"
                ? "Edit " +
                  drill.file +
                  " in this project. The challenge checks the requested settings."
                : web
                  ? "The preview uses the files in this project."
                  : p.platform === "SQL"
                    ? "A fresh database starts with schema.sql and seed.sql."
                    : guided
                      ? "Run and submit use the same challenge input below."
                      : "Run uses your input. Run tests executes the project checks."
            }
            write={
              guided && drill?.file && p.kit !== "db"
                ? drill.goal
                : web
                  ? "Give the page a language, title, mobile viewport and main region. Include every referenced local file."
                  : p.platform === "SQL"
                    ? guided
                      ? "Return the IDs of the north tasks in the final result."
                      : "Write query.sql and a checks.sql that returns 1 for every assertion."
                    : (p.platform === "Python"
                        ? "Use solve(line) in main.py, or read input() and print the result."
                        : "Use solve(line) or log the result in main.js.") +
                      (guided
                        ? " Additional checks and notes are optional."
                        : " Keep your assertions in the checks file.")
            }
          />
          {kit && (
            <details className="steps">
              <summary>Optional package review · {kit.title}</summary>
              <p>
                For the complete package, supply nonempty files for{" "}
                {Object.keys(kit.files)
                  .filter((k) => k !== "README.md")
                  .join(", ")}
                . JSON and manifest files must parse.
              </p>
              {p.variation && drill && (
                <>
                  <p>{drill.goal}</p>
                </>
              )}
            </details>
          )}
          {!web && (
            <details className="steps">
              <summary>Checks in this draft</summary>
              <pre>
                {p.files[
                  p.platform === "SQL"
                    ? "checks.sql"
                    : p.platform === "Python"
                      ? "checks.py"
                      : "checks.js"
                ] || "No additional project checks yet."}
              </pre>
            </details>
          )}
          {!web && p.platform !== "SQL" && !(p.variation && drill?.file) && (
            <Cases
              rows={guided && single ? [single] : all}
              showResult={!guided || !!original}
              label="Project cases"
              input="Supplied text"
              target="Expected result as text"
              format={(v) => JSON.stringify(v)}
            />
          )}
          {guided && (
            <p>
              {explored
                ? "Part 2 of 2 · Inspect the result, revise if needed and submit this version on the same case."
                : settings
                  ? "Part 1 of 2 · Preview your configuration locally. No commands will run."
                  : web
                    ? "Part 1 of 2 · Preview your page and try its controls."
                    : "Part 1 of 2 · Run your code on the supplied input and inspect the result."}
            </p>
          )}
          <div className="st-actions" id="project-checks">
            <button
              className={guided && explored ? "secondary" : "primary"}
              onClick={() => run()}
              disabled={running}
            >
              <Play size={16} fill="currentColor" />
              {web || settings ? "Preview" : "Run"}
            </button>
            {(!guided || explored) && (
              <button
                className={guided ? "primary" : "secondary"}
                onClick={() => run(true)}
                disabled={running}
              >
                <FlaskConical size={17} />
                {guided ? "Submit solution" : web ? "Check page" : "Run tests"}
              </button>
            )}
            {guided && (
              <button
                className="link"
                onClick={() => run(true, true)}
                disabled={running}
              >
                Run full project checks · optional
              </button>
            )}
            {running && (
              <button
                className="link"
                onClick={() => {
                  cancel.current();
                  busy(false);
                  result("Stopped.");
                }}
              >
                Stop
              </button>
            )}
          </div>
          {preview > 0 && <Frame p={p} key={preview} />}
          {(output || running) && (
            <pre role="status" className="st-output">
              {running && p.platform !== "Python"
                ? "Running " + p.platform + "…"
                : output}
            </pre>
          )}
          {notice && (
            <p role="status" className="st-notice">
              {notice}
            </p>
          )}
          {editing && (
            <div className="st-release">
              <h3>
                <Rocket size={18} />
                Release to Portfolio
              </h3>
              <p>
                Save a private, runnable version. Your draft stays editable, and
                the last release remains available for rollback.
              </p>
              <label>
                Engineering notes
                <textarea
                  rows={3}
                  maxLength={2200}
                  value={p.notes}
                  placeholder="Explain a decision, the evidence you tested and one remaining limitation."
                  onChange={(e) => update({ notes: e.target.value })}
                />
              </label>
              <div className="st-actions">
                {!eligible && (
                  <button
                    className="secondary"
                    onClick={() => release()}
                    disabled={!passed || !p.title.trim()}
                  >
                    Release v
                    {Math.max(live?.revision || 0, prev?.revision || 0) + 1}
                  </button>
                )}
                {live && (
                  <button className="link" onClick={() => choose(live, "live")}>
                    <History size={16} />
                    View v{live.revision}
                  </button>
                )}
              </div>
              {!passed && (
                <small>
                  Pass{" "}
                  {guided
                    ? "the challenge"
                    : web
                      ? "the page checks"
                      : "the tests"}{" "}
                  on this draft to release it.
                </small>
              )}
              {original && (
                <>
                  <h3>Original build credit</h3>
                  {eligible ? (
                    <>
                      <small>
                        {docIssue
                          ? "For mentor review · " + docIssue
                          : "Your documentation is ready for mentor review."}
                      </small>
                      <button
                        className="primary"
                        disabled={!passed}
                        onClick={() => release(true)}
                      >
                        {log["pass." + p.id]
                          ? "Release revision"
                          : "Release for 500 XP"}
                      </button>
                    </>
                  ) : (
                    <small>
                      Practice now. Submit for credit after the stage exam.
                    </small>
                  )}
                </>
              )}
              {deploy && (
                <>
                  <h3>Deployment credit</h3>
                  {eligible ? (
                    <>
                      <p>
                        Pass the challenge and save a private release. You can
                        record a failure and recovery plan in the notes.
                      </p>
                      <button
                        className="primary"
                        disabled={!passed}
                        onClick={() => release(true)}
                      >
                        {log["pass." + p.id]
                          ? "Release revision"
                          : "Release for 150 XP"}
                      </button>
                    </>
                  ) : (
                    <small>
                      Practice now. Submit for course credit once you reach this
                      deployment.
                    </small>
                  )}
                </>
              )}
              {mission && (
                <>
                  <h3>Course credit</h3>
                  {notice && <p className="st-notice">{notice}</p>}
                  {locked ? (
                    <p>
                      Practice anytime. Submit for XP when you reach this
                      project on the course map.
                    </p>
                  ) : (
                    <>
                      <p>
                        Pass the challenge to submit. Full dispatch checks and
                        engineering notes are optional.
                      </p>
                      <div className="st-actions">
                        <button
                          className="primary"
                          disabled={!passed}
                          onClick={submit}
                        >
                          {log["pass." + node!.id]
                            ? "Resubmit project"
                            : "Submit for " + node!.xp + " XP"}
                        </button>
                        {log["pass." + node!.id] && (
                          <button className="secondary" onClick={next}>
                            Continue <ChevronRight size={16} />
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          )}
          {!draft && (
            <div className="st-release">
              <h3>
                <CheckCircle2 size={18} />
                {version === "submitted"
                  ? "Submitted work"
                  : "Saved privately in Portfolio"}
              </h3>
              <p>{p.notes}</p>
              <div className="st-actions">
                {(deploy || original) && log["pass." + p.id] && (
                  <button className="primary" onClick={next}>
                    Continue <ChevronRight size={16} />
                  </button>
                )}
                {prev && version === "live" && (
                  <button className="link" onClick={() => choose(prev, "prev")}>
                    <History size={16} />
                    Inspect v{prev.revision}
                  </button>
                )}
                {version === "prev" && live && (
                  <>
                    <button
                      className="secondary"
                      onClick={() => {
                        save("proof.studio.prev." + p.id, live);
                        save("proof.studio.live." + p.id, p);
                        choose(p, "live");
                      }}
                    >
                      Roll back to v{p.revision}
                    </button>
                    <button
                      className="link"
                      onClick={() => choose(live, "live")}
                    >
                      Keep current release
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
