import { strict as assert } from "node:assert";
import { build } from "esbuild";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";
import { readFileSync } from "node:fs";
// Real Worker runtime and D1. Only external providers are replaced in this harness.
const origin = "https://example.test",
  owner = "owner@example.test",
  learner = "a@example.test",
  pw = "a synthetic passphrase 2026",
  other = "test@example.test";
const people = new Map(),
  mail = [],
  githubUser = { id: 7832, login: "test-person" };
const userForToken = (token) =>
  [...people.values()].find((p) => p.token === token || p.refresh === token);
async function mock(req) {
  const url = new URL(req.url),
    op = url.pathname.split(":").pop();
  const error = (message) =>
    Response.json({ error: { message } }, { status: 400 });
  if (
    url.hostname === "github.com" &&
    url.pathname === "/login/oauth/access_token"
  )
    return Response.json({ access_token: "fake" });
  if (url.hostname === "api.github.com" && url.pathname === "/user")
    return Response.json(githubUser);
  if (url.hostname === "securetoken.googleapis.com") {
    const p = userForToken(
      new URLSearchParams(await req.text()).get("refresh_token"),
    );
    return p
      ? Response.json({ id_token: p.token, refresh_token: p.refresh })
      : error("INVALID_REFRESH_TOKEN");
  }
  assert.equal(url.hostname, "identitytoolkit.googleapis.com");
  const b = await req.json();
  const p = people.get(b.email) || userForToken(b.idToken);
  if (op === "signUp") {
    if (p) return error("EMAIL_EXISTS");
    const localId = "uid-" + (people.size + 1);
    const item = {
      localId,
      email: b.email,
      password: b.password,
      emailVerified: false,
      token: crypto.randomUUID(),
      refresh: crypto.randomUUID(),
    };
    people.set(b.email, item);
    return Response.json({ localId });
  }
  if (op === "signInWithPassword") {
    if (!p || p.password !== b.password)
      return error("INVALID_LOGIN_CREDENTIALS");
    return Response.json({
      localId: p.localId,
      idToken: p.token,
      refreshToken: p.refresh,
    });
  }
  if (op === "lookup")
    return Response.json({
      users: p
        ? [
            {
              localId: p.localId,
              email: p.email,
              emailVerified: p.emailVerified,
            },
          ]
        : [],
    });
  if (op === "sendOobCode") {
    if (!p) return error("EMAIL_NOT_FOUND");
    mail.push([p.email, b.requestType, b.newEmail]);
    return Response.json({ email: p.email });
  }
  if (op === "update") {
    p.password = b.password;
    return Response.json({ localId: p.localId });
  }
  if (op === "delete") {
    people.delete(p.email);
    return Response.json({});
  }
  throw Error(op);
}
const { outputFiles } = await build({
  entryPoints: ["worker/index.ts"],
  bundle: true,
  format: "esm",
  target: "es2022",
  write: false,
  platform: "browser",
});
const mf = new Miniflare(
  convertV4MiniflareOptions({
    workers: [
      {
        name: "stackuversity",
        modules: true,
        script: outputFiles[0].text,
        compatibilityDate: "2026-12-10",
        d1Databases: ["DB"],
        bindings: {
          OWNER_EMAIL: owner,
          FIREBASE_WEB_KEY: "test",
          GH_CLIENT_ID: "mock",
          GH_CLIENT_SECRET: "mock",
        },
        outboundService: mock,
      },
    ],
  }),
);
let requests = 0;
try {
  const db = await mf.getD1Database("DB");
  for (const file of [
    "0000_dark_hex",
    "0001_accounts",
    "0002_progress_cursor",
  ]) {
    const source = readFileSync("drizzle/" + file + ".sql", "utf8").replace(
      /^--.*$/gm,
      "",
    );
    for (const s of source
      .split(/;\s*(?=CREATE |UPDATE progress|INSERT INTO settings|$)/g)
      .filter((s) => s.trim()))
      await db.prepare(s).run();
  }
  const ctx = () => ({ cookie: "", uid: "" });
  const a = ctx(),
    b = ctx(),
    c = ctx(),
    d = ctx(),
    anonymous = ctx();
  async function call(device, path, data, status = 200, headers = {}) {
    const r = await mf.dispatchFetch(origin + "/api/" + path, {
      method: data === undefined ? "GET" : "POST",
      headers: {
        origin,
        "Content-Type": "application/json",
        cookie: device.cookie,
        "X-Stack-Account": device.uid,
        "CF-Connecting-IP": "192.0.2." + Math.floor(++requests / 20),
        ...headers,
      },
      body: data === undefined ? undefined : JSON.stringify(data),
      redirect: "manual",
    });
    const result =
      r.status === 303
        ? { location: r.headers.get("Location") }
        : await r.json();
    assert.equal(
      r.status,
      status,
      path + " " + JSON.stringify(result).slice(0, 120),
    );
    assert.equal(r.headers.get("cache-control"), "private, no-store");
    assert.equal(r.headers.get("x-frame-options"), "DENY");
    assert.match(
      r.headers.get("Content-Security-Policy"),
      /frame-ancestors 'none'/,
    );
    const cookie = r.headers.get("Set-cookie");
    if (cookie?.startsWith("__Host-stack=")) {
      assert.match(cookie, /Path=\/; Secure; HttpOnly; SameSite=Strict/);
      device.cookie = cookie.split(";")[0];
    }
    if (result.user) device.uid = result.user.uid;
    if (cookie?.startsWith("__Host-github="))
      result.stateCookie = cookie.split(";")[0];
    return result;
  }
  const pending = (device, email, op = "register") =>
    call(device, "auth/" + op, { email, name: "Student" });
  const login = (device, email, status = 200, password = pw) =>
    call(device, "auth/login", { email, password }, status);
  async function verify(device, email) {
    const p = people.get(email);
    assert(p);
    assert.notEqual(p.password, pw);
    assert.deepEqual(mail.at(-1).slice(0, 2), [email, "PASSWORD_RESET"]);
    p.password = pw;
    assert((await login(device, email)).verify);
    assert.equal(mail.at(-1)[1], "VERIFY_EMAIL");
    p.emailVerified = true;
    const res = await login(device, email);
    assert(res.user.verified);
    return res.user;
  }
  assert.equal((await call(a, "session")).registration, false);
  await call(a, "auth/register", { email: learner, name: "Student" }, 403);
  await call(a, "auth/activate", { email: learner, name: "Student" }, 403);
  await call(a, "auth/activate", { email: owner, name: "A" }, 403, {
    origin: "https://cross.test",
  });
  await call(a, "auth/activate", { email: owner, name: "A" }, 403, {
    "content-type": "text/plain",
  });
  await call(a, "auth/login", { x: "X".repeat(8500) }, 413);
  await call(a, "progress", undefined, 401);
  await call(a, "assessment", { i: 0 }, 401);
  await call(a, "dispatch", { action: "read" }, 401);
  assert.equal(mail.length, 0);
  await assert.rejects(db.prepare("UPDATE settings SET enrollment=1").run());
  await pending(a, owner, "activate");
  await login(a, owner, 401);
  await call(a, "auth/register", { email: learner, name: "Student" }, 403);
  assert.equal(
    (await db.prepare("SELECT count(*) n FROM accounts").first()).n,
    0,
  );
  const first = await verify(a, owner);
  assert.equal(first.id, 1);
  assert(first.owner);
  assert.equal(first.email, owner);
  assert.equal((await call(a, "session")).activation, false);
  await call(a, "auth/activate", { email: owner, name: "Changed" }, 403);
  await call(a, "admin/registration", { open: true, password: "wrong" }, 403);
  await call(a, "admin/registration", { open: true, password: pw }, 403, {
    origin: "https://other.test",
  });
  await call(a, "admin/registration", { open: true, password: pw }, 401, {
    "X-Stack-Account": "wrong",
  });
  await call(a, "admin/suspend", { id: 1, password: pw }, 403);
  await call(a, "account/delete", { confirm: "DELETE", password: pw }, 403);
  await call(a, "account/email", { email: other, password: pw }, 403);
  for (const sql of [
    "DELETE FROM accounts WHERE id=1",
    "UPDATE accounts SET role='student'",
    "UPDATE accounts SET email='another@test.test'",
    "UPDATE accounts SET suspended=1",
  ])
    await assert.rejects(db.prepare(sql).run());
  console.log(
    "PASS closed by default, owner activation, email proof, permanent owner #1, origin and reauthentication gates",
  );
  await call(a, "admin/registration", { open: true, password: pw });
  assert.equal((await call(anonymous, "session")).registration, true);
  await pending(b, learner);
  await call(a, "admin/registration", { open: false, password: pw });
  people.get(learner).password = pw;
  people.get(learner).emailVerified = true;
  await login(b, learner, 401);
  await call(a, "admin/registration", { open: true, password: pw });
  await login(b, learner, 401);
  await pending(b, learner);
  people.get(learner).emailVerified = false;
  people.get(learner).password = "synthetic";
  const second = await verify(b, learner);
  assert.equal(second.id, 2);
  assert.equal(second.owner, false);
  await call(b, "admin/list", undefined, 403);
  await call(b, "admin/registration", { open: false, password: pw }, 403);
  await call(b, "account/profile", {
    name: "Sam",
    role: "owner",
    email: owner,
  });
  assert.equal((await call(b, "session")).user.owner, false);
  assert.equal((await call(b, "session")).user.name, "Sam");
  const field = (device, data, status) =>
    call(device, "fieldwork", data, status);
  const submission = {
    op: "submit",
    id: "t07-01",
    edition: "2026.12.1",
    digest: "a".repeat(64),
    version: "lab v1",
    note: "Repaired duplicate handling in lab copy.",
    reviewers: [1],
    revision: 1,
  };
  await field(anonymous, submission, 401);
  await field(b, { ...submission, reviewers: [2] }, 400);
  await field(b, { ...submission, id: "t08-12" }, 400);
  await field(b, { ...submission, id: "defense", reviewers: [1, 1] }, 400);
  const r1 = await field(b, submission);
  await field(b, submission, 409);
  const invitation = {
    op: "read",
    id: submission.id,
    author: 2,
    revision: 1,
    token: r1.token,
  };
  await field(b, invitation, 404);
  await field(a, { ...invitation, token: "wrong" }, 404);
  assert.equal((await field(a, invitation)).digest, submission.digest);
  const verdict = {
    ...invitation,
    op: "decide",
    digest: submission.digest,
    result: "pass",
    checks: [0, 1, 2, 3, 4, 5],
    rerun: "Reran in a separate lab",
    finding: "All validation steps reproduced",
  };
  await field(a, { ...verdict, checks: [0] }, 400);
  await field(a, { ...verdict, digest: "b".repeat(64) }, 400);
  await field(a, verdict);
  await field(a, verdict, 409);
  assert.equal(
    (await field(b, { op: "summary" })).latest[submission.id].state,
    "Verified",
  );
  assert.deepEqual((await field(a, { op: "summary" })).latest, {});
  const r2 = await field(b, { ...submission, revision: 2 });
  await field(b, { ...submission, revision: 3 });
  await field(a, { ...verdict, revision: 2, token: r2.token }, 409);
  const hist = await field(b, { op: "history", id: submission.id });
  assert.equal(hist.records.length, 3);
  assert.equal(hist.records[2].decisions.length, 1);
  assert.equal(
    (await field(b, { op: "summary" })).latest[submission.id].state,
    "Under review",
  );
  await call(
    b,
    "progress",
    { "ops.field.t07-01.000001": { at: 100, value: "spoof" } },
    400,
  );
  await field(
    b,
    { op: "approve", person: 1, enable: true, note: "Test qualification." },
    403,
  );
  console.log(
    "PASS independent fieldwork, revision isolation, supersession and forged progress",
  );
  const thirdDevice = ctx();
  await db.prepare("UPDATE settings SET enrollment=1").run();
  await pending(thirdDevice, other);
  const third = await verify(thirdDevice, other);
  await db.prepare("UPDATE settings SET enrollment=0").run();
  const panel = {
    ...submission,
    id: "defense",
    statement: {
      claim: "Batching reduces the mean delay by at least 5 ms.",
      priorArt: "Baseline from the registered single-thread experiment.",
      protocol: "Run python verify.py for the untouched baseline and variant.",
      threshold: "Paired difference with a lower bound above 5 ms.",
      contribution:
        "A new batching control with no benefit under light traffic.",
    },
    reviewers: [2, third.id],
  };
  await field(a, panel, 400);
  for (const person of panel.reviewers)
    await field(a, {
      op: "approve",
      person,
      enable: true,
      note: "Independent test supervisor",
    });
  await field(a, { ...panel, statement: {}, protocol: 1 }, 400);
  const defense = await field(a, panel);
  assert.equal(defense.protocol, 2);
  const ruling = {
    ...verdict,
    id: "defense",
    token: defense.token,
    author: 1,
    defense: "Prior result reproduced. Oral reasoning tested.",
    checks: Array.from({ length: 23 }, (_, i) => i),
  };
  const objection = {
    ...ruling,
    op: "challenge",
    independent: true,
    expertise: "Independent lab instructor",
    replication: "python verify.py in fresh checkout",
    observation: "Lower confidence limit 8 ms",
    question: "Does the effect persist under sparse traffic?",
  };
  const reply = {
    ...ruling,
    op: "respond",
    reviewer: 2,
    reply: "No, the sparse traffic control falls below the margin.",
  };
  await field(b, { ...objection, independent: false }, 400);
  await field(b, { ...objection, digest: "c".repeat(64) }, 400);
  await field(b, objection);
  await field(b, objection, 409);
  await field(b, { ...ruling, oral: true }, 400);
  await field(b, reply, 404);
  await field(a, reply);
  await field(a, reply, 409);
  await field(b, ruling, 400);
  ruling.oral = true;
  await field(b, { ...ruling, defense: "" }, 400);
  await field(b, ruling);
  assert.equal(
    (await field(a, { op: "summary" })).latest.defense.state,
    "Under review",
  );
  assert.deepEqual(
    (await field(thirdDevice, { ...ruling, op: "read" })).decisions,
    [],
  );
  assert.deepEqual(
    (await field(thirdDevice, { ...ruling, op: "read" })).exchanges,
    [],
  );
  await field(thirdDevice, objection, 400);
  await field(
    thirdDevice,
    { ...objection, question: objection.question.toUpperCase() + "!" },
    400,
  );
  await field(thirdDevice, {
    ...objection,
    question: "What independent control was used for queue depth?",
  });
  await field(a, {
    ...reply,
    reviewer: third.id,
    reply: "We held queue depth at ten for the paired trials.",
  });
  await field(thirdDevice, ruling);
  assert.equal(
    (await field(a, { op: "summary" })).latest.defense.state,
    "Verified",
  );
  const changed = await field(a, {
    ...panel,
    revision: 2,
    digest: "f".repeat(64),
  });
  assert.equal(changed.exchanges.length, 0);
  const objection2 = {
    ...objection,
    token: changed.token,
    revision: 2,
    digest: changed.digest,
  };
  await field(b, objection2);
  await field(thirdDevice, {
    ...ruling,
    ...objection2,
    op: "decide",
    result: "revise",
    finding: "Unable to reproduce the changed baseline.",
  });
  assert.equal(
    (await field(a, { op: "summary" })).latest.defense.state,
    "Revise",
  );
  await field(a, { ...panel, revision: 3, digest: "e".repeat(64) });
  await field(
    a,
    { ...reply, revision: 2, digest: changed.digest, token: changed.token },
    409,
  );
  const history = (await field(a, { op: "history", id: "defense" })).records;
  assert.equal(history[2].decisions.length, 2);
  assert.equal(history[1].decisions[0].result, "revise");
  await call(thirdDevice, "account/delete", {
    password: pw,
    confirm: "DELETE",
  });
  console.log(
    "PASS approved independent panel, hidden peer findings, reruns and defense criteria",
  );
  await call(a, "admin/registration", { open: false, password: pw });
  await call(c, "auth/register", { name: "Another", email: other }, 403);
  await login(c, learner);
  const log = {
    "pass.1-level-1": { at: 100, value: true },
    "draft.studio.demo": {
      at: 200,
      value: { files: { "main.py": "print(10)" } },
    },
  };
  await call(b, "progress", log);
  assert.deepEqual(await call(c, "progress"), log);
  await call(c, "progress", { "pass.1-level-1": { at: 10, value: false } });
  assert.deepEqual(await call(b, "progress"), log);
  assert.deepEqual(await call(a, "progress"), {});
  const slice = await call(c, "progress?after=0");
  assert.deepEqual(slice.items, log);
  assert.deepEqual((await call(b, "progress?after=" + slice.cursor)).items, {});
  assert.deepEqual((await call(a, "progress?after=0")).items, {});
  await call(c, "progress?after=-1", undefined, 400);
  await call(c, "progress", {
    "draft.studio.demo": { ...log["draft.studio.demo"], at: 201 },
  });
  log["draft.studio.demo"].at = 201;
  assert.deepEqual((await call(b, "progress?after=" + slice.cursor)).items, {
    "draft.studio.demo": log["draft.studio.demo"],
  });
  await call(c, "progress", log, 401, { "X-Stack-Account": a.uid });
  await call(
    c,
    "progress",
    { "ops.dispatch": { at: 100, value: "spoof" } },
    400,
  );
  const release = await call(b, "dispatch", {
    action: "stage",
    cut: 16,
    rev: 0,
  });
  assert.equal(
    (await call(c, "dispatch", { action: "read" })).state.rev,
    release.state.rev,
  );
  assert.equal((await call(a, "dispatch", { action: "read" })).state.rev, 0);
  assert(!("answers" in (await call(c, "assessment", { i: 0 }))));
  assert.equal((await call(a, "admin/list?q=Sam")).users[0].passed, 1);
  assert.equal((await call(b, "account/sessions")).sessions.length, 2);
  await db.prepare("UPDATE sessions SET checked=1").run();
  assert.equal((await call(c, "session")).user.uid, b.uid);
  const stored = JSON.stringify(
    (await db.prepare("SELECT * FROM sessions").all()).results,
  );
  for (const text of [pw, c.cookie.split("=")[1], people.get(learner).refresh])
    assert(!stored.includes(text));
  console.log(
    "PASS launch and close, invalidated invitations, student authorization, two-device sync, assessment, dispatch and session renewal",
  );
  await call(a, "admin/suspend", { id: 2, password: pw });
  await call(c, "progress", undefined, 401);
  await call(b, "progress", undefined, 401);
  await login(b, learner, 401);
  await call(a, "admin/resume", { id: 2, password: pw });
  await login(c, learner);
  await call(a, "admin/revoke", { id: 2, password: pw });
  await call(c, "progress", undefined, 401);
  await login(b, learner);
  await call(b, "account/password", { password: pw, next: "bad" }, 400);
  await call(b, "account/password", { password: pw, next: pw + "changed" });
  await call(b, "progress", undefined, 401);
  await login(b, learner, 401);
  await login(b, learner, 200, pw + "changed");
  await call(d, "auth/recover", { email: other });
  await call(d, "auth/recover", { email: learner });
  assert.equal(mail.at(-1)[0], learner);
  const next = "changed@example.test";
  await call(b, "account/email", { email: next, password: pw + "changed" });
  assert.equal(mail.at(-1)[1], "VERIFY_AND_CHANGE_EMAIL");
  const rec = people.get(learner);
  people.delete(learner);
  rec.email = next;
  people.set(next, rec);
  await login(b, next, 200, pw + "changed");
  assert.deepEqual(await call(b, "progress"), log);
  const link = await call(b, "github/link", { password: pw + "changed" });
  const oauthState = new URL(link.url).searchParams.get("state");
  assert(new URL(link.url).searchParams.has("code_challenge"));
  const path = "github/callback?code=test&state=" + oauthState;
  assert.match((await call(d, path, undefined, 303)).location, /failed/);
  assert.match(
    (await call(d, path, undefined, 303, { cookie: link.stateCookie }))
      .location,
    /connected/,
  );
  assert.match(
    (await call(d, path, undefined, 303, { cookie: link.stateCookie }))
      .location,
    /failed/,
  );
  assert.equal((await call(b, "session")).user.github, githubUser.login);
  await call(b, "account/unlink", { password: pw + "changed" });
  await call(b, "account/logout-all", {});
  await call(b, "progress", undefined, 401);
  await login(b, next, 200, pw + "changed");
  await call(b, "account/delete", {
    password: pw + "changed",
    confirm: "DELETE",
  });
  assert.equal(
    (
      await db
        .prepare("SELECT count(*) AS n FROM progress WHERE owner=?")
        .bind(second.uid)
        .first()
    ).n,
    0,
  );
  assert.equal((await call(a, "admin/list")).stats.total, 1);
  assert.equal((await call(a, "session")).registration, false);
  for (let i = 0; i < 4; i++)
    await call(d, "auth/recover", { email: "fake@example.test" });
  await call(d, "auth/recover", { email: "fake@example.test" }, 429);
  console.log(
    "PASS",
    requests,
    "Worker requests, suspension, recovery, rotation, verified email changes, OAuth state, rate limits, deletion and registration closed",
  );
} finally {
  await mf.dispose();
}
