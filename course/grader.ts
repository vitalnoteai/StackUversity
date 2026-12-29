import type { Case, Skill, Warm, Problem } from "./stack.ts";
export type Spec = {
  mode: "test" | "code" | "warm" | "observe";
  saved?: string;
  regression?: Spec & { code: string };
  tests: Case[];
  key?: string;
  needs?: string[];
  bad?: string;
  hint: string;
  minimum?: number;
};
export const warmSpec = (w: Warm): Spec => ({
  mode: "warm",
  key: w.key,
  needs: w.needs,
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
    idx=0
    try:
        nodes=list(ast.walk(ast.parse(code,filename="your_code.py")))
        prog=compile(code,'your_code.py','exec')
        if any(not any(type(n).__name__==k for n in nodes) for k in spec.get('needs',[])):
            return 'Use the programming construct requested in this task. '+hint
        if mode=='observe':
            val,expected=tests[0]
            try:target=ast.literal_eval(code.strip())
            except (SyntaxError,ValueError):return 'Enter just a Python value. Put quotes around text and use True, False or None where needed.'
            if not same(target,expected):return 'That prediction does not match the input. '+hint
            d={}
            with contextlib.redirect_stdout(io.StringIO()):
                exec(compile(spec['saved'],'solution.py','exec'),d)
                got=d['solve'](clone(val))
            if not same(clone(got),expected):return 'The saved function disagrees with this case. Revisit the implementation before continuing.'
            return 'PASS'
        if mode=='test':
            if not any(isinstance(n,ast.Assert) for n in nodes):return 'Add an assert that compares the result with the requirement.'
            seen=set()
            def reference(x):
                for index,(inp,out) in enumerate(tests):
                    if same(x,inp):
                        seen.add(index)
                        return clone(out)
                raise ValueError("Use the exact inputs shown in the table.")
            def trial(fn):
                d={}
                with contextlib.redirect_stdout(io.StringIO()):
                    exec(prog,d)
                    if not callable(d.get('test')):raise ValueError('Keep the test(candidate) definition.')
                    d['test'](fn)
            try:trial(reference)
            except AssertionError:return 'An assertion rejected correct behavior. Recheck the expected result and its type.'
            if len(seen)<spec['minimum']:return 'Exercise at least '+str(spec['minimum'])+' different inputs from the table.'
            if spec.get('saved'):
                saved={}
                with contextlib.redirect_stdout(io.StringIO()):
                    exec(compile(spec['saved'],'solution.py','exec'),saved)
                try:trial(saved['solve'])
                except AssertionError:return 'These assertions reject your saved implementation. Check the assumptions of the experiment.'
            bad={}
            exec(spec['bad'],bad)
            try:trial(bad['solve'])
            except AssertionError:return 'PASS'
            return 'Your checks passed even on the faulty version. '+hint
        for idx,(val,expected) in enumerate(tests):
            d=clone(val) if mode=='warm' else {}
            name=spec.get('key')
            path=pathlib.Path('roster.txt')
            if 'file_contents' in d:path.write_text(d.pop('file_contents'))
            with contextlib.redirect_stdout(io.StringIO()) as log:
                exec(prog,d)
                if mode=='warm':
                    got=log.getvalue().rstrip('\\n')
                    if name=='lab23' and path.read_text()!=val['file_contents']+'Ready\\n':return 'The file changed unexpectedly. '+hint
                    if name=='lab17' and (not callable(d.get('remaining')) or d['remaining'](11,15)!=-4):return 'Check the value your function returns for another caller. '+hint
                    if name=='lab19' and not any(isinstance(n,ast.Name) and n.id=='range' for n in nodes):return 'Use range to generate the sequence.'
                    if name=='lab25':
                        if not isinstance(d.get('Unit'),type):return 'Define the requested Unit class.'
                        a,b=d['Unit'](3),d['Unit'](8)
                        a.count+=1
                        if (a.count,b.count)!=(4,8):return 'Check whether your two instances are independent.'
                    if name=='lab26' and not any(getattr(n,'attr',None)=='ceil' or getattr(n,'name',None)=='ceil' for n in nodes):return 'Use the ceiling operation from math.'
                    if name=='lab27':
                        a=getattr(d.get('size'),'__annotations__',{})
                        if a.get('labels')!=list[str] or a.get('return')!=int or d['size'](['o','p'])!=2:return 'Check the parameter name, annotations and returned value.'
                else:
                    if not callable(d.get('solve')):return 'Define solve(x) so the lab can call your program with each input.'
                    got=clone(d['solve'](clone(val)))
            if not same(got,expected):
                msg='Case '+str(idx+1)+' of '+str(len(tests))+' failed. '
                if mode=='warm' or idx<2:msg+='Your result was '+repr(got)[:180]+'. '
                return msg+hint
        if spec.get('regression'):
            result=assess(dict(spec['regression'],saved=code))
            if result!='PASS': return 'Your saved regression test failed. '+result+' Review the test in the previous step or revise solve.'
        return 'PASS'
    except SyntaxError as exc:return type(exc).__name__+' on line '+str(exc.lineno)+'. '+str(exc.msg)+'. '+hint
    except Exception as exc:
        lines=[t.lineno for t in traceback.extract_tb(exc.__traceback__) if t.filename=='your_code.py']
        return type(exc).__name__+(' on line '+str(lines[-1]) if lines else '')+' in case '+str(idx+1)+'. '+str(exc)[:180]+' '+hint
with tempfile.TemporaryDirectory() as _folder, contextlib.chdir(_folder):
    print(assess(json.loads(` +
    data +
    `)))`
  );
}
