// Optional end-to-end release test. Uses the private build on loopback, a fresh
// browser profile and the real Python worker. No account or live data required.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { chromium, webkit } from "playwright-core";
import { preview } from "vite";
import { path } from "../course/python/index.ts";
import { problem } from "../course/engine.ts";
const require = createRequire(import.meta.url);
const name = process.env.STACKU_BROWSER || "chrome";
assert(
  ["webkit", "chromium", "chrome", "msedge"].includes(name),
  "Choose a supported browser",
);
const server = await preview({
  configFile: false,
  build: { outDir: "outputs/python-preview" },
  preview: { host: "127.0.0.1", port: 0, open: false },
});
const origin = "http://127.0.0.1:" + server.httpServer.address().port;
let browser;
try {
  browser =
    name === "webkit"
      ? await webkit.launch()
      : await chromium.launch(name === "chromium" ? {} : { channel: name });
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (r.url().startsWith(origin + "/api/"))
      errors.push("Unexpected account request");
  });
  const locate = (s) => page.locator(s).first();
  const click = (label) =>
    page.getByRole("button", { name: label, exact: true }).first().click();
  const wait = (s) => locate(s).waitFor();
  const read = (key) =>
    page.evaluate(
      (k) => JSON.parse(localStorage.getItem("peak-v1-local") || "{}")[k],
      key,
    );
  const visit = async (n) => {
    await page.goto(origin + (n ? "/?lesson=" + n : "/"));
    await wait(!n ? ".arc-game" : n === 200 ? "main h1" : ".py-read");
  };
  let scans = 0;
  async function audit(state) {
    await page.evaluate(() => document.fonts.ready);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      state + " overflow",
    );
    if (!(await page.evaluate(() => !!window.axe)))
      await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
    const failures = await page.evaluate(async () => {
      const result = await window.axe.run({
        resultTypes: ["violations"],
        runOnly: {
          type: "tag",
          values: [
            "wcag2a",
            "wcag2aa",
            "wcag21a",
            "wcag21aa",
            "wcag22aa",
            "best-practice",
          ],
        },
      });
      return result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]);
    });
    assert.deepEqual(failures, [], state + " " + JSON.stringify(failures));
    scans++;
  }
  const run = async (output) => {
    await click("Run code");
    await page.waitForFunction(
      (text) =>
        document.querySelector(".lab pre[role=status]")?.textContent === text,
      output,
    );
  };
  await visit();
  await audit("Home");
  await visit(1);
  await audit("First instruction");
  await locate(".grammar-tabs button:nth-child(2)").press("Space");
  assert.equal(await locate(".py-span[data-selected=true]").textContent(), "(");
  assert.equal(
    await locate(".py-marks [aria-pressed=true]").innerText(),
    "print(…)",
  );
  await visit(27);
  await audit("Learn");
  const {
    id,
    tests: [lab],
  } = path[26];
  const sample = locate(".py-read .anatomy-line code");
  assert.equal(await sample.innerText(), lab.demo);
  await sample.press("ArrowRight");
  assert.equal(
    await locate(".py-span[data-selected=true]").textContent(),
    lab.primer.parts[1][0],
  );
  await locate(".grammar-tabs button:nth-child(3)").press("Enter");
  await click("Show spaces");
  assert((await sample.textContent()).includes("····return"));
  await click("All marks");
  await page.locator(".py-marks button").last().click();
  await audit("Explanation");
  await click("Open the practice editor");
  await audit("Practice");
  const practice = locate(".lab textarea");
  assert.equal(await practice.inputValue(), lab.demo);
  assert.equal(
    await page.locator(".py-trace,.py-compare,.py-fault").count(),
    0,
  );
  await click("Expand editor");
  await audit("Expanded editor");
  await practice.fill("for n in [1, 3]:");
  await practice.press("End");
  await practice.press("Enter");
  await page.keyboard.type("print(n)");
  const draft = "for n in [1, 3]:\n    print(n)";
  assert.equal(await practice.inputValue(), draft);
  await click("Outdent");
  assert.equal(await practice.inputValue(), draft.replace("    ", ""));
  await click("Indent");
  await click("Close editor");
  await context.setOffline(true);
  await click("Run code");
  await locate(".lab pre[role=status]")
    .filter({ hasText: "couldn't load" })
    .waitFor();
  assert.equal((await read("draft.lab." + id)).value, draft);
  assert.equal(await page.locator(".py-trace").count(), 0);
  await context.setOffline(false);
  await page.waitForFunction(() => navigator.onLine);
  await run("1\n3");
  await page.waitForFunction(
    () =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open("stack-python-runtime", 1);
        req.onsuccess = () => {
          const db = req.result;
          const count = db.transaction("files").objectStore("files").count();
          count.onsuccess = () => {
            resolve(count.result === 6);
            db.close();
          };
          count.onerror = reject;
        };
        req.onerror = reject;
      }),
  );
  await page.reload();
  await wait(".lab textarea");
  assert.equal(await practice.inputValue(), draft);
  await context.setOffline(true);
  await run("1\n3");
  await context.setOffline(false);
  await click("Reset");
  await click("Confirm reset");
  await run(lab.primer.output);
  await wait(".py-trace");
  await click("Next step");
  assert.equal(await page.locator(".py-lines [data-focus=true]").count(), 3);
  await practice.fill(lab.primer.compare[0]);
  await run(lab.primer.compare[1]);
  await click("Compare the two versions");
  assert.equal(
    await locate(".py-compare > pre").textContent(),
    lab.primer.compare[0],
  );
  assert(await locate(".py-fault button").isDisabled());
  await locate(".py-fault textarea").fill("Add one per visit.");
  await click("Compare my repair");
  await wait(".py-fault [role=status]");
  await locate(".py-extra summary").click();
  await audit("Practice after run");
  await click("Start challenge");
  await audit("Prediction");
  const predicted = locate("#solution");
  await predicted.fill("2\n4\n3");
  await click("Check prediction");
  await wait(".py-difference mark");
  await audit("Wrong prediction");
  assert.equal(await page.locator(".py-task").count(), 0);
  await predicted.fill(problem(lab, 0).answer);
  await click("Check prediction");
  await wait(".py-task");
  await audit("Challenge");
  assert.equal(await read("pass." + id), undefined);
  assert.equal(await page.locator(".py-case").count(), 4);
  const edit = locate("#exercise .lab textarea");
  async function fail(code, pattern, match) {
    await edit.fill(code);
    await click("Run tests");
    await wait(".py-feedback");
    assert.match(await locate(".py-feedback").innerText(), pattern);
    assert.equal(!!(await page.locator(".py-diagnostic").count()), match);
    assert.equal(await read("pass." + id), undefined);
  }
  const broken = lab.primer.starter.replace("in sales:", "in sales");
  await fail(broken, /SyntaxError on line 4/, false);
  await locate(".py-feedback .link").click();
  await wait(".py-read");
  assert.equal(
    await locate(".py-span[data-selected=true]").textContent(),
    "for used in sales:\n",
  );
  await page.locator(".journey button").last().click();
  assert.equal(await edit.inputValue(), broken);
  await fail(lab.primer.starter, /5\n5/, true);
  await audit("Feedback");
  assert.equal(await page.locator(".py-difference mark").count(), 2);
  await fail(
    "for n in sales:\n    print(seats - n)",
    /required technique/,
    false,
  );
  await edit.fill(
    "def openings(total, tickets):\n    return total - tickets\nfor count in sales:\n    print(openings(seats,count))",
  );
  await click("Run tests");
  await wait(".py-transfer");
  await audit("Pass");
  const stamp = await read("pass." + id);
  assert(stamp.value.code);
  assert.equal((await read("draft.lab." + id)).value, lab.primer.compare[0]);
  await page.locator(".py-transfer textarea").first().fill("3 and 0");
  assert(await locate(".py-transfer button").isDisabled());
  await page
    .locator(".py-transfer textarea")
    .last()
    .fill("One visit per entry");
  await click("Compare my reasoning");
  await wait(".py-transfer [role=status] p");
  assert.deepEqual(await read("pass." + id), stamp);
  await visit(187);
  await click("Open the practice editor");
  await audit("Practice with files");
  await visit(200);
  assert.match(await locate("main").innerText(), /seven days/);
  assert.deepEqual(errors, []);
  console.log(
    "PASS",
    name,
    scans,
    "accessibility scans, keyboard and mobile editing, interrupted download, offline run, precise feedback, alternate solution, transfer and return gate",
  );
} finally {
  await browser?.close();
  await server.close();
}
