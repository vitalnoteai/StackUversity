import { sameOutput } from "../output.ts";
import {
  links,
  shifts,
  inputsAt,
  findProject,
  harborPython,
} from "../journey/system.ts";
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
  }));
  files["module/inputs.json"] = JSON.stringify(
    { module: link.key, assignment: o.id, cases },
    null,
    2,
  );
  files["module/README.txt"] = [
    link.instructions,
    "This optional project replay checks every shift in inputs.json. For each shift, connect.py receives the input object as state or as a JSON line on stdin. Print the request or return it from connect(state). main.py receives the request as line or on stdin. Print your result or return it from solve(line).",
    "Use your own reviewed main.py and connect.py. From the module directory, run python replay.py in your isolated environment. If you chose to include code, inspect both exported files first. Older submissions may require a new adapter.",
    "For a different language or product, emit the same JSON structure as replay.py. Keep the shift order and output values. Bring results.json back to Apply. A matching result tests the contract. Independent review establishes actual tool use.",
    "Do not publish learner code, data or private notes. Keep this transfer inside the training environment.",
  ].join("\n\n");
  files["module/replay.py"] = `import json
from pathlib import Path
${harborPython}
data=json.loads(Path('inputs.json').read_text(encoding='utf8'))
results=[]
first=data['cases'][0]
scope={'__name__':'__main__','__file__':'main.py'}
solve=studio_solver(Path('main.py').read_text(encoding='utf8'),scope,first['request'])
adapter=compile(Path('connect.py').read_text(encoding='utf8'),'connect.py','exec')
for row in data['cases']:
    request=row['request']
    actual=harbor_connect(adapter,row['input'])
    if not studio_equal(request,actual):
        raise ValueError('Check the adapter for '+row['name']+'. It produced '+repr(actual))
    results.append(studio_call(solve,request))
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
    .map((s, i) => {
      const value = v.results[i];
      const text = Number.isFinite(value) ? String(value) : value;
      return sameOutput(link.cases[i][1], text) ? "" : s.name;
    })
    .filter(Boolean);
  return {
    passed: shifts.length - failed.length,
    total: shifts.length,
    first: failed[0] || "",
  };
}
