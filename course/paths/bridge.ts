import { sameOutput } from "../output.ts";
import { links, shifts, inputsAt, findProject } from "../journey/system.ts";
import type { Log } from "../engine.ts";
import type { Objective } from "./program.ts";

export function project(o: Objective) {
  return (
    links.find((x) => x.id === o.anchor) ??
    links.find((x) => x.id === o.si + 1 + "-project-0")!
  );
}
export function portability(o: Objective, log?: Log) {
  const link = project(o),
    p = log && findProject(link.id, log);
  const files: Record<string, string> = {};
  // Export only the two named source files when explicitly selected. Never
  // serialize the learner log or any other project into an assignment.
  if (p)
    for (const name of ["main.py", "connect.py"]) {
      const source = p.files?.[name];
      if (typeof source === "string") files["module/" + name] = source;
    }
  const cases = shifts.map(({ name }, i) => ({
    name,
    input: inputsAt(link.id, i),
    request: link.cases[i][0],
    expected: link.cases[i][1],
  }));
  files["module/inputs.json"] = JSON.stringify(
    { module: link.key, assignment: o.id, cases },
    null,
    2,
  );
  files["module/README.txt"] = [
    link.instructions,
    "This is the existing course project. Read the inputs in inputs.json. Your adapter converts each input object to the exact request string. Your implementation converts that request into an output string.",
    "Use your own reviewed main.py with solve(request) and connect.py with connect(input). From the module directory, run python replay.py in your isolated environment. If you chose to include code, inspect both exported files first. Older submissions may require a new adapter.",
    "For a different language or product, emit the same JSON structure as replay.py. Keep the shift order and output values. Bring results.json back to Apply. A matching result tests the contract. Independent review establishes actual tool use.",
    "Do not publish learner code, data or private notes. Keep this transfer inside the training environment.",
  ].join("\n\n");
  files["module/replay.py"] = `import io, json, sys, runpy, contextlib
from pathlib import Path
data=json.loads(Path('inputs.json').read_text(encoding='utf8'))
results=[]
with contextlib.redirect_stdout(io.StringIO()):
    sys.stdin=io.StringIO(data['cases'][0]['request']+'\\n')
    solve=runpy.run_path('main.py',run_name='__main__')['solve']
    connect=runpy.run_path('connect.py')['connect']
    for row in data['cases']:
        request=connect(row['input'].copy())
        if request!=row['request']:
            raise ValueError('Check the adapter for '+row['name'])
        results.append(str(solve(request)))
Path('results.json').write_text(json.dumps(dict(assignment=data['assignment'],module=data['module'],results=results)),encoding='utf8')
print('Return results.json to your course lesson.')
`;
  return files;
}
export function compare(o: Objective, raw: string) {
  const link = project(o),
    v = JSON.parse(raw);
  if (
    v?.module !== link.key ||
    v?.assignment !== o.id ||
    !Array.isArray(v.results) ||
    v.results.length !== shifts.length
  )
    throw Error(
      "Choose results.json for this assignment with all " +
        shifts.length +
        " shifts.",
    );
  const failed = shifts
    .map((s, i) => (!sameOutput(link.cases[i][1], v.results[i]) ? s.name : ""))
    .filter(Boolean);
  return {
    passed: shifts.length - failed.length,
    total: shifts.length,
    first: failed[0] || "",
  };
}
