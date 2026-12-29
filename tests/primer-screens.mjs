import assert from "node:assert/strict";
import { build } from "esbuild";
import { createRequire } from "node:module";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { basics, introId, introLesson } from "../course/basics.ts";
const load = async (dir) => {
  const { outputFiles } = await build({
    entryPoints: [dir + "/app/play.tsx"],
    jsx: "automatic",
    packages: "external",
    bundle: true,
    platform: "node",
    format: "cjs",
    write: false,
  });
  const mod = { exports: {} };
  new Function("module", "exports", "require", outputFiles[0].text)(
    mod,
    mod.exports,
    createRequire(import.meta.url),
  );
  return mod.exports.Play;
};
import { createHash } from "node:crypto";
import baseline from "./primer-screens.json" with { type: "json" };
// Learn, Practice and both Challenge states captured from 57d6feb on main.
// Keep a per-screen fingerprint so a change names the exact affected state.
const Play = await load(".");
assert.equal(basics.length, 24);
let checked = 0;
for (const [k, b] of basics.entries()) {
  const id = introId(b),
    node = {
      id,
      si: 0,
      title: b.title,
      kind: "level",
      ordinal: k + 1,
      tests: [introLesson(b)],
      xp: 50,
    };
  for (const [index, [part, position]] of [
    [0, 0],
    [1, 0],
    [2, 0],
    [2, 1],
  ].entries()) {
    const props = {
      node,
      sub: "Python",
      save: () => {},
      exit: () => {},
      next: () => {},
      log: {
        ["draft.guide." + id]: { at: 1, value: part },
        ["draft.pass." + id]: { at: 1, value: { position } },
      },
    };

    const html = render(h(Play, props));
    assert.equal(
      createHash("sha256").update(html).digest("hex"),
      baseline[id][index],
      id + " step " + part + " position " + position,
    );
    checked++;
  }
}
console.log(
  "PASS all " + checked + " original Python lesson screens match 57d6feb",
);
