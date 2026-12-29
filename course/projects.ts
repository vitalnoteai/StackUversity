import type { Entry } from "./stack.ts";
export type Engine =
  | "Python"
  | "JavaScript"
  | "SQL"
  | "TensorFlow.js"
  | "Yjs"
  | "WebAssembly";
export type Platform = Engine | "Web";
export const jsEngine = (p: Platform) => !["Python", "SQL", "Web"].includes(p);
export const initEngine = (p: Engine) =>
  p === "TensorFlow.js"
    ? 'await tf.setBackend("cpu");await tf.ready();'
    : p === "WebAssembly"
      ? "const wabt=await WabtModule();"
      : "";
export type ProjectFiles = Record<string, string>;
export type Example = {
  id: string;
  walk: string[];
  scope: string;
  source: string;
  checks: string;
  assignment: string;
  cases: string[][];
  hint: string;
  refs: string[];
};
export type Project = {
  id: string;
  title: string;
  platform: Platform;
  files: ProjectFiles;
  input: string;
  brief: string;
  notes: string;
  origin?: string;
  kind: "example" | "mission" | "personal";
  kit?: string;
  revision?: number;
  variation?: boolean;
  original?: boolean;
  specs?: string[][];
};
export const homefile = (p: Platform) =>
  p === "Web"
    ? "index.html"
    : p === "SQL"
      ? "query.sql"
      : jsEngine(p)
        ? "main.js"
        : "main.py";
export const usableName = (name: string) =>
  /^[a-zA-Z][a-zA-Z0-9._-]{0,53}$/.test(name) &&
  ![
    "constructor",
    "prototype",
    "toString",
    "valueOf",
    "hasOwnProperty",
  ].includes(name);
export function studyProject(n: Entry, a: Example, mission: boolean): Project {
  const b = n.build!;
  return {
    id: (mission ? "mission-" : "example-") + n.id,
    title: b.title + (mission ? " · Challenge" : " · Worked example"),
    platform: "Python",
    kind: mission ? "mission" : "example",
    input: (mission ? a.cases : b.cases)[0][0],
    brief: mission ? a.assignment : b.brief,
    notes: "",
    origin: n.id,
    files: {
      "main.py":
        a.source.trim() +
        "\n" +
        (mission
          ? "\n# Implement the new requirement. Keep earlier behavior working.\noriginal = solve\ndef solve(line):\n    return original(line)\n"
          : ""),
      "checks.py": a.checks.trim() + "\n",
      "README.md":
        "# " +
        b.title +
        "\n\n" +
        a.scope +
        "\n\n" +
        a.walk.join("\n\n") +
        (mission ? "\n\n## Your extension\n" + a.assignment : ""),
    },
  };
}
export function startup(p: Platform): ProjectFiles {
  if (p === "Web")
    return {
      "index.html":
        '<!doctype html>\n<html lang="en">\n<head><meta name="viewport" content="width=device-width, initial-scale=1"><title>My app</title><link rel="stylesheet" href="styles.css"></head>\n<body><main><h1>My app</h1><button id="count">Start</button></main><script src="app.js"></script></body></html>',
      "styles.css":
        "body { background: #0e1b2a; color: #fff; font: 18px system-ui; padding: 2rem; }\nbutton { font: inherit; background: #62e7d9; padding: .7rem; border-radius: .5rem; }",
      "app.js":
        'const button = document.querySelector("#count")\nlet n = 0\nbutton.onclick = () => button.textContent = ++n',
    };
  if (p === "SQL")
    return {
      "schema.sql": "CREATE TABLE events(id INTEGER PRIMARY KEY, tag TEXT);",
      "seed.sql": "INSERT INTO events(tag) VALUES ('first'),('second');",
      "query.sql": "SELECT * FROM events ORDER BY id;",
      "checks.sql": "SELECT count(*) = 2 FROM events;",
    };
  if (p === "TensorFlow.js")
    return {
      "main.js":
        "function solve(line) {\n  const x = tf.tensor1d(JSON.parse(line));\n  return tf.sum(x.square()).arraySync();\n}",
      "checks.js": 'if (solve("[2,3]")!==13) throw Error("Check the norm")',
    };
  if (p === "Yjs")
    return {
      "main.js":
        'function solve(line) {\n  const source = new Y.Doc(), replica = new Y.Doc();\n  source.getText("note").insert(0,line);\n  Y.applyUpdate(replica, Y.encodeStateAsUpdate(source));\n  return replica.getText("note").toString();\n}',
      "checks.js":
        'if(solve("sync")!=="sync")throw Error("Replication failed")',
    };
  if (p === "WebAssembly")
    return {
      "main.js":
        'async function solve(line) {\n  const m=wabt.parseWat("a.wat", \'(module (func (export "double") (param i32) (result i32) local.get 0 i32.const 2 i32.mul))\');\n  const {buffer}=m.toBinary({}); m.destroy();\n  const {instance}=await WebAssembly.instantiate(buffer);\n  return instance.exports.double(Number(line));\n}',
      "checks.js":
        'if(await solve("8")!==16)throw Error("Check the exported function")',
    };
  if (p === "JavaScript")
    return {
      "main.js": "function solve(line) {\n  return line.trim();\n}",
      "checks.js":
        'if (solve(" test ") !== "test") throw Error("Unexpected result");',
    };
  return {
    "main.py": "def solve(line):\n    return line.strip()\n",
    "checks.py": 'assert solve(" test ") == "test"\n',
  };
}
export type Command = "run" | "test";
const encode = (v: unknown) => JSON.stringify(JSON.stringify(v));
export function buildProgram(p: Project, cmd: Command, cases: string[][] = []) {
  const test = cmd === "test";
  const files = p.files;
  if (p.platform === "SQL") {
    return (
      `self.onmessage=async({data})=>{try{
 const SQL=await initSqlJs({wasmBinary:new Uint8Array(data.bytes[0])})
 const db=new SQL.Database()
 const files=` +
      JSON.stringify(files) +
      `
 db.run(files["schema.sql"]||"");db.run(files["seed.sql"]||"")
 const ans=db.exec(files["query.sql"]||"")
 if(` +
      (test && p.variation && p.kit === "db" ? "true" : "false") +
      `){
 const rows=db.exec("SELECT id FROM tasks WHERE location='north' ORDER BY id")[0]?.values
 const indexes=db.exec("SELECT name FROM pragma_index_list('tasks')")[0]?.values||[]
 if(JSON.stringify(rows)!=="[[1],[2]]")throw Error("Expected north task IDs [[1],[2]], got "+JSON.stringify(rows||[]));
 if(!indexes.some(([key])=>db.exec("SELECT name FROM pragma_index_info('"+key.replaceAll("'","''")+"')")[0]?.values[0][0]==="location"))throw Error("Expected an index starting with location on tasks. Found "+JSON.stringify(indexes))
 }
 if(` +
      test +
      `){
 const checks=db.exec(files["checks.sql"]||"")
 if(!checks.length||!checks.every(c=>c.values.length>0&&c.values.every(r=>r.every(v=>v===1))))throw Error("Each checks.sql assertion must return 1. Received "+JSON.stringify(checks.map(c=>c.values)).slice(0,600))
 self.postMessage("PASS")
 }else{
 const render=ans.map(t=>[t.columns,...t.values.slice(0,100)].map(r=>r.map(v=>v===null?"NULL":v).join("  |  ")).join("\\n")).join("\\n\\n");self.postMessage("OK\\n"+(render||"Query complete. No rows returned."))}
 db.close()
 }catch(e){self.postMessage("SQL error. "+e.message)}}`
    );
  }
  if (p.platform !== "Python" && p.platform !== "Web") {
    const helpers = Object.entries(files)
      .filter(
        ([k]) => k.endsWith(".js") && !["main.js", "checks.js"].includes(k),
      )
      .map(([, v]) => v)
      .join("\n");
    return (
      `self.onmessage=async()=>{const messages=[];try{
 const result=await (async function(){
 "use strict"
 const console={log:(...args)=>messages.push(args.join(" "))}
 ` +
      initEngine(p.platform) +
      `
 const input=` +
      JSON.stringify(p.input) +
      `
 ` +
      helpers +
      "\n" +
      files["main.js"] +
      "\n" +
      (test
        ? (files["checks.js"]?.trim() ||
            'throw Error("Add a checks.js file first.")') +
          `
 const failures=[];
 for(const [i,[x,y]] of ` +
          JSON.stringify(cases) +
          `.entries()){
   const label="Case "+(i+1)+" · Input "+JSON.stringify(x)+" · Expected "+JSON.stringify(y);
   try{
     const got=String(await solve(x));
     if(got!==y)failures.push(label+" · Actual "+JSON.stringify(got).slice(0,240));
   }catch(e){failures.push(label+" · "+String(e.message||e).slice(0,180))}
 }
 if(failures.length)throw Error(failures.join("\\n").slice(0,3600));`
        : 'return typeof solve==="function"?await solve(input):undefined;') +
      `
 })()
 self.postMessage(` +
      (test
        ? '"PASS"'
        : '"OK\\n"+[...messages,result===undefined?"":typeof result==="object"?JSON.stringify(result):String(result)].join("\\n")') +
      `)
 }catch(e){self.postMessage("JavaScript error. "+String(e.message||e))}}`
    );
  }
  return (
    `import os, sys, io, json, traceback, contextlib, pathlib, tempfile
def run_studio():
    files, line, cases = json.loads(` +
    encode([files, p.input, cases]) +
    `)
    testing = ` +
    (test ? "True" : "False") +
    `
    with tempfile.TemporaryDirectory() as directory, contextlib.chdir(directory):
        for name, body in files.items():
            if pathlib.Path(name).name!=name or name in ('.','..'):raise ValueError("Choose a simple filename.")
            pathlib.Path(name).write_text(body,encoding="utf-8")
        sys.path.insert(0,directory)
        scope={'__name__':'__main__','__file__':'main.py'}
        sys.stdin=io.StringIO(line+'\\n')
        stream=io.StringIO()
        index=0
        try:
            with contextlib.redirect_stdout(stream):
                exec(compile(files['main.py'],'main.py','exec'),scope)
                if testing:
                    if not files.get('checks.py','').strip():raise ValueError('Add assertions to checks.py first.')
                    exec(compile(files.get('checks.py',''),'checks.py','exec'),scope)
                    failures=[]
                    for index,(given,want) in enumerate(cases,1):
                        case='Case '+str(index)+' of '+str(len(cases))+' failed on '+repr(given)[:260]+'. Expected '+repr(want)[:300]+'. '
                        try:result=str(scope['solve'](given))
                        except Exception as error:
                            frames=[r for r in traceback.extract_tb(error.__traceback__) if r.filename in files]
                            loc=(frames[-1].filename+' line '+str(frames[-1].lineno)+'. ') if frames else ''
                            failures.append(case+loc+type(error).__name__+'. '+str(error)[:180])
                            continue
                        if result!=want:
                            failures.append(case+'Actual '+repr(result)[:300]+'. First difference at character '+str(1+next((j for j,(a,b) in enumerate(zip(result,want)) if a!=b),min(len(result),len(want))))+'.')
                    if failures:return '\\n'.join(failures)[:3600]
                elif callable(scope.get('solve')):
                    result=scope['solve'](line)
                    if result is not None:print(result)
            if testing:return 'PASS'
            return 'OK\\n'+(stream.getvalue().strip() or 'Finished without output.')
        except Exception as err:
            rows=[r for r in traceback.extract_tb(err.__traceback__) if r.filename in files]
            loc=(rows[-1].filename+' line '+str(rows[-1].lineno)+'. ') if rows else ''
            label=('Case '+str(index)+' failed on '+repr(given)[:160]+'. Expected '+repr(want)[:160]+'. ') if index else ''
            if isinstance(err,AssertionError) and rows:
                src=files[rows[-1].filename].splitlines()
                label+='Assertion failed · '+src[rows[-1].lineno-1].strip()[:240]+'. '
            return label+loc+type(err).__name__+'. '+str(err)[:250]
        finally:
            sys.path.pop(0)
print(run_studio())`
  );
}
export function siteDocument(files: ProjectFiles) {
  const tag =
    "<!doctype html><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline';img-src data: blob:;font-src data:;form-action 'none';base-uri 'none'\">";
  return (
    tag +
    (files["index.html"] || "")
      .replace(/<!doctype[^>]*>/i, "")
      .replace(
        /<link\b[^>]*?href=["'](?:\.\/)?([\w.-]+\.css)["'][^>]*>/gi,
        (_, k) => "<style>" + (files[k] || "") + "</style>",
      )
      .replace(
        /<script\b[^>]*?src=["'](?:\.\/)?([\w.-]+\.js)["'][^>]*>\s*<\/script>/gi,
        (_, k) => "<script>" + (files[k] || "") + "</script>",
      )
  );
}
export function checkPage(files: ProjectFiles) {
  const doc = new DOMParser().parseFromString(
    files["index.html"] || "",
    "text/html",
  );
  if (!doc.title.trim()) return "Give the page a title.";
  if (!doc.querySelector("meta[name=viewport]"))
    return "Add a viewport declaration for phones.";
  if (!doc.documentElement.lang)
    return "Declare the language on the html element.";
  if (!doc.querySelector("main")) return "Give the page a main region.";
  for (const n of Array.from(
    doc.querySelectorAll("script[src],link[rel=stylesheet]"),
  )) {
    const k = (n.getAttribute("src") || n.getAttribute("href") || "").replace(
      /^\.\//,
      "",
    );
    if (!files[k]?.trim()) return "Missing local resource " + k;
  }
  return "PASS";
}
