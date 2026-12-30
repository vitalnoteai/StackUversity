import assert from "node:assert/strict";
import { build } from "esbuild";
import { createRequire } from "node:module";
import { act, createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { createHash } from "node:crypto";
import baseline from "./primer-screens.json" with { type: "json" };
import { JSDOM } from "jsdom";
import { introId, basics } from "../course/basics.ts";
import { problem, reviews } from "../course/engine.ts";
import {
  path,
  groups,
  position,
  returnDelay,
  previous,
  submittedFiles,
} from "../course/python/index.ts";
import { sample, changed } from "../course/python/model.ts";
import { mastery, skillsFor } from "../course/python/mastery.ts";
import { validName } from "../course/python/folder.ts";
import { course as archive } from "../course/practical/index.ts";

const { outputFiles, metafile } = await build({
  metafile: true,
  entryPoints: ["app/python-session.tsx"],
  jsx: "automatic",
  packages: "external",
  bundle: true,
  platform: "node",
  format: "cjs",
  write: false,
});
for (const file of [
  "course/studio.json",
  "course/content.json",
  "course/solutions.json",
  "app/practice-fixtures.json",
  "app/electives.tsx",
])
  assert(
    !metafile.inputs[file],
    "Opening a Python lesson should not download " + file,
  );
const mod = { exports: {} };
new Function("module", "exports", "require", outputFiles[0].text)(
  mod,
  mod.exports,
  createRequire(import.meta.url),
);
const Play = mod.exports.default;
for (const node of path.slice(0, 24)) {
  const id = node.id;
  for (const [i, [part, position]] of [
    [0, 0],
    [1, 0],
    [2, 0],
    [2, 1],
  ].entries()) {
    const html = render(
      h(Play, {
        node,
        sub: "Python",
        log: {
          ["draft.guide." + id]: { at: 1, value: part },
          ["draft.pass." + id]: { at: 1, value: { position } },
        },
        exit() {},
        save() {},
        next() {},
      }),
    );
    assert.equal(
      createHash("sha256").update(html).digest("hex"),
      baseline[id][i],
      id + " active player state " + i,
    );
  }
}
const log = {};
const start = 1710000000000;
assert.equal(path.length, 200);
assert.equal(new Set(path.map((n) => n.id)).size, path.length);
assert.equal(groups.length, 15);
assert.deepEqual(
  groups.map((g) => g.steps.length),
  [24, 16, 4, 19, 14, 17, 5, 17, 6, 14, 5, 14, 16, 16, 13],
);
assert.deepEqual(
  path.slice(0, 24).map((n) => n.id),
  basics.map(introId),
);
// A replay may arrive with passes and numbered file slots from the first
// Python-only edition. Keep their lesson keys, order and filenames stable.
const priorKeys =
  `openings all-shows room-cards available three-ways remaining collect choices threshold empty-request first-match van-finder
tidy valid-item split-line unpack quantity unique-orders tallies menu-sort pennies price-tag receipt-lines checkout
file-path keep-text file-lines open-file append-file missing-file json-state corrupt-json read-csv write-csv safe-save delivery-report
trace-bill boundary assert-bill table-check raise-error test-errors small-helpers own-module entry-point repeat-until locate-row postage-fix
room-class room-method reserve separate-records typed-record booking-card desk copy-list slot-range cancel-booking save-schedule reservation-desk
named-options fresh-default group-arguments pass-rule rank-guests rule-maker wrap-rule opt-out finish-anyway one-reminder managed-desk reminder-service
make-sample list-expression count-work index-records single-pass stream-totals stopwatch repeat-timing profile-job known-answers prove-equal fast-search
await in-order start-task together partial-reply time-limit try-again cancel-task limit-work waiting-line task-family async-desk
seat-rule seat-folder seat-public seat-guide package-label package-python seat-build wheel-inspect seat-publish seat-install seat-upgrade seat-client
app-idea app-examples app-heart app-refuse app-storage app-submit app-tests app-repair app-third app-guide app-release app-return`.split(
    /\s+/,
  );
const priorIds = new Set(priorKeys.map((k) => "py-" + k));
const priorPath = path.filter((n) => priorIds.has(n.id));
const insertions = path.slice(basics.length).filter((n) => !priorIds.has(n.id));
assert.equal(priorKeys.length, 120);
assert.deepEqual(
  priorPath.map((n) => n.tests[0].python.key),
  priorKeys,
);
assert.equal(insertions.length, 56);
const layout = priorPath.map((n) => {
  const l = n.tests[0].python;
  return [l.key, l.file ?? "challenge.py", ...Object.keys(l.extras ?? {})];
});
assert.equal(
  createHash("sha256").update(JSON.stringify(layout)).digest("hex"),
  "ec3aec346129ee9570ac7192edd019fb80c3ecb75811da4635366330c93ed843",
  "preserve earlier submissions and file slot order",
);
assert.equal(mastery.length, 35);
assert.equal(new Set(mastery.map(([title]) => title)).size, 35);
const byKey = new Map(path.slice(24).map((n) => [n.tests[0].python.key, n]));
for (const [topic, keys] of mastery) {
  assert(
    keys.some((k) => !priorKeys.includes(k)),
    topic + " needs a new exercise",
  );
  let last = 24;
  for (const key of keys) {
    const n = byKey.get(key);
    assert(
      n && n.ordinal > last && n.tests[0].python.checks.length >= 2,
      topic + " teaching order",
    );
    last = n.ordinal;
  }
}
const oldProgress = Object.fromEntries(
  [...path.slice(0, 24), ...priorPath].map((n) => [
    "pass." + n.id,
    { at: start, value: { code: n.id } },
  ]),
);
assert.equal(position(oldProgress, start).count, 144);
for (const n of insertions) {
  const key = n.tests[0].python.key;
  assert(skillsFor(key).length > 0, key);
  assert.equal(
    position(oldProgress, start).current,
    n,
    "continue at the earliest new exercise",
  );
  oldProgress["pass." + n.id] = { at: start, value: true };
}
assert.equal(position(oldProgress, start).complete, true);
assert.equal(oldProgress["pass.py-app-release"].value.code, "py-app-release");

for (const n of archive) log["pass." + n.id] = { value: true, at: start };
assert.equal(
  position(log, start).current.ordinal,
  25,
  "archived credits must not bypass new Python work",
);
assert.equal(position(log, start).xp, 24 * 50);
const explain = new Set();
let screens = 0;
const dom = new JSDOM("<!doctype html><body></body>");
const { document } = dom.window;
for (const node of path.slice(24)) {
  const id = node.id,
    lab = node.tests[0],
    l = lab.python,
    b = lab.primer;
  const number = node.ordinal;
  assert(l && b && node.kind === "level" && node.tests.length === 1, id);
  assert.equal(b.key, id);
  assert.equal(l.workspace, number >= 42);
  assert.equal(b.goal, l.story);
  assert.equal(lab.demo, sample(l));
  assert.equal(b.compare[0], changed(l));
  assert(!explain.has(l.idea), id + " explanation duplicated");
  explain.add(l.idea);
  assert(l.idea.split(/\s+/).length >= 16, id + " missing introduction");
  assert(l.why && l.everyday && l.tip && b.trap && b.hint && b.tryIt);
  assert(new URL(b.refs[0]).protocol === "https:");
  assert(l.needs.length && l.needs.every((n) => n > 0 && n < number));
  for (const [file, prior] of Object.entries({ ...l.from, ...l.context })) {
    const src = path[prior - 1].tests[0].python;
    assert(
      prior < number &&
        [src.file || "challenge.py", ...Object.keys(src.extras ?? {})].includes(
          file,
        ),
      id + " points to missing file " + file,
    );
  }
  if (l.carry)
    assert(
      l.carry < number && previous(l, log) !== undefined,
      id + " needs saved code",
    );
  const names = [l.file || "challenge.py", ...Object.keys(l.extras ?? {})];
  assert(names.every(validName), id + " invalid file name");
  assert.equal(names.length, new Set(names).size);
  const answer = problem(lab, 0);
  assert.equal(answer.code, l.predict[0]);
  assert.equal(answer.answer, l.predict[1]);
  assert.equal(answer.prediction, true);
  for (const v of [0, 3, 4, 5]) {
    const test = problem(lab, v);
    assert(
      test.answer.length > 0 && test.answer.length <= 220,
      id + " answer does not fit",
    );
  }
  const current = position(log, start);
  if (number === path.length) {
    assert.equal(current.current, undefined);
    assert.equal(current.waitingUntil, start + returnDelay);
    assert.equal(position(log, start + returnDelay - 1).complete, false);
    assert.equal(position(log, start + returnDelay - 1).current, undefined);
    assert.equal(position(log, start + returnDelay).current, node);
    assert.equal(position(log, start + returnDelay).waitingUntil, undefined);
  } else assert.equal(current.current, node);
  for (const [part, position] of [
    [0, 0],
    [1, 0],
    [2, 0],
    [2, 1],
  ]) {
    const html = render(
      h(Play, {
        node,
        sub: "Python",
        log: {
          ["draft.guide." + id]: { at: 1, value: part },
          ["draft.pass." + id]: { at: 1, value: { position } },
        },
        save: () => assert.fail("render changed progress"),
        next() {},
        exit() {},
      }),
    );
    document.body.innerHTML = html;
    const el = (s) => document.querySelector(s);
    assert.deepEqual(
      [...document.querySelectorAll(".journey button")].map(
        (b) => b.textContent,
      ),
      ["1Learn", "2Practice", "3Challenge"],
      id + " tabs",
    );
    assert.equal(
      el(".journey [aria-current=step] span").textContent,
      String(part + 1),
    );
    const text = document.body.textContent;
    if (part === 0) {
      const heading = el(".learn h2"),
        intro = heading.nextElementSibling;
      assert.equal(heading.textContent, l.story);
      assert.equal(intro.tagName, "P");
      assert.equal(
        intro.textContent,
        l.idea.replaceAll("`", ""),
        id + " concept must precede the example",
      );
      assert(
        el(".anatomy") &&
          text.includes("Why it works") &&
          text.includes(l.everyday) &&
          text.includes("Change one thing") &&
          text.includes("Open the practice editor"),
        id + " teaching",
      );
      assert.equal(
        document.querySelectorAll(".anatomy .grammar-tabs button").length,
        l.demo.length,
        id + " walkthrough",
      );
    } else if (part === 1) {
      assert(
        text.includes("Practice · Ungraded") &&
          text.includes("Run code") &&
          text.includes("Start challenge"),
        id + " practice",
      );
      assert.equal(
        el(".lab textarea").value,
        lab.demo,
        id + " example preloaded",
      );
      assert.equal(!!el('[aria-label="Practice folder"]'), l.workspace, id);
    } else if (position === 0) {
      assert(
        el("#solution") &&
          text.includes("Check prediction") &&
          !el("#exercise .lab"),
        id + " prediction first",
      );
    } else {
      assert(
        text.includes("2 of 2") &&
          text.includes("What to change") &&
          text.includes("Run tests") &&
          text.includes("Need a hint?"),
        id + " edit check",
      );
      assert.equal(
        el("#exercise .lab textarea").value,
        l.starter,
        id + " starting source",
      );
    }
    screens++;
  }
  log["pass." + id] = {
    at: number === path.length ? start + returnDelay : start,
    value: { code: l.starter || "pass" },
  };
  assert.equal(submittedFiles(node, log)[names[0]], l.starter || "pass");
}
assert.equal(position(log, start + returnDelay).complete, true);
assert.equal(position(log, start + returnDelay).count, path.length);
assert.equal(
  reviews(path, log, start + 2 * 86400000).filter((r) => r.ready).length,
  path.length - 1,
);
for (const k of Object.keys(log))
  if (k.startsWith("pass."))
    log["review." + k.slice(5) + "-0"] = {
      at: start + 2 * 86400000,
      value: true,
    };
delete log["pass." + path[36].id];
assert.equal(position(log, start + returnDelay).current.ordinal, 37);
assert.equal(position(log, start + returnDelay).complete, false);
console.log(
  "PASS",
  screens,
  "new Python screens, original flow, prerequisites, earlier files, archive isolation, timed return and progress",
);

// A newer draft may arrive with this lesson open. Check the actual player
// can keep the phone edit while accepting another file from the desktop.
const device = new JSDOM("<main></main>", {
  url: "https://test.invalid",
  pretendToBeVisual: true,
});
device.window.scrollTo = () => {};
Object.assign(globalThis, {
  window: device.window,
  document: device.window.document,
  IS_REACT_ACT_ENVIRONMENT: true,
  matchMedia: () => ({ matches: false }),
});
const { createRoot } = await import("react-dom/client");
const root = createRoot(device.window.document.querySelector("main"));
const node = path.find((n) => n.id === "py-keep-text"),
  folderKey = "draft.studio.folder." + node.id,
  mainKey = "draft.lab." + node.id;
let clock = 1;
const deviceLog = {
  ["draft.guide." + node.id]: { at: 1, value: 1 },
  [folderKey]: { at: 1, value: { "receipt.txt": "Phone receipt" } },
};
function view() {
  root.render(
    h(Play, {
      node,
      sub: "Python",
      exit: assert.fail,
      next: assert.fail,
      log: { ...deviceLog },
      save: receive,
    }),
  );
}
function receive(k, v) {
  deviceLog[k] = { at: ++clock, value: v };
  view();
}
const screen = device.window.document;
async function click(text) {
  const button = [...screen.querySelectorAll("button")].find(
    (b) => b.textContent.trim() === text,
  );
  assert(button && !button.disabled, text);
  await act(() => button.click());
}
await act(view);
await click("receipt.txt");
assert.equal(screen.querySelector(".lab textarea").value, "Phone receipt");
await act(() =>
  receive(folderKey, { "receipt.txt": "Desktop receipt", "other.txt": "Note" }),
);
assert(!screen.querySelector(".lab textarea"));
assert(screen.body.textContent.includes("Desktop receipt"));
await click("Choose earlier copy");
assert.equal(deviceLog[folderKey].value["receipt.txt"], "Desktop receipt");
await click("Confirm my file choices");
assert.deepEqual(deviceLog[folderKey].value, {
  "receipt.txt": "Phone receipt",
  "other.txt": "Note",
});
await click("other.txt");
assert.equal(screen.querySelector(".lab textarea").value, "Note");
await act(() => receive(mainKey, "print(123)"));
await click("Open synced files");
assert.equal(screen.querySelector(".lab textarea").value, "print(123)");
await act(() => receive("draft.lab.some-other-lesson", "print(999)"));
assert.equal(screen.querySelector(".lab textarea").value, "print(123)");
await act(() => root.unmount());
device.window.close();
console.log(
  "PASS open lesson sync, selective file restore, explicit confirmation and unchanged files",
);
