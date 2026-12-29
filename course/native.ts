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
export function runNative(n: Native, program: string, tests = n.tests) {
  if (n.lang === "Python") return judge(program, codeSpec({ ...n, tests }));
  const sql = n.lang === "SQL";
  const runner = sql
    ? `
  const SQL=await initSqlJs({wasmBinary:new Uint8Array(data.bytes[0])});
  const query=` +
      JSON.stringify(program) +
      String.raw`;
  // Inspect the first SQL token, leaving the learner's text intact for SQLite.
  let first=query.trimStart();
  while(first.startsWith("--")||first.startsWith("/*")){
    const stop=first.startsWith("--")?"\n":"*/";
    const end=first.indexOf(stop,2);
    if(end===-1)throw Error("Write a query after the comment.");
    first=first.slice(end+stop.length).trimStart();
  }
  if(!/^(SELECT|WITH)\b/i.test(first))throw Error("Begin with a SELECT or WITH query.");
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
    const result=db.exec(query)
    if(result.length>1)throw Error('Return one result set.')
    return result[0]?.values||[]
   }finally{db.close()}
  };`
    : `
  ` +
      initEngine(n.lang) +
      `
  const run=async value=>{
  "use strict";
  ` +
      program +
      `
  return await solve(value);
  };`;
  return (
    `self.onmessage=async ({data})=>{
 const cases=` +
    JSON.stringify(tests) +
    `;
 const hint=` +
    JSON.stringify(n.hint) +
    `;
 const match=(x,y)=> {
  if(x===y)return true;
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
  for(const [input,expected] of cases){
   i++;
   const got=await run(input)
   if(!match(got,expected)){
    const result=String(JSON.stringify(got)).slice(0,140);
    self.postMessage((i===1?"Your result was "+result+". ":"The implementation did not generalize to another input. ")+hint);return
   }
  }
  self.postMessage("PASS")
 }catch(err){self.postMessage(String(err.message||err).slice(0,200)+". "+hint)}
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
