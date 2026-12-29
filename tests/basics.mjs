import { strict as assert } from "node:assert";
import { loadPyodide } from "pyodide";
import { introLesson, basics, introId, introUnits } from "../course/basics.ts";
import { judge, warmSpec } from "../course/grader.ts";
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
// Exercise the original input banks, including tasks with formerly
// mandatory names, AST nodes, function signatures and library calls.
const scripts = {
  lab5: "print(8)",
  lab9: "print(rooms + 1)",
  lab11: 'print("Open", n)',
  lab17: "print(limit - used)",
  lab19: "print(n * (n + 1) // 2)",
  lab25: "print(a + 1, b)",
  lab26: "print((items + 3) // 4)",
  lab27: "print(len(labels))",
};
for (const [key, src] of Object.entries(scripts)) {
  const spec = warmSpec(warm.find((w) => w.key === key));
  assert.equal(run(judge(src, spec)), "PASS", key);
  assert.notEqual(run(judge(src + '\nprint("extra")', spec)), "PASS", key);
}

// Correct printed output is independent of the lesson's suggested syntax.
const alternatives = {
  read: 'status = "Op" + "en"\nprint(status)',
  spaces: 'print ( "Room 7" )',
  comma: 'print("Team West")',
  lines: 'print("Assigned\\nDeparted")',
  comments: 'print("Room #2")',
  keywords: 'color = "Red"\nprint(color)',
  brackets: "first, *rest = bays\nprint(first)",
  mapping: 'print(board.get("open"))',
  dot: "print(str.upper(unit))",
  return: "print(total - 1)",
  repair: 'print("Open", staffed - used)',
};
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
  if (alternatives[b.key])
    assert.equal(grade(alternatives[b.key]), "PASS", b.key);
  const literal = "print(" + JSON.stringify(b.target) + ")";
  // A literal only works when it is correct for every original input.
  assert.equal(
    grade(literal) === "PASS",
    b.cases?.every(([, expected]) => expected === b.target) ?? true,
    b.key,
  );
  assert.notEqual(grade(fixes[b.key] + '\nprint("extra")'), "PASS", b.key);
  if (b.key === "read") {
    assert.equal(grade('if __name__ == "__main__": print("Open")'), "PASS");
    assert.equal(grade('import sys\nsys.stdout.buffer.write(b"Open")'), "PASS");
    assert.equal(
      grade('import sys\nprint("debug", file=sys.stderr)\nprint("Open")'),
      "PASS",
    );
    assert.equal(grade('print("Open")\nraise SystemExit(0)'), "PASS");
    assert.notEqual(grade('print("Open")\nraise SystemExit(1)'), "PASS");
    assert.notEqual(grade('print("Open")\n1 / 0'), "PASS");
  }
  if (b.key === "lines") {
    assert.equal(grade('print("Assigned\\r\\nDeparted")'), "PASS");
    assert.notEqual(grade('print("Assigned Departed")'), "PASS");
  }
  assert.match(grade('print("broken"'), /SyntaxError on line 1/);
  assert(b.change.length > 35 && b.tip.length > 50 && b.hint.length > 30);
}
console.log(
  "PASS",
  basics.length,
  "Python grammar lessons, runnable comparisons, starter failures, successful edits, output checks and",
  forms,
  "quiz variants",
);
