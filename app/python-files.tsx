import { useRef, useState } from "react";
import { FileCode2, FileDown, FolderOpen } from "lucide-react";
import { practiceProgram, rootFile, validFolder, validName } from "../course/python/folder";
import { type Files } from "../course/python/model";
import type { Log } from "../course/engine";
import LabEditor from "./lab";

export async function saveFolder(files:Files, name:string){
 const {zipSync,strToU8}=await import("fflate");
 const payload=zipSync(Object.fromEntries(Object.entries(files).map(([f,text])=>[f,strToU8(text)])));
 const a=document.createElement("a");
 a.href=URL.createObjectURL(new Blob([new Uint8Array(payload)],{type:"application/zip"}));
 a.download=name+".zip";
 a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}

export function PracticeFiles({id,initial,code,log,save,write,onGrade}:{
 id:string; initial:string; code:string;log:Log;
 save:(k:string,v:unknown)=>void; write:(v:string)=>void; onGrade:()=>void
}){
 const key="draft.studio.folder."+id;
 const [files,show]=useState<Files>(()=>validFolder(log[key]?.value)?log[key].value:{});
 const [active,pick]=useState(rootFile);
 const [proposed,type]=useState("");
 const [erase,confirm]=useState(false),[note,report]=useState("");
 const [busy,setBusy]=useState(false);
 const [undo,remember]=useState<Files>();
 const picker=useRef<HTMLInputElement>(null);
 const main=active===rootFile;
 const isValid=(f:string)=>validName(f)&&![rootFile,...Object.keys(files)].some(k=>k.toLowerCase()===f.toLowerCase());
 function choose(f:string){
   pick(f);confirm(false);report("");type("");
 }
 function sync(next:Files,history=false) {
   if(!validFolder(next)){report("Keep up to ten text files of 4,400 characters each in this practice folder. Your previous files are safe.");return false}
   if(history)remember(files);
   show(next);save(key,next);return true;
 }
 function create(name:string,content:string,old?:string){
  if(!isValid(name))return report("Choose a new name like notes.txt or data/orders.csv. Use letters, digits, dashes and underscores.");
  const next={...files,[name]:content};
  if(old)delete next[old];
  if(sync(next,true))choose(name);
 }
 function writeFile(content:string){
  if(main)write(content);
  else {report("");sync({...files,[active]:content})}
 }
 function receive(out:string) {
   let value;
   try{value=JSON.parse(out)}catch{return out.length>4000?"This run made too much text to save. Your earlier files are safe.":out}
   if(value?.error)return String(value.error)+" Your files are unchanged.";
   if(!value||typeof value.output!=="string"||!validFolder(value.files))return "Your earlier files are safe. Use small .py, .txt, .csv, .json, .md or .toml files with simple names.";
   const changed=[...new Set([...Object.keys(value.files),...Object.keys(files)])].filter(f=>files[f]!==value.files[f]);
   if(changed.length){
     sync(value.files,true);
     if(!main&&!(active in value.files))choose(rootFile);
     report("Changed files · "+changed.join(", "));
   }
   return value.output||"Ran successfully. Use print() to show a value.";
 }
 return <>
  <div className="py-files" role="group" aria-label="Practice folder">
   {[rootFile,...Object.keys(files)].map(name=><button key={name} aria-pressed={active===name} disabled={busy} onClick={()=>choose(name)}><FileCode2 size={15}/>{name}</button>)}
   <small>Run code starts practice.py. Each lesson keeps its own files. Use made-up data.</small>
  </div>
  <details className="steps py-manage">
   <summary><FolderOpen size={16}/> Manage practice files</summary>
   <small>Use a name like notes.txt or data/orders.csv. This practice folder syncs with your progress. It holds up to ten small files.</small>
   <input type="text" aria-label="New filename" autoCapitalize="off" autoComplete="off" autoCorrect="off" disabled={busy} maxLength={64} value={proposed} onChange={e=>type(e.target.value)} placeholder="notes.txt"/>
   <div className="py-files">
    <button type="button" disabled={busy||!proposed} onClick={()=>create(proposed.trim(),"")}>Create file</button>
    {!main&&<button type="button" disabled={busy||!proposed} onClick={()=>create(proposed.trim(),files[active],active)}>Rename {active}</button>}
    <input type="file" ref={picker} hidden accept=".py,.txt,.csv,.json,.md,.toml" onChange={async e=>{
      const f=e.target.files?.[0];e.target.value="";if(!f)return;
      if(f.size>17600)return report("Choose a text file under 4,400 characters.");
      setBusy(true);
      try{create(f.name,await f.text())}catch{report("That file couldn’t be read. Try a plain text file.")}finally{setBusy(false)}
    }}/>
    <button type="button" disabled={busy} onClick={()=>picker.current?.click()}>Import a copy</button>
    <button type="button" disabled={busy} onClick={()=>saveFolder({...files,[rootFile]:code},id)}><FileDown size={15}/>Save ZIP</button>
    {!main&&!erase&&<button type="button" disabled={busy} onClick={()=>confirm(true)}>Remove {active}</button>}
    {!main&&erase&&<><button type="button" disabled={busy} onClick={()=>{const next={...files};delete next[active];sync(next,true);choose(rootFile)}}>Confirm removal</button>
    <button type="button" disabled={busy} onClick={()=>confirm(false)}>Keep file</button></>}
    {undo&&<button type="button" disabled={busy} onClick={()=>{sync(undo);remember(undefined);choose(rootFile)}}>Undo last file change</button>}
   </div>
  </details>
  {note&&<small role="status">{note}</small>}
  <LabEditor simple key={active} code={main?initial:files[active]} filename={active} draft={main?code:files[active]} write={writeFile} onGrade={onGrade}
   workspace={{prepare:()=>practiceProgram(code,files),show:receive,onBusy:setBusy}}/>
 </>
}
