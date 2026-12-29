// SSR smoke tests and server request tests for trusted internal fixtures only.
import assert from "node:assert/strict";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { createRequire } from "node:module";
import { build } from "esbuild";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { studyProject } from "./projects.ts";
import { lessonPart } from "./challenge.ts";
import { sequence } from "./stack.ts";
import { readProgress } from "../db/records.ts";
import { makeForm } from "../db/practicals.ts";
import { tag } from "./residency/plan.ts";
import { experiment } from "./residency/study.ts";
const require = createRequire(import.meta.url);
async function load(p, server = false) {
  const result = await build({
    entryPoints: [p],
    write: false,
    bundle: true,
    packages: "external",
    jsx: "automatic",
    platform: "node",
    format: "cjs",
    target: "es2020",
    minify: true,
  });
  const mod = { exports: {} };
  const deps = require;
  new Function("module", "exports", "require", result.outputFiles[0].text)(
    mod,
    mod.exports,
    deps,
  );
  return mod.exports;
}
const read = (p) => JSON.parse(fs.readFileSync("course/" + p + ".json"));
const tickets = read("residency/tickets");
const path = sequence(
  read("content"),
  read("studio"),
  read("warm"),
  read("practicals"),
  [...read("applied"), ...read("advanced")],
  tickets,
);
const { Workplace, Assignment } = await load("app/residency/workplace.tsx");
const { Panel } = await load("app/residency/exam.tsx");
const noop = () => {};
const props = {
  log: {},
  path,
  current: path[0],
  save: noop,
  exit: noop,
  launch: noop,
  change: noop,
  sync: noop,
  next: noop,
};
const html = (C, p) =>
  renderToStaticMarkup(createElement(C, { ...props, ...p }));
const { Roadmap, Direction, Finish } = await load("app/journey/route.tsx");
const { Connection } = await load("app/journey/harbor.tsx");
const { OntologyLab } = await load("app/journey/ontology.tsx");
const { Studio } = await load("app/studio.tsx");
const { Play } = await load("app/play.tsx");
const { Workshop } = await load("app/workshop.tsx");
const { NativeLab } = await load("app/native-lab.tsx");
const examples = read("solutions");
const builds = path.filter((n) => n.build),
  subjects = read("content");
const routeLog = {};
let screens = 0;
const renderLesson = (n, log) => {
  const data = {
    node: n,
    log,
    current: n,
    initial: n,
    builds,
    sub: subjects[n.si].name,
    copy: noop,
    catalog: noop,
  };
  const C = n.ontology
    ? OntologyLab
    : n.independent || n.build || n.deployment
      ? Studio
      : n.native
        ? NativeLab
        : n.part
          ? Workshop
          : Play;
  const page = html(C, data);
  assert(page.includes("<h1"), "Missing title on " + n.id);
  if (n.ontology)
    assert(page.includes(n.ontology.name) && page.includes("Part 1 of 2") && page.includes("Run code"));
  if (
    page.includes('class="lab"') ||
    (page.includes('class="st-source"') &&
      page.includes("Wrap long lines") &&
      !page.includes('readOnly=""'))
  ) {
    assert(
      page.includes("New line") && page.includes('enterKeyHint="enter"'),
      n.id,
    );
  }
  screens++;
  return page;
};
for (const [index, n] of path.entries()) {
  const map = html(Roadmap, { n, log: routeLog, go: noop });
  assert(
    map.includes("My Harbor build") && map.includes("Practice labs"),
    n.id,
  );
  const header = html(Direction, { n, log: routeLog });
  assert(header.includes("Chapter " + n.flow.chapter), n.id);
  if (n.build) {
    const panel = html(Connection, { node: n, log: routeLog, open: noop });
    assert(
      panel.includes("connect.py") &&
        panel.includes("Incoming state") &&
        !panel.includes("Expected module output"),
      n.id,
    );
  }
  if (!n.work) {
    const start = renderLesson(n, routeLog);
    const expectedCount = n.native || n.warm || n.practical || n.ontology ||
      n.part === "implement" || n.part === "test" ? 1 : 0;
    if (expectedCount) {
      assert(
        start.includes("What’s supplied") && start.includes("What to write"),
        n.id,
      );
      assert.equal(
        (start.match(/data-test-case=/g) || []).length,
        expectedCount,
        n.id + " visible cases",
      );
    }
    if (n.kind === "level" && n.tests[0]?.primer) {
      assert(
        start.includes("Parts of this example") &&
          start.includes("Python grammar guide"),
        n.id,
      );
      const step = (part, position) =>
        renderLesson(n, {
          ...routeLog,
          ["draft.guide." + n.id]: { at: 5, value: part },
          ["draft.pass." + n.id]: {
            at: 6,
            value: { position, program: "# restored code" },
          },
        });
      const practice = step(1, 0),
        quiz = step(2, 0),
        edit = step(2, 1);
      assert(
        practice.includes("Pro tip") &&
          practice.includes("Show spaces") &&
          practice.includes("Run code"),
        n.id,
      );
      assert(
        quiz.includes("Part 1 of 2") && quiz.includes("What’s supplied") &&
          /<textarea[^>]*id="solution"/.test(quiz) &&
          quiz.includes("New line") &&
          !quiz.includes('enterKeyHint="done"'),
        n.id,
      );
      const visible = (html) => html.match(/data-test-case="1"[^>]*>[\s\S]*?<\/code>/)?.[0];
      assert(visible(quiz) && visible(quiz) === visible(edit), n.id + " same supplied input");
      assert.equal(
        (edit.match(/data-test-case=/g) || []).length,
        1,
        n.id + " edit cases",
      );
      assert(
        edit.includes("Part 2 of 2") && !edit.includes("What to change") &&
          !edit.includes("Required output") &&
          edit.includes("New line") &&
          edit.includes("Run tests") &&
          edit.includes("# restored code") &&
          edit.includes("Ask the tutor"),
        n.id,
      );
    }
    if (n.kind === "level" && !n.part && !n.tests[0]?.primer) {
      const lesson = n.tests[0];
      for (const position of [0, 1]) {
        const screen = renderLesson(n, {
          ...routeLog,
          ["draft.guide." + n.id]: { at: 5, value: 2 },
          ["draft.pass." + n.id]: { at: 6, value: { position } },
        });
        const { task } = lessonPart(lesson, position);
        assert(screen.includes("Part " + (position+1) + " of 2"), n.id);
        assert(screen.includes(renderToStaticMarkup(createElement("h2",null,task))), n.id);
        const exercise = screen.split('id="exercise"')[1].split("</section>")[0];
        assert(!exercise.includes("Expected output"), n.id);
      }
    }
    if (n.warm)
      assert(
        start.includes("Supplied by the lab") && !start.includes("Expected output") && start.includes("Pro tip"),
        n.id,
      );
    if (n.build) {
      const draft = studyProject(
        n,
        examples.find((sample) => sample.id === n.id),
        true,
      );
      const key = "draft.studio." + draft.id;
      const resumed = renderLesson(n, {
        ...routeLog,
        [key]: { at: 123, value: draft },
      });
      assert(
        resumed.includes("connect.py") && resumed.includes("Connect to Harbor"),
        n.id,
      );
      draft.files["connect.py"] =
        "def connect(state): return 'from saved work'";
      routeLog["proof.studio.submitted." + draft.id] = {
        at: 123,
        value: draft,
      };
    }
    if (n.kind === "final" || n.kind === "exam") {
      for (const [number, l] of n.tests.entries()) {
        if (!l.application) continue;
        const response = renderLesson(n, {
          ...routeLog,
          ["draft.pass." + n.id]: { at: 3, value: { position: number } },
        });
        assert(
          response.includes(
            l.application.type === "review"
              ? "Correct result · A, B, C or program"
              : "Your submitted module",
          ),
          n.id,
        );
      }
    }
  }
  routeLog["pass." + n.id] = {
    value:
      n.part === "test"
        ? { code: "def test(candidate): pass" }
        : n.part === "implement"
          ? { code: "def solve(x):return x" }
          : {},
    at: index + 1,
  };
  const done = html(Finish, {
    n,
    log: routeLog,
    next: path[index + 1],
    advance: noop,
  });
  assert(done.includes(path[index + 1] ? "Continue" : "Review mastery"), n.id);
}
console.log(
  "PASS",
  screens,
  "activity screens including resumed exams and migrated projects,",
  path.length,
  "route headers, chapter summaries and transitions, 28 project panels",
);
for (let lane = 0; lane < 7; lane++)
  assert(html(Workplace, { lane }).includes("Practice labs"));
const log = {};
for (const node of path.filter((n) => n.work)) {
  const { s, lane, i } = node.work;
  const before = html(Assignment, { log, node, preview: false });
  assert(before.includes("5–10 min"));
  if (lane === 0 && [1, 2, 4].includes(i))
    assert(!before.includes("Expected result"), node.id);
  if (lane === 2 && i < 6)
    assert(!before.includes("cumulative impact"), node.id);
  if (lane === 3) {
    assert(!before.includes("&quot;expected&quot;"), node.id);
    assert(
      html(Assignment, { log, node, preview: true }).includes("&quot;expected&quot;"),
      node.id + " practice reference",
    );
  }
  if (lane === 3 && (i === 1 || i === 3)) {
    assert.deepEqual(
      before.match(/Case \d+ · 24 updates/g),
      ["Case 1 · 24 updates"],
      node.id,
    );
  }
  assert(
    !before.includes("Complete that round") &&
      !before.includes("Complete round "),
    node.id + " missing prerequisite",
  );
  const value = {
    note: "New evidence",
    code: "def solve(x): return x",
    task: "Hidden task",
    form: 9384,
  };
  if (lane === 4) {
    if (i === 0)
      Object.assign(value, { seed: 48, n: 24, threshold: 7, baseline: "FIFO" });
    if (i === 1 || i === 3)
      Object.assign(value, {
        data: experiment(48, 24, "FIFO", i === 3, (j) => -j.duration),
      });
  }
  log["pass." + node.id] = { value, at: 12 };
  if (lane === 5)
    assert(
      html(Panel, { entry: node, log, close: noop }).includes("Examiner only"),
    );
  assert(
    html(Assignment, { log, node, preview: false }).includes(
      "Assignment passed",
    ),
  );
  const trial = { ["draft.try." + node.id]: { value, at: 20 } };
  assert(
    html(Assignment, { node, log: trial, preview: true }).includes(
      "Practice saved",
    ),
  );
}
console.log(
  "PASS 7 desks, 153 assignments in sequence, practice and graded evidence screens, 6 examiner views",
);
const worker = (src) => {
  let result;
  const self = {};
  new Function("self", "postMessage", src)(self, (x) => {
    result = x;
  });
  self.onmessage();
  return JSON.parse(result);
};
const parallel = await load("course/residency/parallel.ts");
const fleet = await load("course/residency/fleet.ts");
const survey = await load("course/residency/study.ts");
const rows = [0, 1, 2, 3].map((i) => worker(parallel.shardCode(i)));
assert(
  parallel.matches(
    worker(
      parallel.trainProgram(
        rows,
        "const combine=" + parallel.weighted.toString(),
      ),
    ),
    rows,
  ),
);
assert.equal(
  worker(fleet.partitionCode(7, 1, fleet.initialWeights(), 2)).count,
  5120,
);
assert.equal(
  worker(
    survey.program(
      { seed: 44, n: 48, baseline: "FIFO" },
      "function priority(j){return -j.duration}",
      false,
    ),
  ).length,
  48,
);
console.log(
  "PASS optimized training, distributed and experiment worker programs",
);
const sqlite = new DatabaseSync(":memory:");
sqlite.exec(fs.readFileSync("drizzle/0000_dark_hex.sql", "utf8"));
const db = {
  prepare(sql) {
    return {
      bind(...values) {
        return {
          first: () => sqlite.prepare(sql).get(...values),
          all: () => ({ results: sqlite.prepare(sql).all(...values) }),
          run: () => ({ meta: sqlite.prepare(sql).run(...values) }),
        };
      },
    };
  },
};
let account = "a";
const dispatch = await load("app/api/dispatch/route.ts", true);
const exam = await load("app/api/assessment/route.ts", true);
const origin = "https://example.invalid";
async function send(api, data, status = 200, site = origin) {
  const res = await api.POST(
    new Request(origin + "/api/" + (api === exam ? "assessment" : "dispatch"), {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: site },
      body: JSON.stringify(data),
    }),
    account,
    db,
  );
  assert.equal(res.status, status);
  return res.json();
}
for (let i = 0; i < 6; i++) {
  const fresh = await send(exam, { i });
  assert.deepEqual(Object.keys(fresh).sort(), ["inputs", "seed", "task"]);
  assert.equal(fresh.inputs.length, 1);
  const { answers } = makeForm(i, fresh.seed);
  assert.deepEqual(
    await send(exam, { i, seed: fresh.seed, outputs: answers }),
    { ok: true },
  );
  const incorrect = answers.slice();
  incorrect[0]++;
  const report = await send(exam, { i, seed: fresh.seed, outputs: incorrect });
  assert.deepEqual(
    report,
    { ok: false },
    "Blind exam must never return its answer on a miss",
  );
  for (const outputs of [[], [2, 4], [null], ["0"], [false]]) {
    assert.deepEqual(await send(exam, { i, seed: fresh.seed, outputs }), {ok:false});
  }
}
await send(exam, { i: 0 }, 403, "https://other.invalid");
await send(exam, { i: 6 }, 400);
await send(
  dispatch,
  { action: "stage", rev: 0, cut: 17 },
  403,
  "https://other.invalid",
);
await send(dispatch, { action: "stage", rev: 0, cut: 17 });
await send(dispatch, { action: "stage", rev: 0, cut: 19 }, 409);
const test = await send(dispatch, { action: "probe", rev: 1 });
assert.equal(test.sample.mismatches, 2);
await send(dispatch, { action: "promote", rev: 2 }, 422);
assert.equal(
  (await send(dispatch, { action: "read", practice: true })).state.rev,
  0,
);
assert.deepEqual(await (await readProgress(account, db)).json(), {});
account = "b";
assert.equal((await send(dispatch, { action: "read" })).state.rev, 0);
account = "a";
await send(dispatch, { action: "rollback", rev: 2 });
await send(dispatch, { action: "stage", cut: 15, rev: 3 });
await send(dispatch, { action: "probe", rev: 4 });
await send(dispatch, { action: "promote", rev: 5 });
assert.deepEqual((await send(dispatch, { action: "probe", rev: 6 })).sample, {
  routed: 100,
  mismatches: 0,
  example: [],
});
account = undefined;
assert.equal((await send(dispatch, { action: "read" })).state.rev, 0);
assert.equal(
  (await send(dispatch, { action: "stage", rev: 0, cut: 18 })).state.share,
  10,
);
console.log(
  "PASS private release persistence, stale revision and origin rejection, account and practice isolation, server exam answer boundaries",
);
