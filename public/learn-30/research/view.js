// Render the same dated snapshots and topic index used in the repository.
const byId = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, "0");
const stateNames = {
  "in-progress": "In progress",
  reviewed: "Reviewed",
  "no-evidence": "No evidence",
  upcoming: "Unreviewed",
};
const kindNames = {
  observation: "Observation",
  controlled: "Controlled comparison",
  inconclusive: "Inconclusive",
};
const sourceRoot =
  "https://github.com/vitalnoteai/StackUversity/blob/main/public/learn-30/";
const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
const dateName = (d) => dateFormat.format(new Date(d.date + "T00:00:00Z"));
const stamp = (d) => "Day " + pad(d.day) + " · " + dateName(d);
function el(tag, cls, value) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (value != null) node.textContent = value;
  return node;
}
function link(label, href) {
  const a = el("a", "", label);
  a.href = href;
  return a;
}
function field(label, text) {
  const section = el("div", "field");
  section.append(el("strong", "", label), el("p", "", text));
  return section;
}
function studyPage(course, { days, topics }, audit) {
  const questions = new Map(topics.map((t) => [t.id, t]));
  for (const [count, label] of [
    [audit.observed, "Related"],
    [audit.measured, "Measured"],
    [audit.repeated, "Multiple dates"],
  ]) {
    const box = el("div");
    box.append(el("strong", "", count + "/30"), el("span", "small", label));
    byId("totals").append(box);
  }
  byId("scope").textContent =
    "Across all reviewed dates · " +
    audit.events +
    " distinct measurement events. Related observations alone do not count as tests. Multiple dates do not establish independent replication.";
  const nextBox = byId("next-checks");
  if (audit.next) {
    const n = audit.next;
    nextBox.append(
      el("span", "label", "Next checks · Day " + pad(n.day)),
      el(
        "p",
        "",
        "Five daily measures and five rotating checks. Tap an ID to see the test.",
      ),
      tags({ categories: n.due }),
    );
    if (audit.extra.length)
      nextBox.append(
        el("strong", "", "Revisit if eligible"),
        tags({ categories: audit.extra }),
      );
    if (course.days[n.day - 1].status === "ready")
      nextBox.append(
        link(
          "Start Day " + n.day + " practice →",
          "../index.html?day=" + n.day,
        ),
      );
  } else nextBox.append(el("p", "", "All dates reviewed."));
  function auditView(day) {
    const row = audit.dates[day.day - 1],
      box = el("details");
    box.append(
      el(
        "summary",
        "",
        "Day " +
          pad(day.day) +
          " · " +
          (day.day === 1
            ? "Retrospective baseline"
            : row.reviewed
              ? row.met + " of " + row.due.length + " scheduled checks measured"
              : "Planned checks"),
      ),
    );
    if (row.policy)
      box.append(
        el(
          "p",
          "",
          "Teaching pair " +
            row.pair +
            " · " +
            row.policy +
            " planned. Delivery requires separate evidence.",
        ),
      );
    for (const cell of row.cells) {
      const line = el("div", "audit-line");
      line.append(
        link(
          pad(cell.id) + " · " + questions.get(cell.id).title,
          "#topic-" + pad(cell.id),
        ),
        el(
          "span",
          cell.event ? "positive" : cell.gap ? "warn" : "muted",
          cell.status + (cell.event ? " · " + cell.event : ""),
        ),
      );
      box.append(line);
    }
    record.append(box);
  }
  const latest = days.filter((d) => d.state !== "upcoming").at(-1);

  const issues = new Map(days.flatMap((d) => d.open).map((q) => [q.id, q]));
  const calendar = byId("calendar-grid"),
    record = byId("record"),
    card = byId("handoff");
  const goLatest = byId("latest");
  function tags(row) {
    const group = el("div", "tags");
    for (const id of row.categories) {
      const a = link(pad(id), "#topic-" + pad(id));
      a.setAttribute(
        "aria-label",
        "Investigation " + id + " · " + questions.get(id).title,
      );
      a.title = questions.get(id).title;
      group.append(a);
    }
    return group;
  }
  function evidence(event, day, byTopic = false) {
    const box = el("div", "entry");
    if (!byTopic) box.id = event.id;
    const head = el("div", "row");
    head.append(
      el("span", "stamp", kindNames[event.kind]),
      el("span", "serial muted", event.id),
    );
    const limit = el("p", "limit");
    limit.append(el("b", "", "Limit · "), event.limit);
    const links = el("div", "links");
    links.append(
      byTopic
        ? link(stamp(day), "?day=" + day.day + "#" + event.id)
        : tags(event),
      link(
        "Source ↗",
        sourceRoot + event.source.split("/").map(encodeURIComponent).join("/"),
      ),
    );
    box.append(head, el("p", "", event.finding), limit, links);
    return box;
  }
  function pending(q, byTopic = false) {
    const row = el("details"),
      head = el("summary");
    head.append(el("span", "serial", q.id), el("span", "", q.question));
    row.append(
      head,
      field("Next test", q.test),
      field("What to look for", q.criterion),
    );
    if (!byTopic) row.append(tags(q));
    return row;
  }
  function handoff(day) {
    const q = day.priority;
    const head = el("div", "row");
    head.append(
      el(
        "span",
        "label",
        day.state === "upcoming" ? "Unreviewed" : "Next session",
      ),
      el("span", "stamp", stamp(day)),
    );
    card.replaceChildren(head);
    if (q) {
      card.append(
        el("h2", "", q.question),
        field("How to test it", q.test),
        field("What to look for", q.criterion),
        tags(q),
      );
    } else if (day.state === "upcoming") {
      card.append(
        el("h2", "", "Awaiting review"),
        el(
          "p",
          "muted",
          "A handoff will appear here when this date has an entry.",
        ),
      );
    } else {
      card.append(
        el("h2", "", "No pending test for this entry"),
        el(
          "p",
          "muted",
          "Review the record below for what happened on this date.",
        ),
      );
    }
  }
  function select(day, navigate = false) {
    window.studyView?.("study", day.day);
    handoff(day);
    for (const [i, b] of [...calendar.children].entries()) {
      b.setAttribute("aria-pressed", String(days[i] === day));
    }
    goLatest.hidden = !latest || latest === day;
    const heading = el("div", "row");
    heading.append(
      el("h2", "", stamp(day)),
      el("span", "badge " + day.state, stateNames[day.state]),
    );
    record.replaceChildren(heading);
    auditView(day);
    if (day.summary) record.append(el("p", "", day.summary));
    if (course.days[day.day - 1].status === "ready") {
      const links = el("div", "links");
      links.append(
        link(
          "Open Day " + day.day + " lesson →",
          "../index.html?day=" + day.day + "&view=lesson",
        ),
      );
      record.append(links);
    }
    if (day.state !== "upcoming") {
      if (day.events.length) {
        record.append(el("h3", "", "Evidence and limits"));
        for (const e of day.events) record.append(evidence(e, day));
      }
      if (day.close.length) {
        record.append(el("h3", "", "Resolved on this date"));
        for (const closed of day.close) {
          const box = el("div", "entry");
          box.append(
            el("strong", "", issues.get(closed.id)?.question || closed.id),
            el("p", "", closed.outcome),
            link(
              "Evidence · " + closed.evidence,
              "?day=" +
                Number(closed.evidence.slice(1, 3)) +
                "#" +
                closed.evidence,
            ),
          );
          record.append(box);
        }
      }
      record.append(el("h3", "", "Open questions · " + day.open.length));
      if (!day.open.length)
        record.append(el("p", "muted", "No questions carried forward."));
      for (const q of day.open) record.append(pending(q));
    }
    if (navigate) {
      const url = new URL(location.href);
      url.searchParams.set("day", day.day);
      url.hash = "";
      history.replaceState(null, "", url);
      card.focus({ preventScroll: true });
      card.scrollIntoView({ block: "start" });
    }
  }
  for (const day of days) {
    const button = el("button", day.state, pad(day.day));
    button.type = "button";
    button.setAttribute(
      "aria-label",
      stamp(day) + " · " + stateNames[day.state],
    );
    button.addEventListener("click", () => select(day, true));
    calendar.append(button);
  }
  goLatest.addEventListener("click", () => select(latest, true));
  const groups = byId("groups");
  let currentGroup;
  for (const topic of topics) {
    if (topic.group !== currentGroup) {
      currentGroup = topic.group;
      groups.append(el("h3", "", currentGroup));
    }
    const row = el("details"),
      head = el("summary");
    row.id = "topic-" + pad(topic.id);
    row.addEventListener("toggle", () => {
      if (row.open) window.studyView?.("topic", topic.id);
    });
    head.append(
      el(
        "span",
        "serial" + (topic.events.length ? " marked" : ""),
        pad(topic.id),
      ),
      el("span", "", topic.title),
    );
    const measure = audit.topics[topic.id - 1];
    row.append(
      head,
      field("What to measure", topic.measure),
      field("Test and denominator", measure.check),
      field("Scheduled days", measure.scheduled.map(pad).join(", ")),
      field("Measured days", measure.days.map(pad).join(", ") || "None yet"),
    );
    if (measure.gaps.length)
      row.append(
        field(
          "Scheduled without a measurement",
          measure.gaps.map(pad).join(", "),
        ),
      );
    if (!topic.events.length)
      row.append(el("p", "muted", "No evidence recorded yet."));
    for (const event of topic.events)
      row.append(evidence(event, days[event.day - 1], true));
    if (topic.open.length) row.append(el("h4", "", "Still open"));
    for (const q of topic.open) row.append(pending(q, true));
    groups.append(row);
  }
  function reveal() {
    const target = byId(location.hash.slice(1));
    if (!target) return;
    if (target.tagName === "DETAILS") {
      target.open = true;
      target.querySelector("summary").focus({ preventScroll: true });
    }
    target.scrollIntoView({ block: "start" });
  }
  const requested = Number(new URL(location.href).searchParams.get("day"));
  select(days.find((d) => d.day === requested) || latest || days[0]);
  byId("loading").hidden = true;
  byId("log").hidden = false;
  window.addEventListener("hashchange", reveal);
  if (location.hash) reveal();
}
async function read(path) {
  const res = await fetch(path, {
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw Error("Could not load " + path);
  return res.json();
}
async function start() {
  const [
    { buildStudy },
    course,
    categories,
    ledger,
    { coverage },
    plan,
    audits,
  ] = await Promise.all([
    import("./study.mjs"),
    read("../course.json"),
    read("./categories.json"),
    read("./ledger.json"),
    import("./coverage.mjs"),
    read("./plan.json"),
    read("./audits.json"),
  ]);
  const study = buildStudy(course, categories, ledger);
  studyPage(course, study, coverage(plan, audits, study));
}
start().catch(() => {
  byId("log").hidden = true;
  const loading = byId("loading");
  loading.hidden = false;
  const retry = el("button", "", "Try again");
  retry.addEventListener("click", () => location.reload());
  loading.replaceChildren(
    "The study log could not load. Check the connection or open the repository below. ",
    retry,
  );
});
