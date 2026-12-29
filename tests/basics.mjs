import { strict as assert } from "node:assert";
import { loadPyodide } from "pyodide";
import { introLesson, basics, introId, introUnits } from "../course/basics.ts";
import {
  sameOutput,
  javascriptOutput,
  pythonOutput,
} from "../course/output.ts";
import { judge, challenge } from "../course/grader.ts";
import { editSpec, checkEdit } from "../course/primer-grader.ts";
import { fieldNotes, labGuides } from "../course/coach.ts";
import warm from "../course/warm.json" with { type: "json" };
import { problem, expand, check } from "../course/engine.ts";

import { answerDifference } from "../course/feedback.ts";
assert.match(
  answerDifference("exit()¬quit()", "stop"),
  /"exit\(\)" or "quit\(\)".*?"stop"/,
);
assert.match(answerDifference("Room 7", "Room7"), /character 5.*a space/);
assert.equal(fieldNotes.length, 24);
assert(check("3.0", "3") && check("3.0", "3", true));
assert(!check("03", "3", true));
assert(check("It’s open", "It's open", true));
assert(check("Room  7", "Room 7", true));
assert(!check("Room7", "Room 7", true));
for (const w of warm)
  assert(
    labGuides[w.key]?.every((x) => x.length > 25),
    w.title,
  );
const fixes = {
  read: 'print("Open")',
  case: 'print("North")',
  pairs: 'print("Inbound")',
  quotes: "print('Dispatch')",
  apostrophe: `print("We're open")`,
  spaces: 'print("Room 7")',
  comma: 'print("Team", "West")',
  lines: 'print("Assigned")\nprint("Departed")',
  comments: 'print("Room #2")  # local note',
  types: "print(6 + 2)",
  arithmetic: "print(3 * 4 + 1)",
  group: "print(3 * (2 + 1))",
  assign: "room_count = 6\nprint(room_count)",
  keywords: 'team_color = "Red"\nprint(team_color)',
  tokens: "on_call = True\nprint(not on_call)",
  equals: "bays = 4\nprint(bays == 4)",
  colon: 'waiting = 2\nif waiting > 0:\n    print("Queue")',
  indent: 'ready = False\nif ready:\n    print("Send")\nprint("Saved")',
  else: 'if teams >= 1:\n    print("Assign")\nelse:\n    print("Queue")',
  brackets: "print(bays[0])",
  mapping: 'print(board["open"])',
  dot: "print(unit.upper())",
  return: "def spare(n):\n    return n - 1\nprint(spare(total))",
  repair: 'free = staffed - used\nprint("Open", free)',
};
const py = await loadPyodide({ jsglobals: {} });
function run(src) {
  py.globals.set("src", src);
  return py.runPython(`import io,contextlib
def trial():
    out=io.StringIO()
    try:
        with contextlib.redirect_stdout(out):exec(src,{})
    except Exception as ex:
        return type(ex).__name__
    return out.getvalue().rstrip("\\n")
trial()`);
}
assert.deepEqual(
  introUnits.flatMap((u) => u.order),
  basics.map(introId),
);
assert.equal(Object.keys(fixes).length, basics.length);
const compareJS = new Function(javascriptOutput + "return sameOutput")();
for (const [wanted, actual, pass] of [
  ["Room 7", " Room  7.0\n", true],
  ["First\nSecond", "First \t Second", true],
  ["Room 7", "Room7", false],
  ["Room 7", "Room 7 more", false],
  ["Room 7", "room 7", false],
  ["0.50", "5e-1", true],
  ["01", "1", false],
  ["0", "no", false],
  ['{"a":1,"b":[2]}', '{ "b": [2.0], "a":1 }', true],
  ['{"id":"01"}', '{"id":"1"}', false],
  ['{"name":"A B"}', '{"name":"A  B"}', false],
  ['{"ok":true}', '{"ok":1}', false],
  ["[1,2]", "[2,1]", false],
]) {
  assert.equal(sameOutput(wanted, actual), pass);
  assert.equal(compareJS(wanted, actual), pass);
  assert.equal(
    run(
      pythonOutput +
        "\nprint(same_output(" +
        JSON.stringify(wanted) +
        "," +
        JSON.stringify(actual) +
        "))",
    ),
    pass ? "True" : "False",
  );
}
const spec = challenge({
  mode: "code",
  tests: [
    [3, 6],
    [9, 18],
  ],
  hint: "Double the input.",
  regression: { mode: "test", tests: [[1, 2]], hint: "", code: "assert False" },
});
assert.deepEqual(spec.tests, [[3, 6]]);
for (const code of [
  "print(6)",
  "print(int(input())*2)",
  "def solve(): return 6\nprint(solve())",
  "print(2 * x)",
  "def solve(y): print(y + y)",
  "if __name__ == '__main__': print(x * 2)",
  "def solve(a): return sum((a,a))",
  "print(6); raise SystemExit(0)",
  "def solve(x): return 6.0",
]) {
  assert.equal(run(judge(code, spec)), "PASS", code);
}
for (const code of [
  "print(7)",
  "print(6);print(7)",
  "print(6);1/0",
  "print(",
  "def solve(x): return True",
]) {
  assert.notEqual(run(judge(code, spec)), "PASS", code);
}
const test = {
  mode: "test",
  minimum: 1,
  tests: spec.tests,
  bad: "def solve(x):return -x",
  hint: "Double.",
};
assert.equal(run(judge("assert candidate(3)==6", test)), "PASS");
assert.equal(
  run(
    judge("def test(candidate): assert candidate(3)==6", {
      ...test,
      saved: "print(2*x)",
    }),
  ),
  "PASS",
);
assert.notEqual(run(judge("def test(candidate): pass", test)), "PASS");
let forms = 0;
for (const b of basics) {
  const lesson = introLesson(b);
  assert(lesson.refs.every((url) => new URL(url).protocol === "https:"));
  assert.equal(run(lesson.demo), b.output, b.key);
  assert.equal(
    run(b.compare[0]),
    b.compare[1].replace("No printed output", "").replace(" on line 2", ""),
    b.key,
  );
  for (let v = 0; v < 7; v++) {
    const p = problem(lesson, v);
    const [source, out] = expand(b.quiz, v).split("⇒");
    const expected = source.replaceAll(/[«»]/g, "");
    const actual = run(expected);
    assert.equal(actual, out, b.key + " / " + v + " " + source);
    if (!p.prediction)
      assert.equal(p.code.replace(/____|⟦.*?⟧/, p.answer), expected);
    else assert.equal(p.answer, out);
    assert(check(p.answer, p.answer) && !check("wrong-987", p.answer));
    forms++;
  }
  const grade = (src) => run(checkEdit(b, src));
  assert.equal(grade(fixes[b.key]), "PASS", b.key);
  assert.notEqual(grade(b.starter), "PASS", b.key);
  assert.equal(editSpec(b).tests.length, 1);
  // Any method that produces the visible target passes, even a constant.
  assert.equal(grade("print(" + JSON.stringify(b.target) + ")"), "PASS", b.key);
  if (b.key === "repair") {
    assert.equal(grade('print("Open", int(input())-int(input()))'), "PASS");
    assert.equal(grade('print("Open", sum([staffed, -used]))'), "PASS");
    assert.equal(grade('staffed=8;used=3;print("Open",staffed-used)'), "PASS");
    // Diagnostic runs can still inspect a whole bank independently.
    const diagnose = (src) =>
      run(judge(src, { ...editSpec(b), tests: b.cases }));
    const partial = diagnose('print("Open", 5 // (staffed - used))');
    assert.match(partial, /Case 2 of 3.*ZeroDivisionError on line 1/);
    assert.match(partial, /Case 3 of 3.*Actual 'Open 0'/);
    const result = diagnose(
      'staffed = 8\nused = 3\nfree = staffed - used\nprint("Open", free)',
    );
    for (const text of [
      "Case 1 of 3",
      "Case 2 of 3",
      "Case 3 of 3",
      "Expected 'Open 0'",
      "Expected 'Open 9'",
      "Actual 'Open 5'",
      "Line 1 sets staffed",
      "Line 2 sets used",
    ])
      assert(result.includes(text), text + " " + result);
  }
  assert.match(grade('print("broken"'), /SyntaxError on line 1/);
  assert(b.change.length > 35 && b.tip.length > 50 && b.hint.length > 30);
}
console.log(
  "PASS",
  basics.length,
  "Python grammar lessons, runnable comparisons, starter failures, successful edits, output-only grading and",
  forms,
  "quiz variants",
);
