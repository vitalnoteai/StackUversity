const notes = document.getElementById("notes");
const labels = {
  graded: "Server verified graded submissions",
  empty: "No submissions in the research database",
  unverified: "Only incomplete or unverifiable records",
  baseline: "Retrospective baseline",
  related: "Related observation only",
  reviewed: "Verified in study audit",
  measured: "Measured by server",
  missing: "No record",
  prerequisite: "Prior skill or comparison required",
  opportunity: "No eligible case",
  control: "Comparison required",
  prior: "Prior record required",
  pending: "Follow-up required",
  optout: "Optional evidence needed",
  uncertain: "Verification pending",
};
function element(tag, value, cls) {
  const node = document.createElement(tag);
  node.textContent = value;
  if (cls) node.className = cls;
  return node;
}
async function read(path) {
  const r = await fetch(path, {
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (!r.ok) throw Error();
  return r.json();
}
async function review() {
  const [{ lessons, reviews }, topics] = await Promise.all([
    read("/api/teaching"),
    read("./categories.json"),
  ]);
  if (topics.length !== 30 || !Array.isArray(reviews)) throw Error();
  notes.replaceChildren();
  if (!reviews.length) notes.textContent = "No completed dates yet.";
  for (const row of reviews.slice().reverse()) {
    if (row.methods.length !== 30 || !labels[row.receipt]) throw Error();
    const box = element("section", "", "entry");
    box.append(element("h2", row.day), element("strong", labels[row.receipt]));
    const lesson = lessons.find((l) => l.day === row.day);
    if (lesson)
      for (const prompt of lesson.guidance) box.append(element("p", prompt));
    const measured = row.methods.filter((c) =>
      ["measured", "reviewed"].includes(c.status),
    );
    const server = row.methods
      .filter((c) => c.status === "measured")
      .map((c) => String(c.id).padStart(2, "0"));
    const related = row.methods.filter((c) => c.status === "related");
    box.append(
      element(
        "p",
        "30 checked · " +
          measured.length +
          " measured · " +
          related.length +
          " related only",
      ),
    );
    if (server.length)
      box.append(element("p", "Server measurements · " + server.join(", ")));
    const list = element("details", "");
    list.append(element("summary", "All 30 investigations"));
    for (const m of row.methods) {
      const topic = topics.find((t) => t.id === m.id);
      if (!topic || !labels[m.status]) throw Error();
      const item = element("div", "", "field");
      item.append(
        element("strong", String(m.id).padStart(2, "0") + " · " + topic.title),
        element("p", (m.due ? "Scheduled · " : "") + labels[m.status]),
        element("p", topic.measure, "small"),
      );
      list.append(item);
    }
    box.append(list);
    notes.append(box);
  }
}
review().catch(() => {
  notes.textContent =
    "Server check unavailable. Evidence could not be verified.";
});
