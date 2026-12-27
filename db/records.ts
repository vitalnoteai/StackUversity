const reply = (result: unknown, status = 200) =>
  Response.json(result, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export async function readProgress(owner: string | undefined, db: D1Database) {
  if (!owner) return reply({}, 401);
  const { results } = await db
    .prepare(
      "SELECT item,at,data FROM progress WHERE owner=? AND item NOT LIKE 'ops.%'",
    )
    .bind(owner)
    .all<{ item: string; at: number; data: string }>();
  return reply(
    Object.fromEntries(
      results.map((x) => [x.item, { at: x.at, ...JSON.parse(x.data) }]),
    ),
  );
}
// A cursor belongs to one signed-in learner. Page large portfolios by database
// write order so a delayed phone update cannot disappear behind a newer timestamp.
export async function changes(owner: string, db: D1Database, after: number) {
  if (!Number.isSafeInteger(after) || after < 0) return reply({}, 400);
  const { results } = await db
    .prepare(
      "SELECT item,at,data,seq FROM progress WHERE owner=? AND seq>? AND item NOT LIKE 'ops.%' ORDER BY seq LIMIT 20",
    )
    .bind(owner, after)
    .all<{ item: string; at: number; data: string; seq: number }>();
  return reply({
    cursor: results.at(-1)?.seq ?? after,
    more: results.length === 20,
    items: Object.fromEntries(
      results.map((x) => [x.item, { at: x.at, ...JSON.parse(x.data) }]),
    ),
  });
}
export async function writeProgress(
  owner: string | undefined,
  db: D1Database,
  req: Request,
) {
  if (!owner) return reply({}, 401);
  if (
    new URL(req.url).origin !== req.headers.get("origin") ||
    !req.headers.get("content-type")?.includes("application/json")
  )
    return reply({}, 403);
  const raw = await req.text();
  if (raw.length > 100000) return reply({}, 413);
  let records;
  try {
    records = JSON.parse(raw);
  } catch {
    return reply({}, 400);
  }
  if (!records || typeof records !== "object" || Array.isArray(records))
    return reply({}, 400);
  const entries = Object.entries(
    records as Record<string, { at: number; value: unknown }>,
  );
  if (!entries.length || entries.length > 25) return reply({}, 400);
  const ops = [];
  for (const [k, item] of entries) {
    if (!item || typeof item !== "object") return reply({}, 400);
    const { at, value } = item;
    const data = JSON.stringify({ value });
    if (
      !/^(pass|retry|draft|review|stage|proof|avatar)[.a-z0-9-]{1,70}$/i.test(
        k,
      ) ||
      !Number.isSafeInteger(at) ||
      at > Date.now() + 86400000 ||
      at <= 0 ||
      data.length > (/^(draft|proof)\.studio\./.test(k) ? 65000 : 15000)
    )
      return reply({}, 400);
    ops.push(
      db
        .prepare(
          "INSERT INTO progress(owner,item,at,data,seq) VALUES(?,?,?,?,(SELECT COALESCE(MAX(seq),0)+1 FROM progress WHERE owner=?)) ON CONFLICT(owner,item) DO UPDATE SET at=excluded.at, data=excluded.data, seq=excluded.seq WHERE excluded.at > progress.at",
        )
        .bind(owner, k, at, data, owner),
    );
  }
  await db.batch(ops);
  return reply({ ok: true });
}
