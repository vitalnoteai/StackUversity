import { strict as assert } from "node:assert";
import { loadPyodide } from "pyodide";
import { introLesson, basics, introId, introUnits } from "../course/basics.ts";
import { readFailure } from "../course/python/feedback.ts";
import { checkEdit } from "../course/primer-grader.ts";
import { fieldNotes, labGuides } from "../course/coach.ts";
import warm from "../course/warm.json" with { type: "json" };
import { problem, expand, check } from "../course/engine.ts";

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
  const withFeedback = (src) => run(checkEdit(b, src, true));
  const failure = (src) => readFailure(withFeedback(src), b.cases?.length ?? 1);
  assert.equal(withFeedback(fixes[b.key]), "PASS", b.key);
  assert(failure(b.starter), b.key + " feedback on first attempt");
  assert.match(failure('print("broken"').message, /SyntaxError on line 1/);
  if (b.key === "comma")
    assert.equal(failure('print("Team West")').kind, "method");
  if (b.key === "spaces")
    assert.equal(failure('print("Room7")').actual, "Room7");
  if (b.key === "else") {
    const issue = failure(
      'if teams > 1:\n    print("Assign")\nelse:\n    print("Queue")',
    );
    assert.equal(issue.index, 1);
    assert.equal(issue.actual, "Queue");
  }
  assert.notEqual(grade(b.starter), "PASS", b.key);
  if (basics.indexOf(b) >= 6)
    assert.notEqual(
      grade("print(" + JSON.stringify(b.target) + ")"),
      "PASS",
      b.key,
    );
  assert.match(grade('print("broken"'), /SyntaxError on line 1/);
  assert(b.change.length > 35 && b.tip.length > 50 && b.hint.length > 30);
}
console.log(
  "PASS",
  basics.length,
  "Python grammar lessons, runnable comparisons, starter failures, successful edits, method checks and",
  forms,
  "quiz variants",
);
