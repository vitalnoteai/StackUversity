import { compile } from "./expression.ts";
import { must, type Model } from "./machine.ts";

// Trial rows belong to the learner's notebook. Only the rule is submitted,
// including when an old worksheet is edited or a prediction is unfinished.
const trial = /^\s*trial(?:\s|$)/;
export function ruleSource(text: string) {
  return text
    .split(/\r?\n/)
    .filter((line) => !trial.test(line))
    .join("\n");
}
export function ruleText(text: string) {
  const lines = ruleSource(text)
    .split("\n")
    .map((line) => line.split("#")[0].trim())
    .filter(Boolean);
  if (lines.at(-1) === "run") lines.pop();
  return lines
    .join(" ")
    .replace(/^rule\b\s*/, "")
    .replace(/;\s*$/, "")
    .replace(/^return\s+/, "")
    .replace(/^print\s*\((.*)\)$/, "$1");
}
export function normalizeRule(text: string) {
  return "rule " + ruleText(text) + "\nrun";
}
export function editRule(text: string, next: string) {
  const lines = text.split(/\r?\n/);
  // In an existing worksheet, replace the rule in place so comments and
  // trials retain their line numbers when the learner uses the keypad.
  const row = lines.findIndex((line) => /^\s*rule\b/.test(line));
  if (
    row >= 0 &&
    lines
      .slice(row + 1)
      .every(
        (line) =>
          !line.trim() || trial.test(line) || /^\s*(?:#|run\s*$)/.test(line),
      )
  ) {
    const comment = lines[row].match(/\s*#.*/)?.[0] ?? "";
    lines[row] = "rule " + next + comment;
    return lines.join("\n");
  }
  const notes = lines.filter((line) => trial.test(line) || /^\s*#/.test(line));
  const wrapped = lines.some((line) => /^\s*(rule\b|run\s*$)/.test(line));
  return [wrapped ? "rule " + next + "\nrun" : next, ...notes].join("\n");
}

export type Trial = {
  line: number;
  inputs?: number[];
  prediction?: number;
  output?: number;
  matched?: boolean;
  before?: number;
  changed?: string[];
  difference?: boolean;
  error?: string;
};

// Evaluate only the learner's own expression and the supplied broken starter.
// A trial can be useful even if the challenge itself would still fail.
export function trials(m: Model, text: string): Trial[] {
  const keys: string[] = m.input.fields;
  const records: Trial[] = [];
  let previous: Trial | undefined;
  let evaluate: ReturnType<typeof compile> | undefined;
  let starter: ReturnType<typeof compile> | undefined;
  for (const [i, line] of text.split(/\r?\n/).entries()) {
    if (!trial.test(line)) continue;
    const record: Trial = { line: i + 1 };
    records.push(record);
    try {
      const fields = line.split("#")[0].replace(trial, "").trim().split("=");
      const raw = fields[0].split(",").map((v) => v.trim());
      must(
        raw.length === keys.length && raw.every((v) => /^\d+$/.test(v)),
        "Give one whole number per field in column order.",
      );
      const values = raw.map(Number);
      record.inputs = values;
      const row = Object.fromEntries(keys.map((k, j) => [k, values[j]]));
      for (const k of keys) {
        const [min, max] = m.input.bounds[k] ?? [
          0,
          /^[A-Z]/.test(k) ? 1 : 10000,
        ];
        must(
          row[k] >= min && row[k] <= max,
          k + " must be between " + min + " and " + max + ".",
        );
      }
      must(
        !m.validTrial || m.validTrial(row),
        "Check the relationships between your inputs.",
      );
      evaluate ??= compile(ruleText(text), keys);
      record.output = evaluate(row);
      if (m.stage === 1) {
        try {
          starter ??= compile(ruleText(m.starter), keys);
          record.before = starter(row);
        } catch {
          // A trial may be valid for the repair and undefined for the starter.
        }
      }
      if (previous) {
        record.changed = keys.filter(
          (_, j) => previous!.inputs![j] !== values[j],
        );
        record.difference = previous.output !== record.output;
      }
      previous = record;
      if (fields.length > 1) {
        const guess = fields[1].trim();
        must(
          fields.length === 2 &&
            /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(guess) &&
            Number.isFinite(+guess),
          "Use a number for your prediction or leave off the equals sign.",
        );
        record.prediction = +guess;
        record.matched = Math.abs(record.prediction - record.output) < 0.000051;
      }
    } catch (e) {
      record.error = (e as Error).message;
    }
  }
  return records;
}
