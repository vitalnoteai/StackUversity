import { calls, lessons, board, reply, script, teaching } from "./rules.mjs";
import { dialogue } from "./dialogue.mjs";

const blank = () => ({ at: 0, added: 3, phase: "learn", tries: calls.map(() => []) });
export function logText(state, bank, trace) {
  const turns = (state.coach || []).map(t => {
    const message = teaching(t.index) ?? dialogue(t.index, bank, trace);
    return {time:t.time, text:t.date + " · " + (message ? message.prompt + "\nCourse · " + message.response : "Course view " + t.index)};
  });
  for (const [i, tries] of (state.shift?.tries || []).entries())
    for (const [j,t] of tries.entries())
      turns.push({time:t.time, text:[t.date + " · Call " + (i+1) + " · Attempt " + (j+1) + (t.hint ? " · Hint" : ""),
        script(i+1), "Submitted · " + (t.value ?? calls[i].choices[t.choice]),
        "Course · " + reply(i+1,t.choice,t.value).response].join("\n")});
  return turns.sort((a,b)=>a.time-b.time).map(t=>t.text).join("\n\n");
}
export function summary(ctx) {
  const {screen, one, state, button, go} = ctx;
  const s = state.shift || blank();
  const tries = s.tries.flat(), first = s.tries.map(row=>row[0]).filter(Boolean);
  const box = one("div","summary");
  const finished = s.tries.filter(t=>t.at(-1)?.ok).length;
  box.append(one("h3","","Intake desk · " + finished + " / 7 cleared"),
    one("p","muted",first.filter(t=>t.ok).length+" of "+first.length+" correct on the first try · "+
      (tries.length-first.length)+" retries · "+first.filter(t=>t.hint).length+" first tries with a hint"),
    button(finished === calls.length ? "Open task router" : "Resume shift",()=>go("shift"),"primary"));
  for (const [i,list] of s.tries.entries()) {
    if (!list.length) continue;
    const d = one("details");
    d.append(one("summary","",calls[i].title),one("pre","exchange",script(i+1)));
    for(const [j,t] of list.entries()) {
      d.append(one("p", t.ok ? "positive":"warn", (j+1)+". "+(t.value ?? calls[i].choices[t.choice])+(t.hint ? " · Hint":"")),
        one("p","",reply(i+1,t.choice,t.value).response));
    }
    box.append(d);
  }
  screen.append(box);
}
export function start(ctx) {
  const {screen, state, one, heading, button, go, save} = ctx;
  const intro = one("div","opening");
  intro.append(one("div","dispatch-label","DAY 02   /   YOUR MISSION"), heading("Get every packet to the right desk."),
    one("p","muted","Make two short predictions, clear seven calls and take home a working Python task router. No timer. Stop after any call and pick up here."));
  const route = one("div","stages");
  for (const [icon, title, desc] of [
    ["01","Predict","Two paired checks before hints"],
    ["02","Play","Change inputs and fix one thing at a time"],
    ["03","Build","Write the line that powers your router"],
  ]) {
    const line = one("div");
    line.append(one("b","",icon),one("strong","",title),one("span","",desc));
    route.append(line);
  }
  const status = one("p","small","Session verified means the study can record here. If you see Local only, sign in above for automatic recording or play on this device. Use fictional data only.");
  const begin = button("Start predictions",()=>{
    state.started = true;
    save();
    go("shift");
  },"primary");
  intro.append(route,begin,status);
  screen.append(intro);
}
function progress(ctx,s) {
  const {screen,one} = ctx;
  const row = one("div","row meta");
  row.append(one("span","dispatch-label","INTAKE DESK   /   " + (s.at === calls.length ? "COMPLETE" : "CALL "+ (s.at+1)+" OF 7")),
    one("span","",s.tries.filter(list=>list.at(-1)?.ok).length+" cleared"));
  const meter = one("div","meter shift-meter");
  meter.setAttribute("aria-hidden","true");
  s.tries.forEach((list,j)=>meter.append(one("i",list.at(-1)?.ok ? "hit" : j === s.at ? "current" : "")));
  screen.append(row,meter);
}
function simulator(ctx,s,final) {
  const {one,button,screen,save,code,coach,go} = ctx;
  const box=one("div","simulator");
  const control=one("div","inputs");
  const dash=one("div","desk"), value=one("strong"), out=one("div","runner");
  dash.setAttribute("aria-live","polite");
  const down=button("−",()=>set(-1)), up=button("+",()=>set(1));
  down.setAttribute("aria-label","Remove one arrival");
  up.setAttribute("aria-label","Add one arrival");
  control.append(down,value,up);
  const assignment = final ? s.tries[6].at(-1).value.trim() : undefined;
  const next = button("Take the next call",()=>{s.phase="try";save();go("shift");},"primary");
  function set(d) {
    s.added = Math.max(0, Math.min(8,s.added+d));
    if (d) s.touched = true;
    save();
    draw();
  }
  function draw() {
    const data=board(s.added,assignment);
    down.disabled=s.added===0;
    up.disabled=s.added===8;
    value.textContent="14 opening + "+s.added+" new";
    const rack=one("div","rack");
    for(let i=0;i<4;i++) {
      const seat=one("div","seat");
      const dots=one("span","stack");
      for(let j=0;j<data.each;j++) dots.append(one("i"));
      seat.append(one("span","","Desk "+(i+1)),dots,one("b","",String(data.each)));
      rack.append(seat);
    }
    const strip=one("div","row");
    strip.append(one("strong","",data.waiting+" total · "+data.left+" waiting"),
      one("b",data.left ? "warn":"positive",data.route));
    dash.replaceChildren(rack,strip);
    const result=one("div","output");
    result.append(one("span","dispatch-label","OUTPUT"),one("pre","",data.output));
    out.replaceChildren(code(data.source,2),result);
    if(s.touched && !data.left) s.cleared=true;
    next.disabled=!s.cleared;
    next.textContent=s.cleared ? "Goal met · Take the call" : "Find a split with zero waiting";
    coach((data.source.includes("waiting = added + waiting") ? 710 : 700)+s.added);
    save();
  }
  box.append(control,dash,out);
  screen.append(box);
  draw();
  if(!final) screen.append(next);
  else {
    const take=button("Save task_router.py",()=>{
      const data = board(s.added, assignment);
      const url=URL.createObjectURL(new Blob([data.source+"\n"],{type:"text/plain"}));
      const a=one("a");
      a.href=url;a.download="task_router.py";
      document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),5000);
    },"primary");
    screen.append(take,one("p","small","Your Python file uses the current arrivals and your assignment. It runs locally with Python 3. The board previews this fixed program without running arbitrary code."));
  }
}
export function play(ctx) {
  const {screen,one,heading,button,code,save,go,state,coach,stamp,study} = ctx;
  const s = state.shift ??= blank();
  const i = s.at, q = calls[i], item=i+1;
  progress(ctx,s);
  if(!q) {
    screen.append(heading("The desk is yours."),one("p","","You wrote the update that drives this router. Change the arrivals and watch the workload, the split and the decision change."));
    simulator(ctx,s,true);
    const wrap=one("div","actions");
    wrap.append(button("Shift results",()=>go("record")), button("Take the four-question quiz",()=>go("quiz"),"primary"));
    screen.append(wrap);
    return;
  }
  const move = phase => { s.phase=phase; save(); go("shift"); };
  if(s.phase==="learn"){
    const [title,explain,source,output,why]=lessons[i];
    const demo=one("div","runner"), result=one("div","output");
    result.append(one("span","dispatch-label","OUTPUT"),one("pre","",output));
    demo.append(code(source),result);
    screen.append(heading(title),one("p","",explain),demo,one("p","muted",why),
      button(i===1 ? "Try the live board" : "Take this call",()=>move(i===1?"board":"try"),"primary"));
    coach(500+item);
    return;
  }
  if(s.phase==="board") {
    screen.append(heading("Clear the waiting tray"),one("p","","Change the arrivals with + or −. Find a count that four desks can split evenly. Watch line 2 and the four lines of output."));
    simulator(ctx,s,false);
    return;
  }
  const attempts=s.tries[i], last=attempts.at(-1);
  screen.append(heading(q.title),one("p","",q.task));
  if(s.phase==="feedback") {
    const y=reply(item,last.choice,last.value);
    const note=one("div","note"+(y.correct?"":" missed"));
    note.setAttribute("role","status");
    note.append(one("h3","",y.correct?"Call cleared":"One more try"),
      one("p","", "Your answer · "+(last.value ?? q.choices[last.choice])),
      one("p","", y.response));
    if(y.correct && q.line) {
      const lines=q.code.split("\n");
      lines[q.line-1]=last.value ?? q.choices[last.choice];
      note.append(code(lines.join("\n"),q.line));
    }
    note.append(button(y.correct ? (item === calls.length?"Launch your router":"Next call") : "Try again",()=>{
      if(y.correct) {
        s.at++;
        s.hint=false;
        s.draft="";
        move("learn");
      } else move("try");
    },"primary"));
    screen.append(note);
    if(y.correct) screen.append(one("p","small","Good place to pause. Reopen Day 2 in this browser to continue."));
    return;
  }
  screen.append(code(q.code,q.line));
  const answers=one("div","choices");
  let selected, sent=false;
  function submit() {
    if(sent || !screen.contains(answers)) return;
    if(q.choices ? selected == null : !s.draft?.trim()) return;
    sent=true;
    const record={hint:!!s.hint,...(q.choices ? {choice:selected}:{value:s.draft})};
    const {correct}=reply(item,selected,s.draft);
    attempts.push({...record, time:Date.now(),date:stamp(),ok:correct});
    study("shift",item,attempts.length,record);
    move("feedback");
  }
  const check=button(q.choices?"Check my decision":"Test my line",submit,"primary");
  check.disabled=true;
  if(q.choices){
    q.choices.forEach((v,j)=>{
      const b=button("",()=>{
        selected=j;
        for(const [k,e] of Array.from(answers.children).entries()) e.setAttribute("aria-pressed",String(k===j));
        check.disabled=false;
      },"choice");
      b.setAttribute("aria-pressed","false");
      b.append(one("span","letter","ABCD"[j]),one("span",q.line || i===4 ? "fragment" : "",v));
      answers.append(b);
    });
  } else {
    const label=one("label","","Your Python · line 3");
    const edit=one("input");
    edit.autocomplete="off";edit.spellcheck=false;edit.autocapitalize="off";
    edit.setAttribute("autocorrect","off");edit.maxLength=100;
    edit.value=s.draft||"";
    edit.placeholder="Type one line";
    check.disabled=!edit.value.trim();
    edit.addEventListener("input",()=>{s.draft=edit.value;check.disabled=!edit.value.trim();save();});
    edit.addEventListener("focus",()=>setTimeout(()=>label.scrollIntoView({block:"center"}),280));
    edit.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();submit();}});
    label.append(edit);
    answers.append(label,one("p","small","Expected outputs · 17 on the first run and 16 on the second. Either addition order and any spaces are fine. No comments, parentheses or shortcuts in this drill."));
  }
  const actions=one("div","actions");
  const hint=one("p","hint");
  const reveal=button("Get a hint",()=>{s.hint=true;save();hint.textContent=q.hint;hint.hidden=false;reveal.remove();coach(600+item);},"ghost");
  if(s.hint) hint.textContent=q.hint;
  else {hint.hidden=true;actions.append(reveal);}
  actions.append(check);
  screen.append(answers,hint,actions);
}
