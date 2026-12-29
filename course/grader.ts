import type { Case, Skill, Warm, Problem } from "./stack.ts";
export type Spec = {
  mode: "test" | "code" | "warm" | "observe";
  saved?: string;
  regression?: Spec & { code: string };
  tests: Case[];
  key?: string;
  bad?: string;
  hint: string;
  minimum?: number;
};
export const warmSpec = (w: Warm): Spec => ({
  mode: "warm",
  key: w.key,
  tests: w.tests,
  hint: w.hint,
});
export const codeSpec = (w: Problem): Spec => ({
  mode: "code",
  tests: w.tests,
  hint: w.hint,
});
export const testSpec = (s: Skill, indices: number[], minimum = 2): Spec => ({
  mode: "test",
  bad: s.bad,
  tests: indices.map((i) => s.tests[i]),
  minimum,
  hint: "Your checks should accept the contract, then fail when the defect occurs. Compare the input boundaries in the case table.",
});
export const implementationSpec = (
  skill: Skill,
  indices: number[],
  suite?: string,
): Spec => ({
  ...codeSpec(skill),
  ...(suite
    ? { regression: { ...testSpec(skill, indices), code: suite } }
    : {}),
});
export const observeSpec = (s: Skill, saved: string): Spec => ({
  mode: "observe",
  tests: [s.tests.at(-1)!],
  saved,
  hint: s.hint,
});
export function judge(code: string, spec: Spec) {
  const data = JSON.stringify(JSON.stringify({ code, ...spec }));
  return (
    `import json, ast, io, math, os, contextlib, traceback, pathlib, tempfile
def assess(spec):
    tests=spec['tests']
    if not tests: return 'No cases available.'
    code=spec['code']
    mode=spec['mode']
    hint=spec['hint']
    def same(a,b):
        if isinstance(a,bool) or isinstance(b,bool):return a is b
        if isinstance(a,(int,float)) and isinstance(b,(int,float)):return math.isclose(a,b,rel_tol=1e-9,abs_tol=1e-9)
        if isinstance(a,list) and isinstance(b,list):return len(a)==len(b) and all(same(x,y) for x,y in zip(a,b))
        if isinstance(a,dict) and isinstance(b,dict):return a.keys()==b.keys() and all(same(a[k],b[k]) for k in a)
        return type(a)==type(b) and a==b
    def clone(x):return json.loads(json.dumps(x,allow_nan=False))
    def display(v):
        text=repr(v)
        return text if len(text)<=270 else text[:267]+'…'
    def why(got,want,at="result"):
        if type(got)!=type(want) and not (type(got) in (float,int) and type(want) in (float,int)):
            return at+' should be '+type(want).__name__+' but was '+type(got).__name__+'.'
        if isinstance(want,str):
            if not got and want:return 'No text was produced.'
            i=next((i for i,(a,b) in enumerate(zip(got,want)) if a!=b),min(len(got),len(want)))
            letter=lambda s:repr(s[i]) if i<len(s) else 'end of text'
            return at+' differs at character '+str(i+1)+'. Expected '+letter(want)+', got '+letter(got)+'.'
        if isinstance(want,list):
            if len(got)!=len(want):return at+' needs '+str(len(want))+' items. Received '+str(len(got))+'.'
            for i,(x,y) in enumerate(zip(got,want)):
                if not same(x,y):return why(x,y,at+'['+str(i)+']')
        if isinstance(want,dict):
            if got.keys()!=want.keys():return 'Missing keys '+display(sorted(want.keys()-got.keys()))+'. Extra keys '+display(sorted(got.keys()-want.keys()))+'.'
            for k in want:
                if not same(got[k],want[k]):return why(got[k],want[k],at+'['+repr(k)+']')
        return at+' should be '+display(want)+', got '+display(got)+'.'
    def case(i):
        given,want=tests[i]
        return 'Case '+str(i+1)+' of '+str(len(tests))+' · '+('No supplied variables' if mode=='warm' and not given else 'Input '+display(given))+' · Expected '+display(want)
    idx=0
    reports=[]
    active=[]
    try:
        nodes=list(ast.walk(ast.parse(code,filename="your_code.py"))) if mode=="warm" else []
        prog=compile(code,'your_code.py','exec')
        if mode=='observe':
            val,expected=tests[0]
            try:target=ast.literal_eval(code.strip())
            except (SyntaxError,ValueError):return 'Enter just a Python value. Put quotes around text and use True, False or None where needed.'
            if not same(target,expected):return case(0)+'. You predicted '+display(target)+'. '+hint
            d={}
            with contextlib.redirect_stdout(io.StringIO()):
                exec(compile(spec['saved'],'solution.py','exec'),d)
                got=d['solve'](clone(val))
            if not same(clone(got),expected):return case(0)+'. Your saved function returned '+display(got)+'. Revisit the implementation.'
            return 'PASS'
        if mode=='test':
            seen=set()
            def reference(x):
                for index,(inp,out) in enumerate(tests):
                    if same(x,inp):
                        active[:]=[index]
                        seen.add(index)
                        return clone(out)
                raise ValueError("Input "+display(x)+" is outside the supplied cases. Use an exact input shown above.")
            def trial(fn):
                d={}
                with contextlib.redirect_stdout(io.StringIO()):
                    exec(prog,d)
                    if not callable(d.get('test')):raise ValueError('Keep the test(candidate) definition.')
                    d['test'](fn)
            def rejected(err,version):
                places=[r.lineno for r in traceback.extract_tb(err.__traceback__) if r.filename=='your_code.py']
                line=(' on line '+str(places[-1])) if places else ''
                return 'Assertion'+line+' rejected '+version+'. '+(('Last call · '+case(active[0])+'. ') if active else 'No listed input reached candidate. ')+'Check the comparison and type.'
            try:trial(reference)
            except AssertionError as err:return rejected(err,'correct behavior')
            if len(seen)<spec['minimum']:return 'You tested '+str(len(seen))+' distinct inputs. Exercise at least '+str(spec['minimum'])+'. Untested cases '+', '.join(str(i+1) for i in range(len(tests)) if i not in seen)+'.'
            if spec.get('saved'):
                saved={}
                with contextlib.redirect_stdout(io.StringIO()):
                    exec(compile(spec['saved'],'solution.py','exec'),saved)
                def recorded(x):
                    active[:]=[j for j,(v,w) in enumerate(tests) if same(x,v)]
                    value=saved['solve'](x)
                    observed[:]=[value]
                    return value
                observed=[]
                active.clear()
                try:trial(recorded)
                except AssertionError as err:return rejected(err,'your saved implementation')+(' Last return '+display(observed[0])+'.' if observed else '')
            bad={}
            exec(spec['bad'],bad)
            try:trial(bad['solve'])
            except AssertionError:return 'PASS'
            for j,(v,w) in enumerate(tests):
                try:actual=bad['solve'](clone(v))
                except Exception:continue
                if not same(actual,w):return 'Your checks passed even on the faulty version. '+case(j)+'. Faulty return '+display(actual)+'. Assert this difference.'
            return 'Your checks passed even on the faulty version. '+hint
        for idx,(val,expected) in enumerate(tests):
            d=clone(val) if mode=='warm' else {}
            path=pathlib.Path('roster.txt')
            if 'file_contents' in d:path.write_text(d.pop('file_contents'))
            try:
                with contextlib.redirect_stdout(io.StringIO()) as log:
                    exec(prog,d)
                    if mode=='warm':
                        got=log.getvalue().rstrip('\\n')
                    else:
                        if not callable(d.get('solve')):return 'Define solve(x) so the lab can call your program with each input.'
                        got=clone(d['solve'](clone(val)))
            except Exception as err:
                lines=[t.lineno for t in traceback.extract_tb(err.__traceback__) if t.filename=='your_code.py']
                error=type(err).__name__+(' on line '+str(lines[-1]) if lines else '')+' · '+str(err)[:180]
                reports.append((False,case(idx)+' · Failed · '+error,display(expected),error))
                continue
            correct=same(got,expected)
            detail=''
            if not correct:
                # Source locations explain a mismatch, never decide whether a case passes.
                changes=[]
                for node in nodes:
                    if not isinstance(node,(ast.Assign,ast.AnnAssign)) or not isinstance(node.value,ast.Constant):continue
                    for dest in node.targets if isinstance(node,ast.Assign) else [node.target]:
                        if not isinstance(dest,ast.Name):continue
                        k=dest.id
                        if mode=='warm' and k in val and k in d and same(d[k],node.value.value) and not same(val[k],d[k]):
                            changes.append('Line '+str(node.lineno)+' sets '+k+' to '+display(d[k])+' over the supplied '+display(val[k])+'.')
                if changes:detail=' '.join(changes)+' Remove the fixed assignments and use the supplied names.'
                elif mode=='code' and got is None and log.getvalue():detail='The function returned None. You printed text. Use return inside solve.'
                else:detail=why(got,expected)
            reports.append((correct,case(idx)+' · '+('Passed' if correct else 'Failed')+' · Actual '+display(got)+(' · '+detail if detail else ''),display(expected),display(got)))
        if any(not row[0] for row in reports):
            failed=[row for row in reports if not row[0]]
            header=str(len(failed))+' of '+str(len(tests))+' cases failed.'
            report='\\n'.join([header]+[row[1] for row in failed]+[row[1] for row in reports if row[0]]+[hint])
            if len(report)<3800:return report
            # Keep every case within the isolated runner's bounded output.
            width=max(12,min(100,1450//len(tests)))
            def short(s):return s if len(s)<=width else s[:width-1]+'…'
            return '\\n'.join([header]+[str(j)+(' · Passed' if ok else ' · Expected '+short(want)+' · Actual '+short(got)) for j,(ok,_,want,got) in enumerate(reports,1)]+[failed[0][1][:360]])
        if spec.get('regression'):
            result=assess(dict(spec['regression'],saved=code))
            if result!='PASS': return 'Your saved regression test failed. '+result+' Review the test in the previous step or revise solve.'
        return 'PASS'
    except SyntaxError as exc:return type(exc).__name__+' on line '+str(exc.lineno)+'. '+str(exc.msg)+'. '+hint
    except Exception as exc:
        lines=[t.lineno for t in traceback.extract_tb(exc.__traceback__) if t.filename=='your_code.py']
        return type(exc).__name__+(' on line '+str(lines[-1]) if lines else '')+' · '+(case(idx) if mode!='test' else 'Regression test')+'. '+str(exc)[:180]+' '+hint
with tempfile.TemporaryDirectory() as _folder, contextlib.chdir(_folder):
    print(assess(json.loads(` +
    data +
    `)))`
  );
}
