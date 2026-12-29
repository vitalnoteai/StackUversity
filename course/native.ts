import { javascriptOutput } from "./output.ts";
import { type Engine, initEngine } from "./projects.ts";
import type { Case } from "./stack.ts";
import { judge, codeSpec } from "./grader.ts";
export type Native = {
  s: number;
  track: string;
  key: string;
  lang: Engine;
  advanced?: boolean;
  sample?: any;
  starter?: string;
  title: string;
  refs: string[];
  why: string;
  er: string;
  demo: string;
  out: string;
  task: string;
  hint: string;
  tests: Case[];
  bad: string;
  wrong: number[];
  tools: string[];
  schema?: string;
};
export const fieldStarter = (n: Native) =>
  n.starter ??
  (n.lang === "SQL"
    ? "SELECT "
    : n.lang !== "Python"
      ? "function solve(x) {\n  \n}"
      : "def solve(x):\n    ");
export const ext = (n: Native) =>
  n.lang === "Python" ? "py" : n.lang === "SQL" ? "sql" : "js";
export function runNative(
  n: Native,
  program: string,
  tests = n.tests,
  preview = false,
) {
  if (n.lang === "Python")
    return judge(program, codeSpec({ ...n, tests }), preview);
  const sql = n.lang === "SQL";
  const runner = sql
    ? `
  const SQL=await initSqlJs({wasmBinary:new Uint8Array(data.bytes[0])});
  const query=` +
      JSON.stringify(program) +
      `;
  const run=async tables=>{
   const db=new SQL.Database();
   try{
    db.run(` +
      JSON.stringify(n.schema) +
      `);
    for(const [name,rows] of Object.entries(tables)){
     for(const values of rows)db.run("INSERT INTO "+name+" VALUES ("+values.map(()=>"?").join(",")+")",values)
    }
    db.run("PRAGMA query_only=ON");
    let result;
    for(const statement of db.iterateStatements(query)){
      if(result||!statement.getColumnNames().length)throw Error("Return one read-only result set.");
      result=[];
      while(statement.step())result.push(statement.get());
    }
    if(!result)throw Error("No result set. Enter one read-only query.");
    return result
   }finally{db.close()}
  };`
    : `
  ` +
      initEngine(n.lang) +
      `
  const run=async (value, expected)=>{
    const logs=[];
    const sink={log:(...v)=>{logs.push(v.length===1?v[0]:v.join(" "))}, warn(){}, error(){}};
    const installed=await (async (x,console)=>{
      "use strict";
      {
  ` +
      program +
      `
        if(typeof solve==="function")return solve;
      }
    })(value,sink);
    let got=installed;
    if(!logs.length && typeof installed==="function")got=await installed(value);
    if(logs.length){
      got=logs.length===1?logs[0]:logs.join("\\n");
      if(!preview&&typeof got==="string"&&typeof expected!=="string"){
        try{got=JSON.parse(got)}catch{}
      }
    }
    if(got===undefined)throw Error("No output. Return the result or print it with console.log.");
    if(got&&typeof got.arraySync==="function")got=got.arraySync();
    if(ArrayBuffer.isView(got)&&!(got instanceof DataView))got=Array.from(got);
    if(!preview&&typeof got==="string"&&typeof expected==="string"&&sameOutput(expected,got))return expected;
    return got;
  };`;
  return (
    `self.onmessage=async ({data})=>{
 ${javascriptOutput}
 const preview=${preview};
 const cases=` +
    JSON.stringify(preview ? [[tests[0][0]]] : tests) +
    `;
 const hint=` +
    JSON.stringify(n.hint) +
    `;
 const match=(x,y)=> {
  if(x===y)return true;
  if(Array.isArray(y)&&Array.isArray(x)&&x.length!==y.length)return false;
  if(typeof x==="number"&&typeof y==="number")return Number.isFinite(x)&&Math.abs(x-y)<=1e-9*Math.max(1,Math.abs(y));
  if(x&&y&&typeof x==="object"&&typeof y==="object"&&Array.isArray(x)===Array.isArray(y)){
   return Object.keys(x).length===Object.keys(y).length&&Object.keys(y).every(k=>Object.hasOwn(x,k)&&match(x[k],y[k]))
  }
  return false
 }
 let i=0;
 try{
  ` +
    runner +
    `
  const show=v=>{try{return String(JSON.stringify(v)).slice(0,300)}catch{return "unserializable value"}}
  const why=(x,y,path="result")=>{
   if(typeof x!==typeof y||Array.isArray(x)!==Array.isArray(y)||x===null||y===null)return path+" has the wrong type. Check the output format in the task.";
   if(Array.isArray(y)&&x.length!==y.length)return path+" has the wrong number of items. Review which entries belong in the result.";
   if(y&&typeof y==="object")for(const k of new Set([...Object.keys(y),...Object.keys(x)])){
    if(!Object.hasOwn(y,k))return path+" has an extra key "+k+".";
    if(!Object.hasOwn(x,k))return path+" is missing a field.";
    if(!match(x[k],y[k]))return why(x[k],y[k],path+"["+k+"]")
   }
   if(typeof y==="string"){let j=0;while(j<y.length&&x[j]===y[j])j++;return path+" differs at character "+(j+1)+"."}
   return path+" does not match. Trace this value through the calculation."
  }
  const issues=[],passed=[];
  for(const [input,expected] of cases){
   i++;
   const label="Case "+i+" of "+cases.length+" · Input "+show(input);
   try{
    const got=await run(input,expected)
    if(preview)return self.postMessage(typeof got==="string"?got:show(got))
    if(!match(got,expected))issues.push(label+" · Actual "+show(got)+" · "+why(got,expected))
    else passed.push(i)
   }catch(err){issues.push(label+" · "+String(err.message||err).slice(0,240))}
  }
  self.postMessage(issues.length?[...issues,...(passed.length?["Passed cases "+passed.join(", ")]:[]),hint].join("\\n"):"PASS")
 }catch(err){self.postMessage("Setup failed before case 1. "+String(err.message||err).slice(0,200)+". "+hint)}
}`
  );
}
export const nativeCases = (n: Native, r?: number) =>
  r === undefined
    ? n.tests.slice(0, -2)
    : r === 0
      ? n.tests.slice().reverse()
      : r === 1
        ? n.tests.slice(2).concat(n.tests.slice(0, 2))
        : n.tests;
export function demoCases(n: Native): number[] {
  const miss = n.wrong.at(-1)!;
  const good = n.tests.map((_, i) => i).filter((i) => !n.wrong.includes(i));
  good.splice((n.key.length + n.s) % 3, 0, miss);
  return good.slice(0, 3);
}

export function exampleSource(n: Native) {
  return (
    n.demo.replace("function solve(x)", "function example(x)") +
    "\n\nasync function solve(line) {\n  return await example(JSON.parse(line))\n}"
  );
}
export function workedFiles(n: Native) {
  return {
    "main.js": exampleSource(n),
    "checks.js":
      "const received = JSON.stringify(await solve(" +
      JSON.stringify(JSON.stringify(n.sample)) +
      "))\nif(received !== " +
      JSON.stringify(n.out) +
      ') throw Error("Recheck the measured output.")',
    "README.md":
      "# " +
      n.title +
      "\n\n" +
      n.why +
      "\n\n" +
      n.task +
      "\n\n" +
      n.refs.join("\n"),
  };
}
