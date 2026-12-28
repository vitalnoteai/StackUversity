import {
  makePath,
  check,
  problem,
  progress,
  expand,
  reviews,
  verifyProof,
} from "./engine.ts";
import { catalog } from "./catalog.ts";
import { kickoff, command } from "./build-start.ts";
import { milestones } from "./milestones.ts";
import { verifier } from "./verifier.ts";
import fs from "node:fs";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
process.chdir(import.meta.dirname);
const sources = JSON.parse(fs.readFileSync("references.json")),
  data = [],
  total =
    process.argv[2] === undefined ? catalog.count : Number(process.argv[2]);
assert(
  Number.isInteger(total) && total >= 1 && total <= catalog.count,
  "Specify a subject count from 1 to " + catalog.count,
);
const report = [];
const deep = Object.assign(
  {},
  ...fs
    .readdirSync("depth")
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync("depth/" + f))),
);
const openings = Object.assign(
  {},
  ...fs
    .readdirSync("openings")
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync("openings/" + f))),
);
const workstation = new Map();
for (const g of JSON.parse(fs.readFileSync("workstations.json"))) {
  const refs = g.src.split(" ").map((key) => {
    assert.ok(
      sources[key]?.startsWith("https://"),
      "Missing tool source " + key,
    );
    return sources[key];
  });
  for (const name of g.titles) {
    assert(!workstation.has(name), "Duplicate workshop for " + name);
    workstation.set(name, { label: g.label, steps: g.steps, refs });
  }
}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "peak-check-"));
const read = (s) =>
  s.replaceAll("\\n", "\n").replaceAll("¦", "|").replaceAll("¶", "\\");
for (let id = 1; id <= total; id++) {
  let py = [],
    varChecks = 0;
  const filename = String(id).padStart(2, "0") + ".txt";
  const [name, ...lines] = fs
    .readFileSync(filename, "utf-8")
    .trim()
    .split(/\r?\n/)
    .filter(Boolean);
  const stage = catalog.stageFor(id);
  const subject = { id, stage, name, lessons: [] },
    linesReport = [];
  const inserted = openings[id] || [];
  if (!process.env.AUTHORING)
    assert.ok(inserted.length, "Missing subject orientation for " + id);
  const combined = lines.flatMap((line, i) => [
    ...inserted.filter((x) => x.before === i + 1).map((x) => x.line),
    line,
  ]);
  for (const line of combined) {
    if (line.startsWith("!")) {
      const [title, tools, brief, files, raw, prize] = line.slice(1).split("|");
      let cases = raw.split(";").map((s) => s.split("→"));
      assert.ok(
        prize &&
          brief.length > 55 &&
          cases.length >= 2 &&
          cases.every((c) => c.length === 2 && c[0] && c[1]),
        title,
      );
      subject[subject.project ? "capstone" : "project"] = {
        title,
        tools,
        brief,
        files: files.split(","),
        cases,
        prize,
      };
      continue;
    }
    const [title, src, why, er, demo, task, code, hint, mode] = line
      .split("|")
      .map(read);
    const refs = src.split(" ").map((k) => {
      assert.ok(sources[k]?.startsWith("https://"), title + " bad ref " + k);
      return sources[k];
    });
    assert.ok(
      hint &&
        why.length >= 40 &&
        er.length >= 20 &&
        demo &&
        task &&
        code &&
        hint.length > 12,
      title + " invalid row",
    );
    const l = { title, refs, why, er, demo, task, code, hint };
    const extra = inserted.find((x) => x.line === line);
    if (extra) {
      l.addition = extra.key;
      l.before = extra.before;
    }
    const t = extra?.teaching || deep[title];
    if (t) {
      assert.ok(
        t.foundation?.length > 60 &&
          Array.isArray(t.steps) &&
          t.steps.length >= 2 &&
          t.steps.every((x) => x.length >= 12) &&
          t.trap?.length >= 28 &&
          t.question?.length >= 15 &&
          t.explanation?.length >= 30,
        "Teaching notes incomplete: " + title,
      );
      if (extra && extra.before === 1)
        assert.ok(
          t.phone.length && t.desktop.length >= 2,
          "No concrete setup: " + title,
        );
      l.teaching = { ...t };
      if (workstation.has(title)) l.teaching.workshop = workstation.get(title);
    } else assert.ok(process.env.AUTHORING, "No teaching notes: " + title);
    const variants = new Set();
    for (let v = 0; v < 7; v++) {
      let p = problem(l, v);
      assert.ok(
        p.answer &&
          p.answer.trim() &&
          p.code &&
          !/«|»|%n|%w|%m|~[^~]+~/.test(p.code + p.answer + p.task),
        title + " " + JSON.stringify(p),
      );
      assert.equal(
        p.code.split(p.repair ? "⟦" : "____").length,
        p.prediction ? 1 : 2,
        title,
      );
      assert.ok(check(p.answer.split("¬")[0], p.answer), title);
      assert.ok(
        !check("", p.answer) &&
          !check("wrong!", p.answer) &&
          !check(p.answer + "?", p.answer),
        title,
      );
      variants.add(p.task + "\n" + p.code);
      const [body, expected] = expand(code, v)
        .replace(/«([^»]+)»/g, (_, s) => s.split("¬")[0])
        .split("⇒");
      if (["py", "parse", "torch"].includes(mode))
        py.push([
          title,
          body,
          mode === "py" || (mode === "torch" && process.env.TORCH_TEST === "1")
            ? expected?.split("¬")[0]
            : null,
        ]);
      if (mode === "c" && (!process.env.INCREMENT || id === total)) {
        execFileSync(
          "gcc",
          ["-x", "c", "-std=c17", "-o", tmp + "/probe", "-"],
          {
            input: "#include <stdio.h>\nint main(void){" + body + ";return 0;}",
          },
        );
        assert.equal(
          execFileSync(tmp + "/probe", { timeout: 1000 })
            .toString()
            .trim(),
          expected,
          title,
        );
      }
      if (mode === "js") {
        let output = "";
        Function("console", body)({ log: (x) => (output += String(x)) });
        assert.equal(output, expected.split("¬")[0], title);
      }
      varChecks++;
    }
    assert.ok(variants.size === 7, title + " needs variation");
    subject.lessons.push(l);
    linesReport.push(
      "- [x] " +
        title +
        " (" +
        variants.size +
        " distinct prompts" +
        (mode === "py" ||
        mode === "js" ||
        mode === "c" ||
        (mode === "torch" && process.env.TORCH_TEST === "1")
          ? ", runtime checked"
          : ["parse", "torch"].includes(mode)
            ? ", syntax checked"
            : "") +
        ")",
    );
  }
  if (py.length && (!process.env.INCREMENT || id === total))
    execFileSync(
      "python3",
      [
        "-c",
        String.raw`import sys,json,io,contextlib
for title,body,expected in json.load(sys.stdin):
 try:
  prog=compile(body,title,'exec')
  if expected is not None:
   stream=io.StringIO()
   with contextlib.redirect_stdout(stream):exec(prog,{})
   assert stream.getvalue().strip()==expected,(title,body,stream.getvalue(),expected)
 except:
  print(title,body,file=sys.stderr)
  raise`,
      ],
      { input: JSON.stringify(py), cwd: tmp, timeout: 40000 },
    );
  assert.ok(
    subject.project &&
      subject.lessons.length >= 4 &&
      catalog.ends.includes(id) === !!subject.capstone,
    name,
  );
  assert.equal(
    subject.lessons.length,
    catalog.subjects[id - 1].baseLessons + inserted.length,
    subject.name,
  );
  data.push(subject);
  const section = makePath(data).filter((n) => n.si === id - 1);
  for (const n of section) {
    if (n.build) {
      assert.ok(
        milestones(n).length === 3 &&
          milestones(n).every((x) => x.length >= 60),
        n.title,
      );
      assert.ok(kickoff(n)?.length > 60 && command(n), n.title);
      if (process.env.INCREMENT && id < total) {
        linesReport.push("- [x] " + n.kind + " • " + n.title + " (prior run)");
        continue;
      }
      const b = n.build;
      fs.writeFileSync(tmp + "/verify.py", verifier(n));
      function artifact(f) {
        if (f.endsWith(".py"))
          return "# " + f + "\ndef sample():\n    return 1\n";
        if (f.endsWith(".sql")) return "-- " + f + "\nSELECT 1 AS checks;";
        if (f.endsWith(".csv")) return "kind,value\n" + f + ",synthetic\n";
        if (f.endsWith(".ipynb"))
          return JSON.stringify({
            cells: [{ cell_type: "code", source: ["print(1)"] }],
          });
        if (f.endsWith(".json"))
          return JSON.stringify({ mode: "training", name: f });
        if (f.endsWith(".diff"))
          return "--- a/sample\n+++ b/sample\n@@ -1 +1 @@\n-0\n+1\n";
        return (
          f +
          " " +
          "Synthetic verification fixture for positive and negative tests. ".repeat(
            4,
          )
        );
      }
      for (const f of b.files) fs.writeFileSync(tmp + "/" + f, artifact(f));
      const run = (script) =>
        execFileSync("python3", ["verify.py", "--", "python3", "-c", script], {
          cwd: tmp,
          stdio: "pipe",
        });
      assert.throws(() => run('print("invalid")'));
      const first = tmp + "/" + b.files[0];
      fs.writeFileSync(first, "short");
      assert.throws(() =>
        run(
          "print(" + JSON.stringify(Object.fromEntries(b.cases)) + "[input()])",
        ),
      );
      fs.writeFileSync(first, artifact(b.files[0]));
      const malformed = b.files.find((f) =>
        /\.(py|csv|ipynb|json|sql|diff|md)$/.test(f),
      );
      if (malformed) {
        fs.writeFileSync(
          tmp + "/" + malformed,
          "invalid artifact %% impossible",
        );
        assert.throws(() =>
          run(
            "print(" +
              JSON.stringify(Object.fromEntries(b.cases)) +
              "[input()])",
          ),
        );
        fs.writeFileSync(tmp + "/" + malformed, artifact(malformed));
      }
      run(
        "print(" + JSON.stringify(Object.fromEntries(b.cases)) + "[input()])",
      );
      const receipt = JSON.parse(
        fs.readFileSync(tmp + "/stackuversity.json", "utf-8"),
      );
      assert.ok(verifyProof(n, receipt));
      receipt.outputs[0] = "invalid";
      assert.ok(!verifyProof(n, receipt));
      linesReport.push(
        "- [x] " +
          n.kind +
          " • " +
          n.title +
          " (" +
          b.cases.length +
          " fixture checks)",
      );
    } else if (n.kind !== "level")
      linesReport.push("- [x] " + n.title + " (" + n.tests.length + " items)");
  }
  report.push("## " + id + ". " + name + "\n\n" + linesReport.join("\n"));
  console.log(
    "PASS",
    id,
    subject.lessons.length,
    "skills",
    varChecks,
    "graded variations, exams and project gates",
  );
}

const allLabs = data.flatMap((s) => s.lessons);
if (total === catalog.count) {
  for (const title of [...Object.keys(deep), ...workstation.keys()])
    assert.equal(
      allLabs.filter((l) => l.title === title).length,
      1,
      "Mismatched title " + title,
    );
  assert.equal(new Set(allLabs.map((l) => l.title)).size, allLabs.length);
}
const nodes = makePath(data),
  log = {},
  time = 1700000000000;
let score = 0;
nodes.forEach((n, i) => {
  assert.equal(progress(nodes, log).index, i);
  assert.equal(progress(nodes, log).xp, score);
  log["pass." + n.id] = { at: time, value: true };
  score += n.xp;
});
assert.equal(progress(nodes, log).index, nodes.length);
assert.equal(new Set(nodes.map((n) => n.id)).size, nodes.length);
const prior = Object.fromEntries(
  nodes
    .filter((n) => !n.id.includes("-start-"))
    .map((n) => ["pass." + n.id, { at: time, value: true }]),
);
assert.equal(
  progress(nodes, prior).xp,
  nodes.filter((n) => !n.id.includes("-start-")).reduce((s, n) => s + n.xp, 0),
);
const lessons = nodes.filter((n) => n.kind === "level");
for (const [day, idx] of [
  [2, 0],
  [7, 1],
  [21, 2],
]) {
  assert.equal(
    reviews(nodes, log, time + 86400000 * day - 1).filter((q) => q.ready)
      .length,
    0,
  );
  const due = reviews(nodes, log, time + 86400000 * day).filter((q) => q.ready);
  assert.equal(due.length, lessons.length);
  due.forEach((q) => {
    log["review." + q.node.id + "-" + idx] = {
      at: time + 86400000 * day,
      value: true,
    };
  });
}
assert.equal(reviews(nodes, log, time + 86400000 * 100).length, 0);
if (!process.env.INCREMENT)
  console.log(
    execFileSync("python3", ["acceptance.py"], { input: JSON.stringify(data) })
      .toString()
      .trim(),
  );
const demos = JSON.parse(
  execFileSync("python3", [path.resolve("demos.py")], {
    input: JSON.stringify(data),
    cwd: tmp,
  }),
);
for (const s of data)
  for (const l of s.lessons) {
    l.runnable = Object.hasOwn(demos, l.title);
    if (l.runnable) l.teaching.output ??= demos[l.title];
    if (!process.env.AUTHORING)
      assert(
        l.runnable || l.teaching.desktop || l.teaching.workshop || s.id === 2,
        "Missing run instructions " + l.title,
      );
  }
fs.rmSync(tmp, { recursive: true, force: true });
console.log(Object.keys(demos).length, "runnable Python examples");
fs.writeFileSync("content.json", JSON.stringify(data));
fs.writeFileSync(
  "../PROGRESS.md",
  "# StackUversity course progress\n\n" +
    total +
    "/" +
    catalog.count +
    " subjects authored in sequence. " +
    lessons.length +
    " skills, " +
    nodes.length +
    " checkpoints. " +
    (total === catalog.count
      ? "All stages have guided first runs, device instructions, worked walkthroughs and transfer questions. See HANDOFF.md for validation scope and remaining limits."
      : "Next subject " + (total + 1) + ". Continue in numeric order.") +
    "\n\nRun node course/check.mjs " +
    total +
    " to regenerate. Each checked skill passed seven prompt and grading routes with positive and negative controls. Runtime flags indicate independently executed authored outputs. Other exercises check constrained tokens or predictions. The project checks use synthetic passing and failing programs. This does not certify a student project, individual tools or research quality.\n\n" +
    report.join("\n\n") +
    "\n",
);
console.log(
  "Progress, order, scoring and spaced reviews passed.",
  lessons.length,
  "skills,",
  nodes.length,
  "checkpoints.",
);
