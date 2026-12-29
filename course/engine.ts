import { sameOutput } from "./output.ts";
import { mistake } from "./review.ts";
export const stages = ["Foundations", "Bachelor’s", "Master’s", "Doctoral"];
export type Teaching = {
  foundation: string;
  steps: string[];
  trap: string;
  question: string;
  explanation: string;
  desktop?: string[];
  phone?: string[];
  output?: string;
  objective?: string;
  workshop?: { label: string; steps: string[]; refs: string[] };
};
export type Lab = {
  primer?: import("./basics.ts").Primer;
  application?: {
    type: "review" | "trace";
    origin: string;
    answer: string;
    line?: string;
    example?: import("./stack.ts").Case;
  };
  teaching?: Teaching;
  addition?: number;
  before?: number;
  runnable?: boolean;
  title: string;
  refs: string[];
  why: string;
  er: string;
  demo: string;
  task: string;
  code: string;
  hint: string;
};
export type Build = {
  title: string;
  tools: string;
  brief: string;
  files: string[];
  cases: string[][];
  prize: string;
};
export type Subject = {
  id: number;
  stage: number;
  name: string;
  lessons: Lab[];
  project: Build;
  capstone?: Build;
};
export type Node = {
  id: string;
  si: number;
  ordinal?: number;
  kind: "level" | "exam" | "project" | "final" | "cap";
  title: string;
  tests: Lab[];
  build?: Build;
  xp: number;
};
export type Log = Record<string, { at: number; value: any }>;
export function makePath(course: Subject[]) {
  const path: Node[] = [];
  course.forEach(({ id, lessons, stage, project, capstone }, si) => {
    const add = (
      kind: Node["kind"],
      title: string,
      xp: number,
      tests: Lab[],
      build?: Build,
      num = 0,
    ) =>
      path.push({
        id: id + "-" + kind + "-" + num,
        si,
        kind,
        title,
        xp,
        tests,
        build,
      });
    let original = 0;
    lessons.forEach((lab, i) => {
      if (lab.addition) {
        path.push({
          id: id + "-start-" + lab.addition,
          si,
          kind: "level",
          title: lab.title,
          tests: [lab],
          xp: 50,
          ordinal: i + 1,
        });
      } else {
        add("level", lab.title, 50, [lab], undefined, ++original);
        path[path.length - 1].ordinal = i + 1;
      }
    });
    const originalLabs = lessons.filter((l) => !l.addition);
    add("exam", "Subject exam", 150, [
      ...originalLabs,
      ...lessons.filter((l) => l.addition),
    ]);
    add("project", project.title, 300, [], project);
    if (capstone) {
      const cumulative = course
        .slice(0, si + 1)
        .flatMap((s) =>
          s.lessons
            .filter((l) => !l.addition)
            .filter(
              (_, i, old) =>
                i === (stage + s.id) % old.length ||
                (s.stage === stage && i === (stage + s.id + 2) % old.length),
            ),
        );
      add("final", stages[stage] + " exam", 400, [
        ...cumulative,
        ...course
          .filter((s) => s.stage === stage)
          .map((s) => s.lessons[0])
          .filter((l) => l.addition),
      ]);
      add("cap", capstone.title, 800, [], capstone);
    }
  });
  return path;
}
export const expand = (s: string, v: number) =>
  s
    .replace(/~([^~]+)~/g, (_, a) => {
      const t = a.split(";");
      return t[v % t.length];
    })
    .replace(/%([nwm])([+-]\d+)?/g, (_, k, x) =>
      k === "w"
        ? ["bay", "room", "zone", "desk", "unit", "team", "ward", "station"][v]
        : String(
            ([3, 7, 4, 9, 6, 8, 5, 10][v] + Number(x || 0)) *
              (k === "m" ? 2 : 1),
          ),
    );
export function problem(l: Lab, v: number) {
  if (l.application)
    return {
      task: l.task,
      code: l.code,
      answer: l.application.answer,
      prediction: true,
      repair: false,
    };
  const [src, out] = expand(l.code, v).split("⇒");
  const slots = [...src.matchAll(/«([^»]+)»/g)].map((m) => m[1]);
  const prediction =
    out !== undefined && (!slots.length || [1, 3, 5, 7].includes(v));
  const choice = [0, 1, 1, 2, 2, 0, 1, 1][v] % slots.length;
  let n = 0;
  const code = src.replace(/«([^»]+)»/g, (_, token) =>
    !prediction && n++ === choice ? "____" : token.split("¬")[0],
  );
  const goal = expand(l.task, v);
  const ask =
    slots.length && out !== undefined
      ? goal
          .replace(
            " When asked for output, type only what appears on the screen.",
            "",
          )
          .replace(
            / Predict (?:what the repaired expression displays|whether hostname checking is enabled)\./,
            "",
          )
          .replace(
            / Fill the (strict comparison|comparison) or (report the Boolean|predict the decision for the submitted number of jobs)\./,
            " Fill the comparison.",
          )
          .replace(" and predict its value.", ".")
      : goal;
  if (v === 4 && !prediction) {
    const bad = mistake(slots[choice]);
    if (bad)
      return {
        code: code.replace("____", "⟦" + bad + "⟧"),
        answer: slots[choice],
        task: ask + " Correct the marked token.",
        prediction: false,
        repair: true,
      };
  }
  return {
    code,
    task:
      prediction && slots.length
        ? l.title === "Reading files"
          ? "Use the file description in the comment. How many lines will this program count?"
          : "Read the completed code. What result does it produce?"
        : ask,
    answer: prediction ? out : slots[choice],
    prediction,
  };
}
export function check(typed: string, key: string, exactOutput = false) {
  const norm = (s: string) =>
    s.trim().replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
  if (exactOutput) return sameOutput(norm(key), norm(typed));
  return key.split("¬").some((k) => {
    if (sameOutput(norm(k), norm(typed))) return true;
    if (
      /^(SELECT|FROM|WHERE|JOIN|INSERT|COUNT|GROUP BY|COMMIT|ROLLBACK|BEGIN|EXPLAIN|ANALYZE|MATCH|RETURN|ORDER BY|CREATE INDEX|ADD COLUMN|PRIMARY KEY|FOREIGN KEY|ALTER TABLE|UNIQUE|NOT NULL|HAVING|REFERENCES|SET|EX|ASC|DESC|VACUUM|AVG|LIMIT|CHECK|INNER JOIN|DISTINCT|ON)$/i.test(
        k,
      ) &&
      norm(typed).replace(/\s+/g, " ").toUpperCase() === k
    )
      return true;
    return (
      /^-?\d+(\.\d+)?$/.test(k) &&
      /^-?\d+(\.\d+)?$/.test(norm(typed)) &&
      +typed === +k
    );
  });
}
export function reviews(path: Node[], log: Log, now = Date.now()) {
  return path
    .flatMap((node) => {
      const pass = log["pass." + node.id];
      if (node.kind !== "level" || !pass) return [];
      const tries = [0, 1, 2].find((i) => !log["review." + node.id + "-" + i]);
      if (tries === undefined) return [];
      const base =
        tries === 0 ? pass.at : log["review." + node.id + "-" + (tries - 1)].at;
      const due = base + [2, 5, 14][tries] * 86400000;
      return [{ node, tries, due, ready: due <= now }];
    })
    .sort((a, b) => a.due - b.due);
}
export const ranks = [
  "Rookie",
  "Explorer",
  "Builder",
  "Developer",
  "Engineer",
  "Architect",
  "Researcher",
  "Principal",
  "Fellow",
  "Distinguished fellow",
  "Faculty mentor",
  "Chancellor",
];
export const targets = [
  0, 500, 1500, 3000, 5000, 8000, 11000, 15000, 19000, 35000, 55000, 78000,
];
export function progress(path: Node[], log: Log) {
  let i = path.findIndex((n) => !log["pass." + n.id]);
  if (i === -1) i = path.length;
  const xp =
    path.filter((n) => log["pass." + n.id]).reduce((sum, n) => sum + n.xp, 0) +
    Object.keys(log).filter((k) => k.startsWith("review.")).length * 25;
  return { index: i, xp, rank: targets.filter((t) => t <= xp).length - 1 };
}
export function verifyProof(node: Node, data: any) {
  const build = node.build;
  if (
    !build ||
    data?.id !== node.id ||
    data.ok !== true ||
    !Array.isArray(data.outputs) ||
    !data.files ||
    typeof data.files !== "object" ||
    Array.isArray(data.files)
  )
    return false;
  const validDigest = (file: string) => /^[0-9a-f]{64}$/.test(data.files[file]);
  if (data.version === 2)
    return (
      data.outputs.length === 1 &&
      sameOutput(build.cases[0][1], data.outputs[0]) &&
      Object.keys(data.files).every(
        (file) => build.files.includes(file) && validDigest(file),
      )
    );
  return (
    data.version === 1 &&
    data.outputs.length === build.cases.length &&
    build.cases.every((c, i) => sameOutput(c[1], data.outputs[i])) &&
    build.files.every(validDigest)
  );
}
