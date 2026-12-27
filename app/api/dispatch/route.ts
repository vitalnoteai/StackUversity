import {
  origin,
  probe,
  release,
  type Release,
} from "../../../course/residency/operations";
export const dynamic = "force-dynamic";
export async function POST(
  req: Request,
  user: string | undefined,
  db: D1Database,
) {
  const reply = (state: unknown, status = 200) =>
    Response.json(state, {
      status,
      headers: { "Cache-Control": "private, no-store" },
    });
  if (
    req.headers.get("origin") !== new URL(req.url).origin ||
    !req.headers.get("content-type")?.includes("application/json")
  )
    return reply({}, 403);
  const raw = await req.text();
  if (raw.length > 1024) return reply({}, 413);
  let job: any;
  try {
    job = JSON.parse(raw);
  } catch {
    return reply({}, 400);
  }
  if (!job?.action) return reply({}, 400);

  const scope = job.practice ? "ops.dispatch-preview" : "ops.dispatch";
  let current: Release = origin;
  if (user) {
    const row = await db
      .prepare("SELECT data FROM progress WHERE owner=? AND item=?")
      .bind(user, scope)
      .first<{ data: string }>();
    if (row) current = JSON.parse(row.data);
  } else if (job.local) {
    const { rev, cut, share, phase, checked } = job.local;
    if (
      ![rev, cut, share, phase].every(Number.isSafeInteger) ||
      cut < 10 ||
      cut > 20 ||
      ![0, 10, 100].includes(share) ||
      ![0, 1, 2].includes(phase) ||
      typeof checked !== "boolean"
    )
      return reply({}, 400);
    current = { rev, cut, share, phase, checked };
  }
  const result = (r: Release) => ({
    state: r,
    mode: user ? "Private server • persisted" : "Preview server • session only",
    sample: job.action === "probe" ? probe(r) : null,
  });
  if (job.action === "read") return reply(result(current));
  if (current.rev !== job.rev) return reply(result(current), 409);
  const updated = release(current, job.action, job.cut);
  if (updated === current) return reply(result(current), 422);
  if (user) {
    const x = await db
      .prepare(
        "INSERT INTO progress(owner,item,at,data) VALUES(?,?,?,?) ON CONFLICT(owner,item) DO UPDATE SET at=excluded.at,data=excluded.data WHERE progress.at=?",
      )
      .bind(user, scope, updated.rev, JSON.stringify(updated), current.rev)
      .run();
    if (!x.meta.changes) return reply({}, 409);
  }
  return reply(result(updated));
}
