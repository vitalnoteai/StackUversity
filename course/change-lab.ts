// Deliberately small, offline model. Never evaluate learner code or start a shell.
export const revisions = [
  "return used - capacity",
  "return capacity - used",
  "return max(0, capacity - used)",
];
export const files = ["capacity.py","policy.txt"];
export const initial = {source:1, staged:[0,0], inspected:false, tested:false, done:false, output:"Two files changed. Try git status --short."};
export function command(state: typeof initial, raw:string) {
  const s = {...state, staged:[...state.staged]};
  const cmd = raw.trim().replace(/\s+/g," ").replace(" -- "," ");
  const work = [s.source,1];
  const describe = (i:number,v:number) => i === 0 ? revisions[v] : v ? "review = optional" : "review = required";
  const diff = (a:number[],b:number[])=>files.map((f,i)=>a[i]===b[i]?"":f+"\n- "+describe(i,a[i])+"\n+ "+describe(i,b[i])).filter(Boolean).join("\n") || "No changes";
  if(cmd==="reset") return initial;
  if(cmd==="git status --short") s.output=files.map((f,i)=>(s.staged[i]?"M":" ")+(work[i]!==s.staged[i]?"M":" ")+" "+f).join("\n");
  else if(cmd==="git diff") s.output=diff(s.staged,work);
  else if(cmd==="git diff --cached") {s.output=diff([0,0],s.staged);s.inspected=true;}
  else if(cmd==="fix") { s.source=2; s.output="Updated working file only. "+revisions[2]; }
  else if(cmd.startsWith("git add ")||cmd.startsWith("git restore --staged ")) {
    const file=cmd.split(" ").at(-1)!;
    if(!files.includes(file)&&file!==".") return {...s,output:"Choose capacity.py or policy.txt"};
    files.forEach((f,i)=>{if(f===file||file===".") s.staged[i]=cmd.startsWith("git add ")?work[i]:0});
    s.inspected=false; s.tested=false; s.output="Index updated. Inspect git diff --cached.";
  } else if(cmd==="test-index") {
    const version=s.staged[0];
    const result=[[5,3],[3,3],[3,5],[11,4]].map(([c,u])=>{
      const value=version===0?u-c:version===1?c-u:Math.max(0,c-u);
      return {c,u,value,expected:Math.max(0,c-u)};
    });
    s.tested=result.every(r=>r.value===r.expected);
    s.output=result.map(r=>r.c+" capacity, "+r.u+" used → "+r.value+" (expected "+r.expected+")").join("\n");
  } else if(cmd==="approve") {
    s.done=s.inspected&&s.tested&&s.staged[0]===2&&s.staged[1]===0;
    s.output=s.done?"Approved in simulation. Only capacity.py is staged and all four cases pass.":"Blocked. "+(s.staged[1]?"Unstage the policy change.":!s.inspected?"Inspect the staged diff.":"Test the corrected staged snapshot.");
  } else s.output="Use a listed command. No system shell is connected.";
  return s;
}
