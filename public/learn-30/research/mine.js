"use strict";
const by = (id) => document.getElementById(id),
  area = by("private"),
  when = by("date");
const date =
  new URLSearchParams(location.search).get("day") ||
  new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Chicago" }).format(
    new Date(),
  );
when.value = /^2027-01-(0[1-9]|[12][0-9]|30)$/.test(date) ? date : "2027-01-30";
let order = 0;
function el(tag, text, cls) {
  const n = document.createElement(tag);
  n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function clear() {
  order++;
  area.replaceChildren(
    el("p", "Sign in with your owner account to see this record."),
  );
}
async function refresh() {
  const turn = ++order;
  area.replaceChildren(el("p", "Reading private evidence…"));
  try {
    const res = await fetch("/api/session", { cache: "no-store" });
    if (!res.ok) throw Error();
    const { user } = await res.json();
    if (turn !== order) return;
    if (!user?.owner) return clear();
    let rows = [],
      summary,
      after = 0;
    for (;;) {
      const r = await fetch(
        "/api/research/report?day=" +
          encodeURIComponent(when.value) +
          "&after=" +
          after,
        { cache: "no-store", headers: { "X-Stack-Account": user.uid } },
      );
      if (turn !== order) return;
      if (!r.ok) throw Error();
      const data = await r.json();
      if (turn !== order) return;
      summary ??= data.analysis;
      rows.push(...data.rows);
      if (!data.more) break;
      after = rows.at(-1).seq;
    }
    const work = rows.filter((r) => r.kind !== "view");
    area.replaceChildren(
      el(
        "h2",
        work.length +
          " submitted · " +
          (rows.length - work.length) +
          " learning views",
      ),
    );
    if (!work.length)
      area.append(
        el(
          "p",
          "No submissions received for this date. This is not a score.",
          "muted",
        ),
      );
    if (summary.guidance.length) {
      const next = el("div", "", "entry");
      next.append(el("span", "Teaching priorities", "label"));
      for (const topic of summary.guidance) next.append(el("p", topic));
      area.append(next);
    }
    for (const [label, t] of Object.entries(summary.totals))
      area.append(el("p", label + " · " + t.correct + "/" + t.n + " correct"));
    if (summary.dependent)
      area.append(
        el(
          "p",
          "03 · " +
            summary.recovered +
            "/" +
            summary.dependent +
            " downstream errors cleared after supplying the count.",
        ),
      );
    if (summary.contrasts)
      area.append(
        el(
          "p",
          "16 · " +
            (summary.contrasts - summary.distinguished) +
            "/" +
            summary.contrasts +
            " apparently correct initial remainders lacked a full correct contrast.",
        ),
      );
    if (summary.confidenceMissing)
      area.append(
        el(
          "p",
          "Confidence unreported on " +
            summary.confidenceMissing +
            " of " +
            (summary.confidenceMissing + summary.confidencePairs) +
            " eligible pairs.",
        ),
      );
    if (summary.brier !== null)
      area.append(
        el(
          "p",
          "22 · Confidence error · " +
            summary.brier.toFixed(3) +
            " across " +
            summary.confidencePairs +
            " fresh pairs. Lower is better.",
        ),
      );
    area.append(
      el(
        "p",
        "The first run is a subset of prediction pairs. Only verified, complete results enter the breakdown. Guided work and retries stay separate.",
        "small",
      ),
    );
    for (const r of rows.slice().reverse()) {
      const item = el("details");
      const name =
        r.kind === "view"
          ? "Opened · " + r.page
          : r.kind +
            " · " +
            r.item +
            " · " +
            (r.complete === false
              ? "Incomplete"
              : r.correct === undefined
                ? "Legacy mark"
                : r.correct
                  ? "Correct"
                  : "Review");
      item.append(
        el("summary", name),
        el(
          "p",
          "Event " +
            r.seq +
            " · Lesson " +
            r.lesson +
            " v" +
            r.revision +
            " · " +
            (r.imported
              ? "Imported · original time unknown"
              : new Date(r.time).toLocaleString("en-US", {
                  timeZone: "America/Chicago",
                })),
        ),
      );
      if (r.kind !== "view") {
        const answer = r.values
          ? r.values.map((x) => x.map((v) => v ?? "–").join(" / ")).join(" • ")
          : r.choice != null
            ? "ABCD"[r.choice]
            : (r.value ?? "Unavailable");
        item.append(
          el("p", r.topic + " · Attempt " + r.attempt),
          el("p", "Submitted · " + answer),
        );
        const labels = [
          r.hint ? "Hint" : null,
          r.unsure ? "Unsure" : null,
          r.preview ? "Lesson or trace opened" : null,
          r.fresh,
          r.support,
          r.confidence != null ? "Confidence " + r.confidence + "%" : null,
        ].filter(Boolean);
        if (labels.length) item.append(el("p", labels.join(" · "), "small"));
        if (r.match)
          item.append(
            el(
              "p",
              "Field checks · " +
                r.match
                  .map((row) =>
                    row
                      .map((v) => (v === null ? "–" : v ? "✓" : "×"))
                      .join(" "),
                  )
                  .join(" / "),
            ),
          );
      }
      area.append(item);
    }
  } catch {
    if (turn === order)
      area.replaceChildren(
        el(
          "p",
          "Private report unavailable. Check your connection and refresh.",
        ),
      );
  }
}
by("refresh").onclick = refresh;
when.onchange = refresh;
document.addEventListener("study-synced", refresh);
window.addEventListener("pagehide", clear);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) clear();
});
