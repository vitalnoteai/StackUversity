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
  const status = node("span", "Checking research sync…");
  const link = node("a", "My evidence");
  link.href = root + "research/mine.html";
  const old = node("button", "Include earlier results");
  old.type = "button";
  old.hidden = true;
  const userLink = node("a", "Sign in");
  userLink.href = "/?practice=1";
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
  function push(e) {
    const id =
      e.kind !== "view"
        ? key(e)
        : e.page === "prediction"
          ? [device, "prediction", crypto.randomUUID()].join("_")
          : crypto.randomUUID();
    const k = family() + "q." + id;
    if (get(k) || get(family() + "ack." + id)) return;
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
          " earlier submissions from this browser in your private study? Only continue if all these submissions are yours.",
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
        if (!q.length) {
          attempt = 0;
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
          const local = recovery ? 0 : legacy().length;
          old.hidden = !!recovery || !local;
          old.textContent = "Include earlier results (" + local + ")";
          const summary = totals.all
            ? "Research synced · " +
              totals.all +
              " graded · Jan 1 · " +
              totals.baseline
            : "Connected · no graded submissions on server";
          paint(
            blocked
              ? "Review needed · some records could not sync"
              : local
                ? local +
                  " earlier submissions on this device only · " +
                  summary.replace("Research synced · ", "")
                : (volatile ? "Local storage unavailable · " : "") +
                  (inStudy(clock.format(new Date()))
                    ? ""
                    : "Study window closed · ") +
                  summary,
            blocked,
          );
          recovery?.check(uid);
          document.dispatchEvent(new Event("study-synced"));
          return;
        }
        paint((volatile ? "Keep open · " : "") + "Syncing " + q.length + "…");
        const batch = q.slice(0, invalid ? 1 : 5);
        const events = batch.map((k) => JSON.parse(get(k)));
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
          if (events.some((e) => e.kind !== "view")) totals = null;
          for (const e of events)
            if (e.kind !== "view") set(family() + "ack." + e.id, "1");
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
        pending = [];
        recovery?.clear();
        paint(
          user
            ? "Local practice · research off"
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
