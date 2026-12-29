import scripts from "./challenge-scripts.json" with { type: "json" };
import tools from "./challenge-tools.json" with { type: "json" };
import databases from "./challenge-sql.json" with { type: "json" };
import models from "./challenge-models.json" with { type: "json" };
import { powerShellProgram } from "./playground.ts";
import { siteDocument } from "./projects.ts";

export type Scenario = {
  engine:
    | "PowerShell"
    | "Python"
    | "Log"
    | "SQL"
    | "JavaScript"
    | "Preview"
    | "Simulator";
  input: string;
  question: string;
  correct: string;
  contrast: string;
  task: string;
  target: string;
  starter?: string;
  setup?: string;
  check?: string;
};
const scenarios = { ...scripts, ...tools, ...databases, ...models } as Record<
  string,
  Scenario
>;
export function scenario(title: string) {
  const item = scenarios[title];
  if (!item) throw new Error("Missing lesson scenario for " + title);
  return item;
}

// Run each submission in a new worker. Only the resulting output (or file)
// is compared. Keep meaningful whitespace, punctuation, case and row order.
export function pythonJudge(item: Scenario, source: string) {
  const shell = item.engine === "PowerShell",
    version = shell && item.target === "Python version";
  const prelude = shell
    ? ""
    : [item.setup, item.input].filter(Boolean).join("\n");
  const code = shell
    ? powerShellProgram(source, item.setup, "tally.py", version)
    : source;
  const result =
    item.engine === "Log"
      ? 'open("shift.txt").read()'
      : shell
        ? "transcript"
        : "captured";
  return `import io, contextlib
def assess():
    env={"__name__":"__main__"}
    stream=io.BytesIO()
    buffer=io.TextIOWrapper(stream,encoding="utf-8",write_through=True)
    with contextlib.redirect_stdout(buffer):
        exec(compile(${JSON.stringify(prelude)}, "scenario", "exec"), env)
        try:
            exec(compile(${JSON.stringify(code)}, "your_code.py", "exec"), env)
        except SystemExit as stop:
            if stop.code not in (0, None): raise RuntimeError(str(stop.code))
    captured=stream.getvalue().decode("utf-8")
    lines=captured.splitlines()
    transcript="\\n".join(x for x in lines if not x.startswith(("PS> ",">>> ")) and x not in ("PS>",">>>"))
    actual=${result}.replace("\\r\\n","\\n").rstrip("\\n")
    expected=${version ? 'env["version"]' : JSON.stringify(item.target)}.rstrip("\\n")
    if actual == expected${shell ? ' and env.get("session") is None' : ""}:
        print("PASS")
    else:
        print(${JSON.stringify(shell ? "Terminal session" : item.engine === "Log" ? "Saved file" : "Your output")})
        print(${shell ? "captured" : 'actual or "(empty)"'})
assess()`;
}

export function javascriptJudge(item: Scenario, source: string) {
  return `self.onmessage=async()=>{
   const lines=[],pending=new Set();
   const report=self.postMessage.bind(self);
   let completed=false;
   function check(){
     if(!completed||pending.size)return;
     const out=lines.join("\\n").replace(/\\r\\n/g,"\\n").replace(/\\n+$/,"");
     report(out===${JSON.stringify(item.target)}?"PASS":"Your output\\n"+(out||"(empty)"));
   }
   const run=async (console,setTimeout,clearTimeout)=>{
      ${item.input}
      ${source}
   };
   try{
     await run({log:(...args)=>lines.push(args.join(" "))},(fn,ms,...args)=>{
       const id=self.setTimeout(async()=>{
         try{await fn(...args)}catch(e){report("Runtime error · "+e.message)}
         pending.delete(id);check();
       },ms);
       pending.add(id);return id;
     },id=>{self.clearTimeout(id);pending.delete(id)});
     completed=true;check();
   }catch(e){report("Runtime error · "+e.message)}
 }`;
}

// This script is appended to the submitted document inside the isolated,
// network-disabled preview, never evaluated in the learning application.
const browserTasks: Record<string, { initial?: string; test: string }> = {
  "Open a page you made": {
    test: 'has("h1","Library") && has("p","Closed today")',
  },
  "Semantic HTML": {
    test: `has("main h1,[role=main] h1,main [role=heading][aria-level='1']","Timetable")`,
  },
  "CSS cascade": {
    test: 'has("#bulletin","News") && getComputedStyle(one("#bulletin")).color==="rgb(0, 128, 0)"',
  },
  "Flexible layouts": {
    test: `all("body *").some(el=>{
  const s=getComputedStyle(el);
  return ["flex","inline-flex"].includes(s.display)&&s.flexWrap!=="nowrap"&&s.width==="150px"&&
    Array.from(el.children).filter(visible).map(text).join("|")==="Lobby|Library|Roof";
 })`,
  },
  "The DOM": {
    initial: '<p id="notice">Wait</p>',
    test: 'has("#notice","Board now")',
  },
  "Accessible forms": {
    test: `all("label").some(l=>{
   if(!visible(l)||text(l)!=="Book"||l.control?.type!=="text"||!visible(l.control))return false;
   l.click();return document.activeElement===l.control;
 })`,
  },
  "End-to-end tests": {
    initial: '<button>Reserve</button><p id="status">Open</p>',
    test: `(async()=>{
   const b=all("button").find(el=>visible(el)&&text(el)==="Reserve");
   if(!b||!has("#status","Open"))return false;
   b.click();await new Promise(r=>setTimeout(r,120));
   return has("#status","Booked");
 })()`,
  },
};
export function browserJudge(title: string, code: string) {
  const task = browserTasks[title];
  const inspect = `<script>
 addEventListener("load",async()=>{
   const one=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
   const text=el=>(el.innerText??el.textContent).trim();
   const visible=el=>el.checkVisibility?el.checkVisibility({opacityProperty:true,visibilityProperty:true}):!el.hidden&&getComputedStyle(el).display!=="none"&&getComputedStyle(el).visibility!=="hidden";
   const has=(s,t)=>all(s).some(el=>visible(el)&&text(el)===t);
   let passed=false;
   try{passed=await (${task.test})}catch{}
   parent.postMessage({pageCheck:!!passed},"*");
 },{once:true});</script>`;
  return siteDocument({ "index.html": (task.initial ?? "") + code + inspect });
}
