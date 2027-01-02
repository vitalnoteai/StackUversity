// Read-only preview. The sync client supplies its existing, owner-bound queue.
// Compare logical attempts against the private report, including earlier imports.
(() => {
  "use strict";
  const day = "2027-01-01",
    format = "stackuversity-day1-v1";
  const keys = [
    "stackuversity.practice30.2027-01-01.v1",
    "stackuversity.dispatch.v1",
    "stackuversity.final.2027-01-01.v1",
  ];
  const labels = {
    quiz: "Quiz",
    trace: "Trace",
    dispatch: "Night Shift",
    final: "Final",
    follow: "Follow-up",
  };
  const by = (id) => document.getElementById(id);
  const integer = (n, max) => Number.isSafeInteger(n) && n > 0 && n <= max;
  // Rebuild a small allowlist. Never import arbitrary fields, ids, scores,
  // dates or activity types from a file.
  function normalize(r) {
    const { kind, item, attempt, choice } = r;
    if (!integer(attempt, 100000)) throw Error();
    const e = {
      lesson: 1,
      revision: 1,
      date: day,
      imported: true,
      kind,
      item,
      attempt,
    };
    if (kind === "trace" && integer(item, 8) && attempt === 1) {
      if (r.value == null && typeof r.legacyMark === "boolean")
        return { ...e, value: null, legacyMark: r.legacyMark };
      if (typeof r.value === "string" && /^[^\r\n]{1,100}$/.test(r.value))
        return { ...e, value: r.value };
      throw Error();
    }
    if (!Number.isInteger(choice) || choice < 0 || choice > 3) throw Error();
    if (kind === "quiz" && integer(item, 15) && typeof r.hint === "boolean")
      return { ...e, choice, hint: r.hint };
    if (
      kind === "dispatch" &&
      typeof item === "string" &&
      /^(?:[1-9]|1[0-8])-[01]$/.test(item) &&
      integer(r.run, 100000) &&
      attempt <= 4 &&
      typeof r.hint === "boolean"
    )
      return { ...e, choice, run: r.run, hint: r.hint };
    if (integer(item, 30) && attempt === 1) {
      if (kind === "final" && typeof r.unsure === "boolean")
        return { ...e, choice, unsure: r.unsure };
      if (kind === "follow") return { ...e, choice };
    }
    throw Error();
  }
  const slot = (r) => [r.kind, r.run || 0, r.item, r.attempt].join("/");
  const same = (a, b) =>
    ["choice", "value", "hint", "unsure", "legacyMark"].every(
      (k) => (a[k] ?? null) === (b[k] ?? null),
    );
  let local = [],
    records = [],
    invalid = 0,
    draft = 0,
    other = 0,
    version = 0,
    send,
    account = "",
    fromFile = false;
  function hide() {
    by("restore").hidden = by("consent").hidden = true;
    by("restore").onclick = null;
  }
  function show() {
    hide();
    by("source").textContent = fromFile
      ? "Private file preview"
      : "This browser";
    by("found").textContent = records.length
      ? records.length +
        (records.length === 1 ? " dated submission" : " dated submissions")
      : "No readable January 1 submissions here";
    by("breakdown").textContent = Object.entries(labels)
      .map(([kind, label]) => {
        const count = records.filter((r) => r.kind === kind).length;
        return count ? label + " · " + count : null;
      })
      .filter(Boolean)
      .join("   /   ");
    const marks = records.filter(
      (e) => e.kind === "trace" && e.value == null,
    ).length;
    by("warning").textContent = [
      marks &&
        marks +
          (marks === 1
            ? " trace mark lacks an original answer."
            : " trace marks lack original answers."),
      !fromFile &&
        draft &&
        draft +
          (draft === 1
            ? " unsubmitted final choice skipped."
            : " unsubmitted final choices skipped."),
      !fromFile &&
        other &&
        other +
          (other === 1
            ? " submission from another date skipped."
            : " submissions from other dates skipped."),
      !fromFile &&
        invalid &&
        "Some storage or records could not be read. Keep your browser data.",
    ]
      .filter(Boolean)
      .join(" ");
    by("backup").hidden = fromFile || !local.length;
  }
  function clear() {
    version++;
    account = "";
    hide();
    by("picker").hidden = by("report").hidden = true;
    by("receipt").textContent =
      "Your local preview works without a session. Restoring requires the owner session.";
  }
  async function check(uid) {
    const turn = ++version;
    hide();
    account = uid;
    by("picker").hidden = false;
    by("receipt").textContent = "Comparing with the private server record…";
    try {
      let after = 0;
      const saved = [];
      for (;;) {
        const res = await fetch(
          "/api/research/report?day=" + day + "&after=" + after,
          {
            cache: "no-store",
            headers: { "X-Stack-Account": uid },
            signal: AbortSignal.timeout(15000),
          },
        );
        if (!res.ok) throw Error();
        const { rows, more } = await res.json();
        if (turn !== version) return;
        for (const r of rows)
          if (r.kind !== "view" && r.lesson === 1 && r.revision === 1)
            saved.push(r);
        if (!more) break;
        if (!(rows.at(-1)?.seq > after)) throw Error();
        after = rows.at(-1).seq;
      }
      const missing = [],
        seen = new Map(),
        ambiguous = new Set();
      let matched = 0,
        conflicts = 0;
      for (const e of records) {
        const k = slot(e);
        if (seen.has(k) && !same(e, seen.get(k))) ambiguous.add(k);
        seen.set(k, e);
      }
      for (const [k, e] of seen) {
        const existing = saved.filter((r) => slot(r) === k);
        if (ambiguous.has(k)) conflicts++;
        else if (existing.some((r) => same(e, r))) matched++;
        else if (existing.length) conflicts++;
        else missing.push(e);
      }
      const graded = saved.filter((r) => typeof r.correct === "boolean").length;
      by("receipt").textContent = [
        "Server confirmed " +
          graded +
          " graded and " +
          (saved.length - graded) +
          " unverified.",
        matched && matched + " already on file.",
        conflicts &&
          conflicts +
            (conflicts === 1
              ? " conflicting record left unchanged."
              : " conflicting records left unchanged."),
        missing.length && missing.length + " missing from the server.",
        matched &&
          !conflicts &&
          !missing.length &&
          "All matching submissions are on file.",
      ]
        .filter(Boolean)
        .join(" ");
      by("report").hidden = false;
      if (!missing.length) return;
      by("restore").hidden = by("consent").hidden = false;
      by("restore").onclick = () => {
        if (turn !== version) return;
        hide();
        by("receipt").textContent = "Waiting for server confirmation…";
        if (!send(uid, missing, fromFile)) clear();
      };
    } catch {
      if (turn !== version) return;
      clear();
      by("receipt").textContent =
        "Private receipt unavailable. Reopen this page when connected. Your saved work stays here.";
    }
  }
  function start(legacy, enqueue) {
    send = enqueue;
    legacy({
      keys,
      invalid() {
        invalid++;
      },
      draft() {
        draft++;
      },
      add(r, date) {
        if (date !== day) {
          if (typeof date === "string" && /^2027-01-\d\d$/.test(date)) other++;
          else invalid++;
          return;
        }
        try {
          local.push(normalize(r));
        } catch {
          invalid++;
        }
      },
    });
    records = local;
    show();
    by("backup").onclick = () => {
      if (!local.length) return;
      const blob = new Blob([JSON.stringify({ format, records: local })], {
        type: "application/json",
      });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "StackUversity-Day1-private.json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    };
    by("file").onchange = async (event) => {
      const file = event.target.files?.[0];
      if (!file || !account) return;
      const turn = ++version;
      hide();
      by("file-status").textContent = "Reading private backup…";
      try {
        if (file.size > 2000000) throw Error();
        const data = JSON.parse(await file.text());
        if (turn !== version) return;
        if (
          data.format !== format ||
          !Array.isArray(data.records) ||
          !data.records.length
        )
          throw Error();
        records = data.records.map((r) => {
          if (
            r.date !== day ||
            r.revision !== 1 ||
            r.lesson !== 1 ||
            r.imported !== true
          )
            throw Error();
          return normalize(r);
        });
        fromFile = true;
        by("file-status").textContent =
          "Preview ready above. Nothing imported yet.";
      } catch {
        if (turn !== version) return;
        records = local;
        fromFile = false;
        by("file-status").textContent =
          "Invalid Day 1 backup. Nothing imported. Showing this browser again.";
      }
      event.target.value = "";
      show();
      void check(account);
    };
    window.addEventListener("pagehide", clear);
  }
  window.dayOneRecovery = { start, check, clear };
})();
