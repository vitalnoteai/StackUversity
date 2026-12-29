import { illustrate } from "./illustrations.ts";
// JSON object order has no bearing on the response contract. Arrays retain
// order. Compare results only, without testing how the learner wrote the code.
function canonical(text: string) {
  try {
    const sorted = (v: unknown): unknown =>
      Array.isArray(v)
        ? v.map(sorted)
        : v && typeof v === "object"
          ? Object.fromEntries(
              Object.entries(v)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([k, t]) => [k, sorted(t)]),
            )
          : v;
    return JSON.stringify(sorted(JSON.parse(text)));
  } catch {
    return text.trim().replace(/\r\n/g, "\n");
  }
}
export function modelJudge(
  title: string,
  code: string,
  target: string,
): string {
  const observed = illustrate(title, code, true);
  if (observed.startsWith("Check your input ·")) return observed;
  if (canonical(observed) === canonical(target)) return "PASS";
  const transcript = illustrate(title, code);
  return (
    "Observed result\n" +
    (observed.startsWith("No result recorded")
      ? transcript
      : observed || "No output."
    ).slice(-850)
  );
}
