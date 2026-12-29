import { makeForm, accepted } from "../../../db/practicals";
export const dynamic = "force-dynamic";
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
    return reply({ seed, task, inputs });
  }
  if (!Number.isInteger(data.seed) || data.seed < 0 || data.seed > 4294967295)
    return reply({}, 400);
  const { answers } = makeForm(i, data.seed);
  const ok = accepted(answers, data.outputs);
  // Reveal the answer only after one numeric result is submitted.
  if (
    !Array.isArray(data.outputs) ||
    data.outputs.length !== answers.length ||
    !Number.isSafeInteger(data.outputs[0])
  )
    return reply({ ok });
  const mismatches = answers.flatMap((expected, index) =>
    data.outputs[index] === expected ? [] : [{ index, expected }],
  );
  return reply({ ok, mismatches });
}
