import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { unzipSync, strFromU8 } from "fflate";
import {
  byID,
  objectives,
  groups,
  seminars,
  teaching,
  transfer,
  criteria,
} from "../course/paths/program.ts";
import { portability, project, compare } from "../course/paths/bridge.ts";
import { keyFor } from "../course/journey/system.ts";
import { archive } from "../course/paths/kit.ts";
import { preparation, duePrep, correct } from "../course/paths/preparation.ts";
import { sequence, rubric } from "../course/stack.ts";
import { progress } from "../course/engine.ts";
const read = (k) => JSON.parse(fs.readFileSync("course/" + k + ".json"));
const sub = read("content"),
  nodes = sequence(
    sub,
    read("studio"),
    read("warm"),
    read("practicals"),
    [...read("applied"), ...read("advanced")],
    read("residency/tickets"),
  );
const ids = nodes.map((n) => n.id);
assert.equal(ids.length, 2162);
assert.equal(
  createHash("sha256").update(ids.join("\n")).digest("hex"),
  "ae42543b0d8f7d90ae1620a4ae960ae0112598a5ee80acb2d5e94450f5981201",
);
const existing = Object.fromEntries(
  ids.slice(0, 158).map((id) => ["pass." + id, { at: 100, value: true }]),
);
existing["draft.studio.demo"] = {
  at: 120,
  value: { files: { "main.py": "print(10)" } },
};
const extended = structuredClone(existing);
for (const p of preparation) {
  assert(ids.includes(p.anchor));
  assert.equal(duePrep(p.anchor, {}), p);
  assert(!duePrep(p.anchor, { ["pass." + p.anchor]: { at: 1, value: true } }));
  for (const prefix of [
    "draft.",
    "draft.pass.",
    "draft.lab.",
    "draft.guide.",
  ]) {
    const saved = {
      [prefix + p.anchor]: {
        at: 1,
        value: prefix === "draft.guide." ? 0 : "saved",
      },
    };
    assert(!duePrep(p.anchor, saved), prefix + p.anchor);
    assert(duePrep(p.anchor, { [prefix + "other"]: { at: 1, value: true } }));
  }
  for (const [, , q, a] of p.steps) {
    assert(q && correct(a, a));
    assert(!correct(a, ""));
  }
  extended["stage.prep." + p.id] = { at: 125, value: { done: true } };
  assert(!duePrep(p.anchor, extended));
}
assert.equal(groups.length, 24);
assert.equal(transfer.length, 24);
assert.deepEqual(
  seminars.map((s) => s[2].length),
  [34, 16, 21, 18, 18, 21, 28, 12, 15, 12, 8],
);
assert.equal(objectives.filter((o) => o.doc).length, 608);
assert.equal(byID.size, objectives.length);
// Keep existing exercise IDs bound to their original objectives.
assert.equal(
  createHash("sha256")
    .update(JSON.stringify(objectives.map((o) => [o.id, o.name])))
    .digest("hex"),
  "e875ab28e1915e1e9487fa4cf8ad2a262bd38242c11ae5454a2b47649c6ea9aa",
);
assert.equal(new Set(objectives.map((o) => o.si)).size, 24);
for (const o of objectives) {
  assert.equal(nodes.find((n) => n.id === o.anchor)?.si, o.si, o.name);
  assert(o.name && o.task && o.group && transfer[o.area - 1]);
  if (o.doc) {
    assert.equal(new URL(o.doc).protocol, "https:");
    assert(o.range && o.right && o.wrong && o.right !== o.wrong, o.id);
  }
  assert.equal(teaching(o).length, 20);
  assert(criteria(o).length >= 5);
  const m = project(o),
    v = { assignment: o.id, module: m.key, results: m.cases.map((c) => c[1]) };
  assert.equal(compare(o, JSON.stringify(v)).passed, 12);
  v.results[0] += " changed";
  assert.equal(compare(o, JSON.stringify(v)).passed, 11);
  assert.throws(() =>
    compare(o, JSON.stringify({ ...v, assignment: "other" })),
  );
  extended["draft.field." + o.id] = {
    at: 126,
    value: { steps: [0, 1], mode: "actual" },
  };
}
assert.deepEqual(progress(nodes, extended), progress(nodes, existing));
for (let i = 0; i < sub.length; i++)
  assert.deepEqual(
    rubric(sub, nodes, extended, i),
    rubric(sub, nodes, existing, i),
  );
for (const [k, v] of Object.entries(existing)) assert.deepEqual(extended[k], v);
console.log(
  "PASS ordered checkpoints, course scores, carryover, preparation, objectives and subject links",
);
const root = fs.mkdtempSync(join(tmpdir(), "harbor-"));
try {
  for (const id of ["t07-01", "t08-01", "t09-01", "t09-14", "defense"]) {
    const kit = unzipSync(archive(byID.get(id)));
    assert(strFromU8(kit["ASSIGNMENT.txt"]).includes(id));
    assert(kit["protocol.md"] && kit["evidence.md"]);
    for (const f of ["harbor.py", "index.html", "verify.py"])
      fs.writeFileSync(join(root, f), kit[f]);
  }
  const first = byID.get("t04-01");
  const record = {
    [keyFor("1-project-0")]: {
      at: 1,
      value: {
        files: {
          "connect.py": "def connect(state): return state['changes']",
          "main.py": "def solve(raw): return sum(map(int,raw.split(',')))",
          "private.txt": "do not include",
        },
      },
    },
  };
  const pkg = portability(first, record);
  assert(!pkg["module/private.txt"]);
  assert(
    JSON.parse(pkg["module/inputs.json"]).cases.every(
      (row) => !("expected" in row),
    ),
  );
  assert(!portability(first)["module/main.py"]);
  for (const [name, value] of Object.entries(pkg))
    fs.writeFileSync(join(root, name.split("/")[1]), value);
  execFileSync("python3", ["replay.py"], { cwd: root });
  assert.equal(
    compare(first, fs.readFileSync(join(root, "results.json"), "utf8")).passed,
    12,
  );
  // The portable diagnostic exercises all shifts with the same script,
  // function, stdin and stdout conventions as the in-browser Harbor replay.
  const replay = (main, adapter) => {
    fs.writeFileSync(join(root, "main.py"), main);
    fs.writeFileSync(join(root, "connect.py"), adapter);
    return spawnSync("python3", ["replay.py"], { cwd: root, encoding: "utf8" });
  };
  const report = () => fs.readFileSync(join(root, "results.json"), "utf8");
  for (const [main, adapter] of [
    ["print(sum(map(int,input().split(','))))", "print(state['changes'])"],
    [
      "def solve(raw): print(float(sum(map(int,raw.split(',')))))",
      "def connect(state): print(' ', state['changes'], ' ')",
    ],
    [
      "def solve(): return sum(map(int,line.split(',')))\nprint(solve())",
      "def connect(): return state['changes']\nprint(connect())",
    ],
    [
      "import sys\ndef solve(x): print('debug',file=sys.stderr); return sum(map(int,x.split(',')))",
      "import json,sys\nprint(json.loads(sys.stdin.buffer.readline())['changes'])",
    ],
  ]) {
    const result = replay(main, adapter);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(compare(first, report()).passed, 12);
  }
  const numeric = JSON.parse(report());
  numeric.results = numeric.results.map(Number);
  assert.equal(compare(first, JSON.stringify(numeric)).passed, 12);
  assert.equal(replay("print(999)", "print(state['changes'])").status, 0);
  assert.equal(compare(first, report()).passed, 0);
  const wrong = replay(
    "print(5)",
    "def connect(state): print('wrong'); return state['changes']",
  );
  assert.notEqual(wrong.status, 0);
  assert.match(wrong.stderr, /Check the adapter/);
  const opts = { cwd: root, encoding: "utf8", timeout: 12000 };
  const git = (...args) => execFileSync("git", args, opts);
  git("init", "-q");
  git("add", ".");
  git(
    "-c",
    "user.name=Fixture",
    "-c",
    "user.email=test@example.test",
    "commit",
    "-qm",
    "baseline",
  );
  const baseline = spawnSync("python3", ["verify.py"], opts);
  assert.equal(baseline.status, 1);
  assert.match(baseline.stderr, /Repair response contract/);
  const file = join(root, "harbor.py");
  fs.writeFileSync(
    file,
    fs
      .readFileSync(file, "utf8")
      .replace("id text, units integer", "id text primary key, units integer")
      .replace(
        "    with db:",
        `    prior=db.execute('select units from orders where id=?',(key,)).fetchone()
    if prior:
        return 200 if prior[0]==units else 409
    with db:`,
      ),
  );
  assert.match(execFileSync("python3", ["verify.py"], opts), /PASS HTTP/);
  assert.equal(git("diff", "--name-only").trim(), "harbor.py");
  git("restore", "harbor.py");
  assert.equal(spawnSync("python3", ["verify.py"], opts).status, 1);
  console.log(
    "PASS real isolated Git, Python, local HTTP, SQLite, independent check, restart and rollback",
  );
} finally {
  fs.rmSync(root, { force: true, recursive: true });
}

for (const [expected, answer, pass] of [
  ['cd "North Bay"', "cd  'North Bay'", true],
  ['cd "North Bay"', "cd  'North  Bay'", false],
  ["git add notes.txt", 'git   add -- "notes.txt"', true],
  ["git diff --staged", "git diff  --cached", true],
  ["git diff --staged", "git diff", false],
  ["git switch retry", "git checkout retry", true],
  ["git switch retry", "git checkout main", false],
  ["port=9000", "port='9000'", true],
  ["port=9000", "port = 9000", false],
  ["units IS NULL", "units is null;", true],
  ["units IS NULL", "units = NULL", false],
  ["[3,4]", " [3,   4.0]", true],
  ["[3,4]", '["3", 4]', false],
  ["7", " 7.0e0  ", true],
])
  assert.equal(correct(expected, answer), pass, answer);
