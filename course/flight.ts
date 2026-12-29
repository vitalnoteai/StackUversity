import type { Project } from "./projects.ts";
import { recipes } from "./deployments.ts";
type Drill = {
  goal: string;
  cases?: string[][];
  file?: string;
  need?: RegExp[];
};
export const drills: Record<string, Drill> = {
  cli: {
    goal: "Keep the two-value form working. For total,used,reserved subtract both counts, clamp at 0, and return INVALID for missing or negative values.",
    cases: [
      ["12,4,3", "5"],
      ["2,2,1", "0"],
      ["3,0,-1", "INVALID"],
      ["3,,2", "INVALID"],
      ["3", "INVALID"],
    ],
  },
  desktop: {
    goal: "Support two total,used pairs separated by a bar. Sum nonnegative remaining amounts, returning EMPTY when neither has stock. Return INVALID for a missing field. Keep one-pair results unchanged.",
    cases: [
      ["7,1|2,1", "7"],
      ["1,2|1,1", "EMPTY"],
      ["7,|2,3", "INVALID"],
      ["4,3|2,5", "1"],
    ],
  },
  static: {
    goal: "Use an article for each case study and a labeled select for the status filter. Verify keyboard access and filtering in Preview.",
    file: "index.html",
    need: [
      /<article\b[\s\S]*<article\b/i,
      /<select\b/i,
      /<label\b|aria-label/i,
    ],
  },
  pwa: {
    goal: "Include a second button labeled Undo and a visible pending count. Test the interactions in Preview. Describe the merge policy in your notes.",
    file: "index.html",
    need: [/<button\b[\s\S]*<button\b/i, /undo/i, /pending/i],
  },
  api: {
    goal: "For a batch id:quantity|id:quantity, return the sum of unique reservations as text. If a repeated ID changes its quantity return CONFLICT. Preserve two-number requests.",
    cases: [
      ["A:2|A:2", "2"],
      ["A:1|B:2", "3"],
      ["B:3|B:2", "CONFLICT"],
      ["Z:2|Y:9|Z:2", "11"],
    ],
  },
  container: {
    goal: "In Dockerfile add a HEALTHCHECK that verifies both the inventory file and the /health endpoint. Include inventory.json via COPY. Rehearse a failure by removing that file.",
    file: "Dockerfile",
    need: [/HEALTHCHECK/i, /COPY[^\n]*inventory\.json/i, /\/health/i],
  },
  compose: {
    goal: "In compose.yaml declare a service called report with depends_on, a service_healthy condition and its own command.",
    file: "compose.yaml",
    need: [
      /\breport\s*:[\s\S]*depends_on:[\s\S]*service_healthy/,
      /\breport\s*:[\s\S]*command:/,
    ],
  },
  kubernetes: {
    goal: "In service.yaml declare a RollingUpdate with maxUnavailable set to 0 and maxSurge to 1. Keep readinessProbe in place.",
    file: "service.yaml",
    need: [
      /RollingUpdate/,
      /maxUnavailable:\s*0\b/,
      /maxSurge:\s*1\b/,
      /readinessProbe:/,
    ],
  },
  vm: {
    goal: "In capacity.service add RestartSec=5s and a StartLimitBurst of 3 in the Unit section. Preserve on-failure. Document a durable duplicate check.",
    file: "capacity.service",
    need: [
      /RestartSec\s*=\s*5s\b/,
      /\[Unit\][^\[]*StartLimitBurst\s*=\s*3\b/,
      /Restart\s*=\s*on-failure/,
    ],
  },
  lambda: {
    goal: "Also accept a JSON array of events, each with id and input. Return compact JSON listing remaining spaces as numbers or null on malformed input. Skip a repeated id after its first occurrence.",
    cases: [
      ['[{"id":"a","input":"5,2"},{"id":"a","input":"5,2"}]', "[3]"],
      ['[{"id":"x","input":"bad"},{"id":"y","input":"1,8"}]', "[null,0]"],
      ["[]", "[]"],
    ],
  },
  edge: {
    goal: "Support /v2/status and /status, including queries, returning 200. Return 404 for every other path. Keep routing.mjs consistent.",
    cases: [
      ["/v2/status?q=yes", "200"],
      ["/v2/status", "200"],
      ["/v2/status/extra", "404"],
      ["/Status", "404"],
    ],
  },
  batch: {
    goal: "For rows separated by a bar, sum each row as before. Return comma-separated totals, with BAD in place of malformed rows.",
    cases: [
      ["3,4|2,1", "7,3"],
      ["4,,1|x,3|12", "5,BAD,12"],
      ["-1|0|1", "-1,0,1"],
    ],
  },
  job: {
    goal: "In cron.yaml use minute zero of every hour, retain Forbid, and add a 120-second startingDeadlineSeconds. Record where the last completed partition would live.",
    file: "cron.yaml",
    need: [
      /schedule:\s*["']0 \* \* \* \*["']/,
      /concurrencyPolicy:\s*Forbid/,
      /startingDeadlineSeconds:\s*120\b/,
    ],
  },
  queue: {
    goal: "For comma-separated id:value events, preserve the first pair per ID and return accepted pairs followed by | and a comma-separated list of unique conflicting IDs in conflict order. Keep plain ID mode.",
    cases: [
      ["A:1,A:2,B:1", "A:1,B:1|A"],
      ["Z:1,Z:1", "Z:1|"],
      ["B:1,C:2,C:1,B:2", "B:1,C:2|C,B"],
    ],
  },
  db: {
    goal: "Add a location column with the default north and create an index on location. Retain both IDs and query the north records.",
    file: "query.sql",
    need: [
      /ADD\s+(COLUMN\s+)?location\b/i,
      /CREATE\s+INDEX\b[^;]*\(\s*location\s*\)/i,
      /WHERE\s+location\s*=\s*'north'/i,
    ],
  },
  model: {
    goal: "For v2,number use the same center and scale with weight 3 and bias 0. Return v2 followed by a colon, one space and the prediction with two decimal places. Keep v1 unchanged for plain numbers.",
    cases: [
      ["v2,10", "v2: 0.00"],
      ["v2,14", "v2: 6.00"],
      ["v2,9", "v2: -1.50"],
    ],
  },
  retrieval: {
    goal: "Return AMBIGUOUS whenever two documents tie for the highest positive overlap. Return ABSTAIN when no document matches. Keep existing source IDs.",
    cases: [
      ["a", "AMBIGUOUS"],
      ["archive export", "AMBIGUOUS"],
      ["nothing", "ABSTAIN"],
      ["a summary", "A: export a summary"],
    ],
  },
  pipeline: {
    goal: "In ci.yml add a packaging step after the checks. Use python -m zipfile -c to package main.py and cli.py. Verify a failed test blocks Studio release.",
    file: "ci.yml",
    need: [/checks\.py[\s\S]*python -m zipfile -c[^\n]*main\.py[^\n]*cli\.py/],
  },
};
export function preflight(p: Project) {
  if (!p.kit) return "";
  const k = recipes.find((x) => x.key === p.kit);
  if (!k) return "";
  for (const file of Object.keys(k.files)) {
    if (file === "README.md") continue;
    if (!p.files[file]?.trim())
      return "Required package file is missing or empty. Check " + file + ".";
    if (/\.(json|webmanifest)$/.test(file))
      try {
        JSON.parse(p.files[file]);
      } catch {
        return "Check JSON syntax in " + file + ".";
      }
  }
  if (!p.variation) return "";
  const d = drills[k.key];
  if (d.file && d.need && !d.need.every((rule) => rule.test(p.files[d.file!])))
    return (
      "Review the requested changes in " +
      d.file +
      ". Missing package requirements · " +
      d.need
        .filter((rule) => !rule.test(p.files[d.file!]))
        .map((rule) => rule.source)
        .join(" · ") +
      ". " +
      d.goal
    );
  if (k.key === "container" && !p.files["inventory.json"])
    return "Add the inventory file used in your image.";
  if (k.key === "edge" && !p.files["routing.mjs"].includes("/v2/status"))
    return "Apply the new path to the exported adapter too.";
  if (
    ["static", "pwa"].includes(k.key) &&
    p.files["app.js"] === k.files["app.js"]
  )
    return "Wire the new interaction in app.js, then exercise it in Preview.";
  return "";
}

export const connections: Record<string, string> = {
  cli: "A command-line adapter is like a handoff form. Each line follows a known format so the next person can process it without calling back for context.",
  desktop:
    "A callback resembles the call-light handler. It waits for the press and then reads the current room state.",
  static:
    "A posted floor plan can be delivered as it was printed. A reader can still choose which wing to inspect.",
  pwa: "An offline counter is like a downtime log. Cached forms keep work moving. A reconciliation plan is still needed when the main system returns.",
  api: "A transfer request has defined fields and an acknowledgment. The receiving desk checks the request before asking a team to act.",
  container:
    "A sealed supply cart groups the exact equipment needed for a task. A label on the cart tells the next team which revision they have.",
  compose:
    "Transport can contact a unit by its service name. Reaching the desk and hearing that the room is ready are different checks.",
  kubernetes:
    "A bed coordinator routes arrivals to staffed, ready rooms. A replacement room can exist before it is ready to receive work.",
  vm: "A service supervisor resembles a shift coordinator who restarts an interrupted workflow while keeping repeated failures visible.",
  lambda:
    "Each arrival starts a fresh intake. The intake should work even if the previous desk worker has gone off shift.",
  edge: "The entrance desk can route a visitor to the right wing before asking a central office to process every request.",
  batch:
    "End-of-shift reconciliation processes one bounded list and records which entries could not be reconciled.",
  job: "A scheduled count can overlap a delayed count from the prior shift. Decide what to do when the previous run is still open.",
  queue:
    "Dispatch can resend a ticket after losing the acknowledgment. Use the ticket ID to distinguish a retry from another request.",
  db: "When adding a field to a census record, preserve each existing identifier and define what the new field means for earlier entries.",
  model:
    "A forecast has to use the same units and reference scale that were used to build it. A version label helps trace a surprising result.",
  retrieval:
    "A policy search should show its source and abstain when the handbook has no relevant entry.",
  pipeline:
    "Before introducing a revised shift procedure, replay known cases, check the results and retain a recoverable prior revision.",
};
