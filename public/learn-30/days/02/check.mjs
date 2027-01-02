// Regression cases only. This module never calls storage, the Worker or a user session.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {calls, lessons, board, assignment, reply, teaching} from "./rules.mjs";
import {dialogue} from "./dialogue.mjs";
import {logText} from "./shift.mjs";
const json = name => JSON.parse(readFileSync(new URL(name+".json",import.meta.url),"utf8"));
const quiz=json("quiz"), trace=json("trace");
assert.deepEqual(trace.pairs.map(q=>q.id),["D01-Q01","D01-Q02"]);
assert.deepEqual(trace.pairs[0].cases.map(c=>c.answer),[["20","5","0","Clear"],["21","5","1","Hold"]]);
assert.deepEqual(trace.pairs[1].cases.map(c=>c.answer),[["006","9","total"],["9","0","label"]]);
assert.deepEqual(quiz.map(q=>q.answer),[2,0,3,1]);
assert.deepEqual(trace.steps.map(s=>s.answer),["27","23","4","3","027","23","Hold"]);
for(const [i,q] of quiz.entries()) {
  assert.equal(dialogue(201+i,quiz,trace).response,q.hint);
  for(const [j,f] of q.feedback.entries()) {
    const record=dialogue(300+4*i+j,quiz,trace);
    assert.ok(record.prompt.includes(q.code));
    assert.ok(record.response.includes(f));
    assert.ok(record.response.includes(q.feedback[q.answer]));
  }
}
trace.steps.forEach((s,i)=>assert.ok(dialogue(401+i,quiz,trace).response.includes(s.why)));
for(const index of [111,112,113]){
  const {response}=dialogue(index,quiz,trace);
  assert.equal(response.includes("packets = 20"), index !== 112);
  assert.equal(response.includes("packets = 21"), index !== 111);
  assert.doesNotMatch(response,/Clear|Hold|five each/);
}
assert.equal(calls.length,7);
assert.equal(lessons.length,calls.length);
assert.deepEqual(calls.map(q=>q.key),[1,2,0,3,1,2,null]);
for(const [i,q] of calls.entries()){
  assert.equal(teaching(601+i).response,q.hint);
  assert.ok(teaching(501+i).response.includes(lessons[i][2]));
  if (!q.choices) continue;
  assert.equal(new Set(q.choices).size,4);
  q.choices.forEach((_,j)=>{
    const mark=reply(i+1,j);
    assert.equal(mark.correct,j===q.key);
    assert.ok(mark.response.includes(q.why[j]));
  });
}
for(const line of ["waiting = waiting + added","waiting=added+waiting"," waiting=waiting+ added  ","waiting\t= added + waiting"]){
  assert.ok(assignment(line));
  assert.ok(reply(7,undefined,line).correct);
  for(let added=0;added<=8;added++) {
    const b=board(added,line);
    assert.equal(b.each*4+b.left,b.waiting);
    assert.equal(b.waiting,14+added);
    assert.equal(b.route,[2,6].includes(added)?"Clear":"Hold");
    const id= (b.source.includes("= added + waiting") ? 710 : 700)+added;
    assert.ok(teaching(id).response.includes(b.source+"\n\n"+b.output));
  }
}
for(const line of ["", "added = waiting + added", "waiting=17", "waiting==waiting+added", "waiting=waiting-added", "waiting = wai ting + added", "waiting = waiting+added; print(1)", "waiting = added+added"]){
  assert.equal(reply(7,undefined,line).correct,false);
  assert.throws(()=>board(3,line));
}
const history=logText({coach:[{time:1,index:501}],shift:{tries:[[
  {time:2,hint:false,choice:0},{time:3,hint:true,choice:1}
]]}},quiz,trace);
assert.ok(history.indexOf("Attempt 1") < history.indexOf("Attempt 2"));
assert.ok(history.includes("Attempt 2 · Hint"));
console.log("PASS Day 2 locked keys, feedback, 7 calls, assignment grammar, task router and local replies.");
