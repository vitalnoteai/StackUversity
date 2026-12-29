import type { Case, Skill, Warm, Problem } from "./stack.ts";
export type Spec = {
  mode: "test" | "code" | "warm" | "observe";
  saved?: string;
  regression?: Spec & { code: string };
  tests: Case[];
  bad?: string;
  hint: string;
  minimum?: number;
};
export const warmSpec = (w: Warm): Spec => ({
  mode: "warm",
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
            nodes=ast.walk(ast.parse(code,filename="your_code.py"))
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
            if mode=='warm':
                # Grade what the script prints, independently of how it was written.
                d=clone(val)
                if 'file_contents' in d:
                    pathlib.Path('roster.txt').write_text(d.pop('file_contents'))
                d.update(__name__='__main__',__file__='your_code.py')
                with io.TextIOWrapper(io.BytesIO(),encoding='utf-8',write_through=True) as out:
                    with contextlib.redirect_stdout(out):
                        try:exec(prog,d)
                        except SystemExit as stop:
                            if stop.code not in (None,0):raise ValueError('Exited with status '+str(stop.code))
                    got=out.buffer.getvalue().decode('utf-8').replace('\\r\\n','\\n').rstrip('\\n')
            else:
                d={}
                with contextlib.redirect_stdout(io.StringIO()):
                    exec(prog,d)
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
# The worker forwards both streams. Keep diagnostics out of its PASS response.
with tempfile.TemporaryDirectory() as _folder, contextlib.chdir(_folder), contextlib.redirect_stderr(io.StringIO()):
    print(assess(json.loads(` +
    data +
    `)))`
  );
}
