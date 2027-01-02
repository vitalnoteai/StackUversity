// The study is bound to the permanent owner. Only lesson data is accepted.
import { type Env, reject } from "./identity";
import { calls, reply, script, teaching as shiftTeaching } from "../public/learn-30/days/02/rules.mjs";
import { dialogue } from "../public/learn-30/days/02/dialogue.mjs";
import { probeSpec, probeTrials } from "../public/learn-30/research/probes.mjs";
import { calculate } from "../public/learn-30/research/metrics.mjs";
import plan from "../public/learn-30/research/plan.json";
import { traceMatches } from "../public/learn-30/research/scoring.mjs";
import categories from "../public/learn-30/research/categories.json";
import ledger from "../public/learn-30/research/ledger.json";
import audits from "../public/learn-30/research/audits.json";
import course from "../public/learn-30/course.json";
import final from "../public/learn-30/final/questions.json";
import signal from "../public/learn-30/dispatch/signal.json";
import depot from "../public/learn-30/dispatch/depot.json";
import tower from "../public/learn-30/dispatch/tower.json";
import dispatch from "../public/learn-30/dispatch/final.json";

const games = new Map<string, { key: number; skill: number }>();
for (const q of [...signal, ...depot, ...tower, ...dispatch])
  games.set(q.skill + "-" + (games.has(q.skill + "-0") ? 1 : 0), q);
const central = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Chicago",
});
const dayRE = /^2027-01-(0[1-9]|[12][0-9]|30)$/;
function check(ok: unknown): asserts ok {
  if (!ok) reject(400, "Invalid study record.");
}
type Input = Record<string, unknown>;
function object(x: unknown): asserts x is Input {
  check(!!x && typeof x === "object" && !Array.isArray(x));
}
function int(x: unknown, low: number, high: number): number {
  check(
    typeof x === "number" && Number.isSafeInteger(x) && x >= low && x <= high,
  );
  return x;
}
function str(x: unknown, pattern: RegExp) {
  check(typeof x === "string" && pattern.test(x));
  return x;
}
function flag(v: unknown) {
  check(typeof v === "boolean");
  return v;
}
type Pair = {
  id: string;
  fields: string[];
  supplyCount?: boolean;
  probe?: Record<string, unknown>;
  cases: { answer: string[] }[];
};
type Trace = { steps: { answer: string }[]; pairs?: Pair[] };
type Quiz = { id: string; answer: number; term: string }[];
type Row = { id: string; day: string; received: number; record: string };
const views =
  /^(quiz|lesson|record|trace|prediction|checkpoint|hint|final-test|final-grid|final-results|dispatch-play|dispatch-welcome|dispatch-unlock|dispatch-done|dispatch-report|study|topic|feedback|followup|flag|start)$/;
function reader(env: Env, origin: string) {
  const files = new Map<string, Promise<unknown>>();
  return async <T>(day: number, name: string): Promise<T> => {
    const path =
      "/learn-30/days/" + String(day).padStart(2, "0") + "/" + name + ".json";
    if (!files.has(path))
      files.set(
        path,
        env.ASSETS.fetch(new URL(path, origin).href).then((r) => {
          if (!r.ok) throw Error("Course unavailable");
          return r.json();
        }),
      );
    return (await files.get(path)) as T;
  };
}
const ready = new WeakMap<object, Promise<unknown>>();
function ensure(env: Env) {
  // Production version uploads preserve the existing D1 binding and accounts.
  if (!ready.has(env.DB))
    ready.set(
      env.DB,
      env.DB.batch([
        env.DB.prepare(
          "CREATE TABLE IF NOT EXISTS learning_events_v1 (id TEXT PRIMARY KEY,day TEXT NOT NULL, received INTEGER NOT NULL,record TEXT NOT NULL)",
        ),
        env.DB.prepare(
          "CREATE INDEX IF NOT EXISTS learning_day_v1 ON learning_events_v1(day,received)",
        ),
      ]).catch((e) => {
        ready.delete(env.DB);
        throw e;
      }),
    );
  return ready.get(env.DB);
}
async function parse(raw: unknown, load: ReturnType<typeof reader>) {
  object(raw);
  const id = str(raw.id, /^[a-zA-Z0-9_-]{12,120}$/),
    day = str(raw.date, dayRE);
  const lesson = int(raw.lesson, 1, 30),
    revision = int(raw.revision, 1, 1000),
    kind = str(raw.kind, /^(view|quiz|trace|pair|dispatch|final|follow|shift)$/);
  const spec = course.days[lesson - 1];
  check(spec?.status === "ready" && spec.revision === revision);
  const imported = flag(raw.imported);
  const time = imported ? null : int(raw.time, 1, Date.now() + 300000);
  check(
    day <= central.format(Date.now()) &&
      (time === null || day === central.format(time)),
  );
  const base = { kind, lesson, revision, time, imported };
  function row(data: Input) {
    return { id, day, record: JSON.stringify({ ...base, ...data }) };
  }
  if (kind === "view") {
    const page = str(raw.page, views),
      index = int(raw.index, 0, 9999);
    if (page === "feedback" && lesson === 2 && revision === 1) {
      const turn = shiftTeaching(index) ?? dialogue(index,
        await load(2, "quiz"), await load(2, "trace"));
      check(turn);
      return row({ page, index, ...turn });
    }
    check(!imported);
    if (page === "prediction") {
      const p = (await load<Trace>(lesson, "trace")).pairs?.[index];
      check(p);
      return row({ page, index, item: p.id, fields: p.fields.length });
    }
    return row({ page, index });
  }
  const attempt = int(raw.attempt, 1, 100000);
  if (kind === "shift") {
    check(lesson === 2 && revision === 1);
    const item = int(raw.item, 1, calls.length), q = calls[item - 1];
    const selection = q.choices
      ? { choice: int(raw.choice, 0, 3), value: undefined }
      : { value: str(raw.value, /^[^\r\n]{1,100}$/), choice: undefined };
    const result = reply(item, selection.choice, selection.value);
    check(result);
    return row({ item, attempt, ...selection, ...result, hint: flag(raw.hint),
      topic: q.skill, prompt: script(item), selected: q.choices?.[selection.choice ?? -1] });
  }
  if (kind === "pair") {
    const p = (await load<Trace>(lesson, "trace")).pairs?.find(
      (p) => p.id === raw.item,
    );
    check(
      p &&
        Array.isArray(raw.values) &&
        raw.values.length === p.cases.length &&
        (attempt === 1 || (attempt === 2 && p.supplyCount)),
    );
    let count = 0;
    const values = raw.values.map((line, i) => {
      check(Array.isArray(line) && line.length === p.cases[i].answer.length);
      if (attempt === 2 && line.every((v) => v === null)) return line;
      return line.map((v, j) => {
        if (attempt === 2 && j === 0) {
          check(v === null);
          return null;
        }
        count++;
        return str(v, /^(?=.{1,16}$)(?:[A-Za-z0-9_?]+|-?[0-9]+(?:\.[0-9]+)?)$/);
      });
    });
    check(count > 0);
    const spec = probeSpec(p);
    if (spec?.id === 21)
      check([...spec.options, "?"].includes(values[spec.choiceCase][0]));
    const match = values.map((line, i) =>
      line.map((v, j) => (v === null ? null : v === p.cases[i].answer[j])),
    );
    const support =
      attempt === 2 ? "count supplied" : str(raw.support, /^(solo|help)$/);
    const fresh = raw.fresh == null ? null : str(raw.fresh, /^(new|seen)$/);
    const confidence =
      raw.confidence == null ? null : str(raw.confidence, /^(0|25|50|75|100)$/);
    const preview = flag(raw.preview);
    return row({
      item: p.id,
      ...(spec
        ? { probe: { ...spec, expected: p.cases.map((c) => c.answer) } }
        : {}),
      order: (await load<Trace>(lesson, "trace")).pairs!.indexOf(p),
      fields: p.fields.length,
      attempt,
      values,
      match,
      support,
      fresh,
      confidence,
      preview,
      complete: !values.flat().includes("?"),
      correct: !match.flat().includes(false),
      topic: "prediction",
      // Server-side metadata attached to the locked specification, never the client.
      design: p.supplyCount && p.fields.length === 4 ? "split" : "prediction",
    });
  }
  if (kind === "trace") {
    const item = int(raw.item, 1, 1000),
      step = (await load<Trace>(lesson, "trace")).steps[item - 1];
    check(step && attempt === 1);
    if (raw.value == null && imported)
      return row({
        item,
        attempt,
        legacyMark: flag(raw.legacyMark),
        topic: "guided trace",
      });
    const value = str(raw.value, /^[^\r\n]{1,100}$/);
    return row({
      item,
      attempt,
      value,
      correct: traceMatches(value, step.answer),
      topic: "guided trace",
    });
  }
  const choice = int(raw.choice, 0, 3);
  if (kind === "quiz") {
    const item = int(raw.item, 1, 1000),
      q = (await load<Quiz>(lesson, "quiz"))[item - 1];
    check(q);
    return row({
      item,
      attempt,
      choice,
      hint: flag(raw.hint),
      topic: q.term,
      correct: q.answer === choice,
    });
  }
  check(lesson === 1);
  if (kind === "dispatch") {
    const item = str(raw.item, /^[0-9]{1,2}-[01]$/),
      q = games.get(item);
    check(q && attempt <= 4);
    return row({
      item,
      attempt,
      run: int(raw.run, 1, 100000),
      choice,
      hint: flag(raw.hint),
      topic: "Night Shift " + q.skill,
      correct: q.key === choice,
    });
  }
  const item = int(raw.item, 1, 30),
    q = final[item - 1];
  check(q && attempt === 1);
  return row({
    item,
    attempt,
    choice,
    unsure: kind === "final" ? flag(raw.unsure) : null,
    topic: q.skill,
    format: q.kind,
    correct: choice === (kind === "final" ? q.key : q.check.key),
  });
}
export async function research(
  req: Request,
  env: Env,
  op: string,
  body: Input,
) {
  await ensure(env);
  if (op === "sync" && req.method === "POST") {
    check(
      Array.isArray(body.events) &&
        body.events.length > 0 &&
        body.events.length <= 10,
    );
    const load = reader(env, new URL(req.url).origin);
    const rows = await Promise.all(body.events.map((e) => parse(e, load)));
    // Freeze a transparent tutor model ONLY on a live, pre-answer impression.
    // Never rebuild a prediction with hindsight after delayed or imported results.
    for (const r of rows) {
      const view = JSON.parse(r.record);
      if (view.page !== "prediction") continue;
      const prior = await env.DB.prepare(
        "SELECT record FROM learning_events_v1 WHERE day<=? AND json_extract(record,'$.kind')='pair' ORDER BY day,json_extract(record,'$.time'),rowid",
      )
        .bind(r.day)
        .all<{ record: string }>();
      const seen = new Set<string>();
      let n = 0,
        y = 0,
        same = 0,
        wins = 0;
      const errors = Array(view.fields).fill(0);
      for (const { record } of prior.results) {
        const e = JSON.parse(record),
          k = [e.lesson, e.revision, e.item].join("/");
        if (seen.has(k)) continue;
        seen.add(k);
        if (
          e.imported ||
          e.attempt !== 1 ||
          !e.complete ||
          e.fresh !== "new" ||
          e.support !== "solo" ||
          e.preview
        )
          continue;
        n++;
        y += Number(e.correct);
        if (e.match[0].length !== view.fields) continue;
        same++;
        wins += Number(e.correct);
        const j = e.match.flat().indexOf(false);
        if (j >= 0) errors[j % view.fields]++;
      }
      // Laplace-smoothed success for tasks of this width vs all prediction pairs.
      view.forecast = {
        probability: (wins + 1) / (same + 2),
        baseline: (y + 1) / (n + 2),
        field: String(errors.indexOf(Math.max(...errors))),
      };
      r.record = JSON.stringify(view);
    }
    const now = Date.now();
    await env.DB.batch(
      rows.map((r) =>
        env.DB.prepare(
          "INSERT INTO learning_events_v1(id,day,received,record) VALUES(?,?,?,?) ON CONFLICT(id) DO NOTHING",
        ).bind(r.id, r.day, now, r.record),
      ),
    );
    return Response.json({ accepted: rows.map((r) => r.id) });
  }
  if (op === "receipt" && req.method === "GET") {
    const { results } = await env.DB.prepare(
      "SELECT day,COUNT(*) AS total FROM learning_events_v1 WHERE json_type(record,'$.correct') IN ('true','false') AND COALESCE(json_extract(record,'$.complete'),1)=1 GROUP BY day ORDER BY day",
    ).all<{ day: string; total: number }>();
    return Response.json({ dates: results });
  }
  if (op === "report" && req.method === "GET") {
    const params = new URL(req.url).searchParams;
    const day = str(params.get("day"), dayRE);
    const after = int(
      Number(params.get("after") || 0),
      0,
      Number.MAX_SAFE_INTEGER,
    );
    const { results } = await env.DB.prepare(
      "SELECT rowid AS seq,day,received,record FROM learning_events_v1 WHERE day=? AND rowid>? ORDER BY rowid LIMIT 201",
    )
      .bind(day, after)
      .all<Row & { seq: number }>();
    const rows = results.slice(0, 200).map((r) => ({
      seq: r.seq,
      received: r.received,
      ...JSON.parse(r.record),
    }));
    return Response.json({
      day,
      rows: rows.map(({ forecast: _, probe: __, ...r }) => r),
      more: results.length > 200,
      analysis: after === 0 ? await daily(env, day) : undefined,
    });
  }
  return reject(404, "Unknown research operation.");
}

// The public projection contains only reusable instructional recommendations.
// Never interpolate database text or expose individual outcomes, counts or IDs.
const prompts = {
  state:
    "Use a saved opening value beside a live reassignment. Check the active value before dividing.",
  text: "Contrast a text label and its integer conversion. Change only the assignment target.",
  split:
    "Check whole share and remainder by reconstructing the starting total.",
  branch: "Test a boundary case and a final print outside the decision.",
  sequence:
    "Ask for the first changed intermediate value, then trace each print separately.",
  recall:
    "Use an unfamiliar free prediction before displaying choices or reminders.",
  check: "Compare a fresh example with the worked example before advancing.",
};
type Focus = keyof typeof prompts;
function focus(kind: string, item: string | number, topic: string): Focus {
  if (kind === "trace") return "sequence";
  if (kind === "pair")
    return item === "D01-Q01"
      ? "state"
      : item === "D01-Q02"
        ? "text"
        : "sequence";
  if (kind === "dispatch") {
    const n = Number(String(item).split("-")[0]);
    return [2, 4, 5].includes(n)
      ? "text"
      : [6, 7, 8, 9, 17].includes(n)
        ? "split"
        : [1, 3, 16].includes(n)
          ? "state"
          : "branch";
  }
  if (/string|text|conversion|concat|quote|type/i.test(topic)) return "text";
  if (
    /division|remainder|modulo|share|average|precedence|allocation/i.test(topic)
  )
    return "split";
  if (
    /compar|equal|condition|logical|boolean|branch|indent|threshold/i.test(
      topic,
    )
  )
    return "branch";
  if (/assign|variable|integer|count|state|saving/i.test(topic)) return "state";
  return "sequence";
}
type Evidence = {
  kind: string;
  lesson: number;
  revision: number;
  item: string | number;
  attempt: number;
  correct?: boolean;
  topic: string;
  preview?: boolean;
  fresh?: string;
  support?: string;
  hint?: boolean;
  unsure?: boolean;
  match?: (boolean | null)[][];
  complete?: boolean;
  confidence?: string | null;
  imported: boolean;
  seq: number;
  sessionKey?: string;
  time?: number;
  run?: number;
  design?: string;
  page?: string;
  index?: number;
  order?: number;
  received?: number;
  forecast?: { probability: number; baseline: number; field: string };
  fields?: number;
};
type History = {
  skills: Map<string, number>;
  lessons: Map<number, number>;
  lastChoice?: number;
  day: number;
};
function analyze(
  rows: Evidence[],
  earlier: string[],
  date: string,
  history: History,
) {
  const day = Number(date.slice(-2));
  const trials: {
    id: number;
    case: string;
    day: number;
    source: string;
    verified: boolean;
    limit: string;
    data: Input;
  }[] = [];
  function record(e: Evidence, id: number, data: Input, unit = "") {
    trials.push({
      id,
      day,
      case: "row-" + e.seq + unit,
      source:
        "course revision " +
        e.revision +
        " / lesson " +
        e.lesson +
        " / " +
        e.kind +
        " / " +
        e.item,
      verified: true,
      limit: "Reported exposure and support cannot exclude outside help.",
      data,
    });
  }
  const firstPairs = new Map<string, Evidence>();
  const forecasts = new Map<string, Evidence>();
  const exposed = new Set(earlier.filter((x) => x.startsWith("preview/")));
  let dependent = 0,
    recovered = 0,
    contrasts = 0,
    distinguished = 0,
    confidenceMissing = 0;

  const used = new Set<string>(earlier),
    priorities = new Set<Focus>();
  const totals: Record<string, { n: number; correct: number }> = {};
  let brier = 0,
    confident = 0;
  for (const e of rows) {
    const spec = [e.lesson, e.revision].join("/");
    if (e.kind === "view") {
      if (e.page === "lesson" || e.page === "trace")
        exposed.add("preview/" + spec);
      if (
        e.page === "prediction" &&
        e.forecast &&
        !forecasts.has(spec + "/" + e.item)
      )
        forecasts.set(spec + "/" + e.item, e);
      continue;
    }
    if (e.correct === undefined) continue;
    const id = [e.lesson, e.revision, e.kind, e.item].join("-");
    const retry = e.attempt !== 1 || used.has(id) || (e.run ?? 1) > 1;
    used.add(id);
    const solo =
      e.kind === "pair" &&
      e.support === "solo" &&
      !e.preview &&
      !exposed.has("preview/" + spec) &&
      e.fresh === "new" &&
      !e.imported &&
      !retry;
    const group =
      e.complete === false
        ? "Incomplete"
        : e.kind === "trace"
          ? "Guided trace"
          : e.kind === "follow"
            ? "Follow-up"
            : retry
              ? "Retry or repeat"
              : e.kind === "pair"
                ? solo
                  ? "Fresh prediction pair"
                  : "Other prediction pair"
                : e.hint
                  ? "Hinted choice"
                  : e.kind === "final"
                    ? "Final"
                    : e.kind === "shift"
                      ? e.item === 7 ? "Shift · writing" : "Shift · decisions"
                    : e.kind === "dispatch"
                      ? "Night Shift"
                      : "Quiz";
    const add = (label: string, correct: boolean) => {
      const t = (totals[label] ??= { n: 0, correct: 0 });
      t.n++;
      if (correct) t.correct++;
    };
    if (e.complete !== false) add(group, e.correct);
    if (!e.imported && e.complete !== false) {
      const locked = forecasts.get(spec + "/" + e.item);
      if (
        solo &&
        locked?.forecast &&
        e.match &&
        e.time &&
        locked.received &&
        locked.received < e.time &&
        locked.seq < e.seq &&
        locked.time &&
        locked.time < e.time &&
        e.sessionKey &&
        e.sessionKey === locked.sessionKey
      ) {
        record(e, 1, {
          independent: true,
          forecastAt: locked.received,
          responseAt: e.time,
          forecast: locked.forecast.probability,
          baseline: locked.forecast.baseline,
          success: e.correct,
          predictedError: locked.forecast.field,
          actualError: String(
            e.match.flat().indexOf(false) % e.match[0].length,
          ),
        });
      }
      if (solo) {
        for (const trial of probeTrials(e, history))
          record(e, trial.id, trial.data, trial.unit);
        if (e.correct) history.skills.set(e.lesson + ":" + e.item, day);
        history.lessons.set(e.lesson, day);
      }
      if (solo)
        record(e, 24, { level: "solo", reached: true, success: e.correct });
      if (!retry && (e.kind === "quiz" || e.kind === "dispatch") && e.hint)
        record(e, 24, { level: "hint", reached: true, success: e.correct });
      if (
        solo &&
        e.lesson === 2 &&
        e.item === "D01-Q01" &&
        !rows
          .slice(0, rows.indexOf(e))
          .some((x) => x.lesson === 2 && x.correct !== undefined)
      )
        record(e, 13, { fresh: true, beforeCue: true, solo: e.correct });
    }
    if (
      e.kind === "pair" &&
      (e.design === "split" || (e.item === "D01-Q01" && e.lesson === 2)) &&
      e.match &&
      e.complete &&
      !e.imported
    ) {
      if (!retry) firstPairs.set(id, e);
      else if (e.attempt === 2) {
        const before = firstPairs.get(id);
        if (
          before?.match &&
          !!before.sessionKey &&
          before.sessionKey === e.sessionKey &&
          (before.time ?? 0) < (e.time ?? 0) &&
          before.support === "solo" &&
          !before.preview &&
          !exposed.has("preview/" + spec) &&
          !e.preview &&
          before.fresh === "new"
        ) {
          firstPairs.delete(id);
          record(e, 24, {
            level: "count supplied",
            reached: true,
            success: e.correct,
          });
          for (const [i, fields] of before.match.entries()) {
            if (fields[0] !== false) continue;
            for (const j of [1, 2, 3]) {
              if (fields[j] === false && typeof e.match[i]?.[j] === "boolean") {
                record(
                  e,
                  3,
                  {
                    independent: true,
                    upstreamWrong: true,
                    initialWrong: true,
                    onlyValueSupplied: true,
                    repaired: e.match[i][j],
                  },
                  "-run" + i + "-field" + j,
                );
                dependent++;
                if (e.match[i][j]) recovered++;
              }
            }
          }
        }
      }
      if (
        solo &&
        e.lesson === 2 &&
        e.item === "D01-Q01" &&
        e.match[0][2] === true
      ) {
        record(e, 16, {
          fresh: true,
          rulesDiverge: true,
          apparent: true,
          fullContrast: e.correct,
        });
        contrasts++;
        if (e.match.every((row) => row.every(Boolean))) distinguished++;
      }
    }
    if (solo && e.complete && e.match) {
      add(
        "First run · all fields",
        e.match[0].every((x) => x === true),
      );
      record(e, 22, {
        fresh: true,
        beforeFeedback: true,
        success: e.correct,
        confidence: e.confidence == null ? null : Number(e.confidence) / 100,
      });
      if (e.confidence != null) {
        confident++;
        brier += (Number(e.confidence) / 100 - Number(e.correct)) ** 2;
      } else confidenceMissing++;
    }
    if (
      !retry &&
      e.complete !== false &&
      (!e.correct || e.hint || e.unsure || e.preview || e.support === "help")
    ) {
      const first = e.match?.[0];
      const wrong = e.match?.find((m) => m.includes(false));
      if (e.item === "D01-Q01" && first && wrong) {
        const j = wrong.indexOf(false);
        priorities.add(j === 0 ? "state" : j === 3 ? "branch" : "split");
      } else priorities.add(focus(e.kind, e.item, e.topic));
    }
  }
  if (rows.some((e) => e.correct !== undefined) && !priorities.size)
    priorities.add("recall");
  const research = calculate(day, trials, plan);
  const measurements: Record<string, string> =
    audits.find((a) => a.day === day)?.checks ?? {};
  const observations = ledger.find((d) => d.day === day)?.events ?? [];
  const investigation = research.cells.map((cell) => {
    const ref = measurements[cell.id];
    const related = observations
      .filter((e) => e.categories.includes(cell.id))
      .map((e) => e.id);
    const event = ref && related.includes(ref) ? ref : null;
    return {
      ...cell,
      title: categories[cell.id - 1].title,
      related,
      event,
      gap:
        day === 1
          ? "baseline"
          : cell.cases || event
            ? null
            : (ref ??
              (rows.some((r) => r.correct !== undefined) ||
              cell.gap === "control"
                ? cell.gap
                : "missing")),
    };
  });
  return {
    totals,
    checks: research.measured,
    investigation,
    references: trials.map((t) => ({
      method: t.id,
      unit: t.case,
      source: t.source,
      limit: t.limit,
    })),
    dependent,
    recovered,
    contrasts,
    distinguished,
    confidenceMissing,
    brier: confident ? brier / confident : null,
    confidencePairs: confident,
    guidance: [...priorities].slice(0, 3).map((k) => prompts[k]),
  };
}
// Rebuild from immutable submissions in occurrence order. A late import can
// change first-attempt eligibility on every subsequent date.
async function snapshots(env: Env, dates: string[]) {
  if (!dates.length) return [];
  const groups = new Map<string, Evidence[]>();
  const { results: tables } = await env.DB.prepare(
    "SELECT name FROM sqlite_master WHERE type='table' AND name='learning_events_v1'",
  ).all();
  if (tables.length) {
    const stmt = env.DB.prepare(
      "SELECT rowid AS seq,id,day,record,received FROM learning_events_v1 WHERE day BETWEEN '2027-01-01' AND ? AND (json_extract(record,'$.kind')<>'view' OR json_extract(record,'$.page') IN ('prediction','lesson','trace')) ORDER BY day,COALESCE(json_extract(record,'$.time'),0),rowid",
    ).bind(dates.at(-1)!);
    const { results } = await stmt.all<Row & { seq: number }>();
    for (const r of results) {
      if (!dayRE.test(r.day)) continue;
      if (!groups.has(r.day)) groups.set(r.day, []);
      const event: Evidence = JSON.parse(r.record);
      event.seq = r.seq;
      event.received = r.received;
      if (event.page === "prediction")
        event.sessionKey =
          r.id.split("_prediction_").length === 2
            ? r.id.split("_prediction_")[0]
            : undefined;
      // Device identity is used transiently only to join a guided retry.
      if (event.kind === "pair")
        event.sessionKey =
          r.id.split("_pair_").length === 2
            ? r.id.split("_pair_")[0]
            : undefined;
      groups.get(r.day)!.push(event);
    }
  }
  const prior = new Set<string>();
  const history: History = { skills: new Map(), lessons: new Map(), day: 0 };
  return dates.map((date) => {
    const events = groups.get(date) ?? [];
    history.day = Number(date.slice(-2));
    const summary = analyze(events, [...prior], date, history);
    for (const e of events) {
      if (e.kind !== "view")
        prior.add([e.lesson, e.revision, e.kind, e.item].join("-"));
      else if (e.page === "lesson" || e.page === "trace")
        prior.add("preview/" + e.lesson + "/" + e.revision);
    }
    const submissions = events.filter((e) => e.kind !== "view");
    const graded = events.filter(
      (e) => typeof e.correct === "boolean" && e.complete !== false,
    );
    const receipt = graded.length
      ? "graded"
      : submissions.length
        ? "unverified"
        : "empty";
    return {
      date,
      summary,
      receipt,
      submitted: submissions.length,
      graded: graded.length,
    };
  });
}
async function daily(env: Env, day: string) {
  const dates = course.days.map((d) => d.date).filter((d) => d <= day);
  const snapshot = (await snapshots(env, dates)).at(-1)!;
  return {
    ...snapshot.summary,
    receipt: snapshot.receipt,
    submitted: snapshot.submitted,
    graded: snapshot.graded,
  };
}
export async function teaching(env: Env) {
  const today = central.format(Date.now());
  const dates = course.days.map((d) => d.date).filter((d) => d < today);
  const days = await snapshots(env, dates);
  const lessons = days
    .filter((d) => d.graded)
    .map(({ date: day, summary: { guidance, checks } }) => ({
      day,
      guidance,
      checks,
    }));
  // Fixed labels only. Never serialize a private event, metric, count, or user string.
  const reviews = days.map(({ date, receipt, summary }) => ({
    day: date,
    receipt,
    methods: summary.investigation.map((c) => ({
      id: c.id,
      due: c.due,
      status: c.cases
        ? "measured"
        : c.event
          ? "reviewed"
          : c.related.length
            ? "related"
            : c.gap,
    })),
  }));
  return Response.json({ lessons, reviews });
}
