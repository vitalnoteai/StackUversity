import { strict as assert } from "node:assert";
import { loadPyodide } from "pyodide";
import { introLesson, basics, introId, introUnits } from "../course/basics.ts";
import { checkEdit } from "../course/primer-grader.ts";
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
assert(check("3.0", "3") && !check("3.0", "3", true));
assert(!check("03", "3", true));
assert(check("It’s open", "It's open", true));
assert(!check("Room  7", "Room 7", true));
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
  // A constant is correct only if every listed input has that same target.
  const constant = grade("print(" + JSON.stringify(b.target) + ")");
  const matchesEveryCase = (b.cases ?? []).every(([, y]) => y === b.target);
  assert.equal(constant === "PASS", matchesEveryCase, b.key);
  if (b.key === "repair") {
    assert.equal(grade('print("Open", sum([staffed, -used]))'), "PASS");
    const partial = grade('print("Open", 5 // (staffed - used))');
    assert.match(partial, /Case 2 of 3.*ZeroDivisionError on line 1/);
    assert.match(partial, /Case 3 of 3.*Actual 'Open 0'/);
    const result = grade(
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
