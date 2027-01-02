// No analytics SDK, DOM scraping or keys outside the course. The site can still
// run offline or as a guest. Only a verified owner can transmit a study record.
(() => {
  const box = document.querySelector("#study-sync");
  if (!box || box.dataset?.active) return;
  if (box.dataset) box.dataset.active = "1";
  let disposed = false;
  const root = "/learn-30/",
    profile = "stackuversity.study.v1.",
    clock = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Chicago" });
  const inStudy = (s) => /^2027-01-(0[1-9]|[12][0-9]|30)$/.test(s);
  const node = (tag, value) => {
    const n = document.createElement(tag);
    n.textContent = value;
    return n;
  };
  if (box.dataset?.receipt === "live") box.textContent = "";
  const status = node("span", "Checking research sync…");
  const link = node("a", "My evidence");
  link.href = root + "research/mine.html";
  const old = node("button", "Include earlier results");
  old.type = "button";
  old.hidden = true;
  const userLink = node("a", "Sign in");
  userLink.href = "/?practice=1";
  if (location.search && new URLSearchParams(location.search).get("day") === "2")
    userLink.href += "&day=2";
  const retry = node("button", "Retry");
  retry.type = "button";
  retry.hidden = true;
  box.append(status, link, old, retry);
  const recovery = window.dayOneRecovery;
  if (!recovery) {
    const recover = node("a", "Recover Day 1");
    recover.href = root + "research/recover.html";
    box.append(recover);
  }
  let owner = "",
    busy = false,
    checking = false,
    pending = [],
    ready = false,
    timer,
    attempt = 0,
    device = "",
    volatile = false,
    authEpoch = 0,
    blocked = false;
  const memory = new Map();
  function set(k, v) {
    try {
      localStorage.setItem(k, v);
      memory.delete(k);
    } catch {
      memory.set(k, v);
      volatile = true;
    }
  }
  function get(k) {
    try {
      return memory.get(k) ?? localStorage.getItem(k);
    } catch {
      return memory.get(k);
    }
  }
  function keys() {
    const keys = new Set(memory.keys());
    try {
      for (let i = 0; i < localStorage.length; i++)
        keys.add(localStorage.key(i));
    } catch {
      volatile = true;
    }
    return [...keys].filter(Boolean);
  }
  const family = () => profile + owner + ".";
  function queue() {
    return keys().filter((k) => k.startsWith(family() + "q."));
  }
  function paint(label, action = false) {
    status.textContent = label;
    if (verify) box.dataset.confirmed = "no";
    retry.hidden = !action;
    link.hidden =
      !!recovery || !owner || location.pathname.endsWith("/mine.html");
    if (!owner) old.hidden = true;
  }
  function later() {
    clearTimeout(timer);
    timer = setTimeout(
      () => (owner ? flush() : connect()),
      Math.min(60000, 1500 * 2 ** Math.min(6, attempt++)),
    );
  }
  function key(e, source = device) {
    if (e.kind === "view" && e.page === "feedback" && e.entry)
      return "reply_" + e.entry;
    // Same logical item in a saved run always uses the same identity on retry or import.
    return [
      source,
      e.kind,
      e.lesson,
      e.revision,
      e.item,
      e.run || 0,
      e.attempt,
    ].join("_");
  }
  // On learning screens, an accepted ID alone cannot prove that this payload
  // reached D1. A duplicate ID may refer to a different record. Compare the
  // private, dated readback before clearing local work or showing confirmation.
  const verify = box.dataset?.receipt === "live";
  const current = new Map();
  let checked = null;
  function matches(row, e) {
    if (
      row.kind !== e.kind ||
      row.lesson !== e.lesson ||
      row.revision !== e.revision ||
      row.imported !== e.imported ||
      row.time !== (e.imported ? null : e.time)
    )
      return false;
    if (e.kind === "view") return row.index === e.index && row.page === e.page;
    if (row.item !== e.item || row.attempt !== e.attempt) return false;
    if (e.kind === "trace" && e.value == null)
      return (
        e.imported &&
        typeof e.legacyMark === "boolean" &&
        e.legacyMark === row.legacyMark
      );
    if (typeof row.correct !== "boolean") return false;
    if (e.kind === "shift")
      return e.hint === row.hint && e.choice === row.choice && e.value === row.value &&
        typeof row.response === "string" && typeof row.prompt === "string";
    if (e.kind === "trace") return e.value === row.value;
    if (e.kind === "pair")
      return (
        JSON.stringify(e.values) === JSON.stringify(row.values) &&
        e.preview === row.preview &&
        e.support === row.support &&
        (e.confidence ?? null) === row.confidence &&
        (e.fresh ?? null) === row.fresh &&
        row.complete === !e.values.flat().includes("?")
      );
    if (row.choice !== e.choice) return false;
    if (e.kind === "final") return row.unsure === e.unsure;
    if (e.kind === "follow") return true;
    return row.hint === e.hint && row.run === e.run;
  }
  async function confirmBatch(uid, events) {
    for (const day of new Set(events.map((e) => e.date))) {
      const batch = events.filter((e) => e.date === day);
      let after = 0,
        submitted = 0,
        graded = 0;
      const missing = new Set(batch);
      do {
        const res = await fetch(
          "/api/research/report?day=" +
            encodeURIComponent(day) +
            "&after=" +
            after,
          {
            cache: "no-store",
            headers: { "X-Stack-Account": uid },
            signal: AbortSignal.timeout(12000),
          },
        );
        if (!res.ok) throw Error("read unavailable");
        const data = await res.json();
        if (uid !== owner || disposed) return;
        if (
          data.day !== day ||
          !Array.isArray(data.rows) ||
          typeof data.more !== "boolean"
        )
          throw Error("invalid report");
        for (const r of data.rows) {
          if (!Number.isSafeInteger(r.seq) || r.seq <= after)
            throw Error("invalid record order");
          after = r.seq;
          if (r.kind !== "view") {
            submitted++;
            if (typeof r.correct === "boolean" && r.complete !== false)
              graded++;
          }
          for (const e of missing)
            if (matches(r, e)) {
              missing.delete(e);
              break;
            }
        }
        if (!data.more) break;
        if (!data.rows.length) throw Error("incomplete report");
      } while (true);
      if (missing.size) throw Error("missing record");
      if (day === clock.format(Date.now())) {
        const live = batch.filter((e) => current.has(e.id));
        if (live.length || checked?.day === day) {
          const last = live.filter((e) => e.kind !== "view").at(-1);
          checked = {
            day,
            submitted,
            graded,
            answer: last
              ? last.kind === "pair" && last.values.flat().includes("?")
                ? "Partial answer saved"
                : "Answer saved on server"
              : checked?.day === day
                ? checked.answer
                : null,
          };
        }
      }
      for (const e of batch) {
        if (current.get(e.id)?.time === e.time) current.delete(e.id);
      }
    }
  }
  function push(e) {
    const id =
      e.kind !== "view" || (e.page === "feedback" && e.entry)
        ? key(e)
        : e.page === "prediction"
          ? [device, "prediction", crypto.randomUUID()].join("_")
          : crypto.randomUUID();
    const k = family() + "q." + id;
    if (get(k) || get(family() + "ack." + id)) {
      if (verify && !e.imported) {
        blocked = true;
        paint("Attempt already recorded · review My evidence", true);
      }
      return;
    }
    if (verify && !e.imported) current.set(id, { ...e, id });
    set(k, JSON.stringify({ ...e, id }));
  }
  function send(event) {
    try {
      const time = Date.now(),
        date = clock.format(time);
      if (!inStudy(date)) return;
      const e = {
        lesson: 1,
        revision: 1,
        ...event,
        time,
        date,
        imported: false,
      };
      if (!ready) {
        pending.push(e);
        return;
      }
      if (!owner) return;
      push(e);
      if (!busy) void flush();
    } catch {
      paint("Sync unavailable · check your connection", true);
    }
  }
  window.studyEvent = send;
  window.studyView = (page, index = 0, lesson = 1, revision = 1) =>
    send({ kind: "view", page, index, lesson, revision });
  function legacy(scan) {
    const rows = [];
    function put(k, r, date) {
      if (scan) {
        scan.add(r, date);
        return;
      }
      if (!inStudy(date)) return;
      const e = { lesson: 1, revision: 1, ...r, date, imported: true };
      const id = key(e);
      if (
        !get(family() + "hold." + id) &&
        !get(family() + "ack." + id) &&
        !get(family() + "q." + id)
      )
        rows.push(e);
    }
    for (const k of scan ? scan.keys : keys()) {
      const m = /^stackuversity\.practice30\.2027-01-(\d\d)\.v(\d+)$/.exec(k);
      if (
        !m &&
        k !== "stackuversity.dispatch.v1" &&
        k !== "stackuversity.final.2027-01-01.v1"
      )
        continue;
      try {
        const raw = scan ? localStorage.getItem(k) : get(k);
        if (raw == null) continue;
        const s = JSON.parse(raw);
        if (scan && m && !Array.isArray(s.answers) && !Array.isArray(s.trace))
          scan.invalid();
        if (m) {
          const base = { lesson: Number(m[1]), revision: Number(m[2]) };
          (s.answers ?? []).forEach((list, i) =>
            list.forEach((a, j) =>
              put(
                k,
                {
                  ...base,
                  kind: "quiz",
                  item: i + 1,
                  attempt: j + 1,
                  choice: a.choice,
                  hint: scan ? a.hint : !!a.hint,
                },
                a.date,
              ),
            ),
          );
          (s.trace ?? []).forEach((a, i) =>
            put(
              k,
              {
                ...base,
                kind: "trace",
                item: i + 1,
                attempt: 1,
                value: a.value ?? null,
                legacyMark: a.ok,
              },
              a.date,
            ),
          );
          if (scan) continue;
          if (base.lesson === 2 && base.revision === 1) {
            for (const r of s.coach || [])
              put(k, { ...base, kind: "view", page: "feedback",
                entry: r.entry, index: r.index }, r.date);
            for (const [i, tries] of (s.shift?.tries || []).entries())
              for (const [j, t] of tries.entries())
                put(k, { ...base, kind: "shift", item: i + 1,
                  attempt: j + 1, choice: t.choice, value: t.value, hint: t.hint }, t.date);
          }
          for (const [item, p] of Object.entries(s.pairs || {}))
            for (const [j, r] of [p.first, p.retry].entries())
              if (r)
                put(
                  k,
                  {
                    ...base,
                    kind: "pair",
                    item,
                    attempt: j + 1,
                    values: r.values,
                    support: r.support,
                    preview: !!r.preview,
                    confidence: r.confidence ?? null,
                    fresh: r.fresh ?? null,
                  },
                  r.date,
                );
        } else if (k.includes("dispatch.")) {
          [...(s.history ?? []), s.active].forEach((g, run) =>
            g?.records.forEach((t) =>
              t.tries.forEach((a, i) =>
                put(
                  k,
                  {
                    kind: "dispatch",
                    item: t.id,
                    run: run + 1,
                    attempt: i + 1,
                    choice: a.choice,
                    hint: scan ? a.hint : !!a.hint,
                  },
                  a.day,
                ),
              ),
            ),
          );
        } else {
          s.picks.forEach((choice, i) => {
            const committed =
              s.checked == null
                ? !!s.submitted &&
                  s.picks.length === 30 &&
                  s.picks.every((v) => Number.isInteger(v) && v >= 0 && v <= 3)
                : s.checked[i] === true;
            if (scan && !committed && choice != null) scan.draft();
            if (committed)
              put(
                k,
                {
                  kind: "final",
                  item: i + 1,
                  attempt: 1,
                  choice,
                  unsure: scan ? s.flags?.[i] : !!s.flags?.[i],
                },
                s.checked ? s.dates?.[i] : s.submitted,
              );
            const f = s.follow?.[i];
            if (committed && f)
              put(
                k,
                { kind: "follow", item: i + 1, attempt: 1, choice: f.choice },
                f.date,
              );
          });
        }
      } catch {
        scan?.invalid(); // Never overwrite unusable saves.
      }
    }
    return rows;
  }
  old.onclick = () => {
    if (!owner) return;
    const rows = legacy();
    if (
      rows.length &&
      !confirm(
        "Include " +
          rows.length +
          " earlier answers and lesson records from this browser in your private study? Only continue if all these records are yours.",
      )
    )
      return;
    for (const row of rows) push(row);
    old.hidden = true;
    void flush();
  };
  let totals = null;
  async function flush() {
    if (busy || !owner) return;
    busy = true;
    const uid = owner;
    let invalid = false;
    try {
      for (;;) {
        if (uid !== owner) return;
        const q = queue();
        if (!q.length && verify && current.size) {
          // Another page may have drained an owner queue. Only an exact
          // readback can confirm what happened in this tab.
          try {
            await confirmBatch(uid, [...current.values()]);
          } catch {
            if (uid !== owner || disposed) return;
            paint("Server readback unconfirmed · retrying", true);
            later();
            return;
          }
          if (uid !== owner || disposed) return;
          if (queue().length) continue;
        }
        if (!q.length) {
          if (!totals) {
            paint("Checking server receipt…");
            try {
              const r = await fetch("/api/research/receipt", {
                cache: "no-store",
                headers: { "X-Stack-Account": uid },
                signal: AbortSignal.timeout(10000),
              });
              if (!r.ok) throw Error();
              const { dates } = await r.json();
              if (uid !== owner || disposed) return;
              totals = {
                all: dates.reduce((n, d) => n + d.total, 0),
                baseline: dates.find((d) => d.day === "2027-01-01")?.total || 0,
              };
            } catch {
              if (uid !== owner || disposed) return;
              if (queue().length) continue;
              paint("Server receipt unavailable · retrying", true);
              later();
              return;
            }
            if (queue().length) continue;
          }
          attempt = 0;
          clearTimeout(timer);
          const local = recovery ? 0 : legacy().length;
          old.hidden = !!recovery || !local;
          old.textContent = "Include earlier results (" + local + ")";
          const nowDay = clock.format(Date.now());
          const confirmed = checked?.day === nowDay && current.size === 0;
          const summary =
            verify && inStudy(nowDay)
              ? confirmed
                ? (checked.answer || "Session verified") +
                  " · Today " +
                  checked.submitted +
                  " submitted · " +
                  checked.graded +
                  " graded"
                : "Waiting for this session’s server receipt"
              : totals.all
                ? "Research synced · " +
                  totals.all +
                  " graded · Jan 1 · " +
                  totals.baseline
                : "Connected · no graded submissions on server";
          paint(
            blocked
              ? "Review needed · some records could not sync"
              : local
                ? (verify ? summary + " · " : "") +
                  local +
                  " earlier records on this device only" +
                  (verify
                    ? ""
                    : " · " + summary.replace("Research synced · ", ""))
                : (volatile ? "Local storage unavailable · " : "") +
                  (inStudy(clock.format(new Date()))
                    ? ""
                    : "Study window closed · ") +
                  summary,
            blocked,
          );
          if (verify) {
            box.dataset.confirmed =
              !blocked && confirmed && !volatile ? "yes" : "no";
            link.href = root + "research/mine.html?day=" + nowDay;
          }
          recovery?.check(uid);
          document.dispatchEvent(new Event("study-synced"));
          return;
        }
        paint((volatile ? "Keep open · " : "") + "Syncing " + q.length + "…");
        const batch = q.slice(0, invalid ? 1 : 5);
        const events = batch.map((k) => JSON.parse(get(k)));
        // A second tab may already have finished this queue during the read.
        if (events.some((e) => e == null)) continue;
        const res = await fetch("/api/research/sync", {
          method: "POST",
          cache: "no-store",
          keepalive: true,
          headers: {
            "Content-Type": "application/json",
            "X-Stack-Account": uid,
          },
          body: JSON.stringify({ events }),
          signal: AbortSignal.timeout(15000),
        });
        if (uid !== owner) return;
        if (res.status === 401 || res.status === 403) {
          ready = true;
          owner = "";
          checked = null;
          current.clear();
          recovery?.clear();
          paint("Sign in again · pending work kept here");
          box.append(userLink);
          return;
        }
        if (res.status === 400 || res.status === 413) {
          if (batch.length > 1) {
            invalid = true;
            continue;
          }
          set(family() + "hold." + events[0].id, get(batch[0]));
          current.delete(events[0].id);
          blocked = true;
        } else {
          if (!res.ok) throw Error();
          const { accepted } = await res.json();
          if (
            !Array.isArray(accepted) ||
            !events.every((e) => accepted.includes(e.id))
          )
            throw Error();
          if (uid !== owner) return;
          if (verify) {
            paint("Checking saved records…");
            try {
              await confirmBatch(uid, events);
            } catch {
              if (uid !== owner || disposed) return;
              paint(
                volatile
                  ? "Keep open · server readback unconfirmed · retrying"
                  : "Server readback unconfirmed · queued here · retrying",
                true,
              );
              later();
              return;
            }
            if (uid !== owner || disposed) return;
          }
          if (events.some((e) => e.kind !== "view")) totals = null;
          for (const e of events)
            if (e.kind !== "view" || e.entry) set(family() + "ack." + e.id, "1");
        }
        for (const k of batch) {
          memory.delete(k);
          try {
            localStorage.removeItem(k);
          } catch {}
        }
        invalid = false;
      }
    } catch {
      paint(
        volatile
          ? "Keep this tab open · retrying"
          : "Saved here · retrying sync",
        true,
      );
      later();
    } finally {
      busy = false;
    }
  }
  async function connect() {
    if (checking || disposed) return;
    clearTimeout(timer);
    checking = true;
    const turn = ++authEpoch;
    try {
      const res = await fetch("/api/session", {
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) throw Error();
      const { user } = await res.json();
      if (turn !== authEpoch) return;
      ready = true;
      if (!user?.owner || user.id !== 1) {
        owner = "";
        checked = null;
        current.clear();
        pending = [];
        recovery?.clear();
        paint(
          user
            ? "Local practice · research off"
            : verify
              ? "Local only · Use the signed-in owner browser to record research"
              : "Local only · sign in for research",
        );
        if (!user) box.append(userLink);
        else userLink.remove();
        return;
      }
      totals = null;
      owner = user.uid;
      userLink.remove();
      device = get(family() + "device") || crypto.randomUUID();
      set(family() + "device", device);
      blocked = keys().some((k) => k.startsWith(family() + "hold."));
      for (const e of pending.splice(0)) push(e);
      const count = recovery ? 0 : legacy().length;
      old.hidden = !!recovery || !count;
      old.textContent = "Include earlier results (" + count + ")";
      document.dispatchEvent(new CustomEvent("study-owner", { detail: owner }));
      void flush();
    } catch {
      paint("Cannot verify sync · retrying", true);
      later();
    } finally {
      checking = false;
    }
  }
  retry.onclick = () => {
    if (owner) {
      for (const k of keys().filter((k) => k.startsWith(family() + "hold."))) {
        set(k.replace(".hold.", ".q."), get(k));
        memory.delete(k);
        try {
          localStorage.removeItem(k);
        } catch {}
      }
      blocked = false;
    }
    void connect();
  };
  // The owner dashboard can unmount on logout without closing the page.
  const life =
    typeof AbortController === "function" ? new AbortController() : null;
  const opts = life ? { signal: life.signal } : undefined;
  box.addEventListener?.(
    "study-stop",
    () => {
      disposed = true;
      authEpoch++;
      owner = "";
      clearTimeout(timer);
      life?.abort();
      if (window.studyEvent === send) {
        delete window.studyEvent;
        delete window.studyView;
      }
      box.replaceChildren();
      delete box.dataset.active;
    },
    { once: true },
  );
  window.addEventListener("online", connect, opts);
  window.addEventListener(
    "pageshow",
    (e) => {
      if (e.persisted) connect();
    },
    opts,
  );
  document.addEventListener(
    "visibilitychange",
    () => (document.hidden ? flush() : connect()),
    opts,
  );
  recovery?.start(legacy, (uid, rows, fromFile) => {
    if (disposed || !owner || uid !== owner) return false;
    for (const e of rows) {
      // A transferred backup must not claim this browser’s own attempt IDs.
      // The owner has a single historical slot per dated item/run/attempt.
      const id = key(e, fromFile ? "transfer20270101" : device);
      if (!get(family() + "hold." + id) && !get(family() + "q." + id))
        set(family() + "q." + id, JSON.stringify({ ...e, id }));
    }
    totals = null;
    void flush();
    return true;
  });
  paint("Checking research sync…");
  void connect();
})();
