// Keep each investigation in the Studio snapshot so a new draft or a rollback
// cannot rewrite the evidence used for an earlier capstone.
import {
  buildProgram,
  initEngine,
  type Engine,
  type Project,
} from "./projects.ts";

export const properties = {
  repeat: "Repeat requests in a different order",
  spaces: "Ignore surrounding whitespace",
  case: "Ignore letter case",
  reverse: "Ignore order in comma-separated input",
  duplicate: "Ignore repeated items in comma-separated input",
};
export type Property = keyof typeof properties;
export type Outcome = { ok: boolean; display: string; error: boolean };
export type Study = {
  observation?: string;
  source?: string;
  gap?: string;
  ideas?: string[];
  plan?: string;
  property?: Property;
  target?: number;
  baseline?: string[];
  a?: string;
  b?: string;
  comparison?: [Outcome[], Outcome[]];
  choice?: "A" | "B";
  evidence?: string;
  fault?: string;
  expected?: string;
  reason?: string;
  revision?: string;
  caller?: string;
  defense?: string;
  limits?: string;
};
export const phases = [
  "Discover",
  "Investigate",
  "Invent",
  "Design",
  "Prototype",
  "Compare",
  "Find a failure",
  "Revise",
  "Integrate",
  "Defend",
];

const normalized = (s = "") => s.trim().toLowerCase().replace(/\s+/g, " ");
const clear = (s = "") =>
  normalized(s).split(" ").length >= 4 && s.trim().length >= 18;
const distinct = (items: string[]) =>
  new Set(items.map(normalized)).size === items.length;
const testOrder = (p: Project) => p.specs ?? [];

export function contractProblem(p: Project) {
  const rows = testOrder(p);
  if (
    rows.length < 3 ||
    rows.some(([x, y]) => typeof x !== "string" || !y?.trim()) ||
    new Set(rows.map(([x]) => x)).size !== rows.length ||
    new Set(rows.map(([, y]) => y)).size < 2
  )
    return "Use different inputs, an expected output for every row and at least two different outcomes.";
  return "";
}

// A metamorphic relation only applies if the learner's domain permits it.
// Use the exact output of the source case as the oracle for each follow-up.
export function variants(p: Project) {
  const rows = testOrder(p);
  const kind = p.study?.property ?? "repeat";
  if (kind === "repeat") return [...rows].reverse();
  const generated: string[][] = [];
  for (const [x, y] of rows) {
    const list = x.split(",");
    const candidates =
      kind === "spaces"
        ? [" " + x, x + "  ", "\t" + x + " "]
        : kind === "case"
          ? [
              x.toUpperCase(),
              x.toLowerCase(),
              Array.from(x, (c, i) =>
                i % 2 ? c.toLowerCase() : c.toUpperCase(),
              ).join(""),
            ]
          : kind === "reverse"
            ? [
                [...list].reverse().join(","),
                [...list.slice(1), list[0]].join(","),
              ]
            : [x + "," + x, [...list, list[0]].join(",")];
    for (const v of candidates)
      if (v !== x && !generated.some(([z, out]) => z === v && out === y))
        generated.push([v, y]);
  }
  return generated;
}

export function propertyProblem(p: Project) {
  if (!p.study?.property || !Object.hasOwn(properties, p.study.property))
    return "Choose an invariant that fits your input format.";
  const generated = variants(p);
  if (!generated.length)
    return "That transformation did not change any inputs. Pick a different property.";
  const known = new Map<string, string>();
  for (const [x, y] of [...testOrder(p), ...generated]) {
    if (known.has(x) && known.get(x) !== y)
      return (
        "Your property contradicts a declared result on " +
        JSON.stringify(x) +
        ". Recheck the contract."
      );
    known.set(x, y);
  }
  return "";
}

export function comparisonCases(p: Project) {
  return [...testOrder(p), ...variants(p)];
}
export function finalCases(p: Project) {
  const s = p.study;
  if (!s) return testOrder(p);
  return [...comparisonCases(p), [s.fault ?? "", s.expected ?? ""]];
}
export function score(rows: Outcome[]) {
  return rows.filter((row) => row.ok).length;
}

// A small counterexample is easier to diagnose than an aggregate score.
export function debrief(p: Project) {
  const pair = p.study?.comparison;
  if (!pair) return "";
  const cases = comparisonCases(p);
  const failures = cases
    .map(([input, expected], i) => ({ input, expected, i }))
    .filter(({ i }) => pair.some((trial) => !trial[i]?.ok))
    .sort((a, b) => a.input.length - b.input.length);
  if (!failures.length)
    return "Both designs passed every case. Try doubling the workload, removing a field or changing a constraint. What would separate their costs?";
  const { input, expected, i } = failures[0];
  const failed = pair
    .map((trial, j) => (trial[i]?.ok ? "" : j ? "B" : "A"))
    .filter(Boolean)
    .join(" and ");
  return (
    "Smallest failing input for " +
    failed +
    " is " +
    JSON.stringify(input) +
    ". Expected " +
    JSON.stringify(expected) +
    ". " +
    (i >= testOrder(p).length
      ? "Trace which assumption the generated change broke. Does your chosen property actually apply?"
      : "Trace the first decision that differs from the current method. Can you remove another input item and keep the failure?")
  );
}

// Only inputs to the paired trial invalidate it. Editing the final implementation
// must leave both historical prototypes and their results intact.
export function changeStudy(s: Study = {}, patch: Partial<Study>): Study {
  const next = { ...s, ...patch };
  if (
    Object.keys(patch).some((k) =>
      [
        "observation",
        "source",
        "gap",
        "ideas",
        "plan",
        "target",
        "property",
        "baseline",
        "a",
        "b",
      ].includes(k),
    )
  )
    delete next.comparison;
  return next;
}

export function issues(p: Project) {
  const s = p.study ?? {},
    rows = testOrder(p);
  const ideas = s.ideas ?? [];
  const problems = [
    clear(s.observation)
      ? ""
      : "Describe an observed action and its consequence.",
    clear(s.source) && clear(s.gap) && distinct([s.source!, s.gap!])
      ? ""
      : "Name a prior approach and the limitation you can test.",
    ideas.length === 3 && ideas.every(clear) && distinct(ideas)
      ? ""
      : "Write three distinct approaches and explain their mechanisms.",
    !clear(s.plan)
      ? "Record the tradeoff and your prediction before comparing."
      : !Number.isInteger(s.target) || s.target! < 1 || s.target! > rows.length
        ? "Choose how many original cases a viable design must pass."
        : contractProblem(p) ||
          propertyProblem(p) ||
          (rows.some((_, i) => !s.baseline?.[i]?.trim())
            ? "Record the existing method’s result on every case."
            : ""),
    !s.a?.trim() || !s.b?.trim() || !distinct([s.a, s.b])
      ? "Implement two different prototypes."
      : "",
    !s.comparison ||
    s.comparison.length !== 2 ||
    s.comparison.some(
      (r) => r.length !== comparisonCases(p).length || !r.some((x) => !x.error),
    )
      ? "Run both prototypes on the same inputs and resolve any startup errors."
      : (s.choice !== "A" && s.choice !== "B") || !clear(s.evidence)
        ? "Select a design and explain the measured difference."
        : "",
    s.fault === undefined ||
    !s.expected?.trim() ||
    comparisonCases(p).some(([x]) => x === s.fault) ||
    !clear(s.reason)
      ? "Give a fresh stress input, its expected result and the failure it probes."
      : "",
    !clear(s.revision) ? "Explain how your revision handles the risk." : "",
    !clear(s.caller)
      ? "Describe the caller, contract and recovery behavior."
      : "",
    clear(s.defense) && clear(s.limits) && distinct([s.defense!, s.limits!])
      ? ""
      : "Defend your decision and identify evidence that would change it.",
  ];
  const seen = new Set<string>();
  const answers = [
    [s.observation],
    [s.source, s.gap],
    ideas,
    [s.plan],
    [],
    [s.evidence],
    [s.reason],
    [s.revision],
    [s.caller],
    [s.defense, s.limits],
  ];
  answers.forEach((group, i) => {
    for (const answer of group) {
      if (!answer) continue;
      if (seen.has(normalized(answer)))
        problems[i] = "Write a separate finding for this step.";
      seen.add(normalized(answer));
    }
  });
  return problems;
}
export function workshopIssue(p: Project) {
  const problems = issues(p),
    i = problems.findIndex(Boolean);
  return i < 0 ? "" : "Workshop · " + phases[i] + " — " + problems[i];
}

// The UI executes each program in a separate, disposable browser worker.
// Preserve a compact per-case trace instead of retaining arbitrary stdout.
export function prototypeProgram(p: Project, which: "a" | "b") {
  const code = p.study?.[which] ?? "",
    cases = JSON.stringify(comparisonCases(p));
  if (p.platform === "Python")
    return `import io, json, contextlib
with contextlib.redirect_stdout(io.StringIO()):
    env={}
    exec(compile(${JSON.stringify(code)}, "prototype.py", "exec"),env)
    if not callable(env.get("solve")): raise ValueError("Define solve(line)")
    results=[]
    for x,y in json.loads(${JSON.stringify(cases)}):
        try:
            actual=str(env['solve'](x))
            results.append([actual==y,actual[:56],False])
        except Exception as e:
            results.append([False,(type(e).__name__+" "+str(e))[:56],True])
for row in results:
    while len(json.dumps(row[1],ensure_ascii=False))>126: row[1]=row[1][:-5]
print(json.dumps(results,ensure_ascii=False))`;
  return `self.onmessage=async()=>{try{
 ${initEngine(p.platform as Engine)}
 const candidate=await (async()=>{
 ${code}
 return solve
 })()
 const results=[]
 for(const [x,y] of ${cases}){
   try{const actual=String(await candidate(x));results.push([actual===y,actual.slice(0,56),false])}
   catch(e){results.push([false,String(e).slice(0,56),true])}
 }
 for (const row of results) while(JSON.stringify(row[1]).length>126)row[1]=row[1].slice(0,-5)
 self.postMessage(JSON.stringify(results))
 }catch(e){self.postMessage(String(e))}}`;
}
export function outcomes(raw: string, n: number): Outcome[] | undefined {
  try {
    const rows = JSON.parse(raw);
    if (
      !Array.isArray(rows) ||
      rows.length !== n ||
      !rows.every(
        (r) =>
          Array.isArray(r) &&
          r.length === 3 &&
          typeof r[0] === "boolean" &&
          typeof r[1] === "string" &&
          r[1].length <= 112 &&
          typeof r[2] === "boolean",
      )
    )
      return;
    return rows.map(([ok, display, error]) => ({ ok, display, error }));
  } catch {
    return;
  }
}

// Run an independent assertion suite against the real solver and then against a
// deliberately broken solver. Only a failure after exercising the fault counts.
// Keep the normal solver intact for the final integration and property checks.
export function workshopProgram(p: Project) {
  const s = p.study;
  if (!s) return buildProgram(p, "test", p.specs);
  const target = JSON.stringify(s.fault ?? "");
  const wrong = JSON.stringify(
    testOrder(p).find(([, y]) => y !== s.expected)?.[1] ?? "__fault__",
  );
  const message =
    "Your tests missed the injected fault. Call solve on " +
    target +
    " in your checks file and assert the exact expected result.";
  const files = { ...p.files };
  if (p.platform === "Python") {
    const tests = JSON.stringify(files["checks.py"] ?? "");
    files["checks.py"] = `def _studio_probe(original):
    def run(candidate):
        scope=dict(globals(),solve=candidate)
        exec(compile(${tests},'checks.py','exec'),scope)
    run(original)
    hit=False
    def faulty(line):
        nonlocal hit
        if line==${target}:
            hit=True
            actual=original(line)
            if type(actual) in (int,float): return type(actual)(0 if actual else 1)
            return ${wrong}
        return original(line)
    try:
        run(faulty)
    except AssertionError:
        if hit: return
        raise
    raise ValueError(${JSON.stringify(message)})
_studio_probe(solve)`;
  } else {
    files["checks.js"] = `;await (async (original)=>{
    const check=async(solve)=>{
    ${files["checks.js"] ?? ""}
    }
    await check(original)
    let hit=false
    try{
      await check(line=>{
        const value=original(line)
        if(line!==${target})return value
        hit=true
        const corrupt=x=>typeof x==="number"?(x===0?1:0):${wrong}
        return value?.then ? value.then(corrupt) : corrupt(value)
      })
    }catch(e){if(hit) return; throw e}
    throw Error(${JSON.stringify(message)})
 })(solve)`;
  }
  return buildProgram({ ...p, files }, "test", finalCases(p));
}
