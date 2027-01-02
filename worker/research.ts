// The study is bound to the permanent owner. Only lesson data is accepted.
import { type Env, reject } from "./identity";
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
  cases: { answer: string[] }[];
};
type Trace = { steps: { answer: string }[]; pairs?: Pair[] };
type Quiz = { id: string; answer: number; term: string }[];
type Row = { id: string; day: string; received: number; record: string };
const views =
  /^(quiz|lesson|record|trace|checkpoint|hint|final-test|final-grid|final-results|dispatch-play|dispatch-welcome|dispatch-unlock|dispatch-done|dispatch-report|study|topic|feedback|followup|flag|start)$/;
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
    kind = str(raw.kind, /^(view|quiz|trace|pair|dispatch|final|follow)$/);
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
    check(!imported);
    return row({ page: str(raw.page, views), index: int(raw.index, 0, 9999) });
  }
  const attempt = int(raw.attempt, 1, 100000);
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
        return str(v, /^[A-Za-z0-9_?]{1,16}$/);
      });
    });
    check(count > 0);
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
      correct: value === step.answer,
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
    const rows = results
      .slice(0, 200)
      .map((r) => ({
        seq: r.seq,
        received: r.received,
        ...JSON.parse(r.record),
      }));
    return Response.json({
      day,
      rows,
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
};
function analyze(rows: Evidence[], earlier: string[]) {
  const measures = new Set<number>();
  const firstPairs = new Map<string, Evidence>();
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
    if (e.kind === "view" || e.correct === undefined) continue;
    const id = [e.lesson, e.revision, e.kind, e.item].join("-");
    const retry = e.attempt !== 1 || used.has(id);
    used.add(id);
    const solo =
      e.kind === "pair" &&
      e.support === "solo" &&
      !e.preview &&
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
                    : e.kind === "dispatch"
                      ? "Night Shift"
                      : "Quiz";
    const add = (label: string, correct: boolean) => {
      const t = (totals[label] ??= { n: 0, correct: 0 });
      t.n++;
      if (correct) t.correct++;
    };
    if (e.complete !== false) add(group, e.correct);
    if (
      e.kind === "pair" &&
      e.item === "D01-Q01" &&
      e.lesson === 2 &&
      e.match &&
      e.complete &&
      !e.imported
    ) {
      if (!retry) firstPairs.set(id, e);
      else if (e.attempt === 2) {
        const before = firstPairs.get(id);
        if (
          before?.match &&
          before.support === "solo" &&
          !before.preview &&
          !e.preview &&
          before.fresh === "new"
        ) {
          for (const [i, fields] of before.match.entries()) {
            if (fields[0] !== false) continue;
            for (const j of [1, 2, 3]) {
              if (fields[j] === false && typeof e.match[i]?.[j] === "boolean") {
                dependent++;
                if (e.match[i][j]) recovered++;
              }
            }
          }
        }
      }
      if (solo && e.match[0][2] === true) {
        contrasts++;
        if (e.match.every((row) => row.every(Boolean))) distinguished++;
      }
    }
    if (solo && e.complete && e.match) {
      add(
        "First run · all fields",
        e.match[0].every((x) => x === true),
      );
      if (e.confidence != null) {
        confident++;
        brier += (Number(e.confidence) / 100 - Number(e.correct)) ** 2;
      } else confidenceMissing++;
    }
    if (
      !retry &&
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
  if (dependent) measures.add(3);
  if (contrasts) measures.add(16);
  if (confident) measures.add(22);
  return {
    totals,
    checks: [...measures],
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
async function daily(env: Env, day: string) {
  const { results } = await env.DB.prepare(
    "SELECT record FROM learning_events_v1 WHERE day=? AND json_extract(record,'$.kind')<>'view' ORDER BY COALESCE(json_extract(record,'$.time'),0),rowid",
  )
    .bind(day)
    .all<{ record: string }>();
  const previous = await env.DB.prepare(
    "SELECT DISTINCT json_extract(record,'$.lesson')||'-'||json_extract(record,'$.revision')||'-'||json_extract(record,'$.kind')||'-'||json_extract(record,'$.item') AS item FROM learning_events_v1 WHERE day<? AND json_extract(record,'$.kind')<>'view'",
  )
    .bind(day)
    .all<{ item: string }>();
  return analyze(
    results.map((r) => JSON.parse(r.record)),
    previous.results.map((r) => r.item),
  );
}
export async function teaching(env: Env) {
  const today = central.format(new Date());
  // Only closed days. Read a narrow projection and aggregate inside the Worker.
  const { results: tables } = await env.DB.prepare(
    "SELECT name FROM sqlite_master WHERE type='table' AND name='learning_events_v1'",
  ).all();
  const lessons: { day: string; guidance: string[]; checks: number[] }[] = [];
  if (tables.length) {
    const { results } = await env.DB.prepare(
      "SELECT day,record FROM learning_events_v1 WHERE day<? AND json_extract(record,'$.kind')<>'view' ORDER BY day,COALESCE(json_extract(record,'$.time'),0),rowid",
    )
      .bind(today)
      .all<{ day: string; record: string }>();
    const grouped = new Map<string, Evidence[]>();
    for (const row of results) {
      if (!dayRE.test(row.day)) continue;
      if (!grouped.has(row.day)) grouped.set(row.day, []);
      grouped.get(row.day)!.push(JSON.parse(row.record));
    }
    const previous = new Set<string>();
    for (const [day, events] of grouped) {
      const { guidance, checks } = analyze(events, [...previous]);
      if (guidance.length) lessons.push({ day, guidance, checks });
      for (const e of events)
        previous.add([e.lesson, e.revision, e.kind, e.item].join("-"));
    }
  }
  return Response.json({ lessons });
}
