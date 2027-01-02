// Private review tool. Pipe one day of evidence through stdin. Never write results to the repository.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { calculate } from "./metrics.mjs";
import { traceMatches } from "./scoring.mjs";
import { coverage, gaps } from "./coverage.mjs";
import { buildStudy } from "./study.mjs";
const read = (p) =>
  JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const plan = read("plan.json"),
  course = read("../course.json"),
  categories = read("categories.json"),
  ledger = read("ledger.json"),
  audit = read("audits.json");
const history = coverage(plan, audit, buildStudy(course, categories, ledger));
const pad = (n) => String(n).padStart(2, "0");
// Actual regression probe against the trace grader used in production.
// Test the locked whitespace contract independently of any learner response.
function graderChecks(day) {
  const cases = [];
  for (const [i, d] of course.days.entries()) {
    if (i >= day || d.status !== "ready") continue;
    const source = "../days/" + pad(i + 1) + "/trace.json";
    for (const [j, step] of read(source).steps.entries()) {
      const key = step.answer;
      if (
        typeof key !== "string" ||
        !key.length ||
        key.trim() !== key ||
        key.length > 96
      )
        continue;
      const valid = " " + key + " ",
        invalid = key + "X";
      cases.push({
        id: 29,
        day,
        case: "trace-" + pad(i + 1) + "-v" + d.revision + "-" + j,
        source,
        verified: true,
        limit:
          "Only outer whitespace and a changed character in single-line answers. Repeated fixtures are regression checks, not independent learning trials.",
        data: {
          frozen: true,
          equivalentAndNearMiss: true,
          acceptedValid: traceMatches(valid, key),
          acceptedInvalid: traceMatches(invalid, key),
        },
      });
    }
  }
  return cases;
}
export function review({ day, trials = [], server = null, runGrader = false }) {
  if (!Number.isInteger(day) || day < 1 || day > 30 || !Array.isArray(trials))
    throw Error("Invalid day or trials");
  const date = course.days[day - 1].date;
  if (
    server !== null &&
    (server.day !== date ||
      !["graded", "unverified", "empty"].includes(server.receipt) ||
      !Array.isArray(server.checks) ||
      !server.checks.every((n) =>
        [1, 3, 13, 16, 17, 18, 20, 21, 22, 24, 25].includes(n),
      ) ||
      new Set(server.checks).size !== server.checks.length ||
      (server.checks.length && (server.receipt !== "graded" || day === 1)))
  )
    throw Error("Unverified or inconsistent handoff");
  const graded = runGrader && day > 1 ? graderChecks(day) : [];
  const result = calculate(day, [...trials, ...graded], plan);
  const row = history.dates[day - 1];
  const eligible = new Set([...(server?.checks ?? []), ...result.measured]);
  const disposition = result.cells.map((c, i) => {
    const prior = row.cells[i];
    const viaServer = server?.checks.includes(c.id) ?? false;
    const code =
      day === 1
        ? "baseline"
        : eligible.has(c.id)
          ? "measured"
          : prior.event
            ? "reviewed"
            : prior.gap ||
              (server === null
                ? "uncertain"
                : server.receipt !== "graded" && !trials.length
                  ? "missing"
                  : c.gap);
    return {
      id: c.id,
      title: categories[i].title,
      due: c.due,
      code,
      gap: gaps[code] ?? null,
      previous: prior.event ?? null,
      related: prior.related,
      privateReport: viaServer,
      local: c.cases || c.excluded ? c : undefined,
      next: eligible.has(c.id) ? undefined : c.test,
    };
  });
  return {
    date,
    receipt: server?.receipt ?? "unavailable",
    scheduled: row.due,
    checked: disposition.length,
    measured: disposition
      .filter((c) => c.code === "measured" || c.code === "reviewed")
      .map((c) => c.id),
    measuredDue: disposition.filter(
      (c) => c.due && (c.code === "measured" || c.code === "reviewed"),
    ).length,
    newReferencesNeeded: disposition
      .filter((c) => c.code === "measured" && !c.previous)
      .map((c) => c.id),
    graderCases: graded.length,
    disposition,
  };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const input = JSON.parse(readFileSync(0, "utf8"));
  console.log(JSON.stringify(review(input)));
}
