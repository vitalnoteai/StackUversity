"use client";
import { FieldItems, matches } from "./field";
import { objectives, groups } from "../course/paths/program";
import { tracks as pathways, line } from "../course/paths/sequence";
import { useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  Search,
  BookOpen,
  FlaskConical,
} from "lucide-react";
import { type Entry, isDone } from "../course/stack";
import type { Log } from "../course/engine";
import subjects from "../course/content.json";
import { NativeLab } from "./native-lab";
import { Sources, Rich, Steps } from "./teaching";
import { Snippet } from "./snippet";
const tracks: Record<string, string> = {
  "logic-math": "Proof techniques",
  "alg-design": "Algorithm design",
  "alg-scale": "Streaming algorithms & complexity",
  digital: "Digital logic & architecture",
  kernels: "Operating systems",
  parallel: "Parallel computing",
  transport: "Network protocols",
  storage: "Storage engines",
  mobile: "Mobile systems",
  graphics: "Graphics & geometry",
  hci: "Human-computer interaction",
  architecture: "Software design",
  languages: "Programming languages & compilers",
  computation: "Computability & complexity",
  release: "Release engineering & SRE",
  replication: "Distributed algorithms",
  inference: "Statistical inference",
  planning: "Search & planning",
  unsupervised: "Unsupervised learning",
  language: "Natural language processing",
  perception: "Computer vision",
  decision: "Reinforcement learning",
  generative: "Generative models",
  efficient: "Accelerators & efficiency",
};
const alignment = [
  [
    "ACM, IEEE-CS and AAAI · CS2023 knowledge areas",
    "https://csed.acm.org/knowledge-areas/",
  ],
  [
    "IEEE Computer Society · SWEBOK",
    "https://www.computer.org/education/bodies-of-knowledge/software-engineering",
  ],
  [
    "MIT · Computer science and engineering",
    "https://www.eecs.mit.edu/academics/undergraduate-programs/curriculum/6-3-computer-science-and-engineering/",
  ],
  [
    "MIT · AI and decision making",
    "https://www.eecs.mit.edu/academics/undergraduate-programs/curriculum/6-4-artificial-intelligence-and-decision-making/",
  ],
  [
    "Carnegie Mellon · AI curriculum",
    "https://www.cs.cmu.edu/bs-in-artificial-intelligence/curriculum",
  ],
  [
    "Carnegie Mellon · Project studio",
    "https://mse.s3d.cmu.edu/applicants/mse-as/studio.html",
  ],
  [
    "Stanford · Graduate breadth",
    "https://www.cs.stanford.edu/ms-requirements-breadth",
  ],
  [
    "Stanford · Research proposal",
    "https://www.cs.stanford.edu/phd-program-requirements-thesis-proposal",
  ],
  [
    "Stanford · Oral examination",
    "https://www.cs.stanford.edu/phd-program-requirements-university-oral-examination",
  ],
];
export function Catalog({
  nodes,
  log,
  current,
  open,
  exit,
  copy,
}: {
  copy: (id: string, p: any) => void;
  nodes: Entry[];
  log: Log;
  current?: Entry;
  open: (n: Entry) => void;
  exit: () => void;
}) {
  const [q, search] = useState(""),
    [si, subject] = useState(-1),
    [section, tab] = useState(0),
    [limit, more] = useState(25),
    [lab, show] = useState<Entry>();
  const [area, chooseArea] = useState(0),
    [path, setPath] = useState("");
  const applied = objectives.filter(
    (o) =>
      matches(o, q, si) &&
      (section !== 5 ||
        ((!area || o.area === area) && (!path || line(o) === path))),
  );
  const values = nodes.filter(
    (n) => n.kind === "level" && !n.work && (!n.skill || n.part === "trace"),
  );
  const subsets = [
    values,
    values.filter((n) => n.native?.advanced),
    values.filter((n) => n.native && !n.native.advanced),
    values.filter((n) => n.skill?.track),
    values.filter((n) => n.deployment),
  ];
  const filtered = (subsets[section] || []).filter((n) => {
    if (si >= 0 && n.si !== si) return false;
    const a = n.native || n.skill || n.tests[0];
    const index = [
      n.title,
      n.skill?.tools,
      n.native?.tools,
      n.native?.lang,
      n.deployment?.lesson,
      subjects[n.si].name,
      tracks[n.skill?.track || ""],
      n.skill?.setup,
      a?.task,
      a?.why,
      n.warm?.task,
    ]
      .flat()
      .join(" ")
      .toLowerCase();
    return q
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .every((w) => index.includes(w));
  });
  if (lab)
    return (
      <NativeLab
        node={lab}
        copy={copy}
        log={log}
        exit={() => show(undefined)}
        next={() => show(undefined)}
        save={() => {}}
        sandbox
      />
    );
  return (
    <main className="wrap studio st-native">
      <div className="st-bar">
        <button className="link" onClick={exit}>
          <ArrowLeft size={16} />
          Campus
        </button>
        <span>24 subjects</span>
      </div>
      <h1>Skill catalog</h1>
      <p>
        Find lessons, tools and methods across the course. Practice at any
        stage. Complete quests in sequence and submit real work for independent
        review.
      </p>
      <div className="st-tabs">
        {[
          "All skills",
          "Advanced systems",
          "Applied labs",
          "Advanced tracks",
          "Deployments",
          "Tools and methods",
        ].map((v, i) => (
          <button
            key={v}
            aria-pressed={section === i}
            onClick={() => {
              tab(i);
              chooseArea(0);
              more(25);
            }}
          >
            {v} <span>{subsets[i]?.length ?? objectives.length}</span>
          </button>
        ))}
      </div>
      <div className="st-search">
        <label>
          <Search size={16} />
          <input
            type="search"
            aria-label="Search all skills"
            value={q}
            onChange={(e) => {
              search(e.target.value);
              more(25);
            }}
            placeholder="e.g. SQL, iOS, robotics"
          />
        </label>
        <select
          style={{ maxWidth: 330, margin: 0 }}
          aria-label="Subject"
          value={si}
          onChange={(e) => {
            subject(Number(e.target.value));
            more(25);
          }}
        >
          <option value={-1}>All subjects</option>
          {subjects.map((s, i) => (
            <option key={i} value={i}>
              {s.id}. {s.name}
            </option>
          ))}
        </select>
        {section === 5 && (
          <select
            aria-label="Area"
            value={area}
            style={{ maxWidth: 330, margin: 0 }}
            onChange={(e) => {
              chooseArea(Number(e.target.value));
              setPath("");
            }}
          >
            <option value={0}>All areas</option>
            {groups.map(([name], i) => (
              <option key={name} value={i + 1}>
                {i + 1}. {name}
              </option>
            ))}
          </select>
        )}
        {section === 5 && (
          <select
            aria-label="Learning pathway"
            style={{ maxWidth: 330, margin: 0 }}
            value={path}
            onChange={(e) => {
              chooseArea(0);
              setPath(e.target.value);
              subject(-1);
              search("");
            }}
          >
            <option value="">All pathways</option>
            {pathways.map((t) => (
              <option value={t.id} key={t.id}>
                {t.name} · {t.count}
              </option>
            ))}
          </select>
        )}
        <small>
          {filtered.length +
            (section === 5 || (!section && q.trim()) ? applied.length : 0)}{" "}
          results
        </small>
      </div>
      {(section === 5 || (!section && q.trim())) && (
        <FieldItems
          key={q + "-" + area + "-" + si + path}
          items={applied}
          limit={section === 5 ? 15 : 4}
        />
      )}
      <div className="catalog-list">
        {filtered.slice(0, limit).map((n) => {
          const skill = n.skill,
            a = n.native || skill || n.tests[0],
            track = tracks[skill?.track || ""],
            title = subjects[n.si].name;
          const group = skill ? nodes.filter((x) => x.skill === skill) : [n],
            active = group.find((v) => v.id === current?.id) || n;
          return (
            <details className="panel" key={n.id}>
              <summary>
                <span>
                  <small>
                    {title} ·{" "}
                    {track ||
                      n.deployment?.target ||
                      n.native?.lang ||
                      (skill ? "Workshop" : "Core lesson")}
                  </small>
                  {n.title}
                </span>
                <ChevronRight size={17} />
              </summary>
              {(n.native || skill?.tools) && (
                <div className="tag">
                  <FlaskConical />
                  {(n.native?.tools || skill?.tools)?.join(" · ")}
                </div>
              )}
              {n.deployment && (
                <>
                  <p>{n.deployment.lesson}</p>
                  <p>{n.deployment.exercise}</p>
                  <Sources refs={[n.deployment.doc]} />
                </>
              )}
              {a?.why && (
                <p>
                  <Rich s={a.why} />
                </p>
              )}
              {a?.er && (
                <div className="callout clinical">
                  <p>{a.er}</p>
                </div>
              )}
              {a?.demo && <Snippet text={a.demo} />}
              {skill && <Steps steps={skill.steps} />}
              {skill?.setup && (
                <p>
                  <b>Optional tool setup</b>
                  <br />
                  {skill.setup}
                </p>
              )}
              <p>
                <Rich s={n.warm?.task || n.practical?.task || a?.task || ""} />
              </p>
              <div className="st-actions">
                {n.native && (
                  <button
                    className="secondary"
                    onClick={() => {
                      show(n);
                      window.scrollTo(0, 0);
                    }}
                  >
                    Practice in {n.native.lang}
                  </button>
                )}
                {active?.id === current?.id || isDone(active, log) ? (
                  <button className="link" onClick={() => open(active)}>
                    Open level <ChevronRight size={15} />
                  </button>
                ) : (
                  <small>Course credit unlocks in sequence</small>
                )}
              </div>
              {(a?.refs || n.practical?.refs) && (
                <Sources refs={a?.refs || n.practical?.refs || []} />
              )}
            </details>
          );
        })}
        {limit < filtered.length && (
          <button className="secondary" onClick={() => more(limit + 30)}>
            Show more
          </button>
        )}
        <details className="panel">
          <summary>
            <span>
              <small>Program design</small>Curriculum references
            </span>
            <BookOpen size={19} />
          </summary>
          <p>
            These reference points informed the breadth, project sequence and
            research defenses. StackUversity is an independent practice program.
            It does not confer academic credit or a degree.
          </p>
          {alignment.map(([v, url]) => (
            <p key={url}>
              <a target="_blank" rel="noreferrer" href={url}>
                {v}
              </a>
            </p>
          ))}
        </details>
      </div>
    </main>
  );
}
