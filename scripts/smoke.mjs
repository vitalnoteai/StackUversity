import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
export async function verify(base, id, tries = 1, local = false) {
  for (let i = 0; i < tries; i++) {
    try {
      const get = async (path, status = 200, init = {}) => {
        const res = await fetch(base + path, {
          ...init,
          cache: "no-store",
          redirect: "manual",
          signal: AbortSignal.timeout(15000),
        });
        if (local && res.status !== status)
          console.log(
            "Unexpected response",
            (await res.clone().text()).slice(0, 155),
          );
        assert.equal(res.status, status, path + " returned " + res.status);
        return res;
      };
      const release = await (await get("/version.json")).json();
      assert.equal(release.id, id);
      const page = await get("/");
      assert.match(
        page.headers.get("content-security-policy") || "",
        /frame-ancestors 'none'/,
      );
      assert.match(page.headers.get("cache-control") || "", /no-store/);
      const html = await page.text();
      assert(html.includes('content="' + id + '"'));
      assert.match(html, /name="apple-mobile-web-app-capable" content="yes"/);
      assert.match(html, /rel="apple-touch-icon"[^>]*href="\/icon.png"/);
      assert.match(html, /rel="manifest" href="\/manifest.webmanifest"/);
      for (const [type, mime] of [
        ["js", /javascript/],
        ["css", /text\/css/],
      ]) {
        const path = html.match(
          new RegExp('"(\\/assets\\/[a-zA-Z0-9_-]+\\.' + type + ')"'),
        )?.[1];
        assert(path, "Missing entry asset " + type);
        const asset = await get(path);
        assert.match(asset.headers.get("content-type") || "", mime);
        assert.match(asset.headers.get("cache-control") || "", /immutable/);
        await asset.body?.cancel();
      }
      const status = await get("/api/session");
      assert.match(status.headers.get("cache-control"), /no-store/);
      const session = await status.json();
      assert.equal(session.user, null);
      if (!local) {
        assert.equal(session.configured, true, "Account settings missing");
        assert.equal(session.github, true, "GitHub login settings missing");
        assert.equal(typeof session.registration, "boolean");
        if (session.registration === false) {
          // A missing name makes this request incapable of sending an invitation,
          // including when an owner opens enrollment between the two requests.
          const probe = await get("/api/auth/register", 403, {
            method: "POST",
            headers: { Origin: base, "Content-Type": "application/json" },
            body: JSON.stringify({ email: "release-check@example.invalid" }),
          });
          assert.equal((await probe.json()).error, "Registration is closed.");
        }
      }
      if (session.activation || !session.configured)
        assert.equal(session.registration, false);
      await get("/api/admin/list", 401);
      await get("/api/research/report?day=2027-01-01", 401);
      await get("/api/research/receipt", 401);
      await get("/api/research/sync", 401, {
        method: "POST",
        headers: { Origin: base, "Content-Type": "application/json" },
        body: '{"events":[]}',
      });
      const guidance = await (await get("/api/teaching")).json();
      assert(Array.isArray(guidance.lessons));
      const central = new Intl.DateTimeFormat("sv-SE", {
        timeZone: "America/Chicago",
      }).format(new Date());
      const ended = Array.from(
        { length: 30 },
        (_, i) => "2027-01-" + String(i + 1).padStart(2, "0"),
      ).filter((day) => day < central);
      assert.deepEqual(
        guidance.reviews.map((r) => r.day),
        ended,
      );
      for (const r of guidance.reviews) {
        assert.deepEqual(Object.keys(r).sort(), ["day", "methods", "receipt"]);
        assert(["graded", "unverified", "empty"].includes(r.receipt));
        assert.equal(
          r.receipt === "graded",
          guidance.lessons.some((l) => l.day === r.day),
        );
        assert.equal(r.methods.length, 30);
        r.methods.forEach((m, i) => {
          assert.deepEqual(Object.keys(m).sort(), ["due", "id", "status"]);
          assert.equal(m.id, i + 1);
          assert.equal(typeof m.due, "boolean");
          assert(
            /^(baseline|related|measured|reviewed|control|pending|opportunity|optout|uncertain|prior|prerequisite|missing)$/.test(
              m.status,
            ),
          );
        });
      }
      assert(
        guidance.lessons.every(
          (d) => Object.keys(d).sort().join() === "checks,day,guidance",
        ),
      );
      for (const name of [
        "index.html",
        "dispatch/index.html",
        "final/index.html",
        "research/index.html",
        "research/mine.html",
      ]) {
        const course = await (await get("/learn-30/" + name)).text();
        assert(
          course.includes("/learn-30/sync.js") || course.includes("../sync.js"),
        );
      }
      await get("/learn-30/research/teaching.html");
      await get("/api/account/sessions", 401);
      await get("/api/account/profile", 403, {
        method: "POST",
        headers: {
          Origin: "https://foreign.invalid",
          "Content-Type": "application/json",
        },
        body: "{}",
      });
      const m = await (await get("/manifest.webmanifest")).json();
      assert.equal(m.display, "standalone");
      assert.equal(m.start_url, "/");
      assert.equal(m.name, "StackUversity");
      assert.equal(m.scope, "/");
      assert(m.icons.some((i) => i.sizes === "192x192"));
      assert(m.icons.some((i) => i.sizes === "512x512"));
      for (const f of ["/icon.png", ...m.icons.map((i) => i.src)])
        assert.match((await get(f)).headers.get("content-type"), /^image\/png/);
      const worker = await get("/sw.js");
      assert((await worker.text()).includes(id));
      console.log(
        "PASS release, login boundary, enrollment status and PWA. Registration",
        session.registration ? "open" : "closed",
      );
      return;
    } catch (e) {
      if (i + 1 === tries) throw e;
      await new Promise((r) => setTimeout(r, 6000));
    }
  }
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const local = process.argv.includes("--local");
  const config = JSON.parse(readFileSync("wrangler.json", "utf8"));
  const build = JSON.parse(readFileSync("dist/version.json", "utf8"));
  await verify(
    local ? "http://127.0.0.1:8787" : "https://" + config.routes[0].pattern,
    build.id,
    local ? 1 : 3,
    local,
  );
}
