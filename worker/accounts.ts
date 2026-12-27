import { CompactEncrypt, compactDecrypt } from "jose";
import {
  type Env,
  Failure,
  reject,
  expired,
  unavailable,
  bytes,
  hash,
  secret,
  normalize,
  ownerEmail,
  provider,
  inspect,
  passwordLogin,
  invite,
  recover,
  validMail,
  validName,
  checkPassword,
} from "./identity";
export type Account = {
  id: number;
  uid: string;
  name: string;
  email: string;
  role: "student" | "owner";
  suspended: number;
  github_name: string | null;
  created: number;
  verified: number;
  last_login: number;
};
type Session = Account & {
  digest: string;
  proof: string;
  checked: number;
  method: string;
};
type Settings = { enrollment: number; generation: number };
type Fields = Record<string, unknown>;
const minute = 60_000,
  day = 1440 * minute;
export const cookieName = "__Host-stack";
export const cookie = (
  name: string,
  value: string,
  seconds: number,
  same = "Strict",
) =>
  name +
  "=" +
  value +
  "; Path=/; Secure; HttpOnly; SameSite=" +
  same +
  "; Max-Age=" +
  seconds;
export const takeCookie = (req: Request, name: string) =>
  (req.headers.get("Cookie") || "")
    .split(";")
    .map((x) => x.trim())
    .find((x) => x.startsWith(name + "="))
    ?.slice(name.length + 1) || "";
export const json = (out: unknown, session?: string) =>
  Response.json(out, { headers: session ? { "Set-Cookie": session } : {} });
export const field = (b: Fields, k: string) =>
  typeof b[k] === "string" ? (b[k] as string) : "";
const policy = async (env: Env) =>
  (await env.DB.prepare(
    "SELECT * FROM settings WHERE id=1",
  ).first<Settings>())!;
const hasOwner = async (env: Env) =>
  !!(await env.DB.prepare(
    "SELECT id FROM accounts WHERE id=1 AND role='owner'",
  ).first());
const find = (env: Env, email: string) =>
  env.DB.prepare("SELECT * FROM accounts WHERE email=?")
    .bind(email)
    .first<Account>();
export const audit = (
  env: Env,
  a: number,
  event: string,
  target: number | null = null,
) =>
  env.DB.prepare(
    "INSERT INTO audit(actor,event,target,at) VALUES(?,?,?,?)",
  ).bind(a, event, target, Date.now());
const expose = (a: Account) => ({
  id: a.id,
  uid: a.uid,
  name: a.name,
  email: a.email,
  owner: a.id === 1 && a.role === "owner",
  github: a.github_name,
  created: a.created,
  verified: a.verified,
});
const closed = () => reject(403, "Registration is closed.");
const signedOut = () => json({ ok: true }, cookie(cookieName, "", 0));
const validOwner = (a: Account, env: Env) =>
  a.id !== 1 || (a.role === "owner" && a.email === ownerEmail(env));
export async function limit(
  env: Env,
  key: string,
  max: number,
  period = 15 * minute,
) {
  const now = Date.now();
  const row = await env.DB.prepare(
    "INSERT INTO limits(bucket,n,until) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET n=CASE WHEN until<=? THEN 1 ELSE n+1 END, until=CASE WHEN until<=? THEN excluded.until ELSE until END RETURNING n",
  )
    .bind(await hash(key), now + period, now, now)
    .first<{ n: number }>();
  if (!row || row.n > max)
    reject(429, "Too many attempts. Wait a few minutes and try again.");
}
const key = (raw: string) =>
  Uint8Array.from(raw.match(/../g)!, (x) => parseInt(x, 16));
export async function issue(
  env: Env,
  a: Account,
  refresh: string,
  method = "password",
) {
  if (!a || a.suspended || !validOwner(a, env)) return expired();
  const raw = secret(),
    now = Date.now(),
    life = method === "github" ? day : a.id === 1 ? 7 * day : 14 * day;
  const proof = refresh
    ? await new CompactEncrypt(bytes(refresh))
        .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
        .encrypt(key(raw))
    : "";
  const ops = await env.DB.batch([
    env.DB.prepare(
      "INSERT INTO sessions(digest,account,created,expires,checked,proof,method) SELECT ?,id,?,?,?,?,? FROM accounts WHERE id=? AND suspended=0",
    ).bind(await hash(raw), now, now + life, now, proof, method, a.id),
    env.DB.prepare("UPDATE accounts SET last_login=? WHERE id=?").bind(
      now,
      a.id,
    ),
    audit(env, a.id, "login." + method),
    env.DB.prepare(
      "DELETE FROM sessions WHERE account=? AND digest IN (SELECT digest FROM sessions WHERE account=? ORDER BY created DESC LIMIT -1 OFFSET 12)",
    ).bind(a.id, a.id),
  ]);
  if (!ops[0].meta.changes) return expired();
  return json({ user: expose(a) }, cookie(cookieName, raw, life / 1000));
}
export async function session(req: Request, env: Env, required = true) {
  const raw = takeCookie(req, cookieName);
  if (!/^[0-9a-f]{64}$/.test(raw)) return required ? expired() : null;
  const digest = await hash(raw),
    now = Date.now();
  const s = await env.DB.prepare(
    "SELECT a.*,s.digest,s.proof,s.checked,s.method FROM sessions s JOIN accounts a ON s.account=a.id WHERE digest=? AND expires>? AND a.suspended=0",
  )
    .bind(digest, now)
    .first<Session>();
  if (!s || !validOwner(s, env)) return required ? expired() : null;
  if (s.method === "password" && now - s.checked >= 3 * minute) {
    try {
      const { plaintext } = await compactDecrypt(s.proof, key(raw), {
        keyManagementAlgorithms: ["dir"],
        contentEncryptionAlgorithms: ["A256GCM"],
      });
      const t = await provider(env, "refresh", {
        grant_type: "refresh_token",
        refresh_token: new TextDecoder().decode(plaintext),
      });
      if (!t.id_token || !t.refresh_token) return unavailable();
      const id = await inspect(env, t.id_token);
      if (
        id.localId !== s.uid ||
        !id.emailVerified ||
        normalize(id.email) !== s.email
      )
        expired();
      const proof = await new CompactEncrypt(bytes(t.refresh_token))
        .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
        .encrypt(key(raw));
      await env.DB.prepare(
        "UPDATE sessions SET checked=?,proof=? WHERE digest=?",
      )
        .bind(now, proof, digest)
        .run();
    } catch (e) {
      if (e instanceof Failure && e.status === 401) {
        await env.DB.prepare("DELETE FROM sessions WHERE digest=?")
          .bind(digest)
          .run();
        return required ? expired() : null;
      }
      throw e;
    }
  }
  return s;
}
export async function info(req: Request, env: Env) {
  const configured = validMail(ownerEmail(env)) && !!env.FIREBASE_WEB_KEY;
  if (!configured)
    return json({ configured: false, registration: false, user: null });
  const [u, p, active] = await Promise.all([
    session(req, env, false),
    policy(env),
    hasOwner(env),
  ]);
  return json({
    configured,
    registration: active && !!p.enrollment,
    activation: !active,
    github: !!(env.GH_CLIENT_ID && env.GH_CLIENT_SECRET),
    user: u ? expose(u) : null,
  });
}
export async function access(req: Request, env: Env, op: string, b: Fields) {
  if (!validMail(ownerEmail(env)) || !env.FIREBASE_WEB_KEY)
    return unavailable();
  const email = normalize(field(b, "email"));
  if (!validMail(email)) return reject(400, "Enter a valid email address.");
  await limit(
    env,
    "ip:" + (req.headers.get("CF-Connecting-IP") || "local"),
    45,
  );
  if (op === "login") await limit(env, "auth:" + email, 12);
  const [a, p, active] = await Promise.all([
    find(env, email),
    policy(env),
    hasOwner(env),
  ]);
  const owner = email === ownerEmail(env);
  if (op === "register" || op === "activate") {
    if (
      op === "activate" ? active || !owner : !active || !p.enrollment || owner
    )
      return closed();
    await limit(env, "mail:" + email, 4);
    const name = field(b, "name").trim();
    if (!validName(name))
      return reject(400, "Enter a name up to 60 characters.");
    if (!a) {
      await env.DB.prepare(
        "INSERT INTO invitations(email,name,generation,until) VALUES(?,?,?,?) ON CONFLICT(email) DO UPDATE SET name=excluded.name,generation=excluded.generation,until=excluded.until",
      )
        .bind(email, name, p.generation, Date.now() + day)
        .run();
      await invite(env, email);
    }
    return json({ sent: true });
  }
  const pending = await env.DB.prepare(
    "SELECT * FROM invitations WHERE email=? AND until>? AND generation=?",
  )
    .bind(email, Date.now(), p.generation)
    .first<{ name: string }>();
  const changing = await env.DB.prepare(
    "SELECT * FROM accounts WHERE pending_email=? AND id>1 AND suspended=0",
  )
    .bind(email)
    .first<Account>();
  if (op === "recover") {
    await limit(env, "mail:" + email, 4);
    if (changing || (a && !a.suspended) || (pending && (owner || p.enrollment)))
      await recover(env, email);
    return json({ sent: true });
  }
  if (op !== "login") return reject(404, "Unknown action.");
  if (
    (!a &&
      !changing &&
      (!pending || (owner ? active : !p.enrollment || !active))) ||
    a?.suspended
  )
    return reject(
      401,
      "Check your sign-in details or request a password reset.",
    );
  const password = field(b, "password");
  if (!password || password.length > 512) return expired();
  const { user, token, refresh } = await passwordLogin(env, email, password);
  if (!user.emailVerified) {
    await limit(env, "verify:" + email, 3);
    await provider(env, "sendOobCode", {
      requestType: "VERIFY_EMAIL",
      idToken: token,
    });
    return json({ verify: true });
  }
  let account = a;
  if (!a && changing && changing.uid === user.localId && !owner) {
    await env.DB.batch([
      env.DB.prepare(
        "UPDATE accounts SET email=?,pending_email=NULL,verified=? WHERE uid=? AND pending_email=? AND role='student'",
      ).bind(email, Date.now(), user.localId, email),
      env.DB.prepare("DELETE FROM sessions WHERE account=?").bind(changing.id),
      audit(env, changing.id, "email.changed"),
    ]);
    account = await find(env, email);
  }
  if (!account) {
    // Final check is in one database statement, including invitation generation.
    const now = Date.now();
    const result = await env.DB.prepare(
      "INSERT OR IGNORE INTO accounts(id,uid,email,name,role,created,verified,last_login) SELECT ?,?,?,i.name,?,?,?,? FROM invitations i JOIN settings g ON g.id=1 WHERE i.email=? AND i.generation=g.generation AND i.until>? AND ((?=1 AND NOT EXISTS(SELECT 1 FROM accounts)) OR (?=0 AND g.enrollment=1 AND EXISTS(SELECT 1 FROM accounts WHERE id=1)))",
    )
      .bind(
        owner ? 1 : null,
        user.localId,
        email,
        owner ? "owner" : "student",
        now,
        now,
        now,
        email,
        now,
        +owner,
        +owner,
      )
      .run();
    account = await find(env, email);
    if (!account) return closed();
    if (result.meta.changes)
      await env.DB.batch([
        env.DB.prepare("DELETE FROM invitations WHERE email=?").bind(email),
        audit(env, account.id, "account.verified"),
      ]);
  }
  if (
    account.uid !== user.localId ||
    account.suspended ||
    owner !== (account.role === "owner")
  )
    return expired();
  return issue(env, account, refresh);
}
export async function confirm(env: Env, u: Account, b: Fields) {
  await limit(env, "confirm:" + u.id, 10);
  const password = field(b, "password");
  if (!password) return reject(400, "Confirm your current password.");
  const t = await passwordLogin(env, u.email, password).catch((e) => {
    if (e instanceof Failure && e.status === 401)
      reject(403, "Check your current password.");
    throw e;
  });
  if (!t.user.emailVerified || t.user.localId !== u.uid) return expired();
  return t.token;
}
export async function account(
  req: Request,
  env: Env,
  u: Session,
  op: string,
  b: Fields,
) {
  const db = env.DB;
  if (op === "logout") {
    await db
      .prepare("DELETE FROM sessions WHERE digest=?")
      .bind(u.digest)
      .run();
    return signedOut();
  }
  if (op === "profile") {
    const name = field(b, "name").trim();
    if (!validName(name))
      return reject(400, "Enter a name up to 60 characters.");
    await db
      .prepare("UPDATE accounts SET name=? WHERE id=?")
      .bind(name, u.id)
      .run();
    return json({ user: expose({ ...u, name }) });
  }
  if (op === "sessions") {
    const { results } = await db
      .prepare(
        "SELECT created,expires,method,digest=? AS current FROM sessions WHERE account=? AND expires>? ORDER BY created DESC",
      )
      .bind(u.digest, u.id, Date.now())
      .all();
    return json({ sessions: results });
  }
  if (op === "logout-all") {
    await db.batch([
      db.prepare("DELETE FROM sessions WHERE account=?").bind(u.id),
      audit(env, u.id, "logout.all"),
    ]);
    return signedOut();
  }
  if (op === "unlink") {
    await confirm(env, u, b);
    await db.batch([
      db
        .prepare("UPDATE accounts SET github=NULL,github_name=NULL WHERE id=?")
        .bind(u.id),
      db
        .prepare("DELETE FROM sessions WHERE account=? AND method='github'")
        .bind(u.id),
      audit(env, u.id, "github.unlinked"),
    ]);
    return u.method === "github"
      ? signedOut()
      : json({ user: expose({ ...u, github_name: null }) });
  }
  if (op === "email") {
    if (u.id === 1) return reject(403, "The owner address is permanent.");
    const email = normalize(field(b, "email"));
    if (!validMail(email) || email === ownerEmail(env) || email === u.email)
      return reject(400, "Choose a different email address.");
    const token = await confirm(env, u, b);
    await limit(env, "address:" + u.id, 3);
    if (await find(env, email))
      return reject(400, "Unable to use that address.");
    await provider(env, "sendOobCode", {
      requestType: "VERIFY_AND_CHANGE_EMAIL",
      idToken: token,
      newEmail: email,
    });
    await db
      .prepare("UPDATE accounts SET pending_email=? WHERE id=? AND id>1")
      .bind(email, u.id)
      .run();
    return json({ sent: true });
  }
  if (op === "password") {
    checkPassword(field(b, "next"));
    const idToken = await confirm(env, u, b);
    await provider(env, "update", {
      idToken,
      password: field(b, "next"),
      returnSecureToken: true,
    });
    await db.batch([
      db.prepare("DELETE FROM sessions WHERE account=?").bind(u.id),
      audit(env, u.id, "password.changed"),
    ]);
    return signedOut();
  }
  if (op === "delete") {
    if (u.id === 1) return reject(403, "The owner account is permanent.");
    if (b.confirm !== "DELETE") return reject(400, "Type DELETE to confirm.");
    const idToken = await confirm(env, u, b);
    await provider(env, "delete", { idToken });
    await db.batch([
      db.prepare("DELETE FROM progress WHERE owner=?").bind(u.uid),
      db.prepare("DELETE FROM accounts WHERE id=? AND id>1").bind(u.id),
      audit(env, u.id, "account.removed"),
    ]);
    return signedOut();
  }
  return reject(404, "Unknown action.");
}
export async function admin(
  req: Request,
  env: Env,
  u: Session,
  op: string,
  b: Fields,
) {
  if (u.id !== 1 || u.role !== "owner" || !validOwner(u, env))
    return reject(403, "Owner access required.");
  const db = env.DB;
  if (op === "list") {
    const query = new URL(req.url).searchParams;
    const start = Math.max(
      0,
      Math.min(1e7, parseInt(query.get("start") || "0") || 0),
    );
    const term = (query.get("q") || "").slice(0, 120);
    const search =
      "instr(lower(email),lower(?))>0 OR instr(lower(name),lower(?))>0";
    const [p, stats, users, events] = await Promise.all([
      policy(env),
      db
        .prepare(
          "SELECT count(*) AS total,sum(suspended) AS paused, (SELECT count(*) FROM invitations WHERE until>? AND generation=(SELECT generation FROM settings)) AS pending FROM accounts",
        )
        .bind(Date.now())
        .first(),
      db
        .prepare(
          "SELECT id,name,email,role,verified,created,last_login,suspended,(SELECT count(*) FROM progress WHERE owner=a.uid AND item GLOB 'pass.*') AS passed FROM accounts a WHERE " +
            search +
            " ORDER BY id LIMIT 26 OFFSET ?",
        )
        .bind(term, term, start)
        .all(),
      db
        .prepare(
          "SELECT actor,event,target,at FROM audit ORDER BY id DESC LIMIT 25",
        )
        .all(),
    ]);
    return json({
      registration: !!p.enrollment,
      stats,
      users: users.results.slice(0, 25),
      more: users.results.length > 25,
      events: events.results,
    });
  }
  await confirm(env, u, b);
  if (op === "registration" && typeof b.open === "boolean") {
    await db.batch([
      db
        .prepare(
          "UPDATE settings SET enrollment=?,generation=generation+1 WHERE enrollment<>? AND id=1",
        )
        .bind(+b.open, +b.open),
      db.prepare(
        "DELETE FROM invitations WHERE generation<>(SELECT generation FROM settings WHERE id=1)",
      ),
      audit(env, u.id, b.open ? "registration.opened" : "registration.closed"),
    ]);
    return json({ registration: b.open });
  }
  const id = Number(b.id);
  if (!Number.isSafeInteger(id) || id <= 1)
    return reject(403, "The owner account is permanent.");
  const a = await db
    .prepare("SELECT id FROM accounts WHERE id=? AND role='student'")
    .bind(id)
    .first();
  if (!a) return reject(404, "Account not found.");
  if (!["suspend", "resume", "revoke"].includes(op))
    return reject(400, "Unknown action.");
  const ops = [
    db.prepare("DELETE FROM sessions WHERE account=?").bind(id),
    audit(env, u.id, "account." + op, id),
  ];
  if (op !== "revoke")
    ops.push(
      db
        .prepare(
          "UPDATE accounts SET suspended=? WHERE id=? AND role='student'",
        )
        .bind(+(op === "suspend"), id),
    );
  await db.batch(ops);
  return json({ ok: true });
}
