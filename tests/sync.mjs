// Isolated client replay. No live account, browser or production data.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const code = readFileSync("public/learn-30/sync.js", "utf8");
const owner = { id: 1, uid: "fixture-user", owner: true };
const tick = () => new Promise((resolve) => setImmediate(resolve));
const book = new Map();
const storage = {
  getItem: (k) => book.get(k) ?? null,
  setItem: (k, v) => book.set(k, v),
  removeItem: (k) => book.delete(k),
  key: (i) => [...book.keys()][i],
  get length() {
    return book.size;
  },
};
const sent = new Map();
const time = Date.parse("2027-01-02T14:08:12Z");
class Clock extends Date {
  static now = () => time;
  constructor(...args) {
    super(...(args.length ? args : [time]));
  }
}
let user = owner,
  offline = false,
  deny = false,
  attempts = 0;
function open() {
  const controls = [],
    handlers = {};
  const context = {
    Date: Clock,
    crypto,
    AbortSignal,
    localStorage: storage,
    setTimeout: () => 1,
    clearTimeout() {},
    CustomEvent: class {},
    Event: class {},
    confirm: () => true,
    location: { pathname: "/learn-30/index.html" },
    document: {
      createElement: () => ({ remove() {} }),
      querySelector: () => ({
        append(...c) {
          controls.push(...c);
        },
      }),
      dispatchEvent() {},
      addEventListener() {},
    },
    window: { addEventListener: (k, fn) => (handlers[k] = fn) },
    async fetch(path, args) {
      if (path === "/api/session") return Response.json({ user });
      if (path === "/api/research/receipt") {
        assert.equal(user, owner);
        assert.equal(args.headers["X-Stack-Account"], owner.uid);
        return Response.json({
          dates: sent.size
            ? [
                {
                  day: "2027-01-01",
                  total: [...sent.values()].filter((e) => e.kind !== "view")
                    .length,
                },
              ]
            : [],
        });
      }
      assert.equal(path, "/api/research/sync");
      assert.equal(args.headers["X-Stack-Account"], owner.uid);
      attempts++;
      if (deny) return new Response(null, { status: 401 });
      const { events } = JSON.parse(args.body);
      for (const e of events) sent.set(e.id, e);
      if (offline) throw Error("lost acknowledgement");
      return Response.json({ accepted: events.map((e) => e.id) });
    },
  };
  vm.runInNewContext(code, context);
  return { ...context.window, controls, handlers };
}
const past = "stackuversity.practice30.2027-01-01.v1";
const empty = open();
await tick();
assert.match(empty.controls[0].textContent, /no graded submissions on server/);
storage.setItem(
  past,
  JSON.stringify({
    answers: [[{ date: "2027-01-01", choice: 1, hint: false }]],
    trace: [],
    draft: "never send this",
  }),
);
const q = { kind: "quiz", item: 2, attempt: 1, choice: 0, hint: false };
let a = open();
await tick();
assert.equal(sent.size, 0);
assert.equal(a.controls[2].hidden, false);
assert.match(a.controls[0].textContent, /on this device only/);
assert(!a.controls[0].textContent.includes("Research synced"));
a.controls[2].onclick();
await tick();
assert.equal(sent.size, 1);
assert([...sent.values()][0].imported);
assert(!JSON.stringify([...sent.values()]).includes("never send"));
offline = true;
a.studyEvent(q);
await tick();
assert.match(a.controls[0].textContent, /retrying/);
assert.equal(sent.size, 2);
offline = false;
a = open();
await tick();
assert.equal(sent.size, 2);
assert.match(a.controls[0].textContent, /^Research synced · [23] graded/);
a.studyEvent(q);
await tick();
assert.equal(sent.size, 2);
a.studyEvent({ ...q, attempt: 2 });
await tick();
assert.equal(sent.size, 3);
deny = true;
a.studyView("lesson");
await tick();
assert.match(a.controls[0].textContent, /Sign in again/);
const total = attempts;
for (const other of [null, { id: 2, uid: "student", owner: false }]) {
  user = other;
  deny = false;
  a = open();
  await tick();
  a.studyEvent(q);
  await tick();
  assert.equal(attempts, total);
}
user = owner;
a = open();
await tick();
assert.equal(sent.size, 4);
assert.match(a.controls[0].textContent, /^Research synced · [23] graded/);
console.log(
  "PASS owner sync, local import, offline replay, duplicates, expired session, guest and student isolation.",
);
