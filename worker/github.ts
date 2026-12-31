// OAuth is an optional second sign-in method. It never creates or promotes an account.
import { type Env, secret, hash, bytes, reject, expired } from "./identity";
import {
  type Account,
  session,
  issue,
  confirm,
  cookie,
  takeCookie,
  audit,
  limit,
} from "./accounts";
const binding = "__Host-github";
const endpoint = "/api/github/callback";
export async function github(
  req: Request,
  env: Env,
  action: string,
  fields: Record<string, unknown>,
) {
  const url = new URL(req.url);
  if (!env.GH_CLIENT_ID || !env.GH_CLIENT_SECRET)
    return reject(404, "GitHub sign-in is unavailable.");
  const redirect_uri = url.origin + endpoint,
    client_id = env.GH_CLIENT_ID;
  if (action === "start" || action === "link") {
    await limit(
      env,
      "gh:" + (req.headers.get("CF-Connecting-IP") || "local"),
      40,
    );
    const s = await session(req, env, false);
    if (action === "link") {
      if (!s || req.headers.get("X-Stack-Account") !== s.uid) return expired();
      await confirm(env, s, fields);
    } else if (s) return reject(409, "Sign out before switching accounts.");
    const state = secret(),
      verifier = secret();
    const challenge = btoa(
      String.fromCharCode(
        ...new Uint8Array(
          await crypto.subtle.digest("SHA-256", bytes(verifier)),
        ),
      ),
    )
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replaceAll("=", "");
    await env.DB.prepare(
      "INSERT INTO oauth(state,account,expires) VALUES(?,?,?)",
    )
      .bind(await hash(state + verifier), s?.id ?? null, Date.now() + 600000)
      .run();
    const params = new URLSearchParams({
      client_id,
      redirect_uri,
      state,
      code_challenge: challenge,
      code_challenge_method: "S256",
    });
    return Response.json(
      { url: "https://github.com/login/oauth/authorize?" + params },
      { headers: { "Set-Cookie": cookie(binding, verifier, 600, "Lax") } },
    );
  }
  if (action !== "callback") return reject(404, "Unknown action.");
  const finish = (ok: boolean, auth?: Response) => {
    const headers = new Headers({
      Location: url.origin + "/?github=" + (ok ? "connected" : "failed"),
    });
    headers.append("Set-Cookie", cookie(binding, "", 0, "Lax"));
    if (auth) headers.append("Set-Cookie", auth.headers.get("Set-Cookie")!);
    return new Response(null, { status: 303, headers });
  };
  const state = url.searchParams.get("state"),
    code = url.searchParams.get("code"),
    verifier = takeCookie(req, binding);
  if (!state || !code || !verifier) return finish(false);
  const row = await env.DB.prepare(
    "DELETE FROM oauth WHERE state=? AND expires>? RETURNING account",
  )
    .bind(await hash(state + verifier), Date.now())
    .first<{ account: number | null }>();
  if (!row) return finish(false);
  const token = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json" },
    body: new URLSearchParams({
      code,
      client_id,
      client_secret: env.GH_CLIENT_SECRET,
      redirect_uri,
      code_verifier: verifier,
    }),
    redirect: "manual",
  });
  if (!token.ok) return finish(false);
  const { access_token } = await token.json<{ access_token?: string }>();
  if (!access_token) return finish(false);
  const profile = await fetch("https://api.github.com/user", {
    headers: {
      "User-Agent": "StackUversity",
      Authorization: "Bearer " + access_token,
      Accept: "application/vnd.github+json",
    },
    redirect: "manual",
  });
  if (!profile.ok) return finish(false);
  const { id, login } = await profile.json<{ id: number; login: string }>();
  if (!Number.isSafeInteger(id) || !login) return finish(false);
  if (row.account) {
    const r = await env.DB.prepare(
      "UPDATE OR IGNORE accounts SET github=?,github_name=? WHERE id=? AND suspended=0 AND github IS NULL",
    )
      .bind(String(id), login, row.account)
      .run();
    if (!r.meta.changes) return finish(false);
    await audit(env, row.account, "github.linked").run();
    return finish(true);
  }
  const a = await env.DB.prepare(
    "SELECT * FROM accounts WHERE github=? AND suspended=0",
  )
    .bind(String(id))
    .first<Account>();
  if (!a) return finish(false);
  return finish(true, await issue(env, a, "", "github"));
}
