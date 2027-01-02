// Public metadata only. One reference per topic and day, never personal results.
const pad = (n) => String(n).padStart(2, "0");
export const gaps = {
  missing: "No record",
  prerequisite: "Prerequisite missing",
  opportunity: "No eligible case",
  control: "Comparison unavailable",
  pending: "Awaiting follow-up",
  prior: "No advance record",
  optout: "Optional condition unavailable",
  uncertain: "Insufficient verification",
};
const requireValue = (v, m) => {
  if (!v) throw Error("Measurement audit · " + m);
};
export function coverage(plan, audits, study) {
  const { daily, rotation, order, checks } = plan;
  const ids = Array.from({ length: 30 }, (_, i) => i + 1);
  requireValue(
    daily.length === 5 &&
      rotation.length === 5 &&
      rotation.every((r) => r.length === 5) &&
      [...daily, ...rotation.flat()]
        .sort((a, b) => a - b)
        .every((x, i) => x === i + 1),
    "invalid rotation",
  );
  requireValue(
    order.length === 10 && order.every((x) => x === "AF" || x === "FA"),
    "invalid teaching order",
  );
  requireValue(
    checks.length === 30 &&
      checks.every((s) => typeof s === "string" && s.trim()),
    "missing test definitions",
  );
  const finished = study.days.filter((d) =>
    ["reviewed", "no-evidence"].includes(d.state),
  );
  requireValue(
    audits.length === finished.length,
    "each closed date needs one audit",
  );
  const tests = ids.map(() => []),
    links = new Set(),
    observed = new Set();
  const dates = study.days.map((d) => {
    const n = d.day,
      due = n === 1 ? [] : [...daily, ...rotation[(n - 2) % 5]];
    const audit = audits[n - 1],
      valid = d.events;
    const row = { day: n, date: d.date, due, reviewed: !!audit };
    if (n >= 6 && n <= 25) {
      row.pair = Math.floor((n - 6) / 2) + 1;
      row.policy =
        order[row.pair - 1][(n - 6) % 2] === "F" ? "fixed" : "adaptive";
    }
    if (audit) {
      requireValue(
        audit.day === n &&
          Object.keys(audit).sort().join() === "checks,day" &&
          audit.checks &&
          typeof audit.checks === "object" &&
          !Array.isArray(audit.checks),
        "invalid row " + n,
      );
      requireValue(
        n !== 1 || Object.keys(audit.checks).length === 0,
        "Day 1 is retrospective",
      );
      for (const key of Object.keys(audit.checks))
        requireValue(ids.map(String).includes(key), "invalid category");
      for (const id of due)
        requireValue(
          Object.hasOwn(audit.checks, id),
          "Day " + n + " missing disposition " + id,
        );
    }
    row.cells = ids.map((id) => {
      const events = valid.filter((e) => e.categories.includes(id));
      const code = audit?.checks[id];
      if (events.length) observed.add(id);
      const cell = { id, due: due.includes(id), related: events.length > 0 };
      if (code === undefined)
        return {
          ...cell,
          status: events.length
            ? "Related only"
            : cell.due
              ? "Planned"
              : "Off rotation",
        };
      requireValue(typeof code === "string", "bad disposition");
      if (Object.hasOwn(gaps, code))
        return { ...cell, status: gaps[code], gap: code };
      const ev = events.find((e) => e.id === code);
      requireValue(
        ev && ev.kind !== "inconclusive",
        "missing, unrelated or inconclusive event " + code + " for " + id,
      );
      tests[id - 1].push(n);
      links.add(code);
      return {
        ...cell,
        status: ev.kind === "controlled" ? "Controlled" : "Measured",
        event: code,
      };
    });
    row.measured = row.cells.filter((c) => c.event).length;
    row.met = row.cells.filter((c) => c.due && c.event).length;
    return row;
  });
  const topics = ids.map((id) => {
    const days = tests[id - 1],
      due = dates.filter((d) => d.due.includes(id));
    return {
      id,
      check: checks[id - 1],
      days,
      scheduled: due.map((d) => d.day),
      gaps: due
        .filter((d) => d.reviewed && !d.cells[id - 1].event)
        .map((d) => d.day),
      next: due.find((d) => !d.reviewed)?.day,
    };
  });
  const next = dates.find((d) => !d.reviewed);
  const backlog = topics
    .filter((t) => t.gaps.length && t.days.length < 2)
    .sort(
      (a, b) =>
        a.days.length - b.days.length ||
        b.gaps.length - a.gaps.length ||
        a.gaps[0] - b.gaps[0],
    );
  const extra = backlog
    .filter((t) => next && !next.due.includes(t.id))
    .slice(0, 2)
    .map((t) => t.id);
  return {
    dates,
    topics,
    next,
    extra,
    backlog,
    observed: observed.size,
    events: links.size,
    measured: topics.filter((t) => t.days.length).length,
    repeated: topics.filter((t) => t.days.length > 1).length,
  };
}
export function scheduleText(row) {
  if (row.day === 1) return "Retrospective baseline";
  const policy = row.pair ? " · Pair " + row.pair + " · " + row.policy : "";
  return "Day " + pad(row.day) + policy + " · " + row.due.map(pad).join(", ");
}
