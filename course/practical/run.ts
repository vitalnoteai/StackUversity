import type { Code, Case, Lesson } from "./model.ts";

// Only authored fixtures run under Node in tests. The app sends generated
// programs to the existing opaque, network-disabled frames. Never evaluate
// student code in this module, on the page or in a server process.
export const success = "✓ ALL CHECKS PASSED";
export type Mode = "demo" | "challenge";
export function trials(lab: Code, mode: Mode): Case[] {
  return mode === "challenge"
    ? lab.cases
    : [{ before: lab.setup, after: lab.observe, want: "" }];
}
const json = JSON.stringify;
function python(lab: Code, code: string, mode: Mode) {
  const payload = json(
    json({
      code,
      tests: trials(lab, mode),
      syntax: mode === "challenge" ? lab.syntax : [],
      grade: mode === "challenge",
    }),
  );
  return `import io, ast, contextlib, json, tempfile, traceback
def run_lesson(d):
    index=0
    try:
        tree=ast.parse(d['code'],filename='editor.py')
        program=compile(tree,'editor.py','exec')
        for item in d.get('syntax',[]):
            if not any(type(node).__name__==item for node in ast.walk(tree)):
                return 'Check the requested technique. The example shows the structure to use.'
        for index,case in enumerate(d['tests']):
            scope={'__name__':'__main__'}
            capture=io.StringIO()
            with tempfile.TemporaryDirectory() as tmp, contextlib.chdir(tmp):
                with contextlib.redirect_stdout(capture):
                    exec(case.get('before') or '',scope)
                    try:
                        exec(program,scope)
                    except AssertionError:
                        if not case.get("mustReject"):raise
                        continue
                    if case.get("mustReject"):
                        return "Your check let a broken result pass. " + case["label"]
                    exec(case.get('after') or '',scope)
            value=capture.getvalue().replace('\\r\\n','\\n').removesuffix('\\n')
            if not d['grade']:return value or '(no output)'
            if value!=case['want']:
                label=case.get('label') or 'Input '+str(index+1)
                return label+'\\nExpected '+repr(case['want'])[:380]+'\\nReceived '+repr(value)[:380]
        return ${json(success)}
    except BaseException as exc:
        line=getattr(exc,'lineno',None)
        for frame in traceback.extract_tb(exc.__traceback__):
            if frame.filename=='editor.py':line=frame.lineno
        return 'Run '+str(index+1)+' · '+type(exc).__name__+(' on line '+str(line) if line else '')+'\\n'+str(exc)[:230]
print(run_lesson(json.loads(${payload})))`;
}
function js(lab: Code, code: string, mode: Mode) {
  const calls = trials(lab, mode).map(
    (c, i) =>
      `{
       const lines=[];
       await (async(console)=>{
         ${c.before || ""}
         ${code}
         ${c.after || ""}
       })({log:(...vs)=>lines.push(vs.map(String).join(" "))});
       const result=lines.join("\\n");
       ${mode === "demo" ? 'return send(result||"(no output)")' : `if(result!==${json(c.want)})return send(${json((c.label || "Input " + (i + 1)) + "\nExpected " + c.want + "\nReceived ")}+(result||"(no output)"))`};
    }`,
  );
  return `self.onmessage=async()=>{
   const send=self.postMessage.bind(self);
   try{
     ${calls.join("\n")}
     send(${json(success)})
   }catch(e){send(String(e).slice(0,500))}
  }`;
}
function sql(lab: Code, code: string, mode: Mode) {
  return `self.onmessage=async({data})=>{
   const send=self.postMessage.bind(self);
   try {
     const SQL=await initSqlJs({wasmBinary:new Uint8Array(data.bytes[0])});
     const cases=${json(trials(lab, mode))};
     for(const [i,c] of cases.entries()){
       const db=new SQL.Database();
       try{
          if(c.before)db.run(c.before);
          const rows=db.exec(${json(code)});
          const tables=c.after?db.exec(c.after):rows;
          if(c.after)db.run("BEGIN; ROLLBACK;");
          const values=tables.flatMap(t=>t.values);
          const view=values.map(row=>row.map(x=>x??"NULL").join("\\t")).join("\\n");
          if(${mode === "demo"})return send(view||"(no rows)");
          const target=c.want?c.want.split("\\n").map(r=>r.split("\\t")):[];
          if(values.length!==target.length||values.some((r,j)=>r.length!==target[j].length||r.some((v,k)=>String(v??"NULL")!==target[j][k])))
            return send((c.label||"Data set "+(i+1))+"\\nExpected\\n"+c.want+"\\nReceived\\n"+(view||"(no rows)"));
       }finally{db.close()}
     }
     send(${json(success)})
   }catch(e){send("SQL · "+String(e).slice(0,400))}
  }`;
}
export function workerProgram(l: Lesson, code: string, mode: Mode) {
  const lab = l.lab;
  switch (lab.kind) {
    case "python":
      return python(lab, code, mode);
    case "js":
    case "ts":
      return js(lab, code, mode);
    case "sql":
      return sql(lab, code, mode);
    case "graphql":
      return graphql(lab, code, mode);
    case "pg":
      return postgres(lab, code, mode);
    default:
      throw Error("This activity needs the visual workspace.");
  }
}

// A first-party compiler runs separately. Only the resulting JS goes to the sandbox.
export function pageProgram(
  lab: Code,
  source: string,
  mode: Mode,
  runtime = "",
) {
  const react = lab.kind === "react",
    stock = lab.kind === "inventory";
  const checks = trials(lab, mode);
  const escapeScript = (s: string) => s.replace(/<\/script/gi, "<\\/script");
  const driver = `
  (async()=>{
    const tell=value=>parent.postMessage({kind:"practical-page",value:String(value).slice(0,1400)},"*");
    const wait=()=>new Promise(r=>setTimeout(r,32));
    const one=s=>document.querySelector(s);
    const all=s=>[...document.querySelectorAll(s)];
    const text=el=>el?.textContent.trim()??"";
    const click=async(el)=>{if(!el)throw Error("A control is missing.");el.click();await wait()};
    const fill=async(el,value)=>{if(!el)throw Error("An input is missing.");Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),"value").set.call(el,value);el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));await wait()};
    try {
      ${stock ? `const SQL=await initSqlJs();\n${source}\n` : ""}
      ${
        react
          ? `const {React,createRoot,flushSync}=LessonUI;
          ${source}
          const root=createRoot(one("#app"));
          flushSync(()=>root.render(React.createElement(App)));
          await wait();`
          : ""
      }
      ${checks
        .map(
          (c, i) => `{
        const actual=String(await (async()=>{ ${c.after || "return document.body.innerText.trim()"} })());
        ${mode === "demo" ? "return tell(actual)" : `if(actual!==${json(c.want)}) return tell(${json((c.label || "Check " + (i + 1)) + "\nExpected " + c.want + "\nReceived ")}+actual)`};
      }`,
        )
        .join("\n")}
      tell(${json(success)});
    }catch(err){tell(String(err))}
  })();`;
  const page =
    react || stock
      ? (lab.page ?? '<div id="app"></div>') +
        "<script>" +
        escapeScript(runtime) +
        "</script>"
      : source;
  // The trusted observer is placed after the rendered page, in the same opaque frame.
  return (
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font:16px system-ui;color:#1a2530;background:white;overflow-wrap:anywhere}button,input,select{font:inherit;margin:.25rem;padding:.35rem}button{cursor:pointer}</style><body>' +
    page +
    "\n<script>" +
    escapeScript(driver) +
    "</script>"
  );
}

function graphql(lab: Code, code: string, mode: Mode) {
  return `self.onmessage=async()=>{
   const send=self.postMessage.bind(self);
   try {
     const schema=LessonGraph.buildSchema("type Product { id: ID!, name: String!, price: Int! } type Query { product(id: ID!): Product, products: [Product!]! }");
     const cases=${json(trials(lab, mode))};
     const normalize=obj=>JSON.stringify(obj,(_,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))):v);
     for(const [i,c] of cases.entries()){
       const products=JSON.parse(c.before);
       const result=await LessonGraph.graphql({schema,source:${json(code)},variableValues:JSON.parse(c.after||"{}"),rootValue:{products,product:({id})=>products.find(p=>p.id===id)}});
       if(result.errors)return send(result.errors[0].message);
       const out=JSON.stringify(result.data);
       if(${mode === "demo"})return send(out);
       if(normalize(result.data)!==normalize(JSON.parse(c.want)))return send("Catalog "+(i+1)+"\\nExpected "+c.want+"\\nReceived "+out);
     }
     send(${json(success)})
   }catch(error){send("GraphQL · "+String(error).slice(0,400))}
 }`;
}

function postgres(lab: Code, code: string, mode: Mode) {
  return `self.onmessage=async({data})=>{
   let db;
   const send=self.postMessage.bind(self);
   try{
     const [pg,init,files]=data.bytes;
     db=new LessonPG.PGlite(pg?{pgliteWasmModule:await WebAssembly.compile(pg),initdbWasmModule:await WebAssembly.compile(init),fsBundle:new Blob([files])}:{});
     await db.waitReady;
     const cases=${json(trials(lab, mode))};
     for(const [i,c] of cases.entries()){
       await db.exec('CREATE SCHEMA run'+i+'; SET search_path TO run'+i);
       if(c.before)await db.exec(c.before);
       const result=await db.exec(${json(code)},{rowMode:"array"});
       const rows=(c.after?await db.exec(c.after,{rowMode:"array"}):result).flatMap(s=>s.rows);
       const out=rows.map(r=>r.map(v=>v??"NULL").join("\\t")).join("\\n");
       if(${mode === "demo"})return send(out||"(no rows)");
       if(out!==c.want||rows.length!==(c.want?c.want.split("\\n").length:0))return send("Data set "+(i+1)+"\\nExpected "+c.want+"\\nReceived "+(out||"(no rows)"));
     }
     send(${json(success)});
   }catch(error){send("PostgreSQL · "+String(error).slice(0,400))}
   finally{if(db?.ready)await db.close()}
 }`;
}
