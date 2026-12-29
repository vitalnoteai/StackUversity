import python from "../app/python-integrity.json" with { type: "json" };
import { fieldwork } from "./fieldwork";
import { type Env, Failure, reject, expired } from "./identity";
import { access, account, admin, info, session } from "./accounts";
import { github } from "./github";
import { POST as dispatch } from "../app/api/dispatch/route";
import { POST as exam } from "../app/api/assessment/route";
import { changes, readProgress, writeProgress } from "../db/records";

async function body(req: Request, max: number) {
  const reader = req.body?.getReader();
  if (!reader) return reject(400, "Request body required.");
  const parts: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) {
      await reader.cancel();
      return reject(413, "Request too large.");
    }
    parts.push(new Uint8Array(value));
  }
  return new Blob(parts).text();
}
async function routes(request: Request, env: Env) {
  const url = new URL(request.url),
    path = url.pathname,
    method = request.method;
  if (
    url.protocol !== "https:" &&
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
  )
    return reject(403, "HTTPS required.");
  if (!path.startsWith("/api/")) {
    if (!["GET", "HEAD"].includes(method))
      return reject(405, "Method not allowed.");
    if (path === "/") url.pathname = "/index.html";
    return env.ASSETS.fetch(new Request(url, request));
  }
  if (
    request.headers.get("Sec-Fetch-Site") === "cross-site" &&
    path !== "/api/github/callback"
  )
    return reject(403, "Same-origin requests only.");
  if (method === "GET" && path === "/api/session") return info(request, env);
  if (method === "GET" && path === "/api/github/callback")
    return github(request, env, "callback", {});
  if (!["GET", "POST"].includes(method))
    return reject(405, "Method not allowed.");
  if (
    method === "GET" &&
    !["/api/progress", "/api/admin/list", "/api/account/sessions"].includes(
      path,
    )
  )
    return reject(405, "Method not allowed.");
  let data: Record<string, unknown> = {},
    req = request;
  if (method === "POST") {
    if (
      request.headers.get("origin") !== url.origin ||
      request.headers.get("Content-Type")?.split(";")[0].trim() !==
        "application/json"
    )
      return reject(403, "Same-origin JSON required.");
    const raw = await body(request, path === "/api/progress" ? 400000 : 8192);
    try {
      data = JSON.parse(raw);
    } catch {
      return reject(400, "Invalid JSON.");
    }
    if (!data || typeof data !== "object" || Array.isArray(data))
      return reject(400, "Invalid request.");
    req = new Request(url, { method, headers: request.headers, body: raw });
  }
  const [, api, section, op, extra] = path.split("/");
  if (extra !== undefined) return reject(404, "Endpoint not found.");
  if (section === "auth" && method === "POST")
    return access(req, env, op, data);
  if (section === "github" && method === "POST" && op !== "callback")
    return github(req, env, op, data);
  const u = await session(req, env);
  if (!u || req.headers.get("X-Stack-Account") !== u.uid) return expired();
  if (section === "account") return account(req, env, u, op, data);
  if (section === "admin") return admin(req, env, u, op, data);
  if (
    path === "/api/progress" &&
    method === "GET" &&
    url.searchParams.has("after")
  )
    return changes(u.uid, env.DB, Number(url.searchParams.get("after")));
  if (path === "/api/progress")
    return method === "GET"
      ? readProgress(u.uid, env.DB)
      : writeProgress(u.uid, env.DB, req);
  if (path === "/api/fieldwork") return fieldwork(env, u, data);
  if (path === "/api/assessment") return exam(req);
  if (path === "/api/dispatch") return dispatch(req, u.uid, env.DB);
  return reject(404, "Endpoint not found.");
}
export default {
  async fetch(req: Request, env: Env) {
    const path = new URL(req.url).pathname;
    let res: Response;
    try {
      res = await routes(req, env);
    } catch (e) {
      res =
        e instanceof Failure
          ? Response.json({ error: e.message }, { status: e.status })
          : Response.json(
              { error: "Service unavailable. Please try again." },
              { status: 503 },
            );
    }
    const h = new Headers(res.headers);
    h.set("X-Content-Type-Options", "nosniff");
    h.set("Referrer-Policy", "no-referrer");
    h.set("X-Frame-Options", "DENY");
    h.set(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    );
    h.set("Strict-Transport-Security", "max-age=31536000");
    h.set("Cross-Origin-Resource-Policy", "same-origin");
    h.set(
      "Content-Security-Policy",
      `default-src 'none'; script-src 'self' 'wasm-unsafe-eval' '${python.pin}'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self'; frame-src 'self'; manifest-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'; object-src 'none'`,
    );
    h.set(
      "Cache-Control",
      path.startsWith("/api/") ? "private, no-store" : "no-store",
    );
    return new Response(res.body, { status: res.status, headers: h });
  },
  async scheduled(_: unknown, env: Env) {
    const now = Date.now();
    await env.DB.batch(
      ["sessions", "oauth", "invitations", "limits"].map((table) =>
        env.DB.prepare(
          "DELETE FROM " +
            table +
            " WHERE " +
            (["sessions", "oauth"].includes(table) ? "expires" : "until") +
            "<=?",
        ).bind(now),
      ),
    );
  },
};
