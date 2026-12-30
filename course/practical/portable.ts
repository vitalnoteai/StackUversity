import type { Lesson } from "./model.ts";
import type { Log } from "../engine.ts";
import { projectReadme } from "./handoff.ts";

const header = `<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline';img-src data: blob:;font-src data:;form-action 'none';base-uri 'none'">
<title>My StackUversity project</title>
<style>
body{font:16px/1.55 system-ui,sans-serif;color:#1a2530;background:white;margin:2rem auto;max-width:60rem;padding:0 1.1rem;overflow-wrap:anywhere}
button,input,select{font:inherit;max-width:100%;box-sizing:border-box;padding:.55rem;margin:.25rem;border:1px solid #abbaca;border-radius:.5rem}
button{cursor:pointer;color:white;background:#125142;border-color:#125142}
button:hover{background:#183b33}button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #1989dd;outline-offset:2px}
article,output{display:block;margin:1rem 0}article{padding:.85rem;border-bottom:1px solid #dddfdf}
</style><body>\n`;

// All interaction code stays in the student's exported file or in the opaque
// preview. Tests, progress records and server credentials are never embedded.
export function standalone(l: Lesson, source: string, runtime: string) {
  const lab = l.lab;
  if (
    !l.project ||
    !(lab.kind === "html" || lab.kind === "react" || lab.kind === "inventory")
  )
    throw Error("This build uses a different runtime.");
  if (lab.kind === "html") return header + source;
  const safe = (s: string) => s.replace(/<\/script/gi, "<\\/script");
  const js =
    lab.kind === "react"
      ? `const {React,createRoot}=LessonUI;
${source}
createRoot(document.getElementById("app")).render(React.createElement(App));`
      : `const SQL=await initSqlJs();
${source}`;
  return (
    header +
    (lab.page || '<div id="app"></div>') +
    "\n<script>" +
    safe(runtime) +
    "\n</script>\n<script>(async()=>{\n" +
    safe(js) +
    "\n})();</script>\n"
  );
}
export function projectFiles(
  l: Lesson,
  source: string,
  log: Log,
  html?: string,
) {
  if (!l.project) throw Error("Choose a completed project.");
  const files: Record<string, string> = { "README.txt": projectReadme(l, log) };
  if (l.lab.kind === "python") {
    files["daily-report.py"] = source;
    files["tasks.csv"] = "name,state\nPlan,open\nRun,done\nPay,open\n";
  } else {
    if (!html) throw Error("Build your demo before downloading.");
    files["index.html"] = html;
    files[
      "source/" +
        l.key +
        "." +
        (l.lab.kind === "react" ? "jsx" : l.lab.kind === "html" ? "html" : "js")
    ] = source;
  }
  if (l.key === "build-product") {
    for (const key of ["release-one", "finish-test"]) {
      const version = log["pass.skill-" + key]?.value?.source;
      if (typeof version === "string")
        files[
          key === "release-one"
            ? "history/version-one.jsx"
            : "history/duplicate-regression.test.js"
        ] = version;
    }
  }
  return files;
}
