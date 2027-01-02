"use strict";
(() => {
  const find = (s) => document.querySelector(s);
  const screen = find("#screen");
  const num = (n) => String(n).padStart(2, "0");
  const letters = "ABCD";
  const formatDay = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Chicago",
  });
  const stamp = () => formatDay.format(new Date());
  const one = (tag, cls, value) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (value != null) e.textContent = value;
    return e;
  };
  function button(label, fn, cls = "") {
    const b = one("button", cls, label);
    b.type = "button";
    b.addEventListener("click", fn);
    return b;
  }
  function heading(s) {
    const h = one("h2", "", s);
    h.tabIndex = -1;
    return h;
  }
  function code(text, line) {
    const e = one("pre");
    e.setAttribute("aria-label", "Python code");
    const pattern =
      /("[^"]*"|'[^']*'|\b(?:if|elif|else|int|print|and|or|True|False)\b|\b\d+(?:\.\d+)?\b)/g;
    text.split("\n").forEach((s, i) => {
      const row = one("span", line === i + 1 ? "highlight" : "");
      for (const [part, v] of s.split(pattern).entries()) {
        if (part % 2 === 0) row.append(v);
        else
          row.append(
            one(
              "span",
              /^["']/.test(v) ? "str" : /^\d/.test(v) ? "num" : "key",
              v,
            ),
          );
      }
      if (i) e.append("\n");
      e.append(row);
    });
    return e;
  }
  const request = async (path, plain = false) => {
    const r = await fetch("./" + path, {
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) throw new Error("Could not load " + path);
    return plain ? r.text() : r.json();
  };
  let calendar,
    day,
    bank,
    lesson,
    trace,
    state,
    key,
    view,
    selected,
    inMemory = false;
  let activeLoad = 0;
  let game;
  const ctx = () => ({screen, state, one, heading, code, button, save, go, study, coach, stamp});
  function coach(index) {
    if (day !== 2) return;
    const entry = { index, entry: crypto.randomUUID(), date: stamp(), time: Date.now() };
    (state.coach ??= []).push(entry);
    save();
    study("view", undefined, undefined, {page:"feedback", index, entry:entry.entry});
  }
  const pendingPair = () => trace.pairs?.some(p => !state.pairs?.[p.id]?.done);
  function shiftView() {
    if (!state.started && !state.shift && !Object.values(state.pairs || {}).some(p=>p.first || p.draft))
      return game.start(ctx());
    if (!pairView()) game.play(ctx());
  }
  const memory = new Map();
  function storageError() {
    inMemory = true;
    find("#storage").textContent =
      "Storage unavailable. Copy your results before leaving.";
  }
  function save() {
    memory.set(key, state);
    if (!inMemory) {
      try {
        localStorage.setItem(key, JSON.stringify(state));
      } catch {
        storageError();
      }
    }
  }
  function read(k) {
    if (memory.has(k)) return memory.get(k);
    try {
      return JSON.parse(localStorage.getItem(k) || "null");
    } catch {
      storageError();
      return null;
    }
  }
  const all = () => bank.map((q, i) => i);
  const freshRun = (ids, label) => ({
    ids,
    label,
    at: 0,
    checked: false,
    hint: false,
  });
  const current = () => state.run.ids[state.run.at];
  const first = (i) => state.answers[i][0];
  const right = (i, a) => a?.choice === bank[i].answer;
  const missed = () => all().filter((i) => first(i) && !right(i, first(i)));
  const count = () => all().filter((i) => first(i)).length;
  const finalKey = "stackuversity.final.2027-01-01.v1";
  function finalLink() {
    const exam = read(finalKey);
    const n = Array.isArray(exam?.checked)
      ? exam.checked.filter(Boolean).length
      : 0;
    const hasDraft =
      Array.isArray(exam?.picks) && exam.picks.some((v) => v != null);
    const label = exam?.submitted
      ? "Day 1 final · " + exam.correct + "/30 · Review →"
      : n || hasDraft
        ? "Resume final · " + n + "/30 submitted →"
        : "Day 1 final · 30 questions →";
    const link = one("a", "final-link", label);
    link.href = "./final/index.html";
    return link;
  }
  const keyFor = (d) =>
    "stackuversity.practice30." + d.date + ".v" + d.revision;
  async function openDay(n, section) {
    const token = ++activeLoad;
    const d = calendar.days[n - 1];
    if (!d || d.status !== "ready") return;
    const dir = "days/" + num(n) + "/";
    screen.replaceChildren(one("p", "muted", "Opening day " + n + "…"));
    const data = await Promise.all([
      request(dir + "quiz.json"),
      request(dir + "lesson.md", true),
      request(dir + "trace.json"),
      n === 2 ? import("./days/02/shift.mjs") : null,
    ]);
    if (token !== activeLoad) return;
    [bank, lesson, trace, game] = data;
    day = n;
    key = keyFor(d);
    state = read(key) || {
      answers: bank.map(() => []),
      run: freshRun(all(), "First pass"),
      trace: [],
      traceAt: 0,
      traceChecked: false,
      draft: "",
    };
    find("#eyebrow").textContent = "DAY " + num(n) + " / 30  ·  JAN " + n;
    find("#title").textContent = d.title;
    find(".banner .final-link")?.remove();
    if (n === 1) find(".banner").append(finalLink());
    document.title = d.title + " · StackUversity";
    find("#calendar").textContent = "Day " + n + " of 30";
    document.body.classList.toggle("day-two", n === 2);
    find("nav .play-link").hidden = n === 2;
    find('nav [data-view="shift"]').hidden = n !== 2;
    if (n !== 2 && section === "shift") section = "quiz";
    go(section || (n === 2 ? state.lastView || "shift" : "quiz"), false);
  }
  function failure() {
    screen.replaceChildren(
      heading("This lesson could not load."),
      one(
        "p",
        "muted",
        "Check your connection and try again. Saved answers stay on this device.",
      ),
      button("Try again", () => location.reload(), "primary"),
    );
  }
  function study(kind, item, attempt, data) {
    window.studyEvent?.({
      kind,
      item,
      attempt,
      ...data,
      lesson: day,
      revision: calendar.days[day - 1].revision,
    });
  }
  function visit(page, index = 0) {
    window.studyView?.(page, index, day, calendar.days[day - 1].revision);
  }
  function go(section, focus = true) {
    if (day === 2 && section === "quiz" && pendingPair()) section = "shift";
    if (day === 2 && ["shift","quiz","trace"].includes(section)) {
      state.lastView = section;
      save();
    }
    visit(
      section === "shift" ? "start" : section,
      section === "trace"
        ? state.traceAt + 1
        : section === "quiz"
          ? (current() ?? -1) + 1
          : 0,
    );
    view = section;
    find('nav [data-view="quiz"]').disabled = day === 2 && !!pendingPair();
    if (trace.pairs && (view === "lesson" || view === "trace")) {
      state.pairs ??= {};
      for (const p of trace.pairs) {
        const rec = (state.pairs[p.id] ??= {});
        if (!rec.done) rec.preview = true;
      }
      save();
    }
    selected = undefined;
    for (const b of document.querySelectorAll("nav button"))
      b.setAttribute("aria-pressed", String(b.dataset.view === view));
    screen.replaceChildren();
    ({
      shift: shiftView,
      quiz: quizView,
      lesson: lessonView,
      trace: traceView,
      record: recordView,
    })[view]();
    if (focus) {
      screen.querySelector("h2")?.focus({ preventScroll: true });
      if (find("nav").getBoundingClientRect().top < 0)
        find("nav").scrollIntoView({ block: "start" });
    }
  }
  function feedback(el) {
    el.setAttribute("role", "status");
    screen.append(el);
    if (el.getBoundingClientRect().bottom > window.innerHeight - 70)
      el.scrollIntoView({ block: "center" });
  }
  // A pair is one prediction task. Never expose either key while collecting it.
  function pairResults(pair, record) {
    const tile = one("div", "summary");
    tile.append(one("h3", "", pair.title));
    for (const [i, c] of pair.cases.entries()) {
      const original = record.first.values[i];
      const coached = record.retry?.values[i];
      if (day === 2) {
        const example=one("details");
        example.append(one("summary","","Run "+letters[i]+" · Review code"),code(c.code));
        tile.append(example);
      } else tile.append(one("strong", "", "Run " + letters[i]), code(c.code));
      for (const [j, expected] of c.answer.entries()) {
        const value = original[j],
          ok = value === expected;
        const later =
          coached && coached[j] !== null
            ? " With count supplied: " +
              coached[j] +
              (coached[j] === expected ? " ✓" : " ✗") +
              "."
            : "";
        tile.append(
          one(
            "p",
            ok ? "positive" : "warn",
            pair.fields[j] +
              " · " +
              value +
              (ok ? " ✓" : " → " + expected) +
              "." +
              later +
              " " +
              c.why[j],
          ),
        );
      }
    }
    return tile;
  }
  function pairView() {
    const pairs = trace.pairs;
    const records = (state.pairs ??= {});
    const index = pairs.findIndex((p) => !records[p.id]?.done);
    if (index < 0) return false;
    const pair = pairs[index],
      rec = (records[pair.id] ??= {});
    if (!rec.first) visit("prediction", index);
    const needsCount = (i) =>
      pair.supplyCount && rec.first.values[i][0] !== pair.cases[i].answer[0];
    const retry =
      rec.first && !rec.retry && pair.cases.some((_, i) => needsCount(i));
    screen.append(
      one(
        "p",
        "meta",
        "Prediction " +
          (index + 1) +
          " of " +
          pairs.length +
          (day === 2 ? " · No timer" : " · Before multiple choice"),
      ),
      heading(pair.title),
    );
    if (rec.first && !retry) {
      coach(101 + index);
      if(day === 2) {
        const misses=pair.cases.flatMap((c,i)=>c.answer.flatMap((v,j)=>
          rec.first.values[i][j]===v ? [] : ["Run "+letters[i]+" · "+pair.fields[j]+" · "+c.why[j]]));
        const first=one("div","note"+(misses.length?" missed":""));
        first.append(one("h3","",misses.length ? "First difference" : "Both runs matched"),
          one("p","",misses[0] || (index===0 ? "You tracked the updated count, the split and the final decision." : "You followed the result into the correct field in both runs.")));
        screen.append(first);
      }
      screen.append(
        pairResults(pair, rec),
        button(
          index + 1 === pairs.length
            ? (day === 2 ? "Open the intake desk" : "Start multiple choice →")
            : "Next prediction",
          () => {
            rec.done = true;
            save();
            go(day === 2 ? "shift" : "quiz");
          },
          "primary",
        ),
      );
      if (day===2) {
        const advance = screen.lastElementChild;
        screen.insertBefore(advance,advance.previousElementSibling);
      }
      return true;
    }
    const form = one("form", "trace");
    if (retry && day === 2) coach(110 + Number(needsCount(0)) + 2*Number(needsCount(1)));
    form.append(
      one(
        "p",
        "muted",
        retry
          ? "Your first predictions are saved. Use the supplied count in each run below. Predict only the last three printed lines again. This guided check is separate."
          : pair.prompt,
      ),
    );
    const values = (rec.draft ??= pair.cases.map((c) =>
      c.answer.map(() => null),
    ));
    const steps = [];
    for (const [i, c] of pair.cases.entries()) {
      if (retry && !needsCount(i)) continue;
      const name = "Run " + letters[i];
      const group=one("div","prediction-step");
      steps.push(group);
      form.append(group);
      group.append(
        one("h3", "", name),
        code(
          retry
            ? "packets = " +
                c.answer[0] +
                "\n" +
                c.code.split("\n").slice(2).join("\n")
            : c.code,
        ),
      );
      const grid = one("div", "pair-fields");
      for (const [j, label] of pair.fields.entries()) {
        if (retry && !j) continue;
        const wrap = one("label", "", label),
          choice = pair.probe?.id === 21 && pair.probe.choiceCase === i,
          field = one(choice ? "select" : "input");
        if (choice) {
          for (const v of ["", ...pair.probe.options, "?"]) {
            const option = one("option", "", v || "Choose one");
            option.value = v;
            field.append(option);
          }
        }
        field.setAttribute("aria-label", name + " · " + label);
        field.setAttribute("autocapitalize", "off");
        field.setAttribute("autocorrect", "off");
        field.autocomplete = "off";
        field.spellcheck = false;
        field.required = true;
        field.maxLength = 16;
        field.pattern = "[A-Za-z0-9_?]+|-?[0-9]+(?:[.][0-9]+)?";
        field.title =
          "Enter one value without spaces or quotes, or ? if unsure.";
        field.value = values[i][j] ?? "";
        field.addEventListener("focus",()=>setTimeout(()=>{
          if(document.activeElement===field) field.scrollIntoView({block:"center"});
        },270));
        field.addEventListener(choice ? "change" : "input", () => {
          values[i][j] = field.value;
          save();
        });
        wrap.append(field);
        grid.append(wrap);
      }
      group.append(grid);
    }
    const review = one("div","prediction-step");
    if (!retry) {
      const help = one("select");
      help.required = true;
      for (const [value, label] of [
        ["", "Choose one"],
        ["solo", "On my own"],
        ["help", "With help or a preview"],
      ]) {
        const option = one("option", "", label);
        option.value = value;
        help.append(option);
      }
      help.value = rec.help || "";
      help.addEventListener("change", () => {
        rec.help = help.value;
        save();
      });
      const wrap = one("label", "", "How did you predict these outputs?");
      wrap.append(help);
      review.append(wrap);
      for (const [name, question, options] of [
        [
          "fresh",
          "Have you seen these exact runs before? (optional)",
          [
            ["new", "Both are new to me"],
            ["seen", "I have seen at least one"],
          ],
        ],
        [
          "confidence",
          "Chance that both runs are completely correct? (optional)",
          [0, 25, 50, 75, 100].map((v) => [String(v), v + "%"]),
        ],
      ]) {
        const label = one("label", "", question);
        const select = one("select");
        select.className = name;
        for (const [value, text] of [["", "Skip"], ...options]) {
          const option = one("option", "", text);
          option.value = value;
          select.append(option);
        }
        select.value = rec[name] || "";
        select.addEventListener("change", () => {
          rec[name] = select.value;
          save();
        });
        label.append(select);
        review.append(label);
      }
    }
    const submit = one(
      "button",
      "primary",
      retry ? "Check guided split" : "Check both runs",
    );
    submit.type = "submit";
    form.append(review);
    review.append(submit);
    if (day === 2 && steps.length > 1) {
      const page = Math.min(rec.page || 0,steps.length-1);
      const nextRun = button("Keep Run A and open B",()=>{
        for (const field of steps[0].querySelectorAll("input,select")) {
          if (!field.reportValidity()) return;
        }
        rec.page=1;save();go("shift");
      },"primary");
      steps[0].append(nextRun);
      const back = button("Edit Run A",()=>{rec.page=0;save();go("shift");},"ghost");
      steps[1].append(back);
      steps[0].hidden = page !== 0;
      steps[1].hidden = review.hidden = page !== 1;
      if(page === 1) {
        const recap=one("p","small","Your Run A · "+values[0].join("  /  "));
        steps[1].prepend(recap);
      }
      form.addEventListener("keydown",e=>{
        if(e.key==="Enter" && e.target.tagName==="INPUT") {
          e.preventDefault();
          const fields=[...steps[page].querySelectorAll("input,select")];
          const next=fields[fields.indexOf(e.target)+1];
          if(next) next.focus();
          else if(!page) nextRun.click();
          else review.querySelector("select,button")?.focus();
        }
      });
    }
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!screen.contains(form)) return;
      const item = {
        values,
        date: stamp(),
        support: retry ? "count supplied" : rec.help,
        ...(!retry && {
          fresh: rec.fresh || null,
          confidence: rec.confidence || null,
        }),
        preview: !!rec.preview,
      };
      study("pair", pair.id, retry ? 2 : 1, item);
      if (retry) rec.retry = item;
      else rec.first = item;
      delete rec.draft;
      delete rec.page;
      save();
      go("quiz");
    });
    screen.append(form);
    return true;
  }
  function pairReport() {
    const lines = [];
    for (const pair of trace.pairs || []) {
      const rec = state.pairs?.[pair.id];
      for (const part of ["first", "retry"]) {
        const r = rec?.[part];
        if (!r) continue;
        lines.push(
          pair.id +
            " " +
            part +
            " @" +
            r.date +
            " " +
            r.support +
            (part === "first"
              ? " · exposure " +
                (r.fresh || "unreported") +
                " · both correct confidence " +
                (r.confidence != null ? r.confidence + "%" : "unreported")
              : "") +
            (r.preview ? " (lesson or trace opened)" : "") +
            " [" +
            pair.fields.join(", ") +
            "] " +
            r.values
              .map(
                (row, i) =>
                  letters[i] + " " + row.map((v) => v ?? "–").join(", "),
              )
              .join(" / "),
        );
      }
    }
    return lines;
  }
  function quizView() {
    if (trace.pairs && pairView()) return;
    const r = state.run,
      i = current(),
      q = bank[i];
    if (!q) {
      recordView();
      return;
    }
    const meta = one("div", "row meta");
    meta.append(
      one("span", "", r.label + " · " + (r.at + 1) + " of " + r.ids.length),
      one("span", "", count() - missed().length + " correct on first try"),
    );
    const meter = one("div", "meter");
    meter.setAttribute("aria-hidden", "true");
    r.ids.forEach((id, j) => {
      const done = j < r.at || (j === r.at && r.checked);
      meter.append(
        one(
          "i",
          done
            ? right(id, state.answers[id].at(-1))
              ? "hit"
              : "miss"
            : j === r.at
              ? "current"
              : "",
        ),
      );
    });
    screen.append(meta, meter, heading(q.question));
    if (q.code) screen.append(code(q.code));
    const options = one("div", "choices");
    const pick = r.checked ? state.answers[i].at(-1).choice : selected;
    q.choices.forEach((c, j) => {
      const answer = button(
        "",
        () => {
          selected = j;
          for (const [k, option] of Array.from(options.children).entries())
            option.setAttribute("aria-pressed", String(k === j));
          check.disabled = false;
        },
        "choice",
      );
      answer.setAttribute("aria-pressed", String(j === pick));
      answer.append(one("span", "letter", letters[j]), one("span", "", c));
      if (r.checked) {
        answer.disabled = true;
        if (j === q.answer) answer.classList.add("good");
        else if (j === pick) answer.classList.add("wrong");
      }
      options.append(answer);
    });
    screen.append(options);
    const check = button(
      "Check answer",
      () => {
        if (r.checked || selected == null) return;
        state.answers[i].push({
          choice: selected,
          hint: r.hint,
          date: stamp(),
          ok: selected === q.answer,
          term: q.term,
        });
        study("quiz", i + 1, state.answers[i].length, {
          choice: selected,
          hint: r.hint,
        });
        r.checked = true;
        save();
        quizViewRefresh();
        coach(300 + 4*i + selected);
      },
      "primary",
    );
    if (r.checked) {
      const ok = pick === q.answer;
      const note = one("div", "note" + (ok ? "" : " missed"));
      note.append(
        one(
          "h3",
          "",
          (ok ? "Correct · " : "Answer · ") +
            letters[q.answer] +
            " · " +
            q.choices[q.answer],
        ),
        one("p", "", q.feedback[pick]),
      );
      if (!ok) note.append(one("p", "", q.feedback[q.answer]));
      const end = r.at === r.ids.length - 1;
      const next = button(
        end ? "See results" : "Next question →",
        () => {
          r.at++;
          r.checked = false;
          r.hint = false;
          save();
          go(end ? "record" : "quiz");
        },
        "primary",
      );
      note.append(next);
      feedback(note);
    } else {
      const actions = one("div", "actions");
      check.disabled = pick == null;
      if (!r.hint)
        actions.append(
          button(
            "Show hint",
            () => {
              visit("hint", i + 1);
              r.hint = true;
              save();
              quizViewRefresh();
              coach(201 + i);
            },
            "ghost",
          ),
        );
      if (r.hint) screen.append(one("p", "hint", q.hint));
      actions.append(check);
      screen.append(actions);
    }
  }
  function quizViewRefresh() {
    screen.replaceChildren();
    quizView();
  }
  function begin(ids, label) {
    state.run = freshRun(ids, label);
    save();
    go("quiz");
  }
  function traceView() {
    const s = trace.steps,
      at = state.traceAt,
      step = s[at];
    screen.append(heading(trace.title));
    if (!step) {
      const hits = state.trace.filter((t) => t.ok).length;
      screen.append(
        one(
          "p",
          "positive",
          hits + " of " + s.length + " steps correct on the first try.",
        ),
        code(trace.code),
      );
      for (const [i, t] of s.entries()) {
        const item = one("details");
        item.append(
          one(
            "summary",
            state.trace[i].ok ? "positive" : "warn",
            i + 1 + ". " + t.ask,
          ),
          one("p", "", "Expected " + t.answer),
          one("p", "", t.why),
        );
        screen.append(item);
      }
      screen.append(button("View my results", () => go("record"), "primary"));
      return;
    }
    screen.append(one("p", "small", trace.prompt), code(trace.code, step.line));
    const form = one("form", "trace");
    form.addEventListener("submit", (event) => event.preventDefault());
    const label = one(
      "label",
      "",
      "Step " + (at + 1) + " of " + s.length + " · " + step.ask,
    );
    const field = one("input");
    field.value = state.draft;
    field.autocomplete = "off";
    field.autocapitalize = "off";
    field.spellcheck = false;
    field.maxLength = 100;
    if (/^\d+$/.test(step.answer)) field.inputMode = "numeric";
    field.setAttribute("autocorrect", "off");
    field.disabled = state.traceChecked;
    label.append(field);
    form.append(label);
    screen.append(form);
    if (state.traceChecked) {
      const ok = state.trace[at].ok;
      const note = one("div", "note" + (ok ? "" : " missed"));
      note.append(
        one("h3", "", (ok ? "Correct · " : "Expected · ") + step.answer),
        one("p", "", step.why),
        button(
          at + 1 === s.length ? "Review trace" : "Next step →",
          () => {
            state.traceAt++;
            state.draft = "";
            state.traceChecked = false;
            save();
            go("trace", false);
            screen
              .querySelector("label, h2")
              ?.scrollIntoView({ block: "center" });
          },
          "primary",
        ),
      );
      feedback(note);
    } else {
      const check = button(
        "Check step",
        () => {
          if (state.traceChecked || !field.value.trim()) return;
          state.draft = field.value;
          study("trace", at + 1, 1, { value: field.value.trim() });
          state.trace.push({
            value: field.value.trim(),
            ok: field.value.trim() === step.answer,
            date: stamp(),
          });
          state.traceChecked = true;
          save();
          go("trace", false);
          coach(401 + at);
        },
        "primary",
      );
      check.disabled = !field.value.trim();
      field.addEventListener("input", () => {
        state.draft = field.value;
        check.disabled = !field.value.trim();
        save();
      });
      field.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          check.click();
        }
      });
      field.addEventListener("focus", () =>
        setTimeout(() => label.scrollIntoView({ block: "center" }), 260),
      );
      form.append(check);
    }
  }
  function report() {
    const labels = bank.map((q, i) => q.id);
    const completed = all().filter((i) => first(i));
    const today = stamp();
    const data = completed.map((i) => {
      const list = state.answers[i];
      return (
        labels[i] +
        " " +
        list
          .map((x) => letters[x.choice] + (x.hint ? "?" : "") + "@" + x.date)
          .join("/")
      );
    });
    const steps = state.trace.map(
      (t, i) => i + 1 + (t.ok ? "+" : "-") + "@" + t.date,
    );
    return [
      "StackUversity · Day " +
        num(day) +
        " · v" +
        calendar.days[day - 1].revision +
        " · " +
        today,
      "First answers: " +
        (count() - missed().length) +
        "/" +
        count() +
        " correct. " +
        bank.length +
        " questions total.",
      "Answers in order by item. ? means a hint. Dates are Central.",
      data.join(", ") || "Quiz pending.",
      ...pairReport(),
      "Trace steps (+ correct, - missed): " + (steps.join(", ") || "pending"),
      ...(day === 2 ? ["Trace inputs · "+state.trace.map(t=>t.value??"unknown").join(" / "),
        game.logText(state,bank,trace)] : []),
    ].join("\n");
  }
  function activity() {
    const byDate = new Map();
    function entry(date) {
      if (!byDate.has(date))
        byDate.set(date, {
          predictions: 0,
          calls: 0,
          guided: 0,
          attempts: 0,
          first: 0,
          hints: 0,
          right: 0,
          trace: 0,
          steps: 0,
          plays: 0,
          gamesCorrect: 0,
          gameFirst: 0,
          finalPicks: 0,
          followUps: 0,
          terms: new Set(),
        });
      return byDate.get(date);
    }
    for (const d of calendar.days) {
      if (d.status !== "ready") continue;
      const history = read(keyFor(d));
      if (!history) continue;
      for(const t of (history.shift?.tries || []).flat()) entry(t.date).calls++;
      for (const rec of Object.values(history.pairs || {})) {
        if (rec.first) entry(rec.first.date).predictions++;
        if (rec.retry) entry(rec.retry.date).guided++;
      }
      for (const records of history.answers) {
        records.forEach((rec, i) => {
          const item = entry(rec.date);
          item.attempts++;
          if (i === 0) {
            item.first++;
            if (rec.ok) item.right++;
          }
          if (rec.hint) item.hints++;
          if (!rec.ok || rec.hint) item.terms.add(rec.term);
        });
      }
      for (const rec of history.trace) {
        const item = entry(rec.date);
        item.steps++;
        if (rec.ok) item.trace++;
      }
    }
    const dispatch = read("stackuversity.dispatch.v1");
    if (Array.isArray(dispatch?.history)) {
      for (const shift of [...dispatch.history, dispatch.active]) {
        for (const call of shift?.records || []) {
          call.tries.forEach((attempt, i) => {
            const item = entry(attempt.day);
            item.plays++;
            if (i === 0) {
              item.gameFirst++;
              if (attempt.right) item.gamesCorrect++;
            }
          });
        }
      }
    }
    const exam = read(finalKey);
    if (Array.isArray(exam?.dates)) {
      exam.dates.forEach((date, i) => {
        if (date && (exam.submitted || exam.checked?.[i]))
          entry(date).finalPicks++;
      });
      if (Array.isArray(exam.follow))
        for (const record of exam.follow)
          if (record?.date) entry(record.date).followUps++;
      if (exam.submitted) entry(exam.submitted).finalScore = exam.correct;
    }
    return [...byDate.entries()].sort(([a], [b]) => b.localeCompare(a));
  }
  function recordView() {
    const n = count(),
      wrong = missed(),
      tried = all().filter((i) => first(i));
    const hints = tried.filter((i) => first(i).hint);
    const retry = tried.filter((i) => !right(i, state.answers[i].at(-1)));
    const completed = n === bank.length,
      history = activity(),
      total = history.length;
    screen.append(
      heading(completed ? "First pass complete" : "Your progress"),
      one(
        "p",
        "muted",
        n +
          " of " +
          bank.length +
          " questions checked. " +
          total +
          " study " +
          (total === 1 ? "day" : "days") +
          " recorded in this browser.",
      ),
    );
    const stats = one("div", "stats");
    for (const [v, k] of [
      [n - wrong.length, "First try"],
      [wrong.length, "Missed"],
      [hints.length, "Used hint"],
    ]) {
      const box = one("div");
      box.append(one("strong", "", v), one("span", "small", k));
      stats.append(box);
    }
    screen.append(stats);
    if(day === 2) game.summary(ctx());
    if (day === 1) {
      screen.append(finalLink());
      const gameLink = one("a", "positive", "Play Night Shift →");
      gameLink.href = "./dispatch/index.html";
      const tile = one("div", "summary");
      tile.append(
        gameLink,
        one(
          "p",
          "small",
          "Bring a convoy home in four Python missions. The game uses your Day 1 answers to choose extra calls.",
        ),
      );
      screen.append(tile);
    }
    const pending = current() != null;
    if (pending)
      screen.append(
        button(n ? "Resume quiz" : "Start quiz", () => go("quiz"), "primary"),
      );
    const summary = one("div", "summary");
    summary.append(one("h3", "", "What to practice"));
    const needs = Array.from(
      new Set([
        ...retry,
        ...hints.filter((i) => state.answers[i].length === 1),
      ]),
    );
    const list = (ids) => ids.map((i) => bank[i].term).join(", ");
    if (!n)
      summary.append(
        one(
          "p",
          "",
          trace.pairs
            ? (day === 2 ? "Start with both predictions in Shift. Quiz opens after you have reviewed the second pair. Trace offers guided practice." : "Use Quiz to finish the paired predictions and multiple choice. Use Trace for guided practice.")
            : "Start with the terminology quiz. Then predict what a short program prints.",
        ),
      );
    else if (needs.length)
      summary.append(one("p", "", "Revisit " + list(needs) + "."));
    else
      summary.append(
        one(
          "p",
          "",
          completed
            ? "Try the trace to see whether you can apply these terms."
            : "Keep going. You have answered the questions so far without an outstanding miss.",
        ),
      );
    const corrected = wrong.filter((i) => right(i, state.answers[i].at(-1)));
    if (corrected.length)
      summary.append(
        one("p", "", "Corrected on retry: " + list(corrected) + "."),
      );
    summary.append(
      one(
        "p",
        "small",
        "Hints and retries stay visible. A correct retry keeps the original first-pass score intact.",
      ),
    );
    screen.append(summary);
    if (!pending && needs.length)
      screen.append(
        button(
          "Practice these " + needs.length + " again",
          () => begin(needs, "Review"),
          "primary",
        ),
      );
    const t = state.trace;
    screen.append(
      one(
        "h3",
        "",
        "Code tracing · " +
          t.length +
          " of " +
          trace.steps.length +
          " steps checked",
      ),
    );
    if (t.length) {
      const firstMiss = t.findIndex((x) => !x.ok);
      screen.append(
        one(
          "p",
          "muted",
          t.filter((x) => x.ok).length +
            " correct." +
            (firstMiss >= 0
              ? " First missed step: " + trace.steps[firstMiss].ask
              : ""),
        ),
      );
    }
    screen.append(
      button(
        t.length === trace.steps.length
          ? "Review trace"
          : t.length
            ? "Continue trace"
            : "Try the trace",
        () => go("trace"),
        "ghost",
      ),
    );
    if (n || t.length || pairReport().length || state.coach?.length) {
      screen.append(
        heading("Optional backup"),
        one(
          "p",
          "small",
          "Owner research sync runs automatically. Check the status at the top. You can also keep a copy of your results.",
        ),
      );
      const copy = button(
        "Copy results",
        async () => {
          const content = report();
          try {
            await navigator.clipboard.writeText(content);
            copy.textContent = "Results copied";
          } catch {
            let area = find("#copyarea");
            if (!area) {
              area = one("textarea");
              area.id = "copyarea";
              area.readOnly = true;
              area.setAttribute("aria-label", "Results to copy");
              copy.after(area);
            }
            area.value = content;
            area.focus();
            area.select();
            area.setSelectionRange(0, area.value.length);
            copy.textContent = "Select and copy the text below";
          }
        },
        "primary",
      );
      screen.append(copy);
    }
    if (history.length) {
      screen.append(
        heading("Daily activity"),
        one("p", "small", "Across all lessons in this browser · Central time"),
      );
      for (const [date, h] of history) {
        const item = one("details");
        item.append(
          one(
            "summary",
            "",
            date +
              " · " +
              (h.calls + h.attempts +
                h.steps +
                h.plays +
                h.finalPicks +
                h.followUps +
                h.predictions +
                h.guided) +
              " responses",
          ),
          one(
            "p",
            "",
            "First tries correct: " +
              h.right +
              "/" +
              h.first +
              ". Retries: " +
              (h.attempts - h.first) +
              ". Hints: " +
              h.hints +
              ".",
          ),
          one("p", "", "Trace steps correct: " + h.trace + "/" + h.steps + "."),
        );
        if (h.predictions || h.guided)
          item.append(
            one(
              "p",
              "",
              "Prediction pairs: " +
                h.predictions +
                ". Guided splits: " +
                h.guided +
                ".",
            ),
          );
        if (h.calls) item.append(one("p","","Intake desk · "+h.calls+" attempts."));
        if (h.finalPicks || h.followUps || h.finalScore != null)
          item.append(
            one(
              "p",
              "",
              "Day 1 final · " +
                h.finalPicks +
                " submitted · " +
                h.followUps +
                " follow-ups" +
                (h.finalScore != null
                  ? " · Submitted score " + h.finalScore + "/30."
                  : "."),
            ),
          );
        if (h.plays)
          item.append(
            one(
              "p",
              "",
              "Night Shift · " +
                h.gamesCorrect +
                " of " +
                h.gameFirst +
                " first tries correct, " +
                (h.plays - h.gameFirst) +
                " retries.",
            ),
          );
        if (h.terms.size)
          item.append(
            one(
              "p",
              "",
              "Missed or used a hint: " + [...h.terms].join(", ") + ".",
            ),
          );
        screen.append(item);
      }
    }
    for (const pair of trace.pairs || []) {
      const rec = state.pairs?.[pair.id];
      if (!rec?.first) continue;
      if (
        !rec.retry &&
        pair.supplyCount &&
        pair.cases.some((c, i) => rec.first.values[i][0] !== c.answer[0])
      ) {
        screen.append(
          one(
            "p",
            "muted",
            "First predictions saved. Finish the guided split in Quiz to see feedback.",
          ),
        );
        continue;
      }
      screen.append(pairResults(pair, rec));
    }
    if (n) screen.append(heading("Review your answers"));
    for (const i of tried) {
      const q = bank[i],
        a = first(i);
      const rec = one("details");
      rec.append(
        one(
          "summary",
          right(i, a) ? "positive" : "warn",
          i +
            1 +
            ". " +
            q.term +
            " · " +
            (right(i, a) ? "Correct" : "Missed") +
            (a.hint ? " · Hint" : ""),
        ),
        one("p", "", q.question),
      );
      if (q.code) rec.append(code(q.code));
      rec.append(
        one("p", "", "Your first answer: " + q.choices[a.choice]),
        one("p", "", q.feedback[a.choice]),
      );
      if (!right(i, a))
        rec.append(
          one("p", "positive", "Answer: " + q.choices[q.answer]),
          one("p", "", q.feedback[q.answer]),
        );
      if (state.answers[i].length > 1)
        rec.append(
          one(
            "p",
            "small",
            "Attempts: " +
              state.answers[i]
                .map((x) => letters[x.choice] + (x.hint ? " (hint)" : ""))
                .join(" → "),
          ),
        );
      screen.append(rec);
    }
    if (!pending)
      screen.append(
        button("Practice all again", () => begin(all(), "Practice"), "ghost"),
      );
  }
  // The lesson format is deliberately small. Treat all prose and code as text.
  function inline(tag, value) {
    const el = one(tag);
    for (const v of value.split(/(\*\*[^*]+\*\*|\x60[^\x60]+\x60)/g)) {
      if (v.startsWith("**")) el.append(one("strong", "", v.slice(2, -2)));
      else if (v.startsWith("\x60")) el.append(one("code", "", v.slice(1, -1)));
      else el.append(v);
    }
    return el;
  }
  function lessonView() {
    const root = one("article");
    const lines = lesson.split(/\r?\n/);
    let host = root;
    for (let i = 0; i < lines.length; i++) {
      const v = lines[i].trim();
      if (!v) continue;
      if (v === "## Curriculum design note") break;
      if (v === "<details>") {
        host = one("details");
        const checkpoint = host;
        const checkpointId = root.querySelectorAll("details").length + 1;
        checkpoint.addEventListener("toggle", () => {
          if (checkpoint.open && checkpoint.isConnected)
            visit("checkpoint", checkpointId);
        });
        root.append(host);
        continue;
      }
      if (v === "</details>") {
        host = root;
        continue;
      }
      if (v.startsWith("<summary>")) {
        host.append(one("summary", "", v.slice(9, -10)));
        continue;
      }
      if (v.startsWith("\x60\x60\x60")) {
        const block = [];
        while (++i < lines.length && !lines[i].startsWith("\x60\x60\x60"))
          block.push(lines[i]);
        host.append(
          v.endsWith("python")
            ? code(block.join("\n"))
            : one("pre", "", block.join("\n")),
        );
        continue;
      }
      if (v.startsWith("|")) {
        const wrap = one("div", "tablewrap"),
          table = one("table");
        let head = true;
        for (; i < lines.length && lines[i].startsWith("|"); i++) {
          if (/^\|[\s|:-]+$/.test(lines[i])) continue;
          const tr = one("tr");
          for (const cell of lines[i].trim().slice(1, -1).split("|"))
            tr.append(inline(head ? "th" : "td", cell.trim()));
          table.append(tr);
          head = false;
        }
        i--;
        wrap.append(table);
        host.append(wrap);
        continue;
      }
      if (v.startsWith("# ")) host.append(heading(v.slice(2)));
      else if (v.startsWith("## ")) host.append(inline("h2", v.slice(3)));
      else if (v.startsWith("### ")) host.append(inline("h3", v.slice(4)));
      else host.append(inline("p", v));
    }
    screen.append(
      root,
      button(day === 2 ? "Return to shift" : "Return to quiz", () => go(day === 2 ? "shift" : "quiz"), "primary"),
    );
  }
  function pickDay() {
    const grid = find("#dates");
    grid.replaceChildren();
    calendar.days.forEach((d, i) => {
      const available = d.status === "ready";
      const b = button(num(i + 1), () => {
        find("#days").close();
        const link = new URL(location.href);
        link.searchParams.set("day", String(i + 1));
        link.searchParams.delete("view");
        history.replaceState(null, "", link);
        openDay(i + 1).catch(failure);
      });
      b.setAttribute("aria-pressed", String(day === i + 1));
      b.disabled = !available;
      b.setAttribute(
        "aria-label",
        "Day " + (i + 1) + " · " + (available ? d.title : "No lesson yet"),
      );
      grid.append(b);
    });
    find("#days").showModal();
  }
  async function start() {
    calendar = await request("course.json");
    const params = new URLSearchParams(location.search);
    const wanted = Number(params.get("day"));
    const ready = calendar.days.flatMap((d, i) =>
      d.status === "ready" ? [i + 1] : [],
    );
    const latest = ready.at(-1);
    const inProgress = ready.filter((n) => {
      const s = read(keyFor(calendar.days[n - 1]));
      return s && s.run?.label === "First pass" && s.run.at < s.run.ids.length;
    });
    const n = ready.includes(wanted) ? wanted : inProgress.at(-1) || latest;
    if (!n) return failure();
    const name = params.get("view");
    await openDay(
      n,
      ["quiz", "lesson", "trace", "record", "shift"].includes(name) ? name : undefined,
    );
    find("#calendar").addEventListener("click", pickDay);
    find("#close").addEventListener("click", () => find("#days").close());
    for (const b of document.querySelectorAll("nav button"))
      b.addEventListener("click", () => go(b.dataset.view));
  }
  function syncFinal() {
    if (day !== 1) return;
    for (const link of document.querySelectorAll(".final-link"))
      link.replaceWith(finalLink());
    if (view === "record") go("record", false);
  }
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) syncFinal();
  });
  window.addEventListener("storage", (e) => {
    if (e.key === finalKey) syncFinal();
  });
  start().catch(failure);
})();
