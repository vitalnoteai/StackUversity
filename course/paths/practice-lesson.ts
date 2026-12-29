import type { Objective } from "./program.ts";
import { guide } from "./guide.ts";
import { incident } from "./labs.ts";
import { inputs, type Controls } from "./simulator.ts";
import names from "./controls.json" with { type: "json" };
import { same, correctAnswer } from "./sequence.ts";
import choices from "./practice-choices.json" with { type: "json" };
import questions from "./practice-questions.json" with { type: "json" };

export function firstRun(o: Objective) {
  const [prompt, answer] = (questions as Record<string, string[]>)[o.id];
  function matches(value: string) {
    const raw = value.trim();
    // The SQL lesson accepts aliases and optional statement terminators.
    if (o.id === "t04-06")
      return (
        /\bfrom\s+visits\b/i.test(raw) &&
        correctAnswer(o, raw.replace(/\bfrom\s+visits\b/i, "FROM jobs"))
      );
    if (o.id === "t02-08") return /^int\s+y\s*=\s*8\s*;$/.test(raw);
    if (o.id === "x01-06") {
      try {
        return JSON.stringify(JSON.parse(raw)) === answer;
      } catch {
        return false;
      }
    }
    if (o.id === "t05-08" && raw === "git lfs track '*.png'") return true;
    if (o.id === "t06-01" && raw === "python3 -m pip show numpy") return true;
    if (o.id === "t05-01" && raw === "git diff --cached") return true;
    if (o.id === "t02-09" && /^city\.lower\(\s*\)$/.test(raw)) return true;
    if (o.id === "t04-11" && /^&\s*total$/.test(raw)) return true;
    const literal =
      /^t0[126]-/.test(o.id) ||
      /^(?:git |gh |python |npm |pio |php |npx |uv |yarn |ruff |make |cargo |tofu |packer |podman |docker |ollama |mkdocs |frame variable |print |exact |minikube |file:|is:|\/|\.|@|\\)/.test(
        answer,
      ) ||
      /[.](?:py|o|html|qmd|yaml|json|txt|dvc|md|toml|lock)$/.test(answer) ||
      /[A-Z_].*[A-Z_]/.test(answer);
    return same(answer, raw, literal);
  }
  return { prompt, matches };
}

// Tool cards predict a new result. Method cards use the independent
// assignment as context and trace the final step instead of the middle one.
export function walkthrough(o: Objective) {
  const [prompt, result, other] =
    (choices as Record<string, string[]>)[o.id] || [];
  const steps = guide(o).steps;
  const options = o.right ? [result, other] : [...steps];
  const offset = (o.area + o.id.charCodeAt(o.id.length - 1)) % options.length;
  return {
    prompt: o.right ? prompt : o.task,
    question: o.right ? "" : "Which step finishes this method?",
    options: [...options.slice(offset), ...options.slice(0, offset)],
    result: o.right ? result : steps[2],
  };
}

export type Case = ReturnType<typeof incident>;
export type PracticeCase = Case & { controls: Controls; labels: string[] };
export const challengeParts = ["Interpret", "Perform"];

// Most cases expose two numeric inputs and an optional condition. A few
// fixtures intentionally ignore them or have only two possible decisions.
// For those, use separate records so neither scored answer is the demo.
function worked(o: Objective, c: Controls): PracticeCase {
  const { n, b, mode } = c;
  const lab = incident(o, mode, false, c);
  function sample(
    labels: string[],
    input: string,
    expected: Case["expected"],
    hints = lab.hints,
  ): PracticeCase {
    return { ...lab, controls: c, labels, input, expected, hints };
  }
  if (lab.title === "Find the lost log") {
    const parent = mode ? "Reports" : "Archive";
    return sample(
      ["Run directory", "Job number"],
      lab.input.replace("/logs/", "/" + parent + "/"),
      {
        path: String(lab.expected.path).replace("/logs/", "/" + parent + "/"),
        parent,
      },
    );
  }
  if (lab.title === "Reconcile the result grid") {
    const rows = mode ? [n, null, 0, b] : [null, n, b];
    const known = rows.filter((v): v is number => v !== null);
    return sample(
      ["First quantity", "Second quantity"],
      "visits.qty\n" + rows.map((v) => v ?? "NULL").join("\n"),
      {
        rows: rows.length,
        known: known.length,
        sum: known.reduce((a, b) => a + b, 0),
      },
    );
  }
  if (lab.title === "Repair an array boundary") {
    const values = mode ? [n, n + b, b, 3, 2, 1] : [n, n + b, b, 1, 2];
    return sample(
      ["Starting value", "Increment"],
      "values = [" +
        values.join(", ") +
        "]\nThe old loop reads through index length, causing an extra read.",
      {
        lastIndex: values.length - 1,
        sumAfterFirst: values.slice(1).reduce((a, b) => a + b, 0),
      },
    );
  }
  if (lab.title === "Replay a bitwise testbench") {
    const bits = (k: number) => k.toString(2).padStart(2, "0");
    const a = n % 4,
      right = b % 4;
    return sample(
      ["First value (decimal)", "Second value (decimal)"],
      "A=" + bits(a) + " B=" + bits(right),
      { and: bits(a & right), xor: bits(a ^ right) },
    );
  }
  if (lab.title.endsWith("rebuild the target graph")) {
    const leaf = n + b,
      source = mode ? n - 1 : n + 1;
    return sample(
      ["Object time", "Bundle offset"],
      "input @" +
        source +
        " → object @" +
        n +
        " → bundle @" +
        (mode ? n - b : leaf) +
        "\nmanual @1 → guide @2\nRequested target: bundle",
      {
        first: source > n ? "object" : "bundle",
        targets: source > n ? 2 : 1,
      },
      [
        "Compare input and object before checking the bundle.",
        "Only walk the requested dependency chain.",
      ],
    );
  }
  if (lab.title === "Inspect a constrained design revision") {
    const proposals = [
      "square badge, " + (n + b) + " windows",
      "square badge, " + n + " windows",
      "circle badge, " + n + " windows",
    ];
    proposals.push("circle badge, " + (n + b) + " windows");
    if (mode) proposals.reverse();
    const labels = mode ? ["W", "X", "Y", "Z"] : ["D", "E", "F", "G"];
    const rows = proposals.map((v, i) => labels[i] + " · blue sky, " + v);
    return sample(
      ["Window target", "Extra windows"],
      "Fix the sky. Keep the square badge and exactly " +
        n +
        " windows.\n" +
        rows.join("\n"),
      { keep: labels[mode ? 2 : 1], rejected: rows.length - 1 },
    );
  }
  if (lab.title === "Review an access decision") {
    const rows = [
      ["editor", n],
      ["viewer", n],
      ["editor", n + b],
      ["viewer", n + b],
      ["viewer", n],
    ];
    if (mode) rows.reverse();
    return sample(
      ["Target team", "Other team offset"],
      "Target team " +
        n +
        "\n" +
        rows
          .map(([role, team], i) => i + 1 + " " + role + " / " + team)
          .join("\n"),
      {
        allow:
          1 + rows.findIndex(([role, team]) => role === "editor" && team === n),
        denials: rows.length - 1,
      },
    );
  }
  if (lab.title === "Find the first impossible booking") {
    const capacity = n + b;
    const booked = mode ? b : n;
    const left = capacity - booked + 1;
    const cCount = mode ? left - 2 : left + 1;
    const dCount = mode ? 3 : left - 2;
    const remaining = left - (cCount <= left ? cCount : 0);
    return sample(
      ["Starting seats", "Additional seats"],
      "Capacity " +
        capacity +
        "\nA book " +
        booked +
        "\nB release 1\nC book " +
        cCount +
        "\nD book " +
        dCount,
      {
        rejected: cCount > left ? "C" : "D",
        free: remaining - (dCount <= remaining ? dCount : 0),
      },
    );
  }
  if (lab.title === "Minimize the handoff") {
    const remove = n % 2 ? "name" : "address";
    return sample(
      ["Field selection"],
      "Columns category, count and " +
        remove +
        ". Approval " +
        (mode ? "granted." : "pending."),
      { remove, aggregate: mode ? "send" : "hold" },
    );
  }
  if (lab.title === "Reconcile examiner records") {
    const candidate = n + b;
    const panel = mode ? [candidate, candidate] : [n, n];
    const eligibleApprovals = panel.filter((v) => v === candidate).length;
    return {
      ...sample(
        ["Earlier version", "Revision offset"],
        "Candidate v" +
          candidate +
          " · all ran live\nA approved v" +
          panel[0] +
          "\nB approved v" +
          panel[1] +
          "\nC disclosed a conflict\nD " +
          (mode ? "abstained" : "dissented"),
        {
          eligibleApprovals,
          retainDissent: mode ? "none" : "yes",
          decision: eligibleApprovals === 2 ? "approve" : "hold",
        },
        [
          "Count panel decisions on the current revision.",
          "Record any dissent. If nobody dissented, enter none.",
          "Require both eligible approvals.",
        ],
      ),
      rule: lab.rule + " Use none where there was no dissent.",
    };
  }
  const labels = (names as Record<string, string[]>)[lab.title] || [
    "Restore seconds",
    "Compile seconds",
  ];
  return { ...lab, controls: c, labels };
}

function resultKey(value: Pick<Case, "expected">) {
  return JSON.stringify(
    Object.keys(value.expected)
      .sort()
      .map((key) => [key, String(value.expected[key]).trim().toLowerCase()]),
  );
}

export function protectedCases(o: Objective) {
  const fixed = [0, 1].flatMap((i) => [incident(o, i), incident(o, i, true)]);
  const inputs = new Set(fixed.map((f) => f.input));
  const results = new Set(fixed.map(resultKey));
  return (value: Pick<Case, "input" | "expected">) =>
    inputs.has(value.input) || results.has(resultKey(value));
}

// Build the actual, playable input space. Never fall back to a graded result.
export function practiceCases(o: Objective) {
  const reserved = protectedCases(o);
  const cases: PracticeCase[] = [];
  const bitwise = incident(o).title === "Replay a bitwise testbench";
  const nValues = bitwise ? [0, 1, 2, 3] : inputs.n;
  const bValues = bitwise ? [0, 1, 2, 3] : inputs.b;
  for (const mode of inputs.mode)
    for (const n of nValues)
      for (const b of bValues) {
        const variant = worked(o, { n, b, mode });
        if (!reserved(variant)) cases.push(variant);
      }
  return cases;
}

// Only offer a choice if the other two controls can stay the same. This
// keeps edits predictable, even around excluded challenge combinations.
export function controlOptions(
  cases: PracticeCase[],
  current: PracticeCase,
  key: keyof Controls,
) {
  const seen = new Set<string>();
  return cases.filter((v) => {
    if (
      (["n", "b", "mode"] as const).some(
        (k) => k !== key && v.controls[k] !== current.controls[k],
      )
    )
      return false;
    if (v !== current && (seen.has(v.input) || v.input === current.input))
      return false;
    seen.add(v.input);
    return true;
  });
}
export function changedExample(cases: PracticeCase[], current: PracticeCase) {
  const position = cases.indexOf(current);
  return [...cases.slice(position + 1), ...cases.slice(0, position)].find(
    (v) => resultKey(v) !== resultKey(current),
  )!;
}

export function challengeInfo(progress: any = {}) {
  const { done, practiceVersion } = progress;
  const paired = practiceVersion === 3;
  const legacy = paired
    ? !!progress.legacy
    : !practiceVersion && !!(progress.repair || done >= 3);
  const variant = paired
    ? progress.variant === 1
      ? 1
      : 0
    : done === 3
      ? 1
      : 0;
  return {
    variant,
    legacy,
    key: variant ? "transfer" : "repair",
    firstRun: !paired && done === 1,
    step: done === 4 ? 2 : (paired ? progress.interpreted : done === 1) ? 1 : 0,
  };
}
