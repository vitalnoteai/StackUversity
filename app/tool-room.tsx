import {initial, command} from "../course/change-lab";
import { useState } from "react";
import { Editor } from "./editor";
import type { Log, Node } from "../course/engine";
import { drills, foundations, line, matches, tools, type Tool } from "../course/tools";
import subjects from "../course/content.json";

type Props = {node:Node; log:Log; save:(key:string, value?:any)=>void;
  exit:()=>void; next:()=>void; review?:number; practice?:boolean};

export function ToolRoom({node, log, save, exit, next, review, practice}:Props) {
  const t = node.tests[0].tool!;
  const pk = review === undefined ? "pass."+node.id : "review."+node.id+"-"+review;
  const dk = "draft."+pk;
  const replay = !!log[pk] || practice;
  const draft = replay ? undefined : log[dk]?.value;
  const tasks = drills(t,review);
  const [step, set] = useState<number>(Number.isInteger(draft?.position) && draft.position >= 0 && draft.position < tasks.length ? draft.position : 0);
  const [input, edit] = useState<string>(typeof draft?.typed === "string" ? draft.typed : "");
  const [note, tell] = useState("");
  const [study, read] = useState(review === undefined && !draft?.position && !draft?.typed);
  const [trial, change] = useState(t.values[0]);
  const question = tasks[step];
  function write(value:string) {
    edit(value); tell("");
    if (!replay) save(dk,{position:step,typed:value});
  }
  function submit(value:string) {
    if (!matches(question.answer,value)) {
      tell("Try again. "+t.tip+" Check capitalization, spaces and punctuation against the worked example.");
      return;
    }
    const position = step+1;
    if (!replay) {
      if (position === tasks.length) save(pk,true);
      save(dk,{position:position % tasks.length,typed:""});
    }
    set(position); edit(""); tell(""); window.scrollTo(0,0);
  }
  const go = (show:boolean) => { read(show); tell(""); window.scrollTo(0,0); };
  const token = t.pattern.split("^")[1];
  return <main className="wrap tool-room">
    <button className="link" onClick={exit}>← {practice ? "Tool library" : "Return"}</button>
    <p className="eyebrow">{practice ? "Free practice · No credit" : review !== undefined ? "Spaced review" : "Tool foundations"} · {node.si+1} / 24</p>
    <h1>{t.title}</h1>
    {!question ? <section className="panel">
      <h2>{practice ? "Practice complete" : replay ? "Replay complete" : "Checks passed"}</h2>
      <p>{t.tip}</p>
      <button className="primary" onClick={next}>{practice ? "Return to tools" : "Continue"}</button>
    </section> : study ? <>
      <section className="panel">
        <h2>Start here</h2><p>{foundations[t.s-1]}</p>
        <h3>Your goal</h3><p>{t.goal}</p>
        <h3>Worked example</h3><pre>{line(t,0)}</pre>
        <p><code>{token}</code> is the part to watch. Compare the following alternative.</p>
        <pre className="wrong">{line(t,0,t.wrong)}</pre>
        <p><b>Pro tip</b> · {t.tip}</p>
        <a target="_blank" rel="noreferrer" href={t.ref}>Read the official guide ↗</a>
      </section>
      <section className="panel">
        <h2>Change one detail</h2>
        <p>Replace the sample value. Watch what changes and what stays fixed. This is a format preview. It sends nothing to external tools.</p>
        <input value={trial} maxLength={90} onChange={e=>change(e.target.value)} aria-label="Sample value" />
        <pre>{line({...t, values:[trial]},0)}</pre>
        <p>On a phone, use the symbol keys below the practice field. On a keyboard, Return adds a line. Use Check to submit.</p>
        <button className="primary" onClick={()=>go(false)}>Start {tasks.length} checks</button>
      </section>
    </> : <section className="panel">
      <p className="eyebrow">Check {step+1} of {tasks.length}</p>
      <h2>{question.name}</h2><p>{t.goal}</p><p>{question.prompt}</p>
      {"options" in question ? question.options.map(option=><button className="secondary option" key={option} onClick={()=>submit(option)}>{option}</button>) : <>
        <pre>{question.example}</pre>
        <Editor key={step} label="Your answer" value={input} write={write} rows={3} symbols="full" />
        <button className="primary" disabled={!input.trim()} onClick={()=>submit(input)}>Check</button>
      </>}
      <p role="status">{note}</p>
      <button className="link" onClick={()=>go(true)}>Review the example</button>
      <p>Offline format check · Matches the lesson’s exact notation. Equivalent commands may exist. No shell or paid API is running.</p>
    </section>}
  </main>;
}

export function ToolLibrary({nodes, exit}:{nodes:Node[];exit:()=>void}) {
  const [project,launch] = useState(false);
  const [query,search] = useState("");
  const [subject,choose] = useState(0);
  const [item,open] = useState<Tool>();
  const filtered = tools.filter(t=>(!subject || t.s===subject) &&
    query.trim().toLowerCase().split(/\s+/).every(w=>[t.title,t.goal,t.pattern,t.tip,t.ref,subjects[t.s-1].name].join(" ").toLowerCase().includes(w)));
  if (project) return <ChangeLab back={()=>launch(false)} />;
  if (item) {
    const back=()=>{open(undefined); window.scrollTo(0,0)};
    return <ToolRoom practice node={nodes.find(n=>n.id===item.id)!} log={{}} save={()=>{}} next={back} exit={back}/>;
  }
  return <main className="wrap tool-room">
    <button className="link" onClick={exit}>← Campus</button>
    <h1>Tool library</h1>
    <p>Try any workflow here. Complete the matching quest on the level path for XP. No installation, account keys or paid services required for these simulations.</p>
    <button className="secondary" onClick={()=>launch(true)}>Project lab · Review an agent patch</button>
    <input type="search" placeholder="Find Git, Codex, React, Docker…" aria-label="Find a tool" value={query} onChange={e=>search(e.target.value)}/>
    <select aria-label="Filter by subject" value={subject} onChange={e=>choose(Number(e.target.value))}>
      <option value={0}>All subjects</option>{subjects.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
    </select>
    <p>{filtered.length} of {tools.length} workshops</p>
    {filtered.map(t=><button key={t.id} className="panel tool-row" onClick={()=>{open(t);window.scrollTo(0,0)}}>
      <small>{subjects[t.s-1].name}</small><strong>{t.title} →</strong><span>{t.goal}</span>
    </button>)}
  </main>;
}

function ChangeLab({back}:{back:()=>void}) {
  const [state,set] = useState(initial);
  const [text,edit] = useState("");
  const run=(v:string)=>{set(command(state,v)); edit("")};
  return <main className="wrap tool-room">
    <button className="link" onClick={back}>← Tool library</button>
    <h1>Review an agent patch</h1>
    <p>Offline simulation · An agent changed two files. Only capacity.py is authorized. Available places must equal capacity minus used, never below zero. The agent tested only a normal load.</p>
    <section className="panel">
      <h2>Inspect and test</h2>
      <p>Review the working diff. Stage just the authorized file. Inspect the staged snapshot, then test it. If a case fails, request the fix, stage again and repeat both checks before approving.</p>
      <pre aria-live="polite">{state.output}</pre>
      <form onSubmit={e=>{e.preventDefault();run(text)}}>
        <input aria-label="Practice command" autoCapitalize="off" autoCorrect="off" spellCheck={false} value={text} onChange={e=>edit(e.target.value)} />
        <button className="primary" disabled={!text.trim()}>Run command</button>
      </form>
      <p>Tap to run. The first column of short status shows staged changes and the second shows unstaged edits.</p>
      {["git status --short","git diff","git add capacity.py","git add .","git restore --staged policy.txt","git diff --cached","test-index","fix","approve","reset"].map(v=><button className="secondary option" key={v} onClick={()=>run(v)}>{v}</button>)}
      <p>The final four controls are simulator actions. Test-index runs the staged version. Fix changes the working file only. Reset restarts this scenario.</p>
    </section>
  </main>;
}
