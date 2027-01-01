import { key, day, letters, blank, valid, grade, report } from "./grading.js";
const stage = document.querySelector("#stage"),
  review = document.querySelector("#review"),
  warning = document.querySelector("#warning");
let items,
  state,
  saved,
  local = true,
  view,
  returnToGrid = false;
const num = (i) => String(i).padStart(2, "0");
function el(tag, cls = "", text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}
function button(title, action, cls = "") {
  const b = el("button", cls, title);
  b.type = "button";
  b.addEventListener("click", action);
  return b;
}
function rich(tag, txt) {
  const p = el(tag);
  txt.split("\x60").forEach((v, i) => p.append(i % 2 ? el("code", "", v) : v));
  return p;
}
function python(code) {
  const block = el("pre", "python");
  block.setAttribute("aria-label", "Python code");
  const pattern =
    /("[^"]*"|\b(?:if|elif|else|int|print|and|or|True|False)\b|\b\d+\b)/g;
  code.split("\n").forEach((text, i) => {
    const row = el("span", "line");
    row.dataset.line = i + 1;
    text
      .split(pattern)
      .forEach((s, k) =>
        row.append(
          k % 2
            ? el(
                "span",
                s.startsWith('"') ? "str" : /^\d/.test(s) ? "num" : "key",
                s,
              )
            : s,
        ),
      );
    block.append(row);
  });
  return block;
}
function offline(problem) {
  local = false;
  warning.textContent =
    problem + " Keep this tab open and copy your results before leaving.";
  document.querySelector("#storage").textContent = "This tab only";
}
function restore() {
  try {
    saved = localStorage.getItem(key);
    state = saved ? JSON.parse(saved) : blank(items);
    if (!valid(items, state)) throw Error();
  } catch {
    state = blank(items);
    offline("Could not open a local save. Any previous data is untouched.");
  }
}
function refresh() {
  if (!local) return false;
  try {
    if (localStorage.getItem(key) === saved) return false;
    restore();
    if (state.submitted) results();
    else {
      question(state.at);
      warning.textContent =
        "Another tab changed your answers. The latest save is now open.";
    }
    return true;
  } catch {
    offline("Browser storage is unavailable.");
    return false;
  }
}
function save() {
  if (!local) return;
  try {
    const value = JSON.stringify(state);
    localStorage.setItem(key, value);
    saved = value;
  } catch {
    offline("Could not save changes.");
  }
}
function show(name) {
  view = name;
  review.hidden = view === "results";
  review.textContent = view === "grid" ? "Back to test" : "Review";
  stage.replaceChildren();
}
function focus() {
  const h = stage.querySelector("h2");
  h.tabIndex = -1;
  h.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
const remaining = () => state.picks.filter((x) => x === null).length;
function question(at) {
  if (state.submitted) return results();
  state.at = at;
  show("test");
  const q = items[at];
  const meta = el("div", "row");
  meta.append(
    el("span", "counter", "QUESTION " + num(q.id) + " / " + items.length),
    el("span", "type", q.kind === "output" ? "PREDICT OUTPUT" : "TERMINOLOGY"),
  );
  const meter = el("div", "steps");
  meter.setAttribute("aria-hidden", "true");
  const opts = el("div", "choices " + q.kind);
  opts.setAttribute("role", "group");
  opts.setAttribute("aria-label", "Choose one answer");
  const last = at === items.length - 1;
  const next = button(
    "",
    () => {
      if (refresh() || state.picks[at] === null) return;
      if (last || returnToGrid || remaining() === 0) grid();
      else {
        question(at + 1);
        save();
      }
    },
    "primary",
  );
  function indicate() {
    meter.replaceChildren(
      ...items.map((_, i) => {
        const part = el(
          "i",
          state.flags[i] ? "flag" : state.picks[i] !== null ? "done" : "",
        );
        if (i === at) part.classList.add("now");
        return part;
      }),
    );
    [...opts.children].forEach((b, i) =>
      b.setAttribute("aria-pressed", String(i === state.picks[at])),
    );
    next.disabled = state.picks[at] === null;
    next.textContent =
      last || returnToGrid || !remaining() ? "Review all" : "Next →";
  }
  q.options.forEach((value, i) => {
    const pick = button(
      "",
      () => {
        if (refresh() || state.submitted) return;
        state.picks[at] = i;
        state.dates[at] = day();
        save();
        indicate();
      },
      "choice",
    );
    pick.append(el("span", "letter", letters[i]), el("span", "", value));
    opts.append(pick);
  });
  const back = button(
    "← Back",
    () => {
      if (refresh()) return;
      returnToGrid = false;
      question(at - 1);
      save();
    },
    "ghost",
  );
  back.disabled = at === 0;
  const toggle = el("label", "flagger"),
    box = el("input");
  box.type = "checkbox";
  box.checked = state.flags[at];
  box.addEventListener("change", () => {
    if (refresh() || state.submitted) return;
    state.flags[at] = box.checked;
    save();
    indicate();
  });
  toggle.append(box, "Unsure");
  const controls = el("div", "controls");
  controls.append(back, toggle, next);
  indicate();
  stage.append(meta, meter, rich("h2", q.ask));
  if (q.code) stage.append(python(q.code));
  stage.append(
    opts,
    controls,
    el(
      "p",
      "small instructions",
      at === 0
        ? "Pick one answer. Mark guesses as Unsure. You can change answers until you submit."
        : "Answers and explanations unlock after submission.",
    ),
  );
  focus();
}
function grid() {
  show("grid");
  const left = remaining();
  const total = items.length;
  const navigator = el("div", "index");
  const marked = state.flags.filter(Boolean).length;
  stage.append(
    el("h2", "", total - left + " of " + total + " answered"),
    el(
      "p",
      "muted",
      "Choose any number to revisit it. A dash means unanswered. Amber marks an unsure answer.",
    ),
  );
  const jump = (i) => {
    if (refresh()) return;
    returnToGrid = left === 0;
    question(i);
    save();
  };
  items.forEach((q, i) => {
    const a = state.picks[i],
      flag = state.flags[i];
    const tile = button(
      "",
      () => jump(i),
      flag ? "flag" : a !== null ? "picked" : "",
    );
    tile.setAttribute(
      "aria-label",
      "Question " +
        q.id +
        (a === null ? ", unanswered" : ", answer " + letters[a]) +
        (flag ? ", unsure" : ""),
    );
    tile.append(
      el("span", "", num(q.id)),
      el("span", "letter", (letters[a] || "–") + (flag ? " ?" : "")),
    );
    navigator.append(tile);
  });
  stage.append(
    navigator,
    el(
      "p",
      "small",
      marked +
        " marked unsure. " +
        (left
          ? "Complete the remaining questions to submit."
          : "Submitting locks this attempt and reveals your score."),
    ),
  );
  if (left) {
    stage.append(
      button(
        "Go to first unanswered",
        () => jump(state.picks.indexOf(null)),
        "primary",
      ),
    );
  } else {
    stage.append(
      button(
        "Submit all " + total + " answers",
        () => {
          if (refresh() || state.submitted || remaining() > 0) return;
          state.correct = grade(items, state).correct;
          state.submitted = day();
          save();
          results();
        },
        "primary",
      ),
    );
  }
  focus();
}
function copyButton() {
  const b = button(
    "Copy results for chat",
    async () => {
      const text = report(items, state);
      try {
        await navigator.clipboard.writeText(text);
        b.textContent = "Copied · paste into chat";
      } catch {
        let area = document.getElementById("copyarea");
        if (!area) {
          area = el("textarea");
          area.id = "copyarea";
          area.readOnly = true;
          area.setAttribute("aria-label", "Results to copy");
          b.after(area);
        }
        area.value = text;
        area.focus();
        area.select();
        area.setSelectionRange(0, text.length);
        b.textContent = "Select and copy the text below";
      }
    },
    "primary",
  );
  return b;
}
function reviewItem(q, i) {
  const correct = state.picks[i] === q.key;
  const section = el("details"),
    body = el("div", "review-content");
  section.append(
    el(
      "summary",
      correct ? "positive" : "warn",
      num(i + 1) +
        " · " +
        q.skill +
        " · " +
        (correct ? "Correct" : "Missed") +
        (state.flags[i] ? " · Unsure" : ""),
    ),
  );
  body.append(rich("p", q.ask));
  if (q.code) body.append(python(q.code));
  function pick(n, label, cls) {
    const row = el("div", "pick");
    row.append(
      el("span", cls, label + " " + letters[n]),
      el("span", "", q.options[n]),
    );
    body.append(row);
  }
  pick(state.picks[i], "You chose", correct ? "positive" : "warn");
  if (!correct) pick(q.key, "Answer", "positive");
  body.append(rich("p", q.why));
  section.append(body);
  return section;
}
function results() {
  show("results");
  const { correct, misses, unsure, groups } = grade(items, state);
  const box = el("div", "totals");
  const result = el("div", "row");
  result.append(
    el("strong", "positive", correct + " / " + items.length),
    el("b", "", Math.round((100 * correct) / items.length) + "%"),
  );
  box.append(
    el("h2", "", "Your first submission"),
    result,
    el(
      "p",
      "",
      misses.length +
        " missed · " +
        unsure.length +
        " marked unsure" +
        (unsure.length
          ? " (" +
            unsure.filter((id) => !misses.includes(id)).length +
            " correct)"
          : ""),
    ),
  );
  const breakdown = el("div", "breakdown");
  const topics = el("div", "breakdown");
  for (const [name, g] of groups) {
    const row = el("div", "row");
    row.append(el("span", "", name), el("b", "", g.right + " / " + g.n));
    (name === "Terminology" || name === "Code output"
      ? breakdown
      : topics
    ).append(row);
  }
  stage.append(
    box,
    breakdown,
    copyButton(),
    el(
      "p",
      "small",
      "Paste your results into chat to plan Day 2. Your answers stay in this browser until you share them.",
    ),
    el("h3", "", "By topic"),
    topics,
    el("h3", "", "Answer review"),
  );
  const filters = el("div", "mode"),
    list = el("div", "answer-list");
  const modes = [
    ["All 30", () => true],
    ["Missed", (i) => misses.includes(i + 1)],
    ["Unsure", (i) => state.flags[i]],
  ];
  function filter(n) {
    [...filters.children].forEach((b, i) =>
      b.setAttribute("aria-pressed", String(i === n)),
    );
    list.replaceChildren();
    items.forEach((q, i) => {
      if (modes[n][1](i)) list.append(reviewItem(q, i));
    });
    if (!list.childElementCount)
      list.append(
        el(
          "p",
          "muted",
          n === 1 ? "No missed questions." : "No questions marked unsure.",
        ),
      );
  }
  modes.forEach(([name], n) => filters.append(button(name, () => filter(n))));
  stage.append(
    filters,
    el(
      "p",
      "small",
      "Open a question to see the code, your answer and the reasoning.",
    ),
    list,
  );
  filter(misses.length ? 1 : unsure.length ? 2 : 0);
  focus();
}
async function openTest() {
  const response = await fetch("./questions.json", {
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw Error();
  items = await response.json();
  if (items.length !== 30) throw Error();
  restore();
  review.addEventListener("click", () => {
    if (refresh()) return;
    if (view === "grid") {
      returnToGrid = false;
      question(state.at);
    } else if (view === "test") grid();
  });
  window.addEventListener("storage", (e) => {
    if (e.key === key) refresh();
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) refresh();
  });
  question(state.at);
}
openTest().catch(() => {
  stage.replaceChildren(
    el("h2", "", "Could not open the final."),
    el("p", "muted", "Check your connection and try again."),
    button("Try again", () => location.reload(), "primary"),
  );
});
