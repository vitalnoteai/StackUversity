import { loadPyodide } from "pyodide";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { launchApp } from "../course/python/run-app.ts";
import { practiceProgram } from "../course/python/folder.ts";
import { sample, changed } from "../course/python/model.ts";
import {
  units,
  contextFiles,
  previous as carry,
  earlierFile,
} from "../course/python/index.ts";
import { inputKey, wheelKey } from "../course/python/wheel.ts";
import { scripts } from "../course/python/teaching.ts";
import { readFailure, matchesDiagnostic } from "../course/python/feedback.ts";
import { checkPython } from "../course/python/grade.ts";
const py = await loadPyodide({ jsglobals: {} });
const run = async (src) => {
  py.globals.set("src", src);
  return await py.runPythonAsync(`
import io,contextlib,ast,tempfile,inspect,sys,importlib
async def trial():
    out=io.StringIO()
    with tempfile.TemporaryDirectory() as folder, contextlib.chdir(folder), contextlib.redirect_stdout(out):
        loaded=set(sys.modules)
        sys.path.insert(0,folder)
        importlib.invalidate_caches()
        try:
            x=eval(compile(src,"sample.py","exec",flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT),{"__name__":"__main__","__file__":"sample.py"})
            if inspect.isawaitable(x):await x
        finally:
            sys.path.remove(folder)
            for mod in list(set(sys.modules)-loaded):
                if str(getattr(sys.modules.get(mod),'__file__','')).startswith(folder+'/'):sys.modules.pop(mod,None)
    return out.getvalue().rstrip("\\n")
await trial()`);
};
// The on-demand examples use the same isolated folder and standard input
// as the phone editor. A run must not transfer input to the next exercise.
if (process.argv.length === 2) {
  let extras = 0;
  for (const { number, extra } of Object.values(scripts)) {
    if (!extra) continue;
    const demo = async (input = extra.input) => {
      const result = JSON.parse(
        await run(practiceProgram(extra.code, {}, undefined, [], input)),
      );
      assert(!result.error, number + " " + result.error);
      return result.output;
    };
    assert.equal(await demo(), extra.output, number + " extra example");
    if (number === 44) {
      assert.equal(await demo("05"), "051");
      assert.equal(await demo(""), "1");
    }
    extras++;
  }
  assert.equal(extras, 17);
  console.log(
    "PASS all 17 extra demonstrations, including changed and blank console input",
  );
}
let completed = 0,
  bad = 0;
const packages = new Map();
const log = {};
// Examples of plausible bugs with the right interface. A learner can
// often get the first visible answer right while missing one of these.
const mistakes = {
  "local-count": ["return capacity - used", "return 20 - used"],
  "share-list": ["current.copy()", "current"],
  "clean-label": ['.removeprefix("NEW-")', '.replace("NEW-", "")'],
  "match-ticket": ["[0-9]{3}", "[0-9]{2,3}"],
  "round-money": ["ROUND_HALF_UP", "ROUND_HALF_EVEN"],
  "scan-folder": ["entry.is_file()", "entry.exists()"],
  "pause-debug": [
    "    breakpoint()",
    "    total += fee\n    breakpoint()\n    total -= fee",
  ],
  "log-visit": ["log.info", "log.warning"],
  "refactor-fees": ["amount >= 1000", "amount > 1000"],
  "helper-failure": ["reply.returncode != 0", "reply.returncode == 1"],
  "guarded-limit": ["n > self._left", "n >= self._left"],
  "time-zone": [
    "local.astimezone(timezone.utc)",
    "local.replace(tzinfo=timezone.utc)",
  ],
  "test-class": [", (501, 0)", ""],
  "window-click": [
    'text="Hello " + field.get()',
    'text="Hello Ana" if field.get() else "Ready"',
  ],
  "window-app": ["if pairs < 1:", "if pairs < 0:"],
  "ticket-iterator": ["self.number > self.last", "self.number >= self.last"],
  "thread-pool": ["max_workers=2", "max_workers=20"],
  "process-pool": ["ProcessPoolExecutor", "ThreadPoolExecutor"],
  "get-package": ['"--no-index", ', ""],
  "pin-version": ["number = version(name)", 'number = version("tomli-w")'],
  "personal-window": [
    'text = submit("record.json", field.get())',
    'text = submit("record.json", field.get())\n        submit("record.json", field.get())',
  ],
};
// Follow the same order as the learner so a new unit can depend on
// an earlier project, regardless of the alphabetic filename order.
const slugs =
  process.argv.length > 2
    ? process.argv.slice(2)
    : readdirSync("tests/python")
        .filter((x) => x.endsWith(".json"))
        .map((x) => x.slice(0, -5));
const registry = new Map();
for (const slug of slugs) {
  const mod = await import("../course/python/" + slug + ".ts");
  const unit = mod[slug];
  assert(units.includes(unit), slug + " missing from the active path");
  registry.set(unit, slug);
}
if (process.argv.length === 2) assert.equal(registry.size, units.length);
for (const unit of units) {
  const slug = registry.get(unit);
  if (!slug) continue;
  const answers = JSON.parse(
    readFileSync("tests/python/" + slug + ".json", "utf8"),
  );
  assert.equal(Object.keys(answers).length, unit.lessons.length);
  for (const l of unit.lessons) {
    try {
      const key = l.key;
      const answer = answers[key];
      assert(answer, key);
      assert(
        l.demo.length >= 2 &&
          l.demo.every((d) => d.length === 3 && d.every(Boolean)),
        key + " walkthrough",
      );
      for (const field of [
        "story",
        "idea",
        "why",
        "everyday",
        "tip",
        "job",
        "hint",
      ])
        assert(l[field]?.length > 14, key + " missing " + field);
      const demo = sample(l);
      assert.notEqual(demo, changed(l), key + " needs a real practice change");
      for (const [code, out, part] of [
        [demo, l.output, "example"],
        [changed(l), l.change[2], "comparison"],
        [l.predict[0], l.predict[1], "prediction"],
      ]) {
        if (l.desktop) {
          const actual = JSON.parse(
            await run(practiceProgram(code, {}, l.desktop)),
          );
          assert(!actual.error, key + " " + part + " " + actual.error);
          assert.equal(actual.output, out, key + " " + part);
        } else assert.equal(await run(code), out, key + " " + part);
      }
      assert(l.checks.length >= 2, key + " needs different cases");
      const src = typeof answer === "string" ? answer : answer.source;
      const wheel = l.wheel ? packages.get(inputKey(l.wheel)) : undefined;
      const id = "py-" + l.key;
      const previous = contextFiles(l, log);
      const earlier = Object.fromEntries(
        Object.entries(l.extras ?? {}).map(([name, fallback]) => [
          name,
          earlierFile(l, name, log) ?? fallback,
        ]),
      );
      const finalFiles = { ...earlier, ...answer.files };
      const start =
        carry(l, log) ??
        earlierFile(l, l.file || "challenge.py", log) ??
        l.starter;
      assert(
        src.length <= 4400 &&
          Object.values(finalFiles).every((s) => s.length <= 4400),
        key + " submission has to fit the phone editor",
      );
      assert.equal(
        Object.keys(previous).length,
        Object.keys(l.context ?? {}).length,
        key + " missing a required file",
      );
      const grade = (program, files = earlier, prior = previous) =>
        run(checkPython(l, program, files, prior, wheel, true));
      const failure = async (program, kind, index, files = earlier) => {
        const raw = await grade(program, files);
        const issue = readFailure(raw, l.checks.length);
        assert(
          issue,
          key + " expected a case report, got " + raw.slice(0, 200),
        );
        assert.equal(issue.kind, kind, key + " " + issue.message);
        assert.equal(issue.index, index, key + " " + issue.message);
        return issue;
      };
      if (key === "openings") {
        const printed = await failure(
          "def openings(seats, used):\n    print(seats - used)\n    return None",
          "printed",
          0,
        );
        assert.match(printed.message, /displayed.*5.*None/);
        const extra = await failure(
          "def openings(seats, used):\n    print(seats)\n    return seats - used",
          "extra",
          0,
        );
        assert.equal(extra.actual, "8");
      }
      if (key === "all-shows") {
        const wrong = await failure(l.starter, "value", 0);
        assert.equal(wrong.actual, "5\n5");
        assert(matchesDiagnostic(27, wrong, l.starter));
        const broken = l.starter.replace("in sales:", "in sales");
        const syntax = await failure(broken, "error", 0);
        assert.match(syntax.message, /SyntaxError on line 4/);
        assert(!matchesDiagnostic(27, syntax, broken));
        await failure("for sold in sales:\n    print(seats-sold)", "method", 0);
        assert.equal(
          await grade(
            "def openings(total, n):\n    return total-n\nfor sold in sales:\n    print(openings(seats, sold))",
          ),
          "PASS",
        );
      }
      if (key === "tidy") {
        const text = await failure(
          "def menu_name(text):\n    return ' '.join(text.lower().split())",
          "text",
          1,
        );
        assert.equal(text.actual, "milk tea");
      }
      if (key === "raise-error") {
        const bad = await failure(
          'def shipping(amount):\n    if amount < 0: raise ValueError("try again")\n    return 0 if amount >= 500 else 50',
          "raise",
          3,
        );
        assert.match(bad.actual, /ValueError.*try again/);
      }
      if (key === "own-module") {
        const bad = await failure(src, "error", 0, {
          "rates.py": "def shipping(amount)\n    return 0",
        });
        assert.match(bad.message, /SyntaxError on line 1.*rates.py/);
      }
      const result = await grade(src, finalFiles, answer.prior);
      assert.equal(
        result.split("\n")[0],
        "PASS",
        key + " working submission · " + result.slice(0, 400),
      );
      if (mistakes[key]) {
        const [before, after] = mistakes[key];
        const bug = src.replaceAll(before, after);
        assert.notEqual(bug, src, key + " outdated mistake fixture");
        const failed = await grade(bug, finalFiles);
        assert.notEqual(
          failed.split("\n")[0],
          "PASS",
          key + " accepted an incorrect solution",
        );
      }
      if (key === "personal-window") {
        // A completely different choice of app must also work with the
        // same window. Confirm the checks use the learner's own cases.
        const other = {
          ...previous,
          "plan.json": JSON.stringify({
            title: "Trip list",
            person: "A traveler",
            purpose: "Remember the items in a bag",
            prompt: "What did you pack?",
          }),
          "my_app/rules.py":
            'def handle(state, entry):\n    if not entry.isalpha(): raise ValueError("Use a name")\n    state.setdefault("items",[]).append(entry)\n    return "Packed "+entry',
          "cases.json": JSON.stringify({
            reject: "?",
            steps: ["café", "soap", "map"].map((entry, i, all) => ({
              entry,
              reply: "Packed " + entry,
              state: { items: all.slice(0, i + 1) },
            })),
          }),
        };
        const screen = await grade(src, finalFiles, other);
        assert.equal(screen.split("\n")[0], "PASS", screen);
        assert.match(screen, /Trip list/);
      }
      if (key === "repeat-timing") {
        assert.match(result, /Adding 100 numbers four times/);
        assert.match(result, /Adding 10,000 numbers four times/);
        assert.doesNotMatch(result, /took 0\.0+ seconds/);
      }
      if (l.wheel && l.wheel.mode !== "install") {
        const payload = result.split("\n")[1];
        assert(payload?.startsWith("WHEEL UEsD"), key + " wheel");
        if (l.wheel.promote)
          assert.equal(
            payload.slice(6),
            wheel,
            "Publish the tested wheel unchanged",
          );
        const bytes = payload.slice(6);
        packages.set(wheelKey(l.wheel), bytes);
        if (l.wheel.module === "my_app") {
          // A different project uses words, accents and a nested list instead of
          // numbers. The grading contract must work for both choices.
          const plan = JSON.stringify({
            title: "Bag check",
            person: "Someone packing a bag",
            purpose: "Remember which items are packed.",
            prompt: "What did you pack?",
          });
          const cases = JSON.stringify({
            steps: ["café", "scarf", "soap"].map((entry, i, a) => ({
              entry,
              reply: "Packed " + entry,
              state: { items: a.slice(0, i + 1) },
            })),
            reject: "?",
          });
          const rules = `def handle(state, entry):
    if not entry.isalpha():
        raise ValueError("Use the name of an item")
    state.setdefault("items", []).append(entry)
    return "Packed " + entry`;
          const guide = `This app helps a traveler check the contents of a bag.
Enter café to get Packed café.
The handle function adds the item to a list so previous items stay in it.
Typing ? raises ValueError because it is not a name. Try a word instead.`;
          const context = { "plan.json": plan, "cases.json": cases };
          const other = {
            ...finalFiles,
            ...context,
            "my_app/rules.py": rules,
            "README.md": guide,
          };
          const different = await grade(src, other, context);
          assert.equal(
            different.split("\n")[0],
            "PASS",
            key + " second app " + different.slice(0, 110),
          );
          const exported = different.split("\n")[1].slice(6);
          const item = JSON.parse(
            await run(launchApp(l.wheel, exported, "café", undefined, false)),
          );
          assert.deepEqual(JSON.parse(item.text), { items: ["café"] });
          assert.equal(item.reply, "Packed café");
          const broken = {
            ...other,
            "my_app/rules.py": rules.replace(
              ".append(entry)",
              ".append('lost')",
            ),
          };
          assert.notEqual(
            (await grade(src, broken, context)).split("\n")[0],
            "PASS",
            "detect a misleading success reply",
          );
          if (l.lab === "return") {
            const earlyWrite =
              src.slice(0, src.indexOf("def preview")) + "preview = submit";
            assert.notEqual(
              (await grade(earlyWrite, other, context)).split("\n")[0],
              "PASS",
              "preview must not save",
            );
          }
          const runApp = async (entry, state, preview = false) =>
            JSON.parse(
              await run(launchApp(l.wheel, bytes, entry, state, preview)),
            );
          const tests = JSON.parse(finalFiles["cases.json"]);
          let text;
          for (const step of tests.steps) {
            if (l.lab === "return")
              assert.deepEqual(await runApp(step.entry, text, true), {
                reply: step.reply,
              });
            const r = await runApp(step.entry, text);
            assert.equal(r.reply, step.reply);
            assert.deepEqual(JSON.parse(r.text), step.state);
            text = r.text;
          }
          const rejected = await runApp(tests.reject, text);
          assert(
            rejected.error && !rejected.text,
            "rejection must keep old data",
          );
          const damaged = await runApp("4", "{");
          assert(
            damaged.error && !damaged.text,
            "damaged file must be preserved",
          );
          assert(
            JSON.parse(
              await run(
                launchApp(
                  l.wheel,
                  bytes.slice(0, -20) + "AAA=",
                  "4",
                  text,
                  false,
                ),
              ),
            ).error,
            "damaged package must fail",
          );
        }
      }
      if (l.checks.some((c) => c.verify?.includes("evidence=")))
        assert(result.includes("\n"), key + " missing observation");
      for (const [what, code] of [
        ["starter", l.starter],
        ...(l.starter === start
          ? []
          : [["loaded work from the previous lesson", start]]),
        ["copy of demo", demo],
        ["copy of Practice", changed(l)],
        ["copy of prediction", l.predict[0]],
        ["constant", 'print("PASS")'],
      ]) {
        const report = await grade(code, undefined, answer.prior);
        assert.notEqual(
          report.split("\n")[0],
          "PASS",
          key + " accepted " + what,
        );
        assert(
          readFailure(report, l.checks.length),
          key + " missing report for " + what + " " + report.slice(0, 250),
        );
      }
      log["pass." + id] = { at: 1, value: { code: src } };
      Object.keys(l.extras ?? {}).forEach(
        (file, i) =>
          (log["proof.files." + id + "-" + i] = {
            at: 1,
            value: finalFiles[file],
          }),
      );
      completed++;
    } catch (e) {
      bad++;
      console.error(l.key, e.message?.slice(-900));
    }
  }
  console.log("Checked", slug, unit.lessons.length);
}
if (bad) throw Error(bad + " lessons need repair");
console.log(
  "PASS",
  completed,
  "Python lessons · working examples, comparisons, predictions, independent solutions and rejection checks in Pyodide",
);
