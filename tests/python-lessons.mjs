import {loadPyodide} from "pyodide";
import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import {sample,changed} from "../course/python/model.ts";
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
   const grade=(program,files,prior)=>run(checkPython(l,program,files,prior,wheel));
   const result=await grade(src,answer.files,answer.prior);
   assert.equal(result.split("\n")[0],"PASS",key+" working submission · "+result.slice(0,400));
   if(l.wheel&&l.wheel.mode!=="install"){
     const payload=result.split("\n")[1];
     assert(payload?.startsWith("WHEEL UEsD"),key+" wheel");
     if(l.wheel.promote)assert.equal(payload.slice(6),wheel,"Publish the tested wheel unchanged");
     packages.set(wheelKey(l.wheel),payload.slice(6));
   }
   if(l.checks.some(c=>c.verify?.includes("evidence=")))assert(result.includes("\n"),key+" missing observation");
   for(const [what,code] of [["starter",l.starter],["copy of demo",demo],["copy of Practice",changed(l)],["copy of prediction",l.predict[0]],["constant",'print("PASS")']]){
     assert.notEqual((await grade(code,undefined,answer.prior)).split("\n")[0],"PASS",key+" accepted "+what);
   }
   completed++;
  }catch(e){bad++; console.error(l.key,e.message?.slice(-900));}
 }
 console.log("Checked",slug,unit.lessons.length);
}
if(bad)throw Error(bad+" lessons need repair");
console.log("PASS",completed,"Python lessons · working examples, comparisons, predictions, independent solutions and rejection checks in Pyodide");
