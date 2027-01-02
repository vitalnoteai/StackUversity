// Synthetic browser and report fixtures only. No network or account writes.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import vm from "node:vm";
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
for (const page of [
  "../index.html",
  "../dispatch/index.html",
  "../final/index.html",
])
  assert.match(read(page), /data-receipt="live"/);
const day = "2027-01-02",
  owner = { owner: true, uid: "test-owner", id: 1 };
const tick = () => new Promise((r) => setImmediate(r));
const book = new Map(),
  records = new Map();
let broken = "",
  counter = Date.parse("2027-01-02T14:00:00Z");
class Clock extends Date {
  static now() {
    return ++counter;
  }
  constructor(...values) {
    super(...(values.length ? values : [counter]));
  }
}
async function load(user) {
  const controls = [];
  const box = {
    dataset: { receipt: "live" },
    append(...items) {
      controls.push(...items);
    },
  };
  const tab = vm.createContext({
    window: { addEventListener() {} },
    document: {
      querySelector: () => box,
      createElement: () => ({ remove() {} }),
      dispatchEvent() {},
      addEventListener() {},
    },
    crypto,
    Event,
    CustomEvent,
    AbortSignal,
    Date: Clock,
    location: { pathname: "/learn-30/index.html" },
    setTimeout: () => 1,
    clearTimeout() {},
    localStorage: {
      getItem: (k) => book.get(k) ?? null,
      removeItem: (k) => book.delete(k),
      setItem: (k, v) => book.set(k, v),
      get length() {
        return book.size;
      },
      key: (i) => [...book.keys()][i],
    },
    async fetch(path, opt) {
      if (path === "/api/session") return Response.json({ user });
      assert.equal(user, owner);
      assert.equal(opt.headers["X-Stack-Account"], owner.uid);
      if (path === "/api/research/receipt")
        return Response.json({ dates: [{ day: "2027-01-01", total: 9 }] });
      if (path.startsWith("/api/research/report?day=" + day + "&after=")) {
        const after = Number(path.split("=").at(-1));
        const all = [...records.values()].map((r, i) => ({ ...r, seq: i + 1 }));
        if (broken === "missing") all.pop();
        if (broken === "value") all.at(-1).choice = 3;
        if (broken === "timestamp") all.at(-1).time--;
        if (broken === "support") all.at(-1).support = "solo";
        // Check that the client reads every page.
        return Response.json({
          day,
          rows: all.slice(after, after + 1),
          more: all.length > after + 1,
        });
      }
      assert.equal(path, "/api/research/sync");
      const sent = JSON.parse(opt.body).events;
      for (const e of sent)
        if (!records.has(e.id))
          records.set(e.id, {
            ...e,
            correct: e.kind !== "view" ? false : undefined,
            ...(e.kind === "pair"
              ? { complete: false, confidence: null, fresh: null }
              : {}),
          });
      return Response.json({ accepted: sent.map((e) => e.id) });
    },
  });
  vm.runInContext(read("../sync.js"), tab);
  await tick();
  return {
    win: tab.window,
    status: () => controls[0].textContent,
    confirmed: () => box.dataset.confirmed === "yes",
    retry: async () => {
      controls[3].onclick();
      await tick();
    },
  };
}
const guest = await load(null);
guest.win.studyView("quiz", 0, 2, 1);
await tick();
assert.match(guest.status(), /Local only/);
assert.equal(records.size, 0);
const client = await load(owner);
assert(!client.confirmed());
assert(!client.status().includes("Research synced"));
client.win.studyView("quiz", 0, 2, 1);
await tick();
assert(client.confirmed());
assert.match(client.status(), /Session verified.*0 submitted/);
broken = "missing";
client.win.studyEvent({
  kind: "quiz",
  lesson: 2,
  item: 1,
  attempt: 1,
  choice: 0,
  hint: true,
});
await tick();
for (const failure of ["missing", "value", "timestamp"]) {
  broken = failure;
  await client.retry();
  assert(!client.confirmed());
  assert.match(client.status(), /unconfirmed/);
  assert([...book.keys()].some((k) => k.includes(".q.")));
}
broken = "";
await client.retry();
assert(client.confirmed());
assert.match(client.status(), /Answer saved on server.*1 submitted.*1 graded/);
assert.equal(records.size, 2);
broken = "support";
client.win.studyEvent({
  kind: "pair",
  lesson: 2,
  item: "synthetic",
  attempt: 1,
  values: [["?"]],
  preview: false,
  support: "help",
});
await tick();
assert(!client.confirmed());
broken = "";
await client.retry();
assert.match(client.status(), /Partial answer saved.*2 submitted.*1 graded/);
assert(![...book.keys()].some((k) => k.includes(".q.")));
assert.equal(records.size, 3);
console.log(
  "PASS live session, failed readback, changed answers, timing, support, partial submissions and deduplicated retries.",
);
