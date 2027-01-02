// Isolated browser storage and simulated owner endpoint. Never contact production.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const tick = () => new Promise((r) => setImmediate(r));
const day = "2027-01-01",
  other = "2027-01-02";
const practice = "stackuversity.practice30.2027-01-01.v1",
  game = "stackuversity.dispatch.v1",
  final = "stackuversity.final.2027-01-01.v1";
const saved = new Map(),
  server = new Map();
const init = (key, body) => saved.set(key, JSON.stringify(body));
let offline = false,
  backup,
  posted = 0;
async function open(user = { owner: true, uid: "fixture", id: 1 }) {
  const elements = {};
  const element = () => ({
    hidden: true,
    append() {},
    remove() {},
    click() {},
  });
  const get = (id) => (elements[id] ??= element());
  const context = vm.createContext({
    window: { addEventListener() {} },
    Event,
    CustomEvent,
    crypto,
    Blob,
    URL: {
      createObjectURL(b) {
        backup = b;
        return "blob:test";
      },
      revokeObjectURL() {},
    },
    setTimeout: () => 1,
    clearTimeout() {},
    AbortSignal,
    location: { pathname: "/learn-30/research/recover.html" },
    document: {
      getElementById: get,
      createElement: element,
      querySelector: get,
      addEventListener() {},
      dispatchEvent() {},
    },
    localStorage: {
      getItem: (k) => saved.get(k) ?? null,
      setItem: (k, v) => saved.set(k, v),
      removeItem: (k) => saved.delete(k),
      key: (i) => [...saved.keys()][i],
      get length() {
        return saved.size;
      },
    },
    async fetch(path, opt) {
      if (path === "/api/session") return Response.json({ user });
      assert(user?.owner);
      assert.equal(opt.headers["X-Stack-Account"], user.uid);
      const rows = [...server.values()].map((r, i) => ({ ...r, seq: i + 1 }));
      if (path === "/api/research/receipt")
        return Response.json({
          dates: [
            { day, total: rows.filter((r) => r.correct !== undefined).length },
          ],
        });
      if (path.startsWith("/api/research/report?day=" + day + "&after=")) {
        const after = Number(path.split("=").at(-1));
        return Response.json({
          rows: rows.slice(after, after + 3),
          more: after + 3 < rows.length,
        });
      }
      assert.equal(path, "/api/research/sync");
      const batch = JSON.parse(opt.body).events;
      posted += batch.length;
      for (const e of batch) {
        assert.equal(e.date, day);
        assert(e.imported && !e.time && !("correct" in e));
        if (!server.has(e.id))
          server.set(e.id, {
            ...e,
            correct: e.legacyMark === undefined ? false : undefined,
          });
      }
      if (offline) throw Error("Lost reply");
      return Response.json({ accepted: batch.map((e) => e.id) });
    },
  });
  vm.runInContext(source("recover.js"), context);
  vm.runInContext(source("../sync.js"), context);
  await tick();
  return get;
}
init(practice, {
  answers: [
    [
      { date: day, choice: 1, hint: true },
      { date: day, choice: 2, hint: false },
    ],
    [{ date: other, choice: 2, hint: false }],
  ],
  trace: [
    { date: day, ok: true },
    { date: day, ok: false, value: "sample" },
  ],
  draft: "private draft",
});
const run = {
  records: [{ id: "2-0", tries: [{ day, choice: 1, hint: false }] }],
};
init(game, { history: [run], active: run });
init(final, {
  picks: [2, 3, 1],
  dates: [day, day, other],
  checked: [true, false, true],
  flags: [true, false, false],
  follow: [
    { date: day, choice: 0 },
    { date: day, choice: 3 },
  ],
});
const original = [...saved];
let ui = await open(null);
assert.match(ui("found").textContent, /^8 dated/);
assert.match(
  ui("warning").textContent,
  /1 trace mark.*1 unsubmitted.*2 submissions/,
);
assert(ui("restore").hidden);
ui("backup").onclick();
assert(!(await backup.text()).includes("private draft"));
assert.equal(JSON.parse(await backup.text()).records.length, 8);
ui = await open();
assert.equal(posted, 0);
assert.match(ui("receipt").textContent, /8 missing/);
offline = true;
ui("restore").onclick();
await tick();
assert.equal(server.size, 5);
offline = false;
ui = await open();
assert.equal(server.size, 8);
assert.equal(posted, 13);
assert.match(ui("receipt").textContent, /7 graded and 1 unverified.*8 already/);
assert(ui("restore").hidden);
assert([...server.values()].some((e) => e.hint && e.attempt === 1));
assert([...server.values()].some((e) => e.attempt === 2));
assert.deepEqual(
  [...server.values()].filter((e) => e.kind === "dispatch").map((e) => e.run),
  [1, 2],
);
for (const [k, v] of original) assert.equal(saved.get(k), v);
saved.clear();
ui = await open();
const preview = async (file) => {
  await ui("file").onchange({ target: { files: [file] } });
  await tick();
};
await preview(backup);
assert(ui("restore").hidden);
assert.match(ui("receipt").textContent, /8 already/);
await preview(new Blob(["{}"]));
assert.match(ui("file-status").textContent, /Invalid/);
const changed = JSON.parse(await backup.text());
changed.records[0].choice = 0;
await preview(new Blob([JSON.stringify(changed)]));
assert.match(ui("receipt").textContent, /1 conflicting/);
assert.equal(posted, 13);
server.clear();
await preview(backup);
assert(!ui("restore").hidden);
assert.equal(server.size, 0);
ui("restore").onclick();
await tick();
assert.equal(server.size, 8);
assert([...server.keys()].every((id) => id.startsWith("transfer20270101_")));
saved.clear();
server.clear();
saved.set(practice, "bad json");
const early = {
  picks: Array(30).fill(0),
  flags: Array(30).fill(false),
  dates: Array(30).fill(day),
};
init(final, early);
ui = await open();
assert(ui("restore").hidden);
assert.match(ui("warning").textContent, /30 unsubmitted.*could not be read/);
init(final, { ...early, submitted: other });
ui = await open();
assert(ui("restore").hidden);
init(final, { ...early, submitted: day });
ui = await open();
ui("restore").onclick();
await tick();
assert.equal(server.size, 30);
assert.match(ui("receipt").textContent, /30 graded.*30 already/);
console.log(
  "PASS dated Day 1 recovery, original and per-item finals, phone transfer, conflicts, paging, offline retry and privacy.",
);
