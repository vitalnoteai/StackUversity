import { strict as assert } from "node:assert";
import { build } from "esbuild";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";
import { readFileSync } from "node:fs";
// Real Worker runtime and D1. Only external providers are replaced in this harness.
const origin = "https://example.test",
  owner = "owner@example.test",
  student = "a@example.test",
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
  // Test study timestamps independently of the CI host calendar.
  banner: { js: 'Date.now=()=>Date.parse("2027-01-02T14:00:00Z");' },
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
        serviceBindings: {
          ASSETS: async (req) => {
            const path = new URL(req.url).pathname;
            assert.match(
              path,
              /^\/learn-30\/days\/(01|02)\/(trace|quiz)\.json$/,
            );
            return new Response(readFileSync("public" + path));
          },
        },
        outboundService: mock,
      },
    ],
  }),
);
let requests = 0;
try {
  const db = await mf.getD1Database("DB");
  {
    const source = readFileSync("drizzle/0001_accounts.sql", "utf8").replace(
      /^--.*$/gm,
      "",
    );
    for (const s of source
      .split(/;\s*(?=CREATE |INSERT INTO settings|$)/g)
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
  await call(a, "auth/register", { email: student, name: "Student" }, 403);
  await call(a, "auth/activate", { email: student, name: "Student" }, 403);
  await call(a, "auth/activate", { email: owner, name: "A" }, 403, {
    origin: "https://cross.test",
  });
  await call(a, "auth/activate", { email: owner, name: "A" }, 403, {
    "content-type": "text/plain",
  });
  await call(a, "auth/login", { x: "X".repeat(8500) }, 413);
  await call(a, "account/sessions", undefined, 401);
  await call(a, "admin/list", undefined, 401);
  await call(a, "unknown", {}, 404);
  assert.equal(mail.length, 0);
  await assert.rejects(db.prepare("UPDATE settings SET enrollment=1").run());
  await pending(a, owner, "activate");
  await login(a, owner, 401);
  await call(a, "auth/register", { email: student, name: "Student" }, 403);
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
  await pending(b, student);
  await call(a, "admin/registration", { open: false, password: pw });
  people.get(student).password = pw;
  people.get(student).emailVerified = true;
  await login(b, student, 401);
  await call(a, "admin/registration", { open: true, password: pw });
  await login(b, student, 401);
  await pending(b, student);
  people.get(student).emailVerified = false;
  people.get(student).password = "synthetic";
  const second = await verify(b, student);
  assert.equal(second.id, 2);
  assert.equal(second.owner, false);
  {
    const report = "research/report?day=2027-01-01";
    const sync = "research/sync";
    await call(anonymous, "research/receipt", undefined, 401);
    await call(b, "research/receipt", undefined, 403);
    const cold = await call(anonymous, "teaching");
    if (cold.reviews.length) {
      assert.equal(cold.reviews[0].receipt, "empty");
      assert.equal(cold.reviews[0].methods.length, 30);
      assert(!cold.reviews[0].methods.some((m) => m.status === "measured"));
    }
    await call(anonymous, report, undefined, 401);
    await call(anonymous, sync, { events: [] }, 401);
    await call(b, report, undefined, 403);
    await call(b, sync, { events: [] }, 403);
    await call(a, sync, { events: [] }, 401, { "X-Stack-Account": "wrong" });
    await call(a, sync, { events: [] }, 403, { origin: "https://other.test" });
    await call(a, sync, { events: [] }, 400);
    assert.deepEqual((await call(anonymous, "teaching")).lessons, []);
    const event = (kind, fields) => ({
      kind,
      lesson: 1,
      revision: 1,
      attempt: 1,
      item: 1,
      id: crypto.randomUUID(),
      imported: false,
      date: "2027-01-01",
      time: Date.parse("2027-01-01T15:00:00Z"),
      ...fields,
    });
    const events = [
      event("view", { page: "lesson", index: 0 }),
      event("quiz", { choice: 2, hint: false, correct: true }),
      event("quiz", { choice: 0, hint: true, attempt: 2 }),
      event("final", { choice: 1, unsure: true }),
      event("follow", { choice: 2 }),
      event("dispatch", { choice: 3, run: 1, item: "1-0", hint: true }),
      event("trace", { value: "27" }),
      event("trace", { item: 2, imported: true, legacyMark: true }),
    ];
    await call(
      a,
      sync,
      { events: [events[0], event("quiz", { choice: 9, hint: false })] },
      400,
    );
    await call(
      a,
      sync,
      { events: [event("view", { page: "admin", index: 0 })] },
      400,
    );
    await call(
      a,
      sync,
      {
        events: [
          event("view", { page: "trace", index: 0, date: "2027-01-31" }),
        ],
      },
      400,
    );
    assert.equal((await call(a, report)).rows.length, 0);
    assert.deepEqual(
      (await call(a, sync, { events })).accepted,
      events.map((e) => e.id),
    );
    await call(a, sync, { events });
    const result = await call(a, report);
    assert.equal(result.rows.length, 8);
    assert.deepEqual(
      result.rows.map((r) => r.correct),
      [undefined, false, true, true, true, false, true, undefined],
    );
    assert.equal(result.analysis.totals["Retry or repeat"].n, 1);
    assert.equal(
      (await call(a, report + "&after=" + result.rows[5].seq)).rows.length,
      2,
    );
    const pair = event("pair", {
      lesson: 2,
      item: "D01-Q01",
      support: "solo",
      preview: false,
      confidence: "0",
      fresh: "new",
      values: [
        ["20", "5", "0", "Clear"],
        ["21", "5", "1", "Hold"],
      ],
    });
    // A deterministic fixture. The local simulator can be running before the study opens.
    await call(a, sync, { events: [pair] });
    const pairs = await call(a, report);
    assert.equal(pairs.analysis.brier, 1);
    assert.deepEqual(pairs.analysis.checks, []); // D01 is retrospective even after a late import
    assert.equal(pairs.analysis.graded, 7);
    assert.equal(pairs.analysis.investigation.length, 30);
    assert.deepEqual((await call(a, "research/receipt")).dates, [
      { day: "2027-01-01", total: 7 },
    ]);
    const nextDate = {
      date: "2027-01-02",
      time: Date.parse("2027-01-02T06:00:01Z"),
    };
    {
      await call(a, sync, {
        events: [{ ...pair, id: crypto.randomUUID(), ...nextDate }],
      });
      const another = await call(a, "research/report?day=2027-01-02");
      assert.equal(another.analysis.brier, null);
      assert.equal(another.analysis.totals["Retry or repeat"].n, 1);
    }
    assert.equal(pairs.analysis.totals["First run · all fields"].correct, 1);
    assert.equal(pairs.rows.at(-1).confidence, "0");
    const tips = await call(anonymous, "teaching");
    {
      assert.equal(tips.lessons[0].day, "2027-01-01");
      assert.deepEqual(tips.lessons[0].checks, []);
      assert.equal(tips.reviews[0].receipt, "graded");
      // The retrospective baseline grows as evidence arrives. Assert the
      // exact public projection before and after a private write.
      const baseline = JSON.parse(
        readFileSync("public/learn-30/research/ledger.json", "utf8"),
      )[0];
      assert.equal(baseline.date, "2027-01-01");
      const linked = new Set(baseline.events.flatMap((e) => e.categories));
      const expectedMethods = Array.from({ length: 30 }, (_, index) => ({
        id: index + 1,
        due: false,
        status: linked.has(index + 1) ? "related" : "baseline",
      }));
      assert.deepEqual(cold.reviews[0].methods, expectedMethods);
      assert.deepEqual(tips.reviews[0].methods, expectedMethods);
      assert.deepEqual(Object.keys(tips.reviews[0]).sort(), [
        "day",
        "methods",
        "receipt",
      ]);
      for (const m of tips.reviews[0].methods)
        assert.deepEqual(Object.keys(m).sort(), ["due", "id", "status"]);
    }
    assert.doesNotMatch(
      JSON.stringify(tips),
      /confidence|unsure|choice|Clear|Hold|"uid"|owner@|match|device|correct|received|submitted|legacyMark/,
    );
    assert(
      tips.lessons.every(
        (x) => Object.keys(x).sort().join() === "checks,day,guidance",
      ),
    );
    {
      // Isolated simulation, rewind the fixture. No owner data in this test Worker.
      await db.prepare("DELETE FROM learning_events_v1").run();
      const view = event("view", {
        ...nextDate,
        page: "prediction",
        index: 0,
        lesson: 2,
        id: "browser-a_prediction_1",
      });
      await call(a, sync, { events: [view] });
      const trial = {
        ...pair,
        ...nextDate,
        id: "browser-a_pair_02_run1",
        time: Date.parse("2027-01-02T14:00:01Z"),
        values: [
          ["12", "3", "0", "Clear"],
          ["21", "5", "1", "Hold"],
        ],
      };
      {
        const repair = {
          ...trial,
          id: "browser-a_pair_02_run2",
          time: trial.time + 1,
          attempt: 2,
          values: [
            [null, "5", "0", "Clear"],
            [null, null, null, null],
          ],
        };
        await call(a, sync, { events: [trial, repair] });
        const out = await call(a, "research/report?day=2027-01-02");
        assert.deepEqual(out.analysis.checks, [1, 3, 13, 16, 22, 24]);
        assert.equal(out.analysis.recovered, 1);
        assert.equal(out.analysis.dependent, 1);
        assert(!("forecast" in out.rows[0]));
        assert.equal(
          out.analysis.investigation[21].metrics["Brier error"].mean,
          0,
        );
        await call(a, sync, {
          events: [{ ...pair, imported: true, id: "earlier-pair-import" }],
        });
        const amended = await call(a, "research/report?day=2027-01-02");
        assert.deepEqual(amended.analysis.checks, []);
      }
    }
    console.log(
      "PASS private research capture, keys, graded submissions, retries, deduplication, ownership and public projection",
    );
  }
  await call(b, "admin/list", undefined, 403);
  await call(b, "admin/registration", { open: false, password: pw }, 403);
  await call(b, "account/profile", {
    name: "Sam",
    role: "owner",
    email: owner,
  });
  assert.equal((await call(b, "session")).user.owner, false);
  assert.equal((await call(b, "session")).user.name, "Sam");
  await call(a, "admin/registration", { open: false, password: pw });
  await call(c, "auth/register", { name: "Another", email: other }, 403);
  await login(c, student);
  assert.equal((await call(a, "admin/list?q=Sam")).users[0].id, second.id);
  assert.equal((await call(a, "admin/list?q=unmatched")).users.length, 0);
  await call(c, "account/sessions", undefined, 401, {
    "X-Stack-Account": a.uid,
  });
  assert.equal((await call(b, "account/sessions")).sessions.length, 2);
  await db.prepare("UPDATE sessions SET checked=1").run();
  assert.equal((await call(c, "session")).user.uid, b.uid);
  const stored = JSON.stringify(
    (await db.prepare("SELECT * FROM sessions").all()).results,
  );
  for (const text of [pw, c.cookie.split("=")[1], people.get(student).refresh])
    assert(!stored.includes(text));
  console.log(
    "PASS launch and close, invalidated invitations, student authorization, two-device access and session renewal",
  );
  await call(a, "admin/suspend", { id: 2, password: pw });
  await call(c, "account/sessions", undefined, 401);
  await call(b, "account/sessions", undefined, 401);
  await login(b, student, 401);
  await call(a, "admin/resume", { id: 2, password: pw });
  await login(c, student);
  await call(a, "admin/revoke", { id: 2, password: pw });
  await call(c, "account/sessions", undefined, 401);
  await login(b, student);
  await call(b, "account/password", { password: pw, next: "bad" }, 400);
  await call(b, "account/password", { password: pw, next: pw + "changed" });
  await call(b, "account/sessions", undefined, 401);
  await login(b, student, 401);
  await login(b, student, 200, pw + "changed");
  await call(d, "auth/recover", { email: other });
  await call(d, "auth/recover", { email: student });
  assert.equal(mail.at(-1)[0], student);
  const next = "changed@example.test";
  await call(b, "account/email", { email: next, password: pw + "changed" });
  assert.equal(mail.at(-1)[1], "VERIFY_AND_CHANGE_EMAIL");
  const rec = people.get(student);
  people.delete(student);
  rec.email = next;
  people.set(next, rec);
  await login(b, next, 200, pw + "changed");
  assert.equal((await call(b, "session")).user.id, second.id);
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
  await call(b, "account/sessions", undefined, 401);
  await login(b, next, 200, pw + "changed");
  await call(b, "account/delete", {
    password: pw + "changed",
    confirm: "DELETE",
  });
  assert.equal(
    (
      await db
        .prepare("SELECT count(*) AS n FROM accounts WHERE uid=?")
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
