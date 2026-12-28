import library from "./tool-library.json" with { type: "json" };
import type { Lab } from "./engine.ts";

export type Tool = typeof library.lessons[number];
export const tools = library.lessons;
export const foundations = library.foundations;
export function toolUnits(s: number) {
  const own = tools.filter(t => t.s === s);
  return Array.from({length: Math.ceil(own.length / 5)}, (_, i) => {
    const group = own.slice(i * 5, i * 5 + 5);
    return {
      title: (i ? "Applied tools · " : "Getting started · ") + group[0].title,
      why: i ? group[0].goal : foundations[s - 1],
      example: line(group[0], 0),
      order: group.map(t => t.id),
    };
  });
}
export function line(t: Tool, index: number, token = t.pattern.split("^")[1]) {
  const [before, , after] = t.pattern.split("^");
  return (before + token + after).replaceAll("@", () => t.values[index]);
}
export function toolLesson(t: Tool): Lab {
  return {tool:t, title:t.title, task:t.goal, why:t.goal, refs:[t.ref],
    er:"", demo:line(t,0), code:line(t,1,"____"), hint:t.tip,
    teaching:{objective:t.goal, foundation:foundations[t.s-1],
      steps:[t.goal, line(t,0), t.tip], trap:t.tip, question:t.goal, explanation:t.tip}};
}
export function drills(t: Tool, review?: number) {
  const token = t.pattern.split("^")[1];
  const i = review === undefined ? 0 : (review + 1) % 3;
  const j = (i + 1) % 3, k = (i + 2) % 3;
  const select = (n:number) => {
    const options = [line(t,n), line(t,n,t.wrong)];
    if ((t.id.split("").reduce((a,b)=>a+b.charCodeAt(0),0)+n)%2) options.reverse();
    return {name:"Choose the operation", prompt:"Select the line that matches the goal.", options, answer:line(t,n)};
  };
  const fill = (n:number) => ({name:"Read the syntax", prompt:"Supply only the missing part.", example:line(t,n,"____"), answer:token});
  const repair = (n:number) => ({name:"Repair the mistake", prompt:"Replace the incorrect operation. Submit the complete corrected line.", example:line(t,n,t.wrong), answer:line(t,n)});
  const apply = (n:number) => ({name:"Apply independently", prompt:"Write the full line using this value in the same format as the lesson.", example:t.values[n], answer:line(t,n)});
  if (review === 0) return [fill(i),repair(j)];
  if (review === 1) return [select(i),apply(j)];
  if (review === 2) return [repair(i),apply(k)];
  return [select(i),fill(j),repair(i),apply(k)];
}
export function matches(answer:string, input:string) {
  return input.trim().replace(/[“”]/g,'"').replace(/[‘’]/g,"'") === answer.trim();
}
