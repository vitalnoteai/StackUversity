import assert from "node:assert/strict";
import { tools, line, drills, matches, toolUnits } from "./tools.ts";
import { command, initial } from "./change-lab.ts";
assert.equal(new Set(tools.map(t=>t.id)).size,155);
for (const t of tools) {
  assert.equal(new URL(t.ref).protocol,"https:");
  assert.equal(t.pattern.split("^").length,3);
  assert.equal(new Set(t.values).size,3);
  assert.equal(new Set(t.values.map((_,i)=>line(t,i))).size,3);
  assert(toolUnits(t.s).some(u=>u.order.includes(t.id)));
  for(const review of [undefined,0,1,2]){
    const steps=drills(t,review);
    assert.equal(steps.length,review===undefined?4:2);
    for(const step of steps){
      assert(matches(step.answer,step.answer));
      assert(!matches(step.answer,""));
      assert(!matches(step.answer,step.answer+"!"));
      if(step.options)assert.equal(step.options.filter(o=>matches(step.answer,o)).length,1);
      if(step.example)assert(!matches(step.answer,step.example),t.title);
    }
  }
}
const run=(...commands)=>commands.reduce(command,initial);
const verify=["git diff --cached","test-index","approve"];
assert(!run("git add .","fix",...verify).done);
assert(!run("git add capacity.py","fix",...verify).done);
assert(!run("fix","git add .",...verify).done);
assert(run("fix","git add .","git restore --staged policy.txt",...verify).done);
assert(!run("fix","git add capacity.py","test-index","approve").done);
assert(run("fix","git add capacity.py",...verify).done);
console.log("PASS 155 tool workshops, 620 core checks, 465 scheduled reviews and agent handoff scenarios");
