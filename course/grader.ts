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
  feedback?: boolean;
};
export const warmSpec = (w: Warm): Spec => ({
  mode: "warm",
  key: w.key,
  tests: w.tests.slice(0, 1),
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
  hint: "Your checks should accept the contract, then fail when the defect occurs. Trace the supplied call through both versions.",
});
export const implementationSpec = (
  skill: Skill,
  indices: number[],
  suite?: string,
): Spec => ({
  ...codeSpec(skill),
  ...(suite
    ? { regression: { ...testSpec(skill, indices, 1), code: suite } }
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
        prog=compile(code,'your_code.py','exec')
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
            seen=set()
            def reference(x):
                for index,(inp,out) in enumerate(tests):
                    if same(x,inp):
                        seen.add(index)
                        return clone(out)
                raise ValueError("Use the supplied input.")
            def trial(fn):
                d={}
                with contextlib.redirect_stdout(io.StringIO()):
                    exec(prog,d)
                    if not callable(d.get('test')):raise ValueError('Keep the test(candidate) definition.')
                    d['test'](fn)
            try:trial(reference)
            except AssertionError:return 'An assertion rejected correct behavior. Recheck the expected result and its type.'
            if len(seen)<spec['minimum']:return 'Call candidate with the supplied input.' if spec['minimum']==1 else 'Exercise at least '+str(spec['minimum'])+' different inputs from the table.'
            if spec.get('saved'):
                saved={}
                with contextlib.redirect_stdout(io.StringIO()):
                    exec(compile(spec['saved'],'solution.py','exec'),saved)
                try:trial(saved['solve'])
                except AssertionError:return 'These assertions reject your saved implementation. Check the assumptions of the experiment.'
            bad={}
            exec(spec['bad'],bad)
            exposed=False
            def defective(x):
                nonlocal exposed
                expected=reference(x)
                result=bad['solve'](x)
                if not same(clone(result),expected):exposed=True
                return result
            try:trial(defective)
            except AssertionError:
                if exposed:return 'PASS'
                return 'Check the result of the supplied faulty call before raising an assertion.'
            return 'Your checks passed even on the faulty version. '+hint
        for idx,(val,expected) in enumerate(tests):
            d=clone(val) if mode=='warm' else {}
            name=spec.get('key')
            path=pathlib.Path('roster.txt')
            if 'file_contents' in d:path.write_text(d.pop('file_contents'))
            stream=io.BytesIO()
            log=io.TextIOWrapper(stream,encoding='utf-8',write_through=True)
            d.update(__name__='__main__',__file__='your_code.py')
            with contextlib.redirect_stdout(log), contextlib.redirect_stderr(io.StringIO()):
                try:exec(prog,d)
                except SystemExit as stop:
                    if mode!='warm' or stop.code not in (None,0):return 'The program stopped before completing successfully.'
                if mode=='warm':
                    got=stream.getvalue().decode('utf-8').replace('\\r\\n','\\n').rstrip('\\n')
                    if name=='lab23' and path.read_text()!=val['file_contents']+'Ready\\n':return 'The file changed unexpectedly. '+hint
                else:
                    if not callable(d.get('solve')):return 'Define solve(x) so the lab can call your program with each input.'
                    got=clone(d['solve'](clone(val)))
            if not same(got,expected):
                if spec.get('feedback') and mode=='warm':
                    return 'PY_CHECK '+json.dumps(dict(index=idx,kind="value",message="The displayed result differs.",actual=got[:480]),ensure_ascii=False)
                msg='The displayed result differs. ' if mode=='warm' else 'The function returned a different result. '
                if mode=='warm' or idx==0:msg+='Your result was '+repr(got)[:180]+'. '
                return msg+hint
        if spec.get('regression'):
            result=assess(dict(spec['regression'],saved=code))
            if result!='PASS': return 'Your saved regression test failed. '+result+' Review the test in the previous step or revise solve.'
        return 'PASS'
    except SyntaxError as exc:
        msg=type(exc).__name__+' on line '+str(exc.lineno)+'. '+str(exc.msg)+'.'
        if spec.get('feedback'):return 'PY_CHECK '+json.dumps(dict(index=idx,kind="error",message=msg))
        return msg+' '+hint
    except Exception as exc:
        lines=[t.lineno for t in traceback.extract_tb(exc.__traceback__) if t.filename=='your_code.py']
        msg=type(exc).__name__+(' on line '+str(lines[-1]) if lines else '')+' in case '+str(idx+1)+'. '+str(exc)[:180]
        if spec.get('feedback'):return 'PY_CHECK '+json.dumps(dict(index=idx,kind="error",message=msg))
        return msg+' '+hint
with tempfile.TemporaryDirectory() as _folder, contextlib.chdir(_folder):
    print(assess(json.loads(` +
    data +
    `)))`
  );
}
