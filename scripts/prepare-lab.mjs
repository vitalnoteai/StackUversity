import { mkdirSync, copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { launcher } from "../app/python-frame.ts";
import "./prepare-practice.mjs";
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
  "dist/sql-asm.js",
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
const local = async (contents, file, globalName) =>
  build({
    stdin: { contents, resolveDir: process.cwd() },
    platform: "browser",
    bundle: true,
    format: "iife",
    globalName,
    define: { "process.env.NODE_ENV": '"production"' },
    outfile: fileURLToPath(new URL(file, advanced)),
    minify: true,
    legalComments: "inline",
  });
await local(
  'export {buildSchema,graphql} from "graphql"',
  "lesson-graphql.js",
  "LessonGraph",
);
copyFileSync(
  new URL("../node_modules/graphql/LICENSE", import.meta.url),
  new URL("graphql-license.txt", advanced),
);
import { compile as compileStyles } from "tailwindcss";
const utilitySheet = await compileStyles(
  "@theme { --breakpoint-md: 48rem; --spacing: 0.25rem; } @tailwind utilities;",
);
const utilities = utilitySheet.build([
  "flex",
  "grid",
  "gap-2",
  "gap-4",
  "grid-cols-1",
  "grid-cols-2",
  "grid-cols-3",
  "md:grid-cols-2",
  "md:grid-cols-3",
  "p-2",
  "p-4",
  "text-left",
  "text-center",
  "underline",
  "font-bold",
  "hidden",
]);
await local(
  `const style=document.createElement("style");style.textContent=${JSON.stringify(utilities)};document.head.appendChild(style);
export * as React from "react"; export {createRoot} from "react-dom/client"; export {flushSync} from "react-dom"`,
  "lesson-ui.js",
  "LessonUI",
);
const lib = readFileSync(
  new URL("../node_modules/typescript/lib/lib.es5.d.ts", import.meta.url),
  "utf8",
);
await local(
  `import {compile} from "./course/practical/compiler.ts";
self.onmessage=({data})=>{
  try{self.postMessage({code:compile(data.source,data.jsx,${JSON.stringify(lib)},data.challenge)})}
  catch(error){self.postMessage({error:error.message})}
}`,
  "lesson-compiler.js",
);
copyFileSync(
  new URL("../node_modules/typescript/LICENSE.txt", import.meta.url),
  new URL("typescript-license.txt", advanced),
);

// PGlite ships the PostgreSQL engine and initdb as separate WebAssembly files.
// Supplying their bytes permits an offline, disposable, network-disabled worker.
await build({
  stdin: {
    contents: 'export { PGlite } from "@electric-sql/pglite"',
    resolveDir: process.cwd(),
  },
  platform: "browser",
  bundle: true,
  format: "iife",
  globalName: "LessonPG",
  external: ["node:*"],
  define: { "import.meta.url": '"https://example.invalid/lesson-db.js"' },
  outfile: fileURLToPath(new URL("lesson-db.js", advanced)),
  minify: true,
  legalComments: "inline",
});
for (const name of ["pglite.wasm", "initdb.wasm", "pglite.data"]) {
  copyFileSync(
    new URL(
      "../node_modules/@electric-sql/pglite/dist/" + name,
      import.meta.url,
    ),
    new URL(name, advanced),
  );
}
copyFileSync(
  new URL("../node_modules/@electric-sql/pglite/LICENSE", import.meta.url),
  new URL("pglite-license.txt", advanced),
);
