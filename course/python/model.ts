// A lesson starts with something a person can reason about away from a screen.
// Only the public contract, examples and checks ship to the browser.
// Independent working submissions live under tests/python.
export type Files = Record<string, string>;
export type Probe = {
  call?: string; // A public example. Without a call, check printed lines.
  want: unknown;
  input?: Record<string, unknown>;
  files?: Files;
  before?: string; // Private fixtures in the disposable exercise directory.
  verify?: string; // Observe changes, e.g. the actual file, through 'result'.
  label?: string;
  observation?: string;
  raises?: string;
  message?: string;
};
export type Lesson = {
  key: string;
  title: string;
  needs: number[];
  story: string;
  why: string;
  everyday: string;
  tip: string;
  idea: string;
  demo: [code: string, label: string, meaning: string][];
  output: string;
  change: [from: string, to: string, output: string, why: string];
  predict: [program: string, answer: string, why: string];
  job: string;
  starter: string;
  hint: string;
  checks: Probe[];
  trap?: string;
  practice?: string;
  uses?: string[];
  workspace?: boolean;
  desktop?: import("./desktop.ts").DesktopLab;
  from?: Record<string, number>;
  context?: Record<string, number>;
  project?: boolean;
  carry?: number;
  file?: string;
  extras?: Files;
  reference?: string;
  wheel?: import("./wheel.ts").WheelPlan;
  lab?: "publish" | "install" | "upgrade" | "studio" | "release" | "return";
};
export type Unit = {
  name: string;
  purpose: string;
  finish: string;
  reference: string;
  lessons: Lesson[];
};
export const sample = (lesson: Lesson) =>
  lesson.demo.map(([line]) => line).join("\n");
export const changed = (lesson: Lesson) =>
  sample(lesson).replace(lesson.change[0], () => lesson.change[1]);
export const lessonId = (l: Lesson) => "py-" + l.key;
export function showValue(v: unknown): string {
  if (v === null) return "None";
  if (typeof v === "boolean") return v ? "True" : "False";
  if (Array.isArray(v)) return "[" + v.map(showValue).join(", ") + "]";
  if (v && typeof v === "object")
    return (
      "{" +
      Object.entries(v)
        .map(([k, x]) => JSON.stringify(k) + ": " + showValue(x))
        .join(", ") +
      "}"
    );
  return JSON.stringify(v) ?? "";
}
export function example(p: Probe) {
  return [
    p.input
      ? Object.entries(p.input)
          .map(([k, v]) => k + " = " + showValue(v))
          .join("\n")
      : "",
    p.call || "",
  ]
    .filter(Boolean)
    .join("\n");
}
export function wanted(p: Probe) {
  if (p.raises) return p.raises;
  if (!p.call && typeof p.want === "string")
    return p.want || "(no printed lines)";
  return showValue(p.want);
}
