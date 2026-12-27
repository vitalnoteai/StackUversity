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
      assert((await page.text()).includes('content="' + id + '"'));
      const status = await get("/api/session");
      assert.match(status.headers.get("cache-control"), /no-store/);
      const session = await status.json();
      assert.equal(session.user, null);
      if (!local)
        assert.equal(session.configured, true, "Account settings missing");
      if (session.activation || !session.configured)
        assert.equal(session.registration, false);
      await get("/api/progress", 401);
      await get("/api/admin/list", 401);
      await get("/api/progress", 403, {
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
      for (const f of ["/icon.png", ...m.icons.map((i) => i.src)])
        assert.match((await get(f)).headers.get("content-type"), /^image\/png/);
      const worker = await get("/sw.js");
      assert((await worker.text()).includes(id));
      for (const path of ["/runner.html", "/preview.html"])
        assert.match(
          (await get(path)).headers.get("content-security-policy") || "",
          /sandbox allow-scripts/,
        );
      console.log(
        "PASS release, login boundary, enrollment status, PWA and lab isolation. Registration",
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
