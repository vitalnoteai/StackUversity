import { makeForm, accepted } from "../../../db/practicals";
export const dynamic = "force-dynamic";
// Older clients persist and return just the numeric seed. Reserve the next
// range for mixed-volume operations forms so existing drafts keep their cases.
const seedRange = 2 ** 32;
export async function POST(req: Request) {
  const reply = (result: any, status = 200) =>
    Response.json(result, {
      status,
      headers: { "Cache-Control": "private, no-store" },
    });
  if (
    req.headers.get("origin") !== new URL(req.url).origin ||
    !req.headers.get("content-type")?.includes("application/json")
  )
    return reply({}, 403);
  const raw = await req.text();
  if (raw.length > 1500) return reply({}, 413);
  let data: any;
  try {
    data = JSON.parse(raw);
  } catch {
    return reply({}, 400);
  }
  if (!Number.isInteger(data?.i) || data.i < 0 || data.i >= 6)
    return reply({}, 400);
  const { i } = data;
  if (data.seed === undefined) {
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];
    const { task, inputs } = makeForm(i, seed);
    return reply({ seed: i === 3 ? seedRange + seed : seed, task, inputs });
  }
  if (
    !Number.isInteger(data.seed) ||
    data.seed < 0 ||
    data.seed >= (i === 3 ? 2 : 1) * seedRange
  )
    return reply({}, 400);
  const version = data.seed >= seedRange ? 2 : 1;
  const { answers } = makeForm(i, data.seed % seedRange, version);
  return reply({ ok: accepted(answers, data.outputs) });
}
