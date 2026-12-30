import { basics, introUnits, introId, introLesson } from "../basics.ts";
import type { Log } from "../engine.ts";
import { type Module, type Step, type Tool, projects, tools } from "./model.ts";
import { reports } from "./reports.ts";
import { desktop } from "./desktop.ts";
import { automation } from "./automation.ts";
import { portfolio } from "./portfolio.ts";
import { tasks } from "./tasks.ts";
import { exchange } from "./exchange.ts";
import { stock } from "./stock.ts";
import { containers } from "./containers.ts";
import { languages } from "./languages.ts";
import { inventory } from "./inventory.ts";
import { api } from "./api.ts";
import { postgres } from "./postgres.ts";

import { accounts } from "./accounts.ts";
import { schedule } from "./schedule.ts";
import { booking } from "./booking.ts";

import { catalog } from "./catalog.ts";
import { payments } from "./payments.ts";

import { messaging } from "./messaging.ts";
import { chat } from "./chat.ts";

import { plans } from "./plans.ts";
import { cloud } from "./cloud.ts";

import { evidence } from "./evidence.ts";
import { assistants } from "./assistants.ts";
import { support } from "./support.ts";

import { capstone } from "./capstone.ts";

// This is the required route. The earlier registered path is used only by the archive.
export const modules: Module[][] = [
  [...reports, ...desktop, ...automation],
  portfolio,
  tasks,
  [
    ...stock,
    ...exchange,
    ...postgres,
    ...api,
    ...containers,
    ...languages,
    ...inventory,
  ],
  [...accounts, ...schedule, ...booking],
  [...catalog, ...payments],
  [...messaging, ...chat],
  [...plans, ...cloud],
  [...evidence, ...assistants, ...support],
  [...capstone],
];
export function compilePath(paths: Module[][]): Step[] {
  const result: Step[] = basics.map((b, i) => ({
    id: introId(b),
    si: 0,
    kind: "level",
    ordinal: i + 1,
    chapter: introUnits.find((u) => u.order.includes(introId(b)))!.title,
    title: b.title,
    tests: [introLesson(b)],
    xp: 50,
  }));
  const seen = new Set(result.map((n) => n.id));
  for (const [si, units] of paths.entries()) {
    for (const unit of units)
      for (const lesson of unit.lessons) {
        if (
          !tools[lesson.tool] ||
          !lesson.needs.length ||
          !/^[a-z][a-z0-9-]{1,35}$/.test(lesson.key) ||
          seen.has(lesson.key)
        )
          throw Error("Invalid or duplicate lesson " + lesson.key);
        for (const key of lesson.needs)
          if (!seen.has(key))
            throw Error(lesson.key + " needs an earlier lesson for " + key);
        seen.add(lesson.key);
        result.push({
          id: "skill-" + lesson.key,
          si,
          chapter: unit.chapter,
          ordinal: result.length + 1,
          title: lesson.title,
          tests: [],
          kind: lesson.project ? "project" : "level",
          xp: lesson.project ? 400 : 50,
          lesson,
        });
      }
  }
  return result;
}
export const course = compilePath(modules);
const byKey = new Map(course.map((n) => [n.lesson?.key ?? n.id, n]));
export function prerequisites(step: Step): Step[] {
  return step.lesson?.needs.map((key) => byKey.get(key)!) ?? [];
}
export const tracks = projects.map((project, i) => ({
  ...project,
  steps: course.filter((n) => n.si === i),
}));
export const toolIndex = (Object.keys(tools) as Tool[]).map((id) => ({
  id,
  ...tools[id],
  steps: course.filter((n) => n.lesson?.tool === id && !n.lesson.project),
}));
export function isPassed(step: Step, log: Log) {
  return !!log["pass." + step.id];
}
export function doneCount(steps: Step[], log: Log) {
  return steps.filter((s) => isPassed(s, log)).length;
}
export function status(log: Log) {
  const current = course.find((s) => !isPassed(s, log));
  return {
    current,
    count: doneCount(course, log),
    completed: course.filter((n) => n.lesson?.project && isPassed(n, log))
      .length,
    practiced: toolIndex.filter(
      (t) => t.steps.length && t.steps.every((s) => isPassed(s, log)),
    ).length,
    xp:
      course.reduce((n, s) => n + (isPassed(s, log) ? s.xp : 0), 0) +
      Object.keys(log).filter((k) => k.startsWith("review.")).length * 25,
  };
}
export function matches(n: Step, term: string) {
  const t = term.toLowerCase().trim(),
    l = n.lesson;
  if (!t) return true;
  const exact = toolIndex.find((tool) => tool.name.toLowerCase() === t);
  if (exact) return (l?.tool ?? "python") === exact.id;
  return [
    n.title,
    n.ordinal,
    n.chapter,
    projects[n.si].title,
    l?.goal,
    l?.tool,
    tools[l?.tool ?? "python"].name,
    l?.change,
  ]
    .join(" ")
    .toLowerCase()
    .includes(t);
}
