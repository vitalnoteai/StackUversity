// Build a self-contained, account-free branch preview after npm run build.
// Only copy the checked Python runtime, shared styles and campus artwork.
// Never publish the account app's dist/ wholesale or any grader solutions.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";

const out = "outputs/python-preview";
const revision = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
const hash = (data) => createHash("sha256").update(data).digest("hex");
const assets = readdirSync("dist/assets");
const files = new Set();
function filename(path) {
  const file = join(out, path);
  mkdirSync(dirname(file), { recursive: true });
  files.add(path);
  return file;
}
function copy(path, name = path) {
  copyFileSync(join("dist", path), filename(name));
}
for (const key of ["index", "python-course"]) {
  const styles = assets.filter(
    (name) => name.startsWith(key + "-") && name.endsWith(".css"),
  );
  assert.equal(
    styles.length,
    1,
    "Run npm run build before building a private preview",
  );
  copy("assets/" + styles[0], key + ".css");
}
for (const path of assets.filter((f) => f.endsWith(".woff2")))
  copy("assets/" + path);
for (const path of [
  "favicon.svg",
  "icon.png",
  "arcade.woff2",
  "arcade-license.txt",
  "island.webp",
  "campus.webp",
])
  copy(path);
const integrity = JSON.parse(readFileSync("app/python-integrity.json", "utf8"));
for (const { path, hash: expected } of integrity.files) {
  assert.match(path, /^(python\/[a-z0-9_.-]+|python-lab\.js|ontology\.zip)$/i);
  assert.equal(hash(readFileSync(join("dist", path))), expected, path);
  copy(path);
}
copyFileSync("examples/python-preview/preview.css", filename("preview.css"));

const result = await build({
  entryPoints: ["examples/python-preview/entry.tsx"],
  outfile: filename("preview.js"),
  bundle: true,
  format: "esm",
  jsx: "automatic",
  minify: true,
  target: "es2022",
  metafile: true,
  define: {
    "process.env.NODE_ENV": '"production"',
    STACKU_PRIVATE_PREVIEW: "true",
  },
  loader: { ".css": "empty" },
  plugins: [
    {
      name: "python-only",
      setup(api) {
        api.onResolve({ filter: /^\.\/trail$/ }, ({ importer }) =>
          importer.endsWith("python-course.tsx")
            ? { path: "archive", namespace: "omitted" }
            : undefined,
        );
        api.onLoad({ filter: /.*/, namespace: "omitted" }, () => ({
          contents: "export default function Archive(){return null}",
        }));
      },
    },
  ],
});
for (const file of Object.keys(result.metafile.inputs)) {
  if (file === "db/merge.ts") continue; // Pure local progress merge shared with useLog.
  assert.doesNotMatch(
    file,
    /^(?:tests|server|db|worker|scripts)\/|(?:^|\/)(?:solutions?|fixtures?|studio)\.json|\.pdf$/i,
  );
}
const scriptHash = hash(readFileSync(join(out, "preview.js")));
writeFileSync(
  filename("preview.json"),
  JSON.stringify({ revision, sha256: scriptHash }) + "\n",
);
const css = ["index", "python-course", "preview"]
  .map(
    (name) =>
      '<link rel="stylesheet" href="/' +
      name +
      ".css?v=" +
      hash(readFileSync(join(out, name + ".css"))).slice(0, 16) +
      '">',
  )
  .join("\n");
writeFileSync(
  filename("index.html"),
  `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#111111">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<title>StackUversity · Python branch preview</title>
${css}
<script type="module" src="/preview.js?v=${scriptHash.slice(0, 16)}"></script>
</head>
<body><div id="root"></div><noscript>Enable JavaScript to open the Python course.</noscript></body>
</html>\n`,
);
for (const entry of readdirSync(out, {
  recursive: true,
  withFileTypes: true,
})) {
  const path = join(entry.parentPath, entry.name)
    .substring(out.length + 1)
    .replaceAll("\\", "/");
  assert.ok(
    entry.isDirectory() || files.has(path),
    "Unexpected preview file " + path,
  );
}
console.log(
  "Private Python preview built in " +
    out +
    " at " +
    revision +
    " · " +
    files.size +
    " files",
);
