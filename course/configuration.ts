import { parseAllDocuments } from "yaml";
import type { ProjectFiles } from "./projects.ts";

// These drills have no text input. Grade their specific configuration or
// rendered elements instead of running the unchanged sample calculator.
// Never execute a student's shell commands, load a document URL or mount
// their markup in the application's DOM.
export function matchesConfiguration(
  key: string,
  body: string,
  files: ProjectFiles,
) {
  if (key === "static" || key === "pwa") return web(key, body);
  if (key === "container") return container(body, files);
  if (key === "vm") return service(body);
  const documents = parseAllDocuments(body, { merge: true });
  return documents.some((doc) => {
    if (doc.errors.length) throw doc.errors[0];
    const data = doc.toJS({ maxAliasCount: 30 });
    if (key === "compose") {
      const report = data?.services?.report;
      const command = report?.command;
      return (
        report?.depends_on?.api?.condition === "service_healthy" &&
        (Array.isArray(command)
          ? command.some(Boolean)
          : typeof command === "string" && !!command.trim())
      );
    }
    if (key === "pipeline") {
      return Object.values(data?.jobs ?? {}).some((job: any) =>
        pipeline(job?.steps),
      );
    }
    const spec = data?.spec;
    if (key === "job") {
      return (
        data?.kind === "CronJob" &&
        hourly(spec?.schedule) &&
        spec.concurrencyPolicy === "Forbid" &&
        Number(spec.startingDeadlineSeconds) === 120
      );
    }
    if (key === "kubernetes") {
      const strategy = spec?.strategy,
        rollout = strategy?.rollingUpdate;
      const containers = spec?.template?.spec?.containers;
      return (
        data?.kind === "Deployment" &&
        (strategy?.type ?? "RollingUpdate") === "RollingUpdate" &&
        ["0", "0%"].includes(String(rollout?.maxUnavailable)) &&
        String(rollout?.maxSurge) === "1" &&
        Array.isArray(containers) &&
        containers.some((c) => c?.readinessProbe)
      );
    }
    return false;
  });
}

// The minute must be zero. A wildcard and a range spanning a whole
// field cover the same hours, dates, months and weekdays.
function hourly(schedule: unknown) {
  if (typeof schedule !== "string") return false;
  const [minute, ...fields] = schedule.trim().split(/\s+/);
  if (minute === "@hourly") return fields.length === 0;
  const ranges = ["0-23", "1-31", "1-12", "0-6"];
  return (
    /^0+$/.test(minute) &&
    fields.length === ranges.length &&
    fields.every((field, i) => {
      const span = field.replace(/\/1$/, "");
      return span === "*" || span === "?" || span === ranges[i];
    })
  );
}

function service(body: string) {
  const settings = new Map<string, string>();
  let section = "";
  for (const line of body.split(/\r?\n/).map((s) => s.trim())) {
    if (line.startsWith("[")) section = line;
    const row = /^(\w+)\s*=\s*(.*)$/.exec(line);
    if (row) settings.set(section + row[1], row[2]);
  }
  const delay =
    /^(\d+(?:\.\d+)?)\s*(us|µs|usec|microseconds?|ms|msec|milliseconds?|s|sec|seconds?)?$/.exec(
      settings.get("[Service]RestartSec") ?? "",
    );
  if (!delay) return false;
  const unit = delay[2] || "s";
  const unitsPerSecond = /^(?:[uµ]|micro)/.test(unit)
    ? 1_000_000
    : /^m/.test(unit)
      ? 1000
      : 1;
  return (
    Number(delay[1]) === 5 * unitsPerSecond &&
    settings.get("[Unit]StartLimitBurst") === "3" &&
    settings.get("[Service]Restart") === "on-failure"
  );
}

const commands = (body: string) =>
  body
    .replace(/^\s*#.*$/gm, "")
    .replace(/\\\r?\n/g, " ")
    .trim();
function copiesInventory(line: string) {
  if (!/^COPY\s/i.test(line) || /\s--from=/i.test(line)) return false;
  const args = line.replace(/^COPY\s+(?:--\S+\s+)*/i, "");
  const parts = args.startsWith("[")
    ? JSON.parse(args)
    : args.replace(/['"]/g, "").split(/\s+/);
  // COPY takes one or more sources followed by the destination.
  return (
    Array.isArray(parts) &&
    parts
      .slice(0, -1)
      .some(
        (source) =>
          typeof source === "string" &&
          /^(?:\.\/?|(?:\.\/)?(?:inventory\.json|\*|\*\.json))$/.test(source),
      )
  );
}

function container(body: string, files: ProjectFiles) {
  const lines = commands(body)
    .split("\n")
    .map((s) => s.trim());
  const probe = lines.filter((s) => /^HEALTHCHECK\s/i.test(s)).at(-1) || "";
  if (
    !/^HEALTHCHECK\s+(?:--\S+\s+)*CMD\b/i.test(probe) ||
    !lines.some(copiesInventory) ||
    !files["inventory.json"]?.trim()
  )
    return false;
  const scripts = Object.entries(files)
    .filter(([name]) => /\.(py|sh)$/.test(name) && probe.includes(name))
    .map(([, content]) => commands(content));
  const effect = [probe, ...scripts].join("\n");
  return /\binventory\.json\b/.test(effect) && /\/health\b/.test(effect);
}

function pipeline(steps: any[]) {
  if (!Array.isArray(steps)) return false;
  const run = steps
    .filter((s) => typeof s?.run === "string")
    .map((s) => commands(s.run))
    .join("\n");
  const test = run.indexOf("checks.py");
  if (test === -1) return false;
  return run
    .slice(test)
    .split(/\n|&&|;/)
    .some(
      (line) =>
        /\b(?:python(?:3(?:\.\d+)?)?\s+-m\s+zipfile\s+(?:-c|--create)|zip)\s/.test(
          line.replace(/['"]/g, ""),
        ) &&
        ((/\bmain\.py\b/.test(line) && /\bcli\.py\b/.test(line)) ||
          /(?:^|\s)(?:\.\/)?\*\.py(?:\s|$)/.test(line)),
    );
}

function web(key: string, html: string) {
  const template = document.createElement("template");
  template.innerHTML = html;
  const page = template.content;
  page
    .querySelectorAll("script,style,[hidden],[aria-hidden=true]")
    .forEach((el) => el.remove());
  function label(el: Element) {
    const refs = (el.getAttribute("aria-labelledby") || "").split(/\s+/);
    return (
      el.getAttribute("aria-label")?.trim() ||
      refs
        .map((id) => id && page.getElementById(id)?.textContent)
        .join(" ")
        .trim() ||
      el.closest("label")?.textContent?.trim() ||
      (el.id &&
        [...page.querySelectorAll("label")]
          .find((l) => l.htmlFor === el.id)
          ?.textContent?.trim())
    );
  }
  if (key === "static") {
    return (
      page.querySelectorAll("article,[role=article]").length >= 2 &&
      [...page.querySelectorAll("select,[role=combobox]")].some((el) =>
        label(el),
      )
    );
  }
  const buttons = [
    ...page.querySelectorAll("button,[role=button],input[type=button]"),
  ];
  return (
    buttons.length >= 2 &&
    buttons.some((el) =>
      /\bundo\b/i.test(
        label(el) || el.getAttribute("value") || el.textContent || "",
      ),
    ) &&
    /pending/i.test(page.textContent || "") &&
    (!!page.querySelector("output,[role=status]") ||
      /\d/.test(page.textContent || ""))
  );
}
