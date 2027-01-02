import {
  key,
  day,
  letters,
  blank,
  upgrade,
  valid,
  grade,
  report,
  levels,
  submit,
  rating,
  snapshot,
  startingPoint,
  followUp,
} from "./grading.js?v=2";
import { PRIOR, STORE, terms } from "../dispatch/engine.js";
const stage = document.querySelector("#stage"),
  review = document.querySelector("#review"),
  warning = document.querySelector("#warning");
let items,
  state,
  saved,
  local = true,
  view;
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
    state = saved ? upgrade(items, JSON.parse(saved)) : blank(items);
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
  window.studyView?.("final-" + name, state.at + 1);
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
const remaining = () => state.checked.filter((x) => !x).length;
function priorWork() {
  function read(name) {
    try {
      return JSON.parse(localStorage.getItem(name));
    } catch {
      return null;
    }
  }
  return snapshot(read(PRIOR), read(STORE));
}
function center(node) {
  node.tabIndex = -1;
  node.focus({ preventScroll: true });
  node.scrollIntoView?.({ block: "nearest" });
}
function choiceList(q, choose, picked, locked) {
  const opts = el("div", "choices " + (q.kind || "output"));
  opts.setAttribute("role", "group");
  opts.setAttribute("aria-label", "Choose one answer");
  q.options.forEach((value, i) => {
    const b = button(
      "",
      () => {
        if (locked || !b.isConnected || refresh()) return;
        choose(i);
        for (const [j, other] of [...opts.children].entries())
          other.setAttribute("aria-pressed", String(i === j));
      },
      "choice",
    );
    b.setAttribute("aria-pressed", String(i === picked));
    b.append(el("span", "letter", letters[i]), el("span", "", value));
    if (locked) {
      b.disabled = true;
      if (i === q.key) b.classList.add("good");
      else if (i === picked) b.classList.add("wrong");
    }
    opts.append(b);
  });
  return opts;
}
function followPanel(q, card, inReview) {
  const i = q.id - 1,
    example = q.check,
    record = state.follow[i];
  const panel = el("details", "extra"),
    label = el(
      "summary",
      "",
      record ? "Review the follow-up" : "Try a new example · optional",
    );
  const content = el("div", "recheck");
  panel.append(label, content);
  const picked = record?.choice;
  let draft = picked;
  const confirm = button(
    "Check follow-up",
    () => {
      if (
        !confirm.isConnected ||
        refresh() ||
        !followUp(items, state, i, draft, day())
      )
        return;
      save();
      window.studyEvent?.({
        kind: "follow",
        item: i + 1,
        attempt: 1,
        choice: draft,
      });
      const updated = feedback(q, inReview);
      card.replaceWith(updated);
      updated.querySelector(".extra").open = true;
      const summary = updated
        .closest(".answer-list details")
        ?.querySelector("summary");
      if (summary && !summary.textContent.endsWith("Rechecked"))
        summary.textContent += " · Rechecked";
      updateFollowSummary();
      const copy = document.querySelector("#copyarea");
      if (copy) copy.value = report(items, state);
      const copyBtn = document.querySelector(".copy-btn");
      if (copyBtn) copyBtn.textContent = "Copy updated results";
      center(updated.querySelector(".follow-result"));
    },
    "primary",
  );
  confirm.disabled = true;
  content.append(
    el("p", "", "What does this print?"),
    python(example.code),
    choiceList(
      example,
      (v) => {
        draft = v;
        confirm.disabled = false;
      },
      picked,
      !!record,
    ),
  );
  if (record) {
    const ok = picked === example.key;
    const result = el("div", "follow-result");
    result.append(
      el(
        "h3",
        ok ? "positive" : "warn",
        ok
          ? "Correct on the new example"
          : "Review this step · answer " + letters[example.key],
      ),
      rich("p", example.why),
      el("p", "small", "Practice only. Your first answer is unchanged."),
    );
    content.append(result);
  } else {
    content.append(
      confirm,
      el("p", "small", "This practice question does not change your score."),
    );
  }
  return panel;
}
function feedback(q, inReview = false) {
  const i = q.id - 1,
    r = rating(q, state),
    picked = state.picks[i];
  const card = el("div", "coaching" + (r.right ? "" : " missed"));
  const top = el("div", "row");
  top.append(
    el(
      "h3",
      r.right ? "positive" : "warn",
      r.right
        ? "Correct · " + letters[picked]
        : "Missed · " + letters[picked] + " chosen",
    ),
    el(
      "span",
      "tag",
      "DAY 1 · LEVEL " + q.level + " · " + levels[q.level].toUpperCase(),
    ),
  );
  const line = el("p", "skill");
  line.append(el("strong", "", q.skill), " · " + r.message);
  card.append(top, line);
  function showPick(n, label, cls) {
    const row = el("div", "pick");
    row.append(
      el("span", cls, label + " " + letters[n]),
      el("span", "", q.options[n]),
    );
    card.append(row);
  }
  if (inReview) showPick(picked, "You chose", r.right ? "positive" : "warn");
  if (!r.right) {
    card.append(rich("p", q.miss[picked]));
    showPick(q.key, "Answer", "positive");
    const explanation = el("div", "translate");
    explanation.append(
      el("h4", "", "On shift"),
      rich("p", q.clinical),
      el("h4", "", "In Python"),
      rich("p", q.bridge),
    );
    card.append(explanation);
    const steps = el("details", "walkthrough");
    steps.append(el("summary", "", "See the full reasoning"), rich("p", q.why));
    card.append(steps);
  } else {
    card.append(rich("p", q.why));
  }
  const link = el("div", "progression");
  link.append(
    el("span", "small", "Day 1 progression"),
    el("p", "", q.start + " → " + q.goal),
  );
  const prior = state.prior?.[q.related];
  if (prior) {
    const line =
      prior.source +
      " · " +
      terms[q.related] +
      " · first try " +
      (prior.ok ? "correct" : "missed") +
      (prior.hint ? " with a hint" : "");
    link.append(el("p", "small", line));
  }
  card.append(link);
  if (inReview || !r.right || r.unsure || state.follow[i])
    card.append(followPanel(q, card, inReview));
  return card;
}
function question(at, justGraded = false) {
  state.at = at;
  show("test");
  const q = items[at],
    checked = state.checked[at];
  const meta = el("div", "row");
  meta.append(
    el("span", "counter", "QUESTION " + num(q.id) + " / " + items.length),
    el("span", "type", q.kind === "output" ? "PREDICT OUTPUT" : "TERMINOLOGY"),
  );
  const meter = el("div", "steps");
  meter.setAttribute("aria-hidden", "true");
  function indicate() {
    meter.replaceChildren(
      ...items.map((item, i) => {
        const part = el(
          "i",
          state.checked[i]
            ? state.picks[i] === item.key
              ? "done"
              : "flag"
            : state.picks[i] !== null
              ? "draft"
              : "",
        );
        if (i === at) part.classList.add("now");
        return part;
      }),
    );
  }
  const send = button(
    "Submit answer",
    () => {
      if (
        !send.isConnected ||
        refresh() ||
        !submit(items, state, at, day(), state.prior ?? priorWork())
      )
        return;
      save();
      window.studyEvent?.({
        kind: "final",
        item: at + 1,
        attempt: 1,
        choice: state.picks[at],
        unsure: state.flags[at],
      });
      question(at, true);
    },
    "primary submit",
  );
  const opts = choiceList(
    q,
    (i) => {
      state.picks[at] = i;
      state.dates[at] = day();
      save();
      send.disabled = false;
      indicate();
    },
    state.picks[at],
    checked,
  );
  indicate();
  stage.append(meta, meter, rich("h2", q.ask));
  if (q.code) stage.append(python(q.code));
  stage.append(opts);
  const back = button(
    "← Back",
    () => {
      if (refresh() || at === 0) return;
      question(at - 1);
      save();
    },
    "ghost",
  );
  back.disabled = at === 0;
  if (checked) {
    const next = button(
      remaining() ? "Next question →" : "See results",
      () => {
        if (refresh()) return;
        if (!remaining()) return results();
        const index = state.checked.findIndex((b, i) => i > at && !b);
        question(index < 0 ? state.checked.indexOf(false) : index);
        save();
      },
      "primary advance",
    );
    const controls = el("div", "after");
    controls.append(back, next);
    const card = feedback(q);
    stage.append(card, controls);
    if (justGraded) {
      center(card.querySelector("h3"));
      if (controls.getBoundingClientRect().bottom > window.innerHeight)
        card.scrollIntoView?.({ block: "start" });
    } else focus();
  } else {
    const toggle = el("label", "flagger"),
      box = el("input");
    box.type = "checkbox";
    box.checked = state.flags[at];
    box.addEventListener("change", () => {
      if (refresh() || state.checked[at]) return;
      window.studyView?.("flag", at + 1);
      state.flags[at] = box.checked;
      save();
    });
    toggle.append(box, "Unsure");
    send.disabled = state.picks[at] === null;
    const controls = el("div", "controls");
    controls.append(back, toggle, send);
    stage.append(
      controls,
      el(
        "p",
        "small instructions",
        "Submit locks this answer and shows feedback. Mark guesses as Unsure.",
      ),
    );
    focus();
  }
}
function grid() {
  show("grid");
  const left = remaining(),
    total = items.length;
  stage.append(
    el("h2", "", total - left + " of " + total + " submitted"),
    el(
      "p",
      "muted",
      "Choose a number to review feedback or finish a draft. A dash means no choice yet.",
    ),
  );
  const nav = el("div", "index");
  const jump = (i) => {
    if (!refresh()) {
      question(i);
      save();
    }
  };
  items.forEach((q, i) => {
    const p = state.picks[i],
      r = rating(q, state);
    const status = r
      ? r.right
        ? "correct"
        : "missed"
      : p !== null
        ? "draft"
        : "unanswered";
    const tile = button(
      "",
      () => jump(i),
      r ? (r.right ? "hit" : "flag") : p !== null ? "picked" : "",
    );
    tile.setAttribute(
      "aria-label",
      "Question " + q.id + ", " + status + (state.flags[i] ? ", unsure" : ""),
    );
    tile.append(
      el("span", "", num(q.id)),
      el(
        "span",
        "letter",
        (letters[p] || "–") +
          (r ? (r.right ? " ✓" : " ×") : p !== null ? " …" : "") +
          (state.flags[i] ? "?" : ""),
      ),
    );
    nav.append(tile);
  });
  const right = items.filter(
    (q, i) => state.checked[i] && state.picks[i] === q.key,
  ).length;
  stage.append(
    nav,
    el(
      "p",
      "small",
      right +
        " correct · " +
        (total - left - right) +
        " missed · " +
        state.flags.filter(Boolean).length +
        " unsure",
    ),
    left
      ? button(
          "Go to first unsubmitted",
          () => jump(state.checked.indexOf(false)),
          "primary",
        )
      : button("See results", results, "primary"),
  );
  focus();
}
function copyButton() {
  const b = button(
    "Copy results",
    async () => {
      const text = report(items, state);
      try {
        await navigator.clipboard.writeText(text);
        b.textContent = "Results copied";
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
    "primary copy-btn",
  );
  return b;
}
function reviewItem(q, i) {
  const r = rating(q, state);
  const section = el("details"),
    body = el("div", "review-content");
  const label = el("summary", r.right ? "positive" : "warn");
  const title = () =>
    (label.textContent =
      num(q.id) +
      " · " +
      q.skill +
      " · " +
      (r.right ? "Correct" : "Missed") +
      (r.unsure ? " · Unsure" : "") +
      (state.follow[i] ? " · Rechecked" : ""));
  title();
  section.append(label);
  body.append(rich("p", q.ask));
  if (q.code) body.append(python(q.code));
  const card = feedback(q, true);
  body.append(card);
  section.append(body);
  return section;
}
function updateFollowSummary() {
  const field = document.getElementById("followSummary");
  if (!field) return;
  const { followRight, followMiss } = grade(items, state);
  const n = followRight.length + followMiss.length;
  field.textContent = n
    ? "Practice after feedback · " +
      followRight.length +
      " of " +
      n +
      " correct. Your first score stays separate."
    : "Try an optional new example under any answer. It won’t change your score.";
}
function results() {
  show("results");
  const { correct, misses, unsure, groups, byLevel } = grade(items, state);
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
  const ladder = el("div", "breakdown");
  levels.slice(1).forEach((name, i) => {
    const row = el("div", "row"),
      mark = byLevel[i + 1];
    row.append(
      el("span", "", "Level " + (i + 1) + " · " + name),
      el("b", "", mark.right + " / " + mark.n),
    );
    ladder.append(row);
  });
  const post = el("p", "small");
  post.id = "followSummary";
  stage.append(
    box,
    breakdown,
    copyButton(),
    el(
      "p",
      "small",
      "Owner research sync is automatic. Copying your results is optional.",
    ),
    el("h3", "", "Day 1 skill levels"),
    ladder,
    el("p", "", startingPoint(items, state)),
    el(
      "p",
      "small",
      "First answers only. Level 1 identifies terms, Level 2 applies a rule, and Level 3 combines steps. Each level has ten questions.",
    ),
    post,
    el("h3", "", "By topic"),
    topics,
    el("h3", "", "Answer review"),
  );
  updateFollowSummary();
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
  const response = await fetch("./questions.json?v=2", {
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw Error();
  items = await response.json();
  if (items.length !== 30 || items.some((q) => !q.check || !q.miss))
    throw Error();
  restore();
  review.addEventListener("click", () => {
    if (refresh()) return;
    if (view === "grid") {
      question(state.at);
    } else if (view === "test") grid();
  });
  window.addEventListener("storage", (e) => {
    if (e.key === key) refresh();
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) refresh();
  });
  if (state.submitted) results();
  else question(state.at);
}
openTest().catch(() => {
  stage.replaceChildren(
    el("h2", "", "Could not open the final."),
    el("p", "muted", "Check your connection and try again."),
    button("Try again", () => location.reload(), "primary"),
  );
});
