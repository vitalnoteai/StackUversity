import part1 from "./teaching/01.json" with { type: "json" };
import part2 from "./teaching/02.json" with { type: "json" };
import part3 from "./teaching/03.json" with { type: "json" };
import part4 from "./teaching/04.json" with { type: "json" };
import part5 from "./teaching/05.json" with { type: "json" };
import part6 from "./teaching/06.json" with { type: "json" };
import part7 from "./teaching/07.json" with { type: "json" };
import part8 from "./teaching/08.json" with { type: "json" };
import part9 from "./teaching/09.json" with { type: "json" };
import part10 from "./teaching/10.json" with { type: "json" };
import part11 from "./teaching/11.json" with { type: "json" };
import part12 from "./teaching/12.json" with { type: "json" };
import part13 from "./teaching/13.json" with { type: "json" };
import part14 from "./teaching/14.json" with { type: "json" };
import part15 from "./teaching/15.json" with { type: "json" };
import type { Primer } from "../basics.ts";
import type { Lab } from "../engine.ts";
import { example, showValue, type Probe } from "./model.ts";

// The engineering edition groups the existing projects under these topics.
export const topics = [
  "First instructions and syntax",
  "Programming logic",
  "Running Python locally",
  "Working with real data",
  "Files and persistent data",
  "Debugging and testing",
  "Command-line programs",
  "Classes and objects",
  "Advanced object behavior",
  "Reusable functions",
  "Graphical interfaces",
  "Performance and iteration",
  "Concurrent and async work",
  "Packages and releases",
  "Graduation project",
] as const;

export type ExtraExample = {
  title: string;
  prompt: string;
  code: string;
  input?: string;
  output: string;
  reason: string;
};
export type CheckNote = {
  channel: "Display" | "Result" | "Raise" | "Observe";
  reason: string;
  situation?: string;
  observed?: string;
};
export type Script = {
  number: number;
  page: number;
  topic: string;
  names: {
    python?: string[];
    chosen?: string[];
    library?: string[];
    provided?: string[];
  };
  review: number[];
  when: string;
  before: [heading: string, explanation: string];
  explain: string;
  steps: [lines: string, step: string, input: string, change: string][];
  edit?: string;
  separate?: boolean;
  fault: string;
  repair: string;
  habit?: string;
  watch?: string;
  extra?: ExtraExample;
  assignment?: string;
  method?: string;
  environment?: string;
  cases: CheckNote[];
  predictWhy: string;
  hint: string;
  diagnostic: string;
  success: string;
  transfer: string;
  answer: string;
  reading: [string, string];
};

// A stable ID joins the authored explanations to the executable lesson.
// The release tests check every link, example, range, case and label.
export const scripts: Record<string, Script> = Object.assign(
  {},
  part1,
  part2,
  part3,
  part4,
  part5,
  part6,
  part7,
  part8,
  part9,
  part10,
  part11,
  part12,
  part13,
  part14,
  part15,
) as unknown as Record<string, Script>;

export function sourceLines(ranges: string) {
  return ranges.split(",").flatMap((range) => {
    const [start, end = start] = range.split("-").map(Number);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  });
}
export function lineLabel(ranges: string) {
  return (
    (ranges.match(/[,\-]/) ? "Lines " : "Line ") +
    ranges.replaceAll("-", "–").replaceAll(",", ", ")
  );
}

export function fragments(b: Primer) {
  let line = 1;
  return b.parts.map(([value, title, meaning]) => {
    const start = line;
    line += value.split("\n").length - 1;
    const end = Math.max(start, line - Number(value.endsWith("\n")));
    return {
      value,
      title,
      meaning,
      label: lineLabel(end === start ? String(start) : start + "-" + end),
    };
  });
}

// Link a learner's line to the most similar part of the worked example. Its
// own line numbers are independent of the starter and of the submitted file.
export function relatedPart(b: Primer, source: string) {
  const tokens = (s: string) =>
    new Set(s.match(/[a-zA-Z_]\w*|==|!=|>=|<=|\+=|[-+*/=()[\].:]/g));
  const query = tokens(source);
  let best = 0,
    index = 0;
  b.parts.forEach(([text], i) => {
    const words = tokens(text);
    let shared = 0;
    for (const word of words)
      if (query.has(word)) shared += /^\w/.test(word) ? 5 : 1;
    const score = shared / Math.sqrt(words.size || 1);
    if (score > best) {
      best = score;
      index = i;
    }
  });
  return index;
}

export function probes(l: Lab): Probe[] {
  const p = l.primer!;
  if (l.python) return l.python.checks;
  return (p.cases ?? [[{}, p.target]]).map(([input, want]) => ({
    input,
    want,
  }));
}

// Pull the changing data and expected values directly from the grader. In
// particular preserve spaces inside strings, newlines, empty output and None.
export function evidence(probe: Probe, note: CheckNote) {
  const action = note.situation || probe.label;
  const code = example(probe);
  const files = Object.entries(probe.files ?? {});
  const target =
    note.channel === "Raise"
      ? [
          probe.raises,
          probe.message === undefined ? "" : showValue(probe.message),
        ]
          .filter(Boolean)
          .join(" ")
      : note.channel === "Observe"
        ? (note.observed ??
          (typeof probe.want === "string" ? probe.want : showValue(probe.want)))
        : note.channel === "Display"
          ? String(probe.want) || "(no printed lines)"
          : showValue(probe.want);
  return { action, code, files, target };
}
