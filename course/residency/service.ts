import type { Ticket } from "./plan.ts";
import { judge } from "../grader.ts";
import { pythonSolver } from "../output.ts";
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
// The second authored input exposes the defect in each of the 24 starter
// services. The first change request exercises the new client contract.
export function ticketCase(t: Ticket, upgrade = false) {
  return upgrade ? t.later[0] : t.tests[1];
}
export function regression(t: Ticket, code: string, preview = false) {
  return judge(
    code,
    {
      mode: "test",
      tests: [ticketCase(t)],
      bad: source(t, t.starter),
      minimum: 1,
      hint: t.hint,
    },
    preview,
  );
}
export function patch(
  t: Ticket,
  code: string,
  upgrade: boolean,
  preview = false,
) {
  return judge(
    source(t, code),
    {
      mode: "code",
      tests: [ticketCase(t, upgrade)],
      hint: upgrade ? "Inspect the fields in this client's request." : t.hint,
    },
    preview,
  );
}
export function examProgram(code: string, inputs: number[][][]) {
  return (
    pythonSolver +
    `
import json,decimal
answer=make_solver(${JSON.stringify(code)},[])
outs=[]
for x in ${JSON.stringify(inputs)}:
    v=answer(x)
    try:
        n=decimal.Decimal(str(v).strip())
        if not n.is_finite() or abs(n)>9007199254740991 or n!=n.to_integral_value():
            raise ValueError()
        outs.append(int(n))
    except (decimal.DecimalException,ValueError):
        raise ValueError('Expected one integer, received '+repr(v)[:100]) from None
print(json.dumps(outs))
`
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
  // One batch containing the same requests seen in the two ticket rounds.
  const old = ticketCase(t),
    next = ticketCase(t, true);
  const batch = [old, next, next, old, next];
  if (r === 0) return [[batch.map((c) => c[0]), batch.map((c) => c[1])]];
  const records = batch.map(([request, out], k) => ({
    request,
    out,
    client: ["B", "A", "B", "C", "A"][k],
    rev: [2, 3, 2, 4, 4][k],
  }));
  if (r === 1)
    return [
      [
        records.map((x) => [x.rev, x.request]),
        records
          .slice()
          .sort((a, b) => a.rev - b.rev)
          .map((x) => x.out),
      ],
    ];
  const latest: Record<string, (typeof records)[0]> = {};
  for (const x of records)
    if (!latest[x.client] || x.rev > latest[x.client].rev) latest[x.client] = x;
  return [
    [
      records.map((x) => [x.client, x.rev, x.request]),
      Object.fromEntries(Object.entries(latest).map(([k, x]) => [k, x.out])),
    ],
  ];
}
export function followupProgram(
  t: Ticket,
  r: number,
  accepted: string,
  code: string,
  original = accepted,
  preview = false,
) {
  // Each version was graded on its own input. Reuse the right version for
  // that request, even if the newer submission only supports the new format.
  const cases = [ticketCase(t), ticketCase(t, true)];
  const combined =
    pythonSolver +
    `
import json
_cases=json.loads(${JSON.stringify(JSON.stringify(cases))})
_previous=make_solver(${JSON.stringify(source(t, original))},_cases)
_current=make_solver(${JSON.stringify(source(t, accepted))},_cases)
def service(request):
    return (_previous if request == _cases[0][0] else _current)(request)
exec(compile(${JSON.stringify(code)},'your_code.py','exec'),globals())`;
  return judge(
    combined,
    {
      mode: "code",
      tests: followups(t, r),
      hint: [
        "Track the order and number of results.",
        "Compare the ordering of equal sequence numbers.",
        "Try a newer revision followed by an older one and then a tie.",
      ][r],
    },
    preview,
  );
}
