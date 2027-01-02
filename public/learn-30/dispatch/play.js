import {
  PRIOR,
  STORE,
  groups,
  terms,
  stations,
  review,
  newRun,
  current,
  skillOf,
  idOf,
  done,
  needsReview,
  record,
  submit,
  next,
  advance,
  scores,
} from "./engine.js";

const $ = (selector) => document.querySelector(selector);
const stage = $("#stage"),
  map = $("#map"),
  log = $("#log"),
  report = $("#report");
const letters = "ABCD";
const day = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Chicago" }).format(
    new Date(),
  );
const names = (list) => list.map((n) => terms[n]).join(", ");
let bank = {},
  profile,
  game,
  saveData,
  keys,
  lastPosition,
  animation,
  selected;
const el = (tag, text = "", cls = "") => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== "") node.textContent = text;
  return node;
};
const p = (text, cls) => el("p", text, cls);
function btn(label, run, cls = "") {
  const b = el("button", label, cls);
  b.type = "button";
  b.addEventListener("click", run);
  return b;
}
function details(label, ...children) {
  const d = el("details");
  d.append(el("summary", label), ...children);
  return d;
}
function metric(stats) {
  const box = el("div", "", "metrics");
  for (const [label, value] of stats) {
    const cell = el("div");
    cell.append(el("b", String(value)), el("span", label));
    box.append(cell);
  }
  return box;
}
function snippet(text) {
  const pre = el("pre");
  pre.setAttribute("aria-label", "Python code");
  const tokens =
    /("[^"]*"|'[^']*'|\b(?:if|elif|else|int|print|and|or|True|False)\b|\b\d+(?:\.\d+)?\b)/g;
  text.split(tokens).forEach((v, i) => {
    if (i % 2 === 0) pre.append(v);
    else
      pre.append(
        el("span", v, /^["']/.test(v) ? "s" : /^\d/.test(v) ? "n" : "kw"),
      );
  });
  return pre;
}
function storageIssue() {
  $("#status").textContent =
    "Storage unavailable. Keep this tab open and copy your report before leaving.";
}
function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    storageIssue();
    return null;
  }
}
function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify(saveData));
  } catch {
    storageIssue();
  }
}
function getPrior() {
  return review(read(PRIOR), keys);
}
const activeRecord = () => game?.records.find((a) => a.id === current(game));
function drive(target, lit) {
  const from = lastPosition ?? target;
  lastPosition = target;
  if (!window.paintRoute || !map.getContext("2d")) return;
  if (animation) cancelAnimationFrame(animation);
  const paint = (pos) => window.paintRoute(map, pos, lit);
  if (
    document.hidden ||
    from >= target ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return paint(target);
  const start = performance.now();
  function step(t) {
    const fraction = Math.min(1, Math.max(0, (t - start) / 520));
    paint(from + (target - from) * (1 - (1 - fraction) ** 2));
    if (fraction < 1 && !document.hidden)
      animation = requestAnimationFrame(step);
    else if (document.hidden) paint(target);
  }
  animation = requestAnimationFrame(step);
}
function status() {
  const level = game?.level || 0,
    lane = game?.lanes[level] || [];
  const cleared = game ? game.index + Number(done(activeRecord())) : 0;
  const pos = level + (cleared ? cleared / lane.length : 0);
  const s = scores(game?.records || []);
  const lit = Math.floor(pos);
  const header = $("#mission");
  header.textContent = !game
    ? "Python arcade"
    : lit === 4
      ? "Shift complete"
      : "Station " + (level + 1) + " / 4";
  $("#hud strong").textContent = s.xp + " XP";
  $("#hud span").textContent = s.streak + " streak";
  $("#road").replaceChildren(
    ...["Radio", "Depot", "Tower", "Dispatch"].map((label, i) =>
      el(
        "span",
        i < lit ? "✓ " + label : label,
        i < lit ? "lit" : i === lit ? "open" : "",
      ),
    ),
  );
  map.setAttribute("aria-label", lit + " of four stations online.");
  drive(pos, lit);
}
function oldScore() {
  const box = el("div", "", "panel summary");
  const r = profile;
  box.append(el("h3", "Day 1 · Your starting point"));
  if (r.checked) {
    box.append(
      metric([
        ["First try", r.first + "/" + r.checked],
        ["Latest answers", r.latest + "/" + r.checked],
        ["Used hints", r.hints],
      ]),
    );
    if (r.checked < 15)
      box.append(
        p("Based on " + r.checked + " checked questions out of 15.", "small"),
      );
    if (r.missed.length)
      box.append(p("Still to review: " + names(r.missed) + ".", "risk"));
    if (r.recovered.length)
      box.append(p("Corrected on retry: " + names(r.recovered) + ".", "hit"));
    if (r.hinted.length)
      box.append(p("Hints used for " + names(r.hinted) + ".", "small"));
    const independent = r.strong.filter(
      (x) => x <= 15 && r.confirmed.includes(x),
    );
    if (independent.length)
      box.append(
        p("Correct without a hint: " + names(independent) + ".", "small"),
      );
  }
  if (r.steps) {
    box.append(
      p(
        "Guided trace: " +
          r.trace +
          " of " +
          r.steps +
          " checked steps correct." +
          (r.firstGap ? " Revisit step " + r.firstGap + " first." : ""),
        "info",
      ),
    );
  }
  if (!r.checked && !r.steps)
    box.append(
      p(
        "No Day 1 answers are saved in this browser. Start with radio labels, updated counts and equal loads. Your choices shape the next calls.",
        "small",
      ),
    );
  if (r.focus.length)
    box.append(p("Practice priorities: " + names(r.focus) + ".", "small"));
  return box;
}
function welcome() {
  stage.append(
    el("h2", "Get the convoy home."),
    p(
      "A storm knocked out four stations. Read the Python on each console and choose the right transmission to move your truck.",
      "lead",
    ),
  );
  const start = btn("Start the night shift →", () => startRun(), "go");
  stage.append(
    start,
    p("18 core calls · Extra calls for missed skills · No timer", "small"),
    oldScore(),
  );
  const route = el("div", "", "panel");
  stations.forEach(([name, goal], i) => {
    const row = el("div", "", "stop"),
      desc = el("div");
    desc.append(el("b", name), el("span", goal));
    row.append(
      el("strong", "0" + (i + 1)),
      desc,
      el("span", groups[i].length + " calls"),
    );
    route.append(row);
  });
  stage.append(route, rules());
}
function rules() {
  return details(
    "How the game scores your shift",
    p(
      "A first try earns 100 XP. Use a hint and earn 70 XP. Repair a missed call for 40 XP. Every third consecutive unaided first try adds 25 XP.",
    ),
    p(
      "If you miss a call, read the explanation and choose again. An unused variation of that skill joins the end of your route when available. Each call can pay out once.",
    ),
    p(
      "Your first try stays on the record, even after a repair. The next shift switches the examples and schedules extra calls for skills that needed help.",
    ),
  );
}
function startRun() {
  profile = getPrior();
  if (game?.phase === "done") saveData.history.push(game);
  game = newRun(profile, game, day());
  saveData.active = game;
  window.studyView?.("start", saveData.history.length + 1);
  save();
  render(true);
}
function task() {
  const id = current(game),
    q = bank[id],
    level = game.level;
  const t = activeRecord(),
    closed = done(t),
    attempt = t?.tries.at(-1);
  const header = el("div", "", "row");
  const bonus = game.index >= groups[level].length;
  const caption =
    stations[level][0] +
    " · " +
    (bonus ? "Extra " : "") +
    (game.index + 1) +
    "/" +
    game.lanes[level].length;
  header.append(p(caption, "kicker"));
  if (!t?.hint && !closed)
    header.append(
      btn(
        "Hint",
        () => {
          window.studyView?.("hint", q.skill);
          record(game, day()).hint = true;
          save();
          render();
          $("#tip")?.scrollIntoView({ block: "nearest" });
        },
        "hint",
      ),
    );
  else if (t?.hint) header.append(p("Hint used", "small risk"));
  stage.append(header, el("h2", q.tag), p(q.ask, "ask"), snippet(q.code));
  if (t?.hint && !closed) {
    const tip = p(q.hint, "tip");
    tip.id = "tip";
    tip.setAttribute("role", "status");
    stage.append(tip);
  }
  const picks = el(
    "div",
    "",
    "grid" +
      (q.options.some((s) => s.split("\n").some((x) => x.length > 12))
        ? " long"
        : ""),
  );
  const select = (index) => {
    if (done(activeRecord()) || !picks.isConnected) return;
    selected = index;
    for (const [j, b] of Array.from(picks.children).entries())
      b.setAttribute("aria-pressed", String(j === index));
    send.disabled = false;
  };
  q.options.forEach((v, i) => {
    const b = btn("", () => select(i), "pick");
    const letter = el("i", letters[i]);
    const tried = t?.tries.some((a) => a.choice === i);
    if (tried) {
      const ok = i === q.key;
      b.classList.add(ok ? "ok" : "no");
      letter.textContent = ok ? "✓" : "×";
      b.setAttribute(
        "aria-label",
        letters[i] + " " + v + (ok ? " correct" : " missed"),
      );
    }
    b.append(letter, el("span", v));
    b.disabled = closed || !!tried;
    b.setAttribute("aria-pressed", String(i === selected));
    picks.append(b);
  });
  stage.append(picks);
  const send = btn(
    "Send answer",
    () => {
      if (selected == null || !picks.isConnected) return;
      const before = activeRecord()?.tries.length || 0;
      submit(game, bank, selected, day());
      const last = activeRecord();
      if (last && last.tries.length > before)
        window.studyEvent?.({
          kind: "dispatch",
          run: saveData.history.length + 1,
          item: id,
          attempt: last.tries.length,
          choice: selected,
          hint: !!last.hint,
        });
      selected = undefined;
      save();
      render();
      const message = $("#message");
      if (message) message.scrollIntoView({ block: "nearest" });
    },
    "go",
  );
  send.disabled = selected == null;
  if (attempt) {
    const message = el("div", "", "panel notice" + (closed ? " won" : ""));
    message.id = "message";
    message.setAttribute("role", "status");
    const score = scores(game.records);
    const mark = closed
      ? (t.tries.length > 1
          ? "Repaired"
          : t.hint
            ? "Correct with hint"
            : "Correct") +
        " · +" +
        score.last +
        " XP"
      : "Signal missed · Try again";
    message.append(
      el("h3", mark, closed ? "hit" : "risk"),
      p(q.why[attempt.choice]),
    );
    if (closed) {
      const end = game.index === game.lanes[level].length - 1;
      const label = end
        ? level === 3
          ? "Finish shift"
          : "Activate " + stations[level][0].toLowerCase()
        : "Next call →";
      message.append(
        btn(
          label,
          () => {
            next(game);
            save();
            render(true);
          },
          "go",
        ),
      );
    } else
      message.append(
        p("Choose another answer above to repair this call.", "small"),
      );
    stage.append(message);
  }
  if (!closed) stage.append(send);
}
function unlock() {
  const z = game.level,
    stats = scores(game.records.filter((r) => r.level === z));
  stage.append(
    p("Station " + (z + 1) + " restored", "kicker hit"),
    el("h2", stations[z][0] + " online"),
    p(stations[z][2], "lead"),
    metric([
      ["First try", stats.first + "/" + stats.checked],
      ["Repaired", stats.corrected],
      ["Best streak", stats.best],
    ]),
    btn(
      "Head to " + stations[z + 1][0].toLowerCase() + " →",
      () => {
        advance(game);
        save();
        render(true);
      },
      "go",
    ),
  );
}
function summary() {
  const stats = scores(game.records),
    box = el("div", "", "stack");
  if (!stats.checked) {
    box.append(p("Your shift report starts with your first answer.", "small"));
    return box;
  }
  box.append(
    metric([
      ["First try", stats.first + "/" + stats.checked],
      ["Unaided", stats.unaided],
      ["Repaired", stats.corrected],
    ]),
  );
  box.append(
    p(
      stats.xp +
        " XP · " +
        stats.hints +
        " hints used · Best streak " +
        stats.best,
      "info summary",
    ),
  );
  const clean = [],
    revisit = [],
    recovered = [];
  for (const k of groups.flat()) {
    const records = game.records.filter(
      (t) => skillOf(t.id) === k && t.tries.length,
    );
    if (!records.length) continue;
    if (records.every((t) => !needsReview(t))) clean.push(k);
    else if (!needsReview(records.at(-1))) recovered.push(k);
    else revisit.push(k);
  }
  if (clean.length)
    box.append(
      p("Correct on the first try without help: " + names(clean) + "."),
    );
  if (recovered.length)
    box.append(
      p("Solved a new version independently: " + names(recovered) + ".", "hit"),
    );
  if (revisit.length)
    box.append(p("Worth another round: " + names(revisit) + ".", "risk"));
  const rows = game.records.filter((t) => t.tries.length);
  if (rows.length) {
    const copy = btn("Copy results", async () => {
      const text = [
        "StackUversity · Day 01 · Night Shift · " + day(),
        ...(profile.checked
          ? [
              "Day 1 quiz in this browser: " +
                profile.first +
                "/" +
                profile.checked +
                " first try, " +
                profile.latest +
                "/" +
                profile.checked +
                " latest. Still missed: " +
                (names(profile.missed) || "none") +
                ". Recovered: " +
                (names(profile.recovered) || "none") +
                ". Used hints: " +
                (names(profile.hinted) || "none") +
                ".",
            ]
          : []),
        ...(profile.steps
          ? [
              "Day 1 guided trace: " +
                profile.trace +
                "/" +
                profile.steps +
                " correct. First missed step: " +
                (profile.firstGap || "none") +
                ".",
            ]
          : []),
        stats.first +
          "/" +
          stats.checked +
          " correct on first try, " +
          stats.unaided +
          " unaided, " +
          stats.corrected +
          " repaired.",
        "Mission / topic / choices (hint marked ?)",
        ...rows.map(
          (t) =>
            t.id +
            " " +
            bank[t.id].tag +
            " / " +
            terms[skillOf(t.id)] +
            " / " +
            t.tries
              .map((a) => letters[a.choice] + (a.hint ? "?" : "") + "@" + a.day)
              .join(" → "),
        ),
      ].join("\n");
      try {
        await navigator.clipboard.writeText(text);
        copy.textContent = "Results copied";
      } catch {
        let area = box.querySelector("textarea");
        if (!area) {
          area = el("textarea");
          area.readOnly = true;
          area.setAttribute("aria-label", "Results to copy");
          copy.after(area);
        }
        area.value = text;
        area.focus();
        area.select();
        area.setSelectionRange(0, text.length);
        copy.textContent = "Copy the selected results";
      }
    });
    box.append(copy);
    for (const t of rows) {
      const q = bank[t.id];
      const item = details(
        q.tag +
          " · " +
          (done(t)
            ? t.tries.length > 1
              ? "Repaired"
              : t.hint
                ? "Hint used"
                : "First try"
            : "In progress"),
        p(q.ask),
        snippet(q.code),
      );
      for (const x of t.tries)
        item.append(
          p(
            letters[x.choice] +
              " · " +
              q.options[x.choice].split("\n").join(" → ") +
              (x.hint ? " (hint)" : "") +
              (x.right ? " ✓" : " ×"),
            x.right ? "hit" : "risk",
          ),
          p(q.why[x.choice]),
        );
      box.append(item);
    }
  }
  return box;
}
function scoreboard() {
  window.studyView?.("dispatch-report");
  const body = $("#logbody");
  body.replaceChildren();
  if (game) body.append(el("h3", "Current shift"), summary());
  body.append(oldScore(), rules());
  if (saveData.history.length) {
    body.append(el("h3", "Previous shifts"));
    saveData.history
      .slice()
      .reverse()
      .forEach((g, i) => {
        const v = scores(g.records);
        body.append(
          p(
            "Shift " +
              (saveData.history.length - i) +
              " · " +
              g.started +
              " · " +
              v.first +
              "/" +
              v.checked +
              " first try · " +
              v.xp +
              " XP",
            "small",
          ),
        );
      });
  }
  log.showModal();
  log.scrollTop = 0;
}
function render(reset = false) {
  window.studyView?.(
    "dispatch-" + (game?.phase || "welcome"),
    game ? game.level + 1 : 0,
  );
  if (reset) selected = undefined;
  stage.replaceChildren();
  status();
  if (!game) welcome();
  else if (game.phase === "play") task();
  else if (game.phase === "unlock") unlock();
  else {
    stage.append(
      p("All four stations online", "kicker hit"),
      el("h2", "Convoy home by dawn"),
      p(
        "The road is open. Your next shift uses alternate calls and revisits the skills that needed help.",
        "lead",
      ),
      btn("Play another shift →", startRun, "go"),
      summary(),
    );
  }
  if (reset) {
    const title = stage.querySelector("h2");
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
    if (game?.phase === "play" && window.innerHeight < 670)
      stage.scrollIntoView({ block: "start" });
    else window.scrollTo(0, 0);
  }
}
async function load() {
  const data = await Promise.all(
    ["signal", "depot", "tower", "final", "../days/01/quiz"].map(
      async (path) => {
        const res = await fetch("./" + path + ".json", {
          cache: "no-store",
          signal: AbortSignal.timeout(16000),
        });
        if (!res.ok) throw Error("Missing mission data");
        return res.json();
      },
    ),
  );
  keys = data.pop().map((q) => q.answer);
  for (const q of data.flat()) {
    const k = q.skill;
    bank[idOf(k, bank[idOf(k, 0)] ? 1 : 0)] = q;
  }
  profile = getPrior();
  saveData = read(STORE) || { history: [], active: null };
  game = saveData.active;
  $("#close").onclick = () => log.close();
  report.disabled = false;
  report.onclick = scoreboard;
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) {
      const latest = read(STORE);
      if (latest?.active) {
        saveData = latest;
        game = latest.active;
        selected = undefined;
      }
    }
    profile = getPrior();
    render();
  });
  window.addEventListener("storage", (event) => {
    if (event.key === PRIOR) {
      profile = getPrior();
      if (!game) render();
    }
    if (event.key === STORE && event.newValue) {
      const updated = read(STORE);
      if (!updated?.active) return;
      saveData = updated;
      game = updated.active;
      selected = undefined;
      render();
    }
  });
  render();
}
load().catch(() => {
  stage.replaceChildren(
    el("h2", "Dispatch could not connect"),
    p(
      "Check your connection and reopen the shift. Your saved answers stay in this browser.",
    ),
    btn("Try again", () => location.reload(), "go"),
  );
});
