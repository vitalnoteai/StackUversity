import type { Runtime } from "./runtime.ts";
import type { Objective } from "../program.ts";
export type Subject = Objective;
export type State = Record<string, any>;
export type Action = (
  s: State,
  a: string,
  b: string,
  c: string,
  raw: string,
) => void;
export type Model = {
  title: string;
  file: string;
  input: State;
  commands: Record<string, Action>;
  help: string;
  task: string;
  example: string;
  check: (s: State) => boolean;
  starter: string;
  stage: number;
  cases?: readonly (readonly [State, number])[];
  wholeLine?: boolean;
  runtime?: Runtime;
  normalize?: (source: string) => string;
  validTrial?: (row: Record<string, number>) => boolean;
  checkTrace?: (states: State[]) => void;
};
type Mission = [string, string, (s: State) => boolean, string?];
export function lab(
  stage: number,
  title: string,
  file: string,
  input: State,
  help: string,
  commands: Record<string, Action>,
  missions: [Mission, Mission, Mission],
  options: Pick<
    Model,
    "wholeLine" | "checkTrace" | "runtime" | "normalize"
  > = {},
): Model {
  const [task, example, check, start] = missions[stage];
  return {
    ...options,
    stage,
    title,
    file,
    input,
    help,
    commands,
    task,
    check,
    example: example.replaceAll("|", "\n"),
    starter: (
      start ?? (stage === 0 ? example.split("|").slice(0, -1).join("|") : "")
    ).replaceAll("|", "\n"),
  };
}
export function must(value: unknown, hint: string): asserts value {
  if (!value) throw Error(hint);
}
export function num(x: string, min = -10000, max = 10000) {
  const v = Number(x);
  must(
    x && Number.isFinite(v) && v >= min && v <= max,
    `Enter a number from ${min} to ${max}.`,
  );
  return v;
}
export function one(x: string, choices: string) {
  must(
    choices.split(" ").includes(x),
    "Choose one of " + choices.split(" ").join(", ") + ".",
  );
  return x;
}
export const series = (x: string) => {
  const values = x.split(",");
  must(values.length <= 32, "Use up to 32 values.");
  return values.map((t) => num(t));
};
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
export const round = (x: number) => Math.round(x * 10000) / 10000;
export const same = (x: unknown, y: unknown) =>
  JSON.stringify(x) === JSON.stringify(y);
export const order = (o: Subject) => Number(o.id.slice(-2)) || 1;
export function executeModel(m: Model, source: string) {
  let s: State = structuredClone(m.input);
  const history: { line: number; command: string; effect: string }[] = [];
  const states: State[] = [];
  let safe = s;
  let failure = "",
    line = 0;
  try {
    must(
      typeof source === "string" && source.length <= 1000,
      "Use up to 1,000 characters.",
    );
    const rows = (m.normalize?.(source) ?? source).split(/\r?\n/);
    must(rows.length <= 26, "Use up to 26 lines.");
    const operations = Object.entries(m.commands);
    for (const row of rows) {
      line++;
      const cmd = row.trim();
      if (!cmd || cmd.startsWith("#")) continue;
      const hit = m.wholeLine
        ? operations[0]
        : operations.find(
            ([signature]) => signature.split(" ")[0] === cmd.split(/\s/)[0],
          );
      must(
        hit,
        "Unknown action. Select an action from the toolbar and check capitalization.",
      );
      const raw = m.wholeLine
        ? cmd
        : cmd.slice(hit[0].split(" ")[0].length).trim();
      const args = raw ? raw.split(/\s+/) : [];
      const count = hit[0].split(" ").length - 1;
      must(
        args.length === count || (hit[0].endsWith("…") && args.length >= 1),
        "Expected " + hit[0],
      );
      const before = s;
      s = structuredClone(s);
      const snapshot = JSON.stringify(s);
      hit[1](s, args[0] || "", args[1] || "", args[2] || "", raw);
      const changed = Object.keys(s).filter(
        (k) => JSON.stringify(before[k]) !== JSON.stringify(s[k]),
      );
      must(
        JSON.stringify(s).length <= 18000,
        "The model is full. Reduce the number of steps.",
      );
      safe = s;
      if (m.checkTrace) states.push(s);
      history.push({
        line,
        command: cmd,
        effect:
          changed
            .map((k) => k + " → " + String(JSON.stringify(s[k])).slice(0, 96))
            .join(" · ") ||
          (snapshot === JSON.stringify(s) ? "No change" : "Updated"),
      });
    }
    must(history.length, "Add a step before running.");
    if (m.checkTrace && m.check(s)) m.checkTrace(states);
  } catch (e) {
    s = safe;
    failure = "Line " + Math.max(1, line) + " · " + (e as Error).message;
  }
  return { state: s, history, failure, pass: Boolean(!failure && m.check(s)) };
}
