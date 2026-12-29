import type { Entry, Case } from "../course/stack";
import { python } from "../course/stack";
import type { Engine } from "../course/projects";
import { buildProgram } from "../course/projects";
import { practiceSkill } from "./practice-cases";
import table from "./practice-labs.json";

type Demo = [source: string, change: string];
type Sandbox = {
  title: string;
  source: string;
  change: string;
  brief?: string;
  engine: Engine;
};
const labs = table as unknown as Record<string, Case[]>;

// Small, complete programs use a different setting and data from the challenge.
// Values and calls stay in the editable source so a run never restores the input.
const pythonDemos: Record<string, Demo> = {
  lab1: [
    'print("Roster open")',
    "Change the word open to closed. Run it again and check the space between the words.",
  ],
  lab3: [
    'print("Checked")\nprint("Shift closed")',
    "Swap the calls. Which message appears first now?",
  ],
  lab4: [
    'print("Bay #3?")  # second label',
    "Move the question mark inside the comment. Can you make it appear in the output again?",
  ],
  lab5: [
    "boxes = 3\nmasks = 4\nprint(boxes * (masks + 1))",
    "Each box includes one spare. Remove the inner parentheses and run again. Does the spare still count once per box?",
  ],
  lab7: [
    'print("Launch")\nprint(25 / 5)',
    "Replace the divisor with zero. Which line ran before Python stopped? Repair it and try a different divisor.",
  ],
  lab8: [
    'print("Unit North")\nprint(21 - 7 - 3)',
    "Three spaces are blocked. Change that count to zero and check both lines of the board.",
  ],
  lab9: [
    "seats = 17\nafter = seats + 3 - 2\nprint(after)",
    "Three seats open and two close. Try a starting count of zero. Does the calculation still work?",
  ],
  lab10: [
    'text = "018"\ncount = int(text)\nprint(count + 4)',
    'Replace the text with "007". Compare the result before and after removing int().',
  ],
  lab11: [
    'count = 12\nprint(f"Seats {count}")',
    "Change the count and the text label independently. Which characters stay fixed?",
  ],
  lab12: [
    "spaces = 8\nprint(spaces >= 6)",
    "Try 5, 6 and 7 one at a time. Where does the Boolean change?",
  ],
  lab13: [
    'orders = 5\nif orders == 0:\n    print("Free")\nelse:\n    print("Busy")',
    "Set orders to zero. Add a second message inside just one branch and test both paths.",
  ],
  lab14: [
    'codes = ["L", "Z", "J"]\nprint(codes[0])\nprint(codes[-1])',
    "Reverse the order of the two lookups. What happens if only one code remains?",
  ],
  lab15: [
    'record = "7,1,6"\nparts = record.split(",")\nprint(int(parts[0]) + int(parts[1]))',
    "Which two fields contribute? Select another pair and vary the field you left out.",
  ],
  lab16: [
    'stock = {"lab": 2, "ward": 3}\nprint(stock.get("lab", "Missing"))',
    "Try a quantity of zero. Then delete the lab entry. Which change triggers the fallback?",
  ],
  lab17: [
    "def budget(total, cost):\n    return total - cost\n\nprint(budget(14, 19))",
    "Change the second argument. Try printing inside the function instead of returning. What does the caller see?",
  ],
  lab18: [
    "changes = [6, 0, -4, 3]\ntotal = 0\nfor delta in changes:\n    if delta < 0:\n        total += delta\nprint(total)",
    "Change the condition so the loop adds gains instead of losses. Try an empty list.",
  ],
  lab19: [
    "limit = 8\nprint(sum(range(2, limit + 1, 2)))",
    "This total includes even numbers only. Change the start and step to include all positive integers.",
  ],
  lab20: [
    "jobs = 11\nrounds = 0\nwhile jobs > 0:\n    jobs -= 3\n    rounds += 1\nprint(rounds)",
    "Each round handles up to three jobs. Run the last partial round with a different batch size.",
  ],
  lab21: [
    'tags = ["K", "K", "L", "M", "M", "M"]\nseen = set()\nrepeats = set()\nfor tag in tags:\n    if tag in seen:\n        repeats.add(tag)\n    seen.add(tag)\nprint(sorted(repeats))',
    "Add a fourth M. Compare the number of repeated tags with the number of repeat occurrences.",
  ],
  lab22: [
    'with open("log.txt", "w") as f:\n    f.write("Q\\n \\nR\\nS\\n")\nwith open("log.txt") as f:\n    for line in f:\n        if line.strip():\n            print(line.strip())',
    "Add a blank line between two labels. Count the printed labels with a variable.",
  ],
  lab23: [
    'with open("log.txt", "w") as f:\n    f.write("Open\\n")\nwith open("log.txt", "a") as f:\n    f.write("Closed\\n")\nwith open("log.txt") as f:\n    print(f.read())',
    "Change the second open mode to w. Which entry disappeared? Restore append mode.",
  ],
  lab24: [
    'entry = "-8"\ntry:\n    print(int(entry) * 3)\nexcept ValueError:\n    print("CHECK")',
    "Test a nonnumeric value, a negative number and zero. Which values reach the exception handler?",
  ],
  lab25: [
    "class Bin:\n    def __init__(self, level):\n        self.level = level\n\na = Bin(6)\nb = Bin(9)\nb.level += 2\nprint(a.level, b.level)",
    "Update only the first object. Try starting both at the same level and compare the results.",
  ],
  lab26: [
    "from math import ceil\npeople = 17\nprint(ceil(people / 5))",
    "A van has five seats. Try 15 and then 16 passengers. How many vans are needed?",
  ],
  lab27: [
    'def length(names: list[str]) -> int:\n    return len(names)\n\nprint(length(["Q", "F", "N", "T"]))',
    "Try an empty list and a list with repeated names. What does the return annotation describe?",
  ],
};

// Each practical rehearses one difficult operation on the alternate input.
// The rest of the policy is left for the learner to implement.
const practicals: Demo[] = [
  [
    "total = 0\nfor change in x:\n    total += change\n    print(total)",
    "Track the first negative balance without stopping the rest of the updates.",
  ],
  [
    'for path in x:\n    if path.startswith("src/"):\n        print(path.split("/"))',
    "Inspect nested folders. Move the path under tests and rename its last part.",
  ],
  [
    "required, supplied = map(set, x)\nprint(sorted(required - supplied))",
    "Reverse the difference. Which direction reports an unexpected code?",
  ],
  [
    "limit, events = x\nqueue = []\nfor event in events:\n    if event:\n        queue.append(event)\n    elif queue:\n        queue.pop(0)\n    print(queue)",
    "Limit the queue to capacity. Try one rejected arrival and one departure.",
  ],
  [
    "for byte in x:\n    print(byte, byte & 3)",
    "Group the resulting states and count how often each one occurs.",
  ],
  [
    "status, left = x\nprint(status // 100, left > 0)",
    "Turn the status family and remaining attempts into a retry decision.",
  ],
  [
    "units, visits = x\nfor name in units:\n    print(name, visits.count(name))",
    "Try duplicate units. Keep a single row for each unit and preserve zero counts.",
  ],
  [
    "buttons, focus = x\nitems = list(range(buttons))\nitems.pop(focus)\nprint(items)",
    "Move focus away from the final item. How does that change the new focused index?",
  ],
  [
    "seen = set()\nfor key, amount in x:\n    print(key, key in seen, amount)\n    seen.add(key)",
    "Remember the original amount so you can tell a replay from a conflict.",
  ],
  [
    "latest = dict(x)\nprint(latest)",
    "Check all required names. What is the difference between a missing name and a failed check?",
  ],
  [
    'depth = 0\nfor token in x:\n    depth += 1 if token == "(" else -1\n    print(depth)',
    "Track the peak and detect a closing parenthesis with no matching opener.",
  ],
  [
    'role, local, operation = x\nprint(role, local, operation == "view")',
    "Try changing just the role to editor. Then compare an own-team and outside request.",
  ],
  [
    "streak = 0\nfor sample in x:\n    streak = streak + 1 if sample >= 3 else 0\n    print(streak)",
    "Record when the streak first reaches three. What happens after a quiet minute?",
  ],
  [
    "print(sorted(set(x)))",
    "Remove nonmembers before deciding if a majority is present.",
  ],
  [
    "cutoff, rows = x\nprint([r for r in rows if r[1] <= cutoff])",
    "Move the cutoff. Choose the latest available reading for each name.",
  ],
  [
    "point, target = x\nprint(2 * (point - target))",
    "Use the gradient to take a step. Try starting outside the allowed interval.",
  ],
  [
    "for actual, prediction in x:\n    print(actual, prediction, actual == prediction)",
    "Count each kind of mistake separately.",
  ],
  [
    "for i in range(len(x)-2):\n    print(x[i:i+3])",
    "Apply the weights to each window. Which negative responses will be removed?",
  ],
  [
    "found, cited = x\nprint(sorted(set(cited) - set(found)))",
    "Try empty citations. Does a missing citation mean the same thing as an unknown citation?",
  ],
  [
    "allowed, changed = x\nfor path in changed:\n    print(path, path in allowed)",
    "Add a duplicate path and report each unapproved change just once.",
  ],
  [
    "deltas = [old-new for old,new in x]\nprint(sorted(deltas))",
    "Add another pair. Which two observations now determine the median?",
  ],
  [
    "for reported, observed in x:\n    print(abs(reported-observed))",
    "Test differences of one and two. Record only the indexes outside the tolerance.",
  ],
  [
    "print(len(x), min(x), sum(x)/len(x))",
    "Change one positive observation to zero. Which condition in the rule fails?",
  ],
  [
    "for i,v in enumerate(x):\n    print(i, v)",
    "Sort the indexes by severity. Check that equally urgent items keep their original order.",
  ],
];

function sqlData(rows: Record<string, unknown[][]>) {
  return Object.entries(rows)
    .filter(([, values]) => values.length)
    .map(
      ([name, values]) =>
        "INSERT INTO " +
        name +
        " VALUES " +
        values
          .map(
            (row) =>
              "(" +
              row
                .map((v) =>
                  typeof v === "string"
                    ? "'" + v.replaceAll("'", "''") + "'"
                    : v === null
                      ? "NULL"
                      : String(v),
                )
                .join(", ") +
              ")",
          )
          .join(", ") +
        ";",
    )
    .join("\n");
}
export function sandboxExample(n: Entry): Sandbox {
  const engine = n.native?.lang ?? "Python";
  if (n.warm) {
    const [source, change] = pythonDemos[n.warm.key];
    return { title: n.warm.base, source, change, engine };
  }
  if (n.practical) {
    const p = n.practical,
      [source, change] = practicals[p.s - 1];
    return {
      title: p.title,
      brief: p.task,
      source: "x = " + python(labs["p" + p.s][0][0]) + "\n" + source,
      change,
      engine,
    };
  }
  if (n.native) {
    const a = n.native,
      [input] = labs[a.key][0];
    const source = a.advanced ? a.starter! : a.bad;
    const run =
      a.lang === "SQL"
        ? a.schema + "\n" + sqlData(input) + "\n\n" + source
        : a.lang === "Python"
          ? source + "\n\nx = " + python(input) + "\nprint(solve(x))"
          : source +
            "\n\nconst x = " +
            JSON.stringify(input) +
            "\nconsole.log(JSON.stringify(await solve(x)))";
    return {
      engine,
      title: a.title,
      brief: a.task,
      source: run,
      change:
        "This version has a fault. Run it, change the input and compare its behavior with the rule. Edit the implementation and run again.",
    };
  }
  const s = practiceSkill(n.skill!);
  if (n.part === "trace")
    return {
      engine,
      title: s.title,
      source: s.demo,
      change:
        "Run the program. Change one value, then follow its effect through the printed result.",
    };
  const [bad] = s.wrong,
    [probe] = s.tests[bad],
    [valid, expected] = s.tests[bad === 0 ? 1 : 0];
  const broken = s.bad.trim();
  if (n.part === "test" || n.part === "field") {
    return {
      engine,
      title:
        n.part === "field" ? "Rehearse an experiment" : "Try a regression test",
      brief: s.task,
      source:
        broken +
        "\n\ndef test(candidate):\n    assert candidate(" +
        python(valid) +
        ") == " +
        python(expected) +
        "\n\ntest(solve)\nprint('First check passed')\nprint(solve(" +
        python(probe) +
        "))",
      change:
        "One check accepts this faulty function. Work out the correct return for the last call. Add a second assertion inside test that exposes the bug.",
    };
  }
  return {
    engine,
    title:
      n.part === "break"
        ? "Investigate a faulty function"
        : "Repair the function",
    brief: s.task,
    source:
      broken +
      "\n\nprint(solve(" +
      python(valid) +
      "))\nprint(solve(" +
      python(probe) +
      "))",
    change:
      "One call disagrees with the rule. Change one input to isolate the problem, then edit solve and compare the results.",
  };
}

// Compile the edited text for the application's existing isolated worker.
// No practice run includes the graded tests, expected output or XP callback.
export function sandboxProgram(engine: Engine, source: string) {
  if (engine === "Python") return source;
  const sql = engine === "SQL";
  return buildProgram(
    {
      id: "practice",
      kind: "example",
      title: "Practice",
      platform: engine,
      input: "",
      notes: "",
      brief: "",
      files: sql
        ? { "query.sql": source }
        : { "main.js": "{\n" + source + "\n}" },
    },
    "run",
  );
}
