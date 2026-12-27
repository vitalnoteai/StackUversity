import { criteria, type Entry } from "./stack.ts";
export function reviewForm(n: Entry, revision: number) {
  const packet = JSON.stringify({
    project: n.id,
    revision,
    title: n.title,
    brief: n.build!.brief,
    criteria: criteria(n),
  }).replaceAll("<", "\\u003c");
  return (
    `<!doctype html><html lang="en"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>StackUversity • Independent review</title>
 <style>*{box-sizing:border-box}body{background:#08111c;color:#ecf5ff;font:17px/1.55 system-ui;max-width:730px;margin:36px auto;padding:0 22px}h2,small{color:#6ae0dd}label{display:block;margin:28px 0}input:not([type=checkbox]),textarea,select,button{display:block;width:100%;color:inherit;background:#112332;font:inherit;padding:12px;border:1px solid #30506a;border-radius:10px;margin-top:12px}button{background:#5ce2dc;color:#08111c;font-weight:bold;cursor:pointer}</style>
 <h2>StackUversity</h2><h1 id="title"></h1><small>INDEPENDENT REVIEW</small>
 <p id="brief"></p><p>For a reviewer with relevant professional or research experience. Inspect the original work with the learner present. Ask them to explain and modify it without coaching. For each criterion record the specific challenge, observed result, supporting evidence and any required changes. If you could not verify a criterion, request revision.</p>
 <p>Use only synthetic or public data. This form runs locally. Share your review file directly with the learner. They will import it into their private learning record.</p>
 <form><label>Reviewer name or professional handle<input id="who" required minlength=2 maxlength=90></label><label>Relevant role or experience<input required id="role" minlength=3 maxlength=140></label>
 <div id="items"></div>
 <label>Decision<select id="decision" required><option value="">Choose a decision</option><option value="revise">Needs revision</option><option value="pass">All criteria demonstrated independently</option></select></label>
 <label><input required type="checkbox"> I am a separate reviewer. I inspected the work myself and the observations above are my own.</label>
 <button>Save review file</button><p role=status></p></form>
 <script>const packet=` +
    packet +
    `,by=id=>document.getElementById(id);
 by('title').textContent=packet.title;by('brief').textContent=packet.brief;
 packet.criteria.forEach((q,i)=>{let field=document.createElement("label");field.textContent=(i+1)+". "+q;let edit=document.createElement("textarea");edit.rows=4;edit.minLength=40;edit.required=true;edit.maxLength=1250;field.append(edit);by("items").append(field)});
 document.querySelector('form').onsubmit=e=>{e.preventDefault();const findings=Array.from(document.querySelectorAll('textarea'),t=>t.value.trim()),status=document.querySelector('[role=status]');if(new Set(findings).size!==4||findings.some(v=>v.length<40)){status.textContent="Record a distinct observation of at least 40 characters for each criterion.";return}
 const data={project:packet.project,revision:packet.revision,decision:by('decision').value,who:by('who').value.trim(),role:by('role').value.trim(),findings,attest:true};
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:"application/json"}));a.download="review-"+data.project+".json";a.click();status.textContent="Return the downloaded JSON file to the learner.";setTimeout(()=>URL.revokeObjectURL(a.href),2000)}</script></html>`
  );
}
