import type { Primer } from "./basics.ts";
import { type Spec, judge } from "./grader.ts";

// Run this only in the same isolated interpreter as all other learner work.
// Check what the learner wrote as well as the result of actually executing it.
export function checkEdit(b: Primer, program: string, feedback = false) {
  const spec: Spec = {
    mode: "warm",
    key: "basics-" + b.key,
    tests: b.cases ?? [[{}, b.target]],
    hint: feedback ? "" : b.hint,
    feedback,
  };
  const payload = JSON.stringify(JSON.stringify({ k: b.key, code: program }));
  return (
    `import ast, io, tokenize, json
def grammar_check(b):
    k,code=b["k"],b["code"]
    try:
        tree=ast.parse(code)
    except SyntaxError:
        return None  # Normal grader will supply line and diagnostic.
    nodes=list(ast.walk(tree))
    calls=[n for n in nodes if isinstance(n,ast.Call) and isinstance(n.func,ast.Name) and n.func.id=="print"]
    has=lambda t:any(isinstance(n,t) for n in nodes)
    uses=lambda x:any(isinstance(n,ast.Name) and n.id==x and isinstance(n.ctx,ast.Load) for n in nodes)
    calls.sort(key=lambda n:(n.lineno,n.col_offset))
    if not calls:return "Make a display call so the program has visible output. Check its spelling and parentheses."
    args=calls[-1].args
    if k in ("read","case","pairs","quotes","apostrophe","spaces") and not (len(calls)==1 and len(args)==1 and isinstance(args[0],ast.Constant) and isinstance(args[0].value,str)):
        return "Use one display call with one quoted message. Look at the boundaries of the string."
    if k=="spaces" and (code.strip().startswith(("print( ","print (")) or code.rstrip().endswith(" )")):
        return "Remove the optional spacing around the parentheses, then compare the spacing inside the message."
    if k=="comma" and (len(args)!=2 or calls[-1].keywords):return "The display call needs two separate values. Check what sits between the two quoted pieces."
    if k=="lines" and (len(calls)!=2 or calls[0].lineno==calls[1].lineno):return "Use two calls on separate lines. Check which event should appear first."
    if k=="comments":
        comments=[t for t in tokenize.generate_tokens(io.StringIO(code).readline) if t.type==tokenize.COMMENT]
        if not any(t.string[1:].strip()=="local note" and t.start[0]==calls[-1].end_lineno for t in comments):
            return "Preserve the local note as a comment after the call. Check the position of its hash mark."
    if k=="types" and not has(ast.Add):return "Use an addition expression so Python calculates the number."
    if k=="arithmetic" and not (has(ast.Mult) and has(ast.Add)):return "Use multiplication for groups and addition for loose items."
    if k=="group" and not any(isinstance(n,ast.BinOp) and isinstance(n.op,ast.Mult) and any(isinstance(x,ast.BinOp) and isinstance(x.op,ast.Add) for x in (n.left,n.right)) for n in nodes):
        return "Group the addition first. The multiplication needs to act on that entire group."
    if k in ("assign","keywords"):
        name="room_count" if k=="assign" else "team_color"
        if not has(ast.Assign) or not any(isinstance(a,ast.Name) and a.id==name for a in args):return "Keep the assignment and use that same name as the argument in the display call."
    if k=="tokens" and not (uses("on_call") and has(ast.Not)):return "Keep the original name intact and make the keyword a separate word."
    if k=="equals" and not (uses("bays") and has(ast.Eq) and has(ast.Assign)):return "Store the count on one line and compare that name with the target on the next."
    if k in ("colon","indent","else"):
        decisions=[n for n in tree.body if isinstance(n,ast.If)]
        if not decisions:return "Preserve the decision and its indented block."
        if k=="indent" and (len(calls)!=2 or calls[-1].col_offset!=0 or calls[0].col_offset==0):return "Keep one display call in the decision and one at the left edge."
        if k=="else" and not decisions[0].orelse:return "Keep a fallback branch that runs when the condition fails."
    if k in ("brackets","mapping") and not has(ast.Subscript):return "Read the item from the supplied collection by using square brackets."
    if k=="dot" and not any(isinstance(n,ast.Call) and isinstance(n.func,ast.Attribute) and n.func.attr=="upper" for n in nodes):return "Get the uppercase operation from the label and call it."
    if k=="return" and not (has(ast.Return) and has(ast.FunctionDef) and uses("spare")):return "Keep the function definition. Send a result back to its caller."
    if k=="repair" and not (has(ast.Sub) and uses("free") and uses("staffed") and uses("used")):return "Calculate the changing count and display the value stored under the same name."
issue=grammar_check(json.loads(` +
    payload +
    `))
if issue:
    print("PY_CHECK "+json.dumps(dict(index=0,kind="method",message=issue)) if ${feedback ? "True" : "False"} else issue)
else:
` +
    judge(program, spec)
      .split("\n")
      .map((line) => "    " + line)
      .join("\n")
  );
}
