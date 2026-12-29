import type { Ticket } from "./plan.ts";
import { judge } from "../grader.ts";
export function source(t: Ticket, code: string) {
  const name = t.service + "_policy";
  return (
    "import sys, types\n_policy=types.ModuleType('" +
    name +
    "')\nexec(" +
    JSON.stringify(t.helper) +
    ", _policy.__dict__)\nsys.modules['" +
    name +
    "']=_policy\nexec(compile(" +
    JSON.stringify(code) +
    ",'your_code.py','exec'),globals())"
  );
}
export function regression(t: Ticket, code: string, saved?: string) {
  return judge(code, {
    mode: "test",
    tests: t.tests.slice(0, 3),
    bad: source(t, t.starter),
    saved: saved && source(t, saved),
    minimum: 2,
    hint: t.hint,
  });
}
export function patch(
  t: Ticket,
  code: string,
  suite: string,
  upgrade: boolean,
) {
  const src = source(t, code);
  const main = judge(src, {
    mode: "code",
    tests: upgrade ? t.tests.concat(t.later) : t.tests,
    hint: upgrade
      ? "Separate the new request format from the existing contract."
      : t.hint,
  });
  return (
    "import contextlib, io\nwith contextlib.redirect_stdout(io.StringIO()) as _result:\n    exec(" +
    JSON.stringify(main) +
    ",{})\nif _result.getvalue().strip()=='PASS':\n    exec(" +
    JSON.stringify(regression(t, suite, src)) +
    ",{})\nelse: print(_result.getvalue().strip())"
  );
}
export function examProgram(code: string, inputs: number[][][]) {
  return (
    "import json,contextlib,io\nd={}\nwith contextlib.redirect_stdout(io.StringIO()):\n    exec(compile(" +
    JSON.stringify(code) +
    ",'answer.py','exec'),d)\n    outs=[]\n    for i,x in enumerate(" +
    JSON.stringify(inputs) +
    ",1):\n        try:\n            v=d['solve'](x)\n            if type(v) is not int: raise ValueError('Expected an integer, returned '+repr(v)[:100])\n            outs.append(v)\n        except Exception as err:raise ValueError('Case '+str(i)+' on '+repr(x)[:150]+' · '+str(err)) from None\nprint(json.dumps(outs,allow_nan=False))"
  );
}
export function diff(base: string, next: string) {
  const a = base.split("\n"),
    b = next.split("\n");
  if (a.length > 280 || b.length > 280)
    return "Large patch. Inspect full files.";
  const lengths = Array.from(
    { length: a.length + 1 },
    () => new Uint16Array(b.length + 1),
  );
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      lengths[i][j] =
        a[i] === b[j]
          ? 1 + lengths[i + 1][j + 1]
          : Math.max(lengths[i][j + 1], lengths[i + 1][j]);
  let i = 0,
    j = 0;
  const out = [];
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      out.push("  " + a[i++]);
      j++;
    } else if (
      j >= b.length ||
      (i < a.length && lengths[i + 1][j] >= lengths[i][j + 1])
    )
      out.push("- " + a[i++]);
    else out.push("+ " + b[j++]);
  }
  return out.join("\n");
}
export const recall = [
  [
    "Batch clients",
    "A new caller submits a list of requests. Return a list of replies in the original order, including duplicates. Empty input returns an empty list.",
    "Each call still accepts one request. The adapter must preserve position. Two identical orders can have two different destinations.",
    "Return one result per room on the shift board even when two rooms show equal numbers.",
  ],
  [
    "Out-of-order arrivals",
    "Input is a list of [integer sequence number, request] pairs. Process in ascending sequence order, breaking ties by arrival order. Return the list of service results. Empty input returns an empty list.",
    "Arrival order can differ from logical order. A stable sort on sequence alone restores the intended order without shuffling ties.",
    "Rebuild events by recorded time while keeping equally timed notes in their original order.",
  ],
  [
    "Version conflict",
    "Input is a list of [client ID string, integer revision, request] records. Return a dictionary from client ID to the service result for the highest revision. On ties retain the first record at that revision. Empty input returns an empty dictionary.",
    "A delayed retry can arrive after newer data. Record the revision as well as the payload. A later arrival cannot by itself establish freshness.",
    "When two versions of a handoff arrive, check which revision is current before changing the assignment.",
  ],
];
export function followups(t: Ticket, r: number): Ticket["tests"] {
  const cases = [
    t.tests[0],
    t.later[0],
    t.tests[1],
    t.later[1],
    t.tests.at(-1)!,
    t.later.at(-1)!,
  ];
  return [
    [],
    [2],
    [0, 3, 1],
    [1, 2, 3, 0, 1],
    [0, 1, 0, 4, 5, 3],
    [3, 4, 5, 1, 2, 3, 5, 0, 4],
  ].map((row) => {
    if (!r) return [row.map((j) => cases[j][0]), row.map((j) => cases[j][1])];
    const records = row.map((j, k) => ({
      request: cases[j][0],
      out: cases[j][1],
      client: ["B", "A", "B", "C", "A", "B", "A", "B", "C"][k],
      rev: [2, 3, 1, 4, 4, 2, 1, 5, 4][k],
    }));
    if (r === 1)
      return [
        records.map((x) => [x.rev, x.request]),
        records
          .slice()
          .sort((a, b) => a.rev - b.rev)
          .map((x) => x.out),
      ];
    const latest: Record<string, (typeof records)[0]> = {};
    for (const x of records)
      if (!latest[x.client] || x.rev > latest[x.client].rev)
        latest[x.client] = x;
    return [
      records.map((x) => [x.client, x.rev, x.request]),
      Object.fromEntries(Object.entries(latest).map(([k, x]) => [k, x.out])),
    ];
  });
}
export function followupProgram(
  t: Ticket,
  r: number,
  accepted: string,
  code: string,
) {
  const combined =
    "_scope={}\nexec(" +
    JSON.stringify(source(t, accepted)) +
    ",_scope)\nservice=_scope['solve']\nexec(compile(" +
    JSON.stringify(code) +
    ",'your_code.py','exec'),globals())";
  return judge(combined, {
    mode: "code",
    tests: followups(t, r),
    hint: [
      "Track the order and number of results.",
      "Compare the ordering of equal sequence numbers.",
      "Try a newer revision followed by an older one and then a tie.",
    ][r],
  });
}
