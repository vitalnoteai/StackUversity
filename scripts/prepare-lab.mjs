import { mkdirSync, copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { launcher } from "../app/python-frame.ts";
const src = new URL("../node_modules/pyodide/", import.meta.url);
const dest = new URL("../public/python/", import.meta.url);
mkdirSync(dest, { recursive: true });
for (const name of [
  "pyodide.js",
  "pyodide.asm.js",
  "pyodide.asm.wasm",
  "python_stdlib.zip",
  "pyodide-lock.json",
])
  copyFileSync(new URL(name, src), new URL(name, dest));
// Generate the same integrity metadata for the page, frame and Worker CSP.
const files = [
  "python/pyodide.js",
  "python/pyodide.asm.js",
  "python-lab.js",
  "python/pyodide.asm.wasm",
  "python/python_stdlib.zip",
  "python/pyodide-lock.json",
  "ontology.zip",
].map((path) => {
  const data = readFileSync(new URL("../" + path, dest));
  return {
    path,
    size: data.length,
    hash: createHash("sha256").update(data).digest("hex"),
  };
});
writeFileSync(
  new URL("../app/python-integrity.json", import.meta.url),
  JSON.stringify({
    pin: "sha256-" + createHash("sha256").update(launcher).digest("base64"),
    files,
  }),
);
// SQLite runs in an isolated local worker and never opens the Site database.
const sql = new URL("../node_modules/sql.js/", import.meta.url);
const sqlite = new URL("../public/sql/", import.meta.url);
mkdirSync(sqlite, { recursive: true });
for (const file of [
  "dist/sql-wasm-browser.js",
  "dist/sql-wasm-browser.wasm",
  "LICENSE",
])
  copyFileSync(new URL(file, sql), new URL(file.split("/").pop(), sqlite));

// Serve the same pinned runtimes for core coursework and original builds.
// Only the chosen runtime is fetched, on the first execution.
const advanced = new URL("../public/engines/", import.meta.url);
mkdirSync(advanced, { recursive: true });
for (const [file, to] of [
  ["wabt/index.js", "wabt.js"],
  ["wabt/LICENSE", "wabt-license.txt"],
  ["yjs/LICENSE", "yjs-license.txt"],
])
  copyFileSync(
    new URL("../node_modules/" + file, import.meta.url),
    new URL(to, advanced),
  );
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
await build({
  entryPoints: ["yjs"],
  platform: "browser",
  bundle: true,
  format: "iife",
  globalName: "Y",
  outfile: fileURLToPath(new URL("yjs.js", advanced)),
  legalComments: "inline",
  minify: true,
});
await build({
  stdin: {
    contents: `
 import "@tensorflow/tfjs-core"
 import "@tensorflow/tfjs-core/dist/register_all_gradients"
 import "@tensorflow/tfjs-core/dist/public/chained_ops/register_all_chained_ops"
 import "@tensorflow/tfjs-backend-cpu"
 export * from "@tensorflow/tfjs-core"
 export * from "@tensorflow/tfjs-layers"
 `,
    resolveDir: process.cwd(),
  },
  platform: "browser",
  bundle: true,
  globalName: "tf",
  outfile: fileURLToPath(new URL("tf.js", advanced)),
  legalComments: "eof",
  minify: true,
});

// Build locally from dependencies already pinned in package-lock. No CDN or
// third-party user code runs in the app context. Load these only for TS/JSX.
const local=async (contents,file,globalName)=>build({
  stdin:{contents, resolveDir:process.cwd()}, platform:"browser",bundle:true,format:"iife",
  globalName,define:{"process.env.NODE_ENV":'"production"'},
  outfile:fileURLToPath(new URL(file,advanced)),minify:true,legalComments:"inline",
});
await local(`export * as React from "react"; export {createRoot} from "react-dom/client"; export {flushSync} from "react-dom"`,
  "lesson-ui.js","LessonUI");
const lib=readFileSync(new URL("../node_modules/typescript/lib/lib.es5.d.ts",import.meta.url),"utf8");
await local(`import {compile} from "./course/practical/compiler.ts";
self.onmessage=({data})=>{
  try{self.postMessage({code:compile(data.source,data.jsx,${JSON.stringify(lib)})})}
  catch(error){self.postMessage({error:error.message})}
}`,"lesson-compiler.js");
copyFileSync(new URL("../node_modules/typescript/LICENSE.txt",import.meta.url),new URL("typescript-license.txt",advanced));
