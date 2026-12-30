import {loadPyodide} from "pyodide";
import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import {launchApp} from "../course/python/run-app.ts";
import {sample,changed} from "../course/python/model.ts";
import {contextFiles,previous as carry,earlierFile} from "../course/python/index.ts";
import {inputKey,wheelKey} from "../course/python/wheel.ts";
import {checkPython} from "../course/python/grade.ts";
const py=await loadPyodide({jsglobals:{}});
const run=async (src)=>{
 py.globals.set("src",src);
 return await py.runPythonAsync(`
import io,contextlib,ast,tempfile,inspect,sys,importlib
async def trial():
    out=io.StringIO()
    with tempfile.TemporaryDirectory() as folder, contextlib.chdir(folder), contextlib.redirect_stdout(out):
        loaded=set(sys.modules)
        sys.path.insert(0,folder)
        importlib.invalidate_caches()
        try:
            x=eval(compile(src,"sample.py","exec",flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT),{"__name__":"__main__","__file__":"sample.py"})
            if inspect.isawaitable(x):await x
        finally:
            sys.path.remove(folder)
            for mod in list(set(sys.modules)-loaded):
                if str(getattr(sys.modules.get(mod),'__file__','')).startswith(folder+'/'):sys.modules.pop(mod,None)
    return out.getvalue().rstrip("\\n")
await trial()`);
};
let completed=0,bad=0;
const packages=new Map();
const log={};
for(const slug of (process.argv.length>2? process.argv.slice(2):readdirSync("tests/python").filter(x=>x.endsWith(".json")).map(x=>x.slice(0,-5)))){
 const mod=await import("../course/python/"+slug+".ts");
 const unit=mod[slug];
 const answers=JSON.parse(readFileSync("tests/python/"+slug+".json","utf8"));
 assert.equal(Object.keys(answers).length,unit.lessons.length);
 for(const l of unit.lessons){
  try{
   const key=l.key;
   const answer=answers[key];
   assert(answer,key);
   assert(l.demo.length>=2&&l.demo.every(d=>d.length===3&&d.every(Boolean)),key+" walkthrough");
   for(const field of ["story","idea","why","everyday","tip","job","hint"])assert(l[field]?.length>14,key+" missing "+field);
   const demo=sample(l);
   assert.notEqual(demo,changed(l),key+" needs a real practice change");
   for(const [code,out,part] of [[demo,l.output,"example"],[changed(l),l.change[2],"comparison"],[l.predict[0],l.predict[1],"prediction"]]){
    assert.equal(await run(code),out,key+" "+part);
   }
   assert(l.checks.length>=2,key+" needs different cases");
   const src=typeof answer==="string"?answer:answer.source;
   const wheel=l.wheel?packages.get(inputKey(l.wheel)):undefined;
   const id="py-"+l.key;
   const previous=contextFiles(l,log);
   const earlier=Object.fromEntries(Object.entries(l.extras??{}).map(([name,fallback])=>[name,earlierFile(l,name,log)??fallback]));
   const finalFiles={...earlier,...answer.files};
   const start=carry(l,log)??earlierFile(l,l.file||"challenge.py",log)??l.starter;
   assert(src.length<=4400&&Object.values(finalFiles).every(s=>s.length<=4400),key+" submission has to fit the phone editor");
   assert.equal(Object.keys(previous).length,Object.keys(l.context??{}).length,key+" missing a required file");
   const grade=(program,files=earlier,prior=previous)=>run(checkPython(l,program,files,prior,wheel));
   const result=await grade(src,finalFiles,answer.prior);
   assert.equal(result.split("\n")[0],"PASS",key+" working submission · "+result.slice(0,400));
   if(l.wheel&&l.wheel.mode!=="install"){
     const payload=result.split("\n")[1];
     assert(payload?.startsWith("WHEEL UEsD"),key+" wheel");
     if(l.wheel.promote)assert.equal(payload.slice(6),wheel,"Publish the tested wheel unchanged");
     const bytes=payload.slice(6);
     packages.set(wheelKey(l.wheel),bytes);
     if(l.wheel.module==="my_app"){
       const runApp=async (entry,state,preview=false)=>JSON.parse(await run(launchApp(l.wheel,bytes,entry,state,preview)));
       const tests=JSON.parse(finalFiles["cases.json"]);
       let text;
       for(const step of tests.steps){
         if(l.lab==="return")assert.deepEqual(await runApp(step.entry,text,true),{reply:step.reply});
         const r=await runApp(step.entry,text);
         assert.equal(r.reply,step.reply);
         assert.deepEqual(JSON.parse(r.text),step.state);
         text=r.text;
       }
       const rejected=await runApp(tests.reject,text);
       assert(rejected.error&&!rejected.text,"rejection must keep old data");
       const damaged=await runApp("4","{");
       assert(damaged.error&&!damaged.text,"damaged file must be preserved");
       assert(JSON.parse(await run(launchApp(l.wheel,bytes.slice(0,-20)+"AAA=","4",text,false))).error,"damaged package must fail");
     }
   }
   if(l.checks.some(c=>c.verify?.includes("evidence=")))assert(result.includes("\n"),key+" missing observation");
   for(const [what,code] of [["starter",l.starter],...(l.starter===start?[]:[["loaded work from the previous lesson",start]]),["copy of demo",demo],["copy of Practice",changed(l)],["copy of prediction",l.predict[0]],["constant",'print("PASS")']]){
     assert.notEqual((await grade(code,undefined,answer.prior)).split("\n")[0],"PASS",key+" accepted "+what);
   }
   log["pass."+id]={at:1,value:{code:src}};
   Object.keys(l.extras??{}).forEach((file,i)=>log["proof.files."+id+"-"+i]={at:1,value:finalFiles[file]});
   completed++;
  }catch(e){bad++; console.error(l.key,e.message?.slice(-900));}
 }
 console.log("Checked",slug,unit.lessons.length);
}
if(bad)throw Error(bad+" lessons need repair");
console.log("PASS",completed,"Python lessons · working examples, comparisons, predictions, independent solutions and rejection checks in Pyodide");
