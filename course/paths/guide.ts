import walkthroughs from "./walkthroughs.json" with { type: "json" };
import content from "./lessons.json" with { type: "json" };
import sources from "./launch.json" with { type: "json" };
import type { Objective } from "./program.ts";
import examples from "./examples.json" with { type: "json" };
type Guide = [
  string,
  string,
  [string, string, string],
  string,
  string,
  string,
  string,
];
const cards = content as unknown as Record<string, Guide>;
const starts = sources as unknown as Record<string, [string, string]>;
export const sequenceNames = ["Walkthrough", "First run", "Repair", "Transfer"];
export function guide(o: Objective) {
  const [name, about, steps, question, answer, service, hint] = cards[o.id];
  const [starter, note] = starts[o.id] || ["", ""];
  const pair = (walkthroughs as Record<string, string[]>)[o.id];
  const local = service.startsWith("+");
  const legacy = o.retired || service.startsWith("!");
  const provider =
    service && !o.retired ? "https://" + service.replace(/^[+!]/, "") : "";
  const url = starter ? "https://" + starter : "";
  return {
    example: (examples as Record<string, string>)[o.id] || pair?.[0],
    name,
    about,
    steps,
    question,
    answer,
    provider,
    hint:
      hint ||
      pair?.[1] ||
      "Repeat “" +
        steps[1] +
        "” with the worked input. Compare “" +
        steps[2] +
        "” before changing a second variable.",
    local,
    legacy,
    url,
    note,
  };
}
