import { useState } from "react";
import { FileCode2 } from "lucide-react";
import type { Log } from "../course/engine";
import { previous } from "../course/python";
import { example, lessonId, type Lesson, type Files } from "../course/python/model";
import { checkPython } from "../course/python/grade";
import LabEditor from "./lab";


export function PythonExample({lesson}:{lesson:Lesson}){
  const item=lesson.checks[0], src=example(item);
  return <>
    {item.label && <p>{item.label}</p>}
    {item.files&&Object.entries(item.files).map(([name,text])=>
       <details key={name} className="steps"><summary>Example file · {name}</summary><pre>{text}</pre></details>)}
    {src && <>
      <h3>{item.call?"First call from the lab":"Inputs supplied by the lab"}</h3>
      <pre>{src}</pre>
      <small>{item.call?"Write the function below. The lab runs this example and tries different inputs.":"These names already have values. The lab changes them between checks."}</small>
    </>}
  </>
}

export function PythonEditor({lesson,code,log,save,change,finish}:{
 lesson:Lesson; code?:string; log:Log; save:(key:string,value:unknown)=>void;
 change:(program:string)=>void; finish:(value:unknown)=>void;
}){
 const id=lessonId(lesson), main=lesson.file||"challenge.py";
 const names=Object.keys(lesson.extras??{});
 const [file,choose]=useState(main);
 const [copied]=useState(()=>previous(lesson,log));
 const [source,write]=useState(code??copied??lesson.starter);
 const [files,update]=useState<Files>(()=>Object.fromEntries(names.map((f,i)=>{
   const stored=log["draft.files."+id+"-"+i]?.value;
   return [f,typeof stored==="string"?stored:lesson.extras![f]];
 })));
 function edit(text:string){
   if(file===main){write(text);change(text);}
   else {
     update({...files,[file]:text});
     save("draft.files."+id+"-"+names.indexOf(file),text);
   }
 }
 const read=(text:string)=>file===main?text:source;
 const rest=(text:string)=>file===main?files:{...files,[file]:text};
 return <>
   {copied!==undefined&&<small>Start with your work from lesson {lesson.carry}. Reset opens the lesson starter. Your earlier pass is safe.</small>}
   {names.length>0&&<div className="py-files" role="group" aria-label="Project files">
    {[main,...names].map(name=><button type="button" key={name} aria-pressed={file===name} onClick={()=>choose(name)}><FileCode2 size={15}/>{name}</button>)}
    <small>Tap a file to edit it. Run tests checks the entire project.</small>
   </div>}
   <LabEditor key={file} lineTools simple code={file===main?lesson.starter:lesson.extras![file]} filename={file}
      draft={file===main?source:files[file]} write={edit}
      judge={(v)=>checkPython(lesson,read(v),rest(v))}
      onGrade={(out,v)=>{
        const [status,...evidence]=out.trim().split("\n");
        if(status!=="PASS")return;
        names.forEach((f,i)=>save("proof.files."+id+"-"+i,rest(v)[f]));
        finish({code:read(v),checks:lesson.checks.length,...(evidence.length?{evidence}: {})});
      }}
   />
 </>
}
