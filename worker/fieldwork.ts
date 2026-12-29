import {
  thesis,
  type Statement,
  type PanelRecord,
} from "../course/paths/panel";
import { reject, secret, type Env } from "./identity";
import { limit, type Account } from "./accounts";
import { byID, criteria, edition } from "../course/paths/program";

// Only this endpoint can access ops.*. Public progress and backup imports cannot
// mint a decision. Every new submission appends a revision, even after a pass.
const prefix = "ops.field.";
const examiner = "ops.examiner";
const hex = /^[a-f0-9]{64}$/;
const response = (v: unknown) => Response.json(v);
type Decision = {
  reviewer: number;
  at: number;
  result: "pass" | "revise";
  rerun: string;
  finding: string;
  defense: string;
  checks: number[];
  oral?: boolean;
};
type RecordData = PanelRecord & {
  studio?: boolean;
  id: string;
  edition: string;
  version: string;
  digest: string;
  note: string;
  at: number;
  revision: number;
  token: string;
  author: number;
  reviewers: number[];
  identities: string[];
  decisions: Decision[];
};
function visible({ identities, ...r }: RecordData) {
  return r;
}
function clean(input: unknown, min = 1, max = 450) {
  if (
    typeof input !== "string" ||
    input.trim().length < min ||
    input.length > max ||
    input.includes("\0")
  )
    return reject(400, "Complete the evidence fields within their limits.");
  return input.trim();
}
export async function fieldwork(
  env: Env,
  u: Account,
  d: Record<string, unknown>,
) {
  const db = env.DB;
  if (
    d.op === "approve" ||
    d.op === "submit" ||
    d.op === "decide" ||
    d.op === "challenge" ||
    d.op === "respond" ||
    d.op === "read"
  )
    await limit(env, "field:" + u.id, 90);
  const getPerson = async (id: number) =>
    db
      .prepare(
        "SELECT uid FROM accounts WHERE id=? AND suspended=0 AND verified>0",
      )
      .bind(id)
      .first<{ uid: string }>();
  if (d.op === "approve") {
    if (u.role !== "owner") return reject(403, "Owner approval required.");
    if (
      !Number.isSafeInteger(d.person) ||
      d.person === u.id ||
      typeof d.enable !== "boolean"
    )
      return reject(400, "Choose another enrolled examiner.");
    const person = await getPerson(Number(d.person));
    if (!person) return reject(400, "Examiner unavailable.");
    const note = d.enable ? clean(d.note, 12) : "";
    await db
      .prepare(
        "INSERT OR REPLACE INTO progress(owner,item,at,data,seq) VALUES(?,?,?,?,0)",
      )
      .bind(
        person.uid,
        examiner,
        Date.now(),
        JSON.stringify({ enabled: d.enable, note }),
      )
      .run();
    return response({ ok: true });
  }
  if (d.op === "summary") {
    const rows = await db
      .prepare(
        "SELECT item,json_extract(data,'$.revision') revision,COALESCE(json_extract(data,'$.decisions[#-1].at'),json_extract(data,'$.at')) at,json_extract(data,'$.id') id,json_extract(data,'$.edition') edition,json_array_length(data,'$.reviewers') required,json_array_length(data,'$.decisions') completed,EXISTS(SELECT 1 FROM json_each(data,'$.decisions') WHERE json_extract(value,'$.result')='revise') redo FROM progress WHERE owner=? AND item GLOB 'ops.field.*' ORDER BY item DESC",
      )
      .bind(u.uid)
      .all<{
        id: string;
        revision: number;
        at: number;
        edition: string;
        required: number;
        completed: number;
        redo: number;
      }>();
    const latest: Record<string, unknown> = {};
    for (const r of rows.results)
      if (!latest[r.id])
        latest[r.id] = {
          at: r.at,
          revision: r.revision,
          state: r.redo
            ? "Revise"
            : r.completed === r.required
              ? "Verified"
              : "Under review",
          edition: r.edition,
        };
    return response({ latest, person: u.id });
  }
  const id = clean(d.id, 1, 24),
    objective = byID.get(id);
  if (!objective) return reject(400, "Choose a known exercise.");
  const panel = id === "defense";
  const start = prefix + id + ".";
  if (d.op === "history") {
    const records = await db
      .prepare(
        "SELECT data FROM progress WHERE owner=? AND item GLOB ? AND item < ? ORDER BY item DESC LIMIT 10",
      )
      .bind(
        u.uid,
        start + "*",
        start +
          (Number.isSafeInteger(d.before)
            ? String(d.before).padStart(6, "0")
            : "~"),
      )
      .all<{ data: string }>();
    return response({
      records: records.results.map((r) => visible(JSON.parse(r.data))),
    });
  }
  const version = Number(d.revision);
  if (!Number.isSafeInteger(version) || version < 1 || version > 999999)
    return reject(400, "Invalid revision.");
  const item = start + String(version).padStart(6, "0");
  if (d.op === "submit") {
    if (objective.retired && d.studio !== true)
      return reject(
        400,
        "Archived product. Review a migration under its receiving tool.",
      );
    if (d.edition !== edition)
      return reject(409, "Refresh the course before submitting.");
    const people = d.reviewers;
    if (
      !Array.isArray(people) ||
      people.length !== (panel ? 2 : 1) ||
      new Set(people).size !== people.length ||
      people.includes(u.id) ||
      !people.every((n) => Number.isSafeInteger(n) && n > 0)
    )
      return reject(
        400,
        "Choose distinct enrolled reviewers other than yourself.",
      );
    const identities: string[] = [];
    for (const p of people) {
      const person = await getPerson(p);
      if (
        !person ||
        (panel &&
          !(await db
            .prepare(
              "SELECT 1 FROM progress WHERE owner=? AND item=? AND json_extract(data,'$.enabled')=1",
            )
            .bind(person.uid, examiner)
            .first()))
      )
        return reject(
          400,
          panel
            ? "Two approved examiners are required."
            : "Reviewer unavailable.",
        );
      identities.push(person.uid);
    }
    const digest = clean(d.digest, 64, 64);
    if (!hex.test(digest))
      return reject(400, "An artifact digest is required.");
    const record: RecordData = {
      id,
      edition,
      author: u.id,
      studio: d.studio === true,
      version: clean(d.version, 1, 90),
      note: clean(d.note, 15, 900),
      digest,
      reviewers: people,
      identities,
      at: Date.now(),
      token: secret(),
      revision: version,
      decisions: [],
    };
    if (panel) {
      const form = d.statement as Record<string, unknown> | undefined;
      record.statement = Object.fromEntries(
        Object.keys(thesis).map((k) => [k, clean(form?.[k], 20)]),
      ) as Statement;
      if (
        new Set(Object.values(record.statement)).size !==
        Object.keys(thesis).length
      )
        return reject(400, "Address each research question separately.");
      record.protocol = 2;
      record.exchanges = [];
    }
    const result = await db
      .prepare(
        "INSERT OR IGNORE INTO progress(owner,item,at,data,seq) SELECT ?,?,?,?,0 WHERE (SELECT COUNT(*) FROM progress WHERE owner=? AND item GLOB ?)=?",
      )
      .bind(
        u.uid,
        item,
        record.at,
        JSON.stringify(record),
        u.uid,
        start + "*",
        version - 1,
      )
      .run();
    if (!result.meta.changes)
      return reject(409, "A newer revision exists. Refresh your records.");
    return response(visible(record));
  }
  if (
    !["read", "decide", "challenge", "respond"].includes(String(d.op)) ||
    !Number.isSafeInteger(d.author)
  )
    return reject(400, "Invalid operation.");
  const author = await getPerson(Number(d.author));
  const found =
    author &&
    (await db
      .prepare("SELECT data FROM progress WHERE owner=? AND item=?")
      .bind(author.uid, item)
      .first<{ data: string }>());
  if (!author || !found) return reject(404, "Review unavailable.");
  const record: RecordData = JSON.parse(found.data);
  const current = panel && record.protocol === 2;
  if (d.op === "respond") {
    if (
      u.uid !== author.uid ||
      u.id !== record.author ||
      d.token !== record.token ||
      !current
    )
      return reject(404, "Review unavailable.");
    if (record.edition !== edition || d.digest !== record.digest)
      return reject(409, "Reply to the same revision.");
    const x = record.exchanges?.find((t) => t.reviewer === d.reviewer);
    if (
      !x ||
      x.reply ||
      record.decisions.some((t) => t.reviewer === d.reviewer)
    )
      return reject(409, "No unanswered objection.");
    x.reply = clean(d.reply, 20, 900);
    x.answered = Date.now();
    return persist(record, author.uid, found.data);
  }
  const ix = record.reviewers.indexOf(u.id);
  if (
    ix < 0 ||
    u.uid !== record.identities[ix] ||
    u.id === record.author ||
    d.token !== record.token
  )
    return reject(404, "Review unavailable.");
  if (
    panel &&
    !(await db
      .prepare(
        "SELECT 1 FROM progress WHERE owner=? AND item=? AND json_extract(data,'$.enabled')=1",
      )
      .bind(u.uid, examiner)
      .first())
  )
    return reject(403, "Examiner approval required.");
  const prior = record.decisions.filter((x) => x.reviewer === u.id);
  if (d.op === "read")
    return response({
      ...visible(record),
      exchanges: record.exchanges?.filter((t) => t.reviewer === u.id),
      decisions: prior,
    });
  if (record.edition !== edition || prior.length)
    return reject(409, "This review is closed.");
  if (d.digest !== record.digest)
    return reject(400, "Use the exact file submitted by the learner.");
  const own = record.exchanges?.find((x) => x.reviewer === u.id);
  if (d.op === "challenge") {
    if (!current || own) return reject(409, "This objection is closed.");
    if (d.independent !== true)
      return reject(
        400,
        "Confirm independent expertise and absence of conflicts.",
      );
    const question = clean(d.question, 20);
    const terms = (q: string) =>
      q
        .normalize("NFKC")
        .toLowerCase()
        .replace(/[\p{P}\s]+/gu, " ")
        .trim();
    if (
      !terms(question) ||
      record.exchanges!.some((r) => terms(r.question) === terms(question))
    )
      return reject(
        400,
        "Ask a distinct, substantive question about the submitted work.",
      );
    record.exchanges!.push({
      reviewer: u.id,
      at: Date.now(),
      expertise: clean(d.expertise, 12),
      replication: clean(d.replication, 12),
      observation: clean(d.observation, 12),
      question,
    });
    return persist(record, author.uid, found.data);
  }
  const result = d.result;
  if (current && result === "pass" && (!own?.reply || d.oral !== true))
    return reject(
      400,
      "Obtain an author response and complete the oral examination before passing.",
    );
  const checks = d.checks;
  if (
    !Array.isArray(checks) ||
    !checks.every(
      (i) =>
        Number.isInteger(i) &&
        i >= 0 &&
        i < criteria(objective, record.studio).length,
    ) ||
    new Set(checks).size !== checks.length ||
    !(result === "revise" || result === "pass") ||
    (result === "pass" &&
      checks.length !== criteria(objective, record.studio).length)
  )
    return reject(400, "Check every required criterion to pass.");
  const decision: Decision = {
    reviewer: u.id,
    at: Date.now(),
    result,
    checks,
    rerun: clean(d.rerun, 12),
    finding: clean(d.finding, 12),
    ...(current ? { oral: d.oral === true } : {}),
    defense: panel ? clean(d.defense, 20) : "",
  };
  record.decisions.push(decision);
  return persist(record, author.uid, found.data);
  async function persist(record: RecordData, owner: string, previous: string) {
    const update = await db
      .prepare(
        "UPDATE progress SET data=? WHERE owner=? AND item=? AND data=? AND NOT EXISTS(SELECT 1 FROM progress WHERE owner=? AND item GLOB ? AND item>?)",
      )
      .bind(
        JSON.stringify(record),
        owner,
        item,
        previous,
        owner,
        start + "*",
        item,
      )
      .run();
    if (!update.meta.changes)
      return reject(409, "The revision or panel changed. Reopen the review.");
    return response({ ok: true });
  }
}
