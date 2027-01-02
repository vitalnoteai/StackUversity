// One pure replay feeds both the mobile view and the Markdown handoff.
// Calendar availability and actual study evidence are independent.
const pad = (n) => String(n).padStart(2, "0");
function requireThat(test, message) {
  if (!test) throw new Error("Study log · " + message);
}
function exactFields(value, fields, where) {
  const keys = Object.keys(value ?? {});
  requireThat(
    keys.length === fields.length && fields.every((f) => keys.includes(f)),
    where + " · unexpected or missing fields",
  );
}
function prose(body, where) {
  requireThat(
    typeof body === "string" &&
      body.trim() === body &&
      body.length > 0 &&
      !/[\r\n]/.test(body),
    where + " · expected one line of text",
  );
}
function tagged(row, day, kind, seen) {
  const prefix = "D" + pad(day) + "-" + kind;
  requireThat(
    typeof row.id === "string" &&
      row.id.startsWith(prefix) &&
      /^[0-9]{2}$/.test(row.id.slice(prefix.length)) &&
      !row.id.endsWith("00") &&
      !seen.has(row.id),
    prefix + " · invalid or duplicate ID " + row.id,
  );
  seen.add(row.id);
  const ids = row.categories;
  requireThat(
    Array.isArray(ids) &&
      ids.length > 0 &&
      new Set(ids).size === ids.length &&
      ids.every((id) => Number.isInteger(id) && id >= 1 && id <= 30),
    row.id + " · use unique category numbers from 1 to 30",
  );
}
export function buildStudy(course, categories, ledger) {
  requireThat(
    Array.isArray(course?.days) && course.days.length === 30,
    "expected the 30 course dates",
  );
  requireThat(
    Array.isArray(categories) && categories.length === 30,
    "expected 30 categories",
  );
  const topics = categories.map((c, i) => {
    exactFields(c, ["id", "group", "title", "measure"], "Category " + (i + 1));
    requireThat(c.id === i + 1, "category numbers must stay in order");
    for (const field of ["group", "title", "measure"])
      prose(c[field], "Category " + c.id);
    return { ...c, events: [], open: [] };
  });
  requireThat(
    new Set(categories.map((c) => c.title)).size === 30,
    "duplicate research titles",
  );
  requireThat(
    Array.isArray(ledger) && ledger.length <= 30,
    "expected up to 30 daily entries",
  );
  const pending = new Map(),
    seen = new Set();
  let priorityId = null;
  const days = course.days.map(({ date }, i) => {
    const day = i + 1;
    requireThat(date === "2027-01-" + pad(day), "course dates out of sequence");
    if (i >= ledger.length)
      return {
        day,
        date,
        state: "upcoming",
        summary: "Awaiting review.",
        events: [],
        open: [],
        close: [],
        next: null,
        priority: null,
      };
    const d = ledger[i];
    exactFields(
      d,
      ["day", "date", "state", "summary", "events", "open", "close", "next"],
      date,
    );
    requireThat(
      d.day === day && d.date === date,
      date + " · one row per day in calendar order",
    );
    requireThat(
      d.state === "reviewed" ||
        d.state === "no-evidence" ||
        (d.state === "in-progress" && i === ledger.length - 1),
      date + " · invalid state or unfinished earlier review",
    );
    prose(d.summary, date);
    for (const key of ["events", "open", "close"])
      requireThat(
        Array.isArray(d[key]),
        date + " · " + key + " must be an array",
      );
    if (d.state === "no-evidence") {
      requireThat(
        !d.open.length &&
          !d.events.length &&
          !d.close.length &&
          d.next === null,
        date + " · carry forward without new evidence",
      );
    }
    if (d.state === "reviewed")
      requireThat(
        d.events.length > 0,
        date + " · use no-evidence for an empty day",
      );
    const events = d.events.map((e) => {
      exactFields(
        e,
        ["id", "categories", "kind", "finding", "source", "limit"],
        date,
      );
      tagged(e, day, "E", seen);
      requireThat(
        ["observation", "controlled", "inconclusive"].includes(e.kind),
        e.id + " · unrecognized evidence type",
      );
      for (const k of ["finding", "limit", "source"]) prose(e[k], e.id);
      requireThat(
        /^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:json|md|js|mjs|html|css)$/.test(
          e.source,
        ),
        e.id + " · invalid local source",
      );
      const entry = { ...e, day };
      for (const id of e.categories) topics[id - 1].events.push(entry);
      return entry;
    });
    // Resolve older questions only against evidence gathered for this day.
    // Future dates, double closures and unsupported resolutions cannot erase work.
    for (const c of d.close) {
      exactFields(c, ["id", "evidence", "outcome"], date);
      const old = pending.get(c.id),
        event = events.find((e) => e.id === c.evidence);
      requireThat(old, date + " · question is not pending " + c.id);
      requireThat(
        event &&
          event.kind !== "inconclusive" &&
          event.categories.some((n) => old.categories.includes(n)),
        date + " · supply matching evidence from the closing day for " + c.id,
      );
      prose(c.outcome, c.id);
      pending.delete(c.id);
    }
    for (const q of d.open) {
      exactFields(
        q,
        ["id", "categories", "question", "test", "criterion"],
        date,
      );
      tagged(q, day, "Q", seen);
      for (const k of ["question", "test", "criterion"]) prose(q[k], q.id);
      pending.set(q.id, q);
    }
    requireThat(
      d.next === null || pending.has(d.next),
      date + " · next must refer to a pending question",
    );
    priorityId =
      d.next ??
      (pending.has(priorityId)
        ? priorityId
        : (pending.keys().next().value ?? null));
    return {
      ...d,
      events,
      open: [...pending.values()],
      priority: pending.get(priorityId) ?? null,
    };
  });
  for (const q of pending.values())
    for (const id of q.categories) topics[id - 1].open.push(q);
  return { days, topics };
}
