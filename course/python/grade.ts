import { desktopRuntime } from "./desktop.ts";
import type { Files, Lesson } from "./model.ts";
import { projectRuntime } from "./project.ts";
import { distName, wheelOutput, wheelRuntime } from "./wheel.ts";

// The whole harness executes in the same disposable, offline Python worker
// used by the first 24 lessons. Only course fixtures run in developer tests.
export const asyncMarker = "# StackUversity asynchronous exercise\n";
export function checkPython(
  l: Lesson,
  source: string,
  files: Files = l.extras ?? {},
  prior: Files = {},
  wheel?: string,
  feedback = false,
) {
  const spec = JSON.stringify(
    JSON.stringify({
      source,
      files,
      prior,
      wheel,
      project: l.project ? projectRuntime : undefined,
      plan: l.wheel ? { ...l.wheel, name: distName(l.wheel) } : null,
      main: l.file || "challenge.py",
      checks: l.checks,
      uses: l.uses || [],
      hint: feedback ? "" : l.hint,
      feedback,
    }),
  );
  return (
    (l.wheel
      ? "# StackUversity package exercise\n" + wheelRuntime
      : asyncMarker) +
    String.raw`
import ast, inspect, json, io, contextlib, tempfile, traceback, sys, os, pathlib, importlib, copy
${desktopRuntime(l.desktop)}
def _match(a,b):
    if type(a) is not type(b):
        if isinstance(a,bool) or isinstance(b,bool):return False
        return isinstance(a,(int,float)) and isinstance(b,(int,float)) and abs(a-b)<1e-8
    if isinstance(b,list):return len(a)==len(b) and all(_match(x,y) for x,y in zip(a,b))
    if isinstance(b,dict):return a.keys()==b.keys() and all(_match(a[k],v) for k,v in b.items())
    return a==b
def _uses(tree,key):
    if key.startswith("call:"):
        name=key[5:]
        return any(isinstance(x,ast.Call) and (getattr(x.func,'id',None)==name or getattr(x.func,'attr',None)==name) for x in ast.walk(tree))
    if key=="elif":
        return any(isinstance(x,ast.If) and x.orelse and isinstance(x.orelse[0],ast.If) for x in ast.walk(tree))
    return any(type(x).__name__==key for x in ast.walk(tree))
def _brief(x):
    return repr(x)[:300]
async def _execute(code,ns,filename):
    result=eval(compile(code,filename,"exec",flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT),ns)
    if inspect.isawaitable(result):await result
async def _assess(data):
    main,src,hint=data['main'],data['source'],data['hint']
    label=''
    index=0
    def issue(message,kind="error",actual=None):
        if data["feedback"]:
            # A single failing case. The player already has its public inputs,
            # expected result and explanation. Never return file contents here.
            report={"index":index,"kind":kind,"message":message.strip()}
            if actual is not None:report["actual"]=actual[:480]
            return "PY_CHECK "+json.dumps(report,ensure_ascii=False)
        return label+message+hint
    reports=[]
    plan=data.get("plan")
    wheel=data.get("wheel")
    building=bool(plan and plan["mode"]!="install" and not plan.get("promote"))
    try:
        if main.endswith('.py'):
            tree=ast.parse(src,main)
            for key in data['uses']:
                if not _uses(tree,key):
                    names={'For':'a for loop','If':'an if decision','Return':'a return line','Subscript':'a lookup with square brackets','ListComp':'a list comprehension','With':'a with block','Try':'a try block','Yield':'yield','FunctionDef':'a function','ClassDef':'a class','AsyncFunctionDef':'an async function','Await':'await',
                           'elif':'elif','Delete':'del','Import':'import','Attribute':'an attribute lookup','Assign':'assignment','Tuple':'a tuple','JoinedStr':'an f-string',
                           'Assert':'assert','Raise':'raise','ImportFrom':'from … import','While':'a while loop','Continue':'continue','Break':'break','Slice':'a slice','Lambda':'lambda','GeneratorExp':'a generator expression','AsyncWith':'async with'}
                    return issue('This exercise asks you to practice '+names.get(key,key.removeprefix('call:')+('(…)' if key.startswith('call:') else ''))+'. ',"method")
        for index,probe in enumerate(data['checks']):
            key=probe.get('label') or probe.get('call') or (str(probe['input']) if 'input' in probe else '')
            label='Check '+str(index+1)+((' · '+key[:200]) if key else '')+'\n'
            original=list(sys.path)
            loaded=set(sys.modules)
            with tempfile.TemporaryDirectory() as folder, contextlib.chdir(folder)${l.desktop ? ", _device() as _desk" : ""}:
                try:
                    sys.path.insert(0,folder)
                    for name,content in {**data['prior'],**data['files'],**probe.get('files',{}),main:src}.items():
                        dest=pathlib.Path(name)
                        if dest.is_absolute() or '..' in dest.parts or not dest.parts:raise ValueError('Choose a file in your project folder.')
                        dest.parent.mkdir(parents=True,exist_ok=True)
                        dest.write_text(content,encoding='utf-8')
                    importlib.invalidate_caches()
                    ns={'__name__':'__main__','__file__':main,**copy.deepcopy(probe.get('input',{}))}
                    ${l.desktop ? 'ns["_desk"]=_desk' : ""}
                    if data.get("project"):
                        ns["_earlier"]=dict(data["prior"])
                        exec(data['project'],ns)
                    output=io.StringIO()
                    with contextlib.redirect_stdout(output), contextlib.redirect_stderr(io.StringIO()):
                        if plan:
                            if building and index==0:wheel=_build_wheel(plan)
                            package=_install_wheel(plan,wheel)
                            if building:ns[plan["module"]]=package
                            ns["wheel_bytes"]=base64.b64decode(wheel)
                        if 'before' in probe:await _execute(probe['before'],ns,'setup')
                        output.seek(0)
                        output.truncate()
                        try:
                            if main.endswith('/__init__.py') and not building:
                                mod=main.split('/')[0]
                                ns[mod]=importlib.import_module(mod)
                            elif main.endswith('.py') and not building:${l.desktop === "console" ? "_prompt(src,ns,main)" : "await _execute(src,ns,main)"}
                            got=output.getvalue().rstrip('\n')
                            if probe.get('call'):
                                got=eval(compile(probe['call'],'example','eval',flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT),ns)
                                if inspect.isawaitable(got):got=await got
                            if 'verify' in probe:
                                ns['result']=got
                                await _execute(probe['verify'],ns,'checks')
                                got=ns['result']
                            if probe.get('raises'):return issue('Expected '+probe['raises']+' for this input. The program finished without raising it. ',"raise",_brief(got))
                        except Exception as err:
                            if type(err).__name__==probe.get('raises'):
                                if 'message' in probe and str(err)!=probe['message']:return issue('Right error type. Check the message. ',"raise",type(err).__name__+" "+repr(str(err)))
                                continue
                            raise
                    if 'verify' in probe and 'evidence' in probe['verify'] and isinstance(ns.get('evidence'),str):
                        reports.append(ns['evidence'][:350])
                    want=probe['want']
                    if not _match(got,want):
                        if got is None and output.getvalue() and probe.get('call'):
                            return issue('Your function displayed '+_brief(output.getvalue().strip())+' but handed back None. ',"printed","None")
                        if data["feedback"]:
                            display=not probe.get("call") and isinstance(got,str) and not probe.get("observation")
                            if isinstance(got,str) and isinstance(want,str) and probe.get("call") and not probe.get("observation"):
                                return issue("The text handed back by the call differs.","text",got)
                            return issue("The result differs.","value",got if display else _brief(got))
                        return label+'Expected '+_brief(want)+'\nYour result was '+_brief(got)+'\n'+hint
                    if probe.get('call') and output.getvalue() and not probe.get('verify'):
                        return issue('The result was correct. Remove the extra printed lines so the caller can decide what to show.',"extra",output.getvalue().rstrip('\n'))
                finally:
                    sys.path[:]=original
                    for mod in list(set(sys.modules)-loaded):
                        if str(getattr(sys.modules.get(mod),'__file__','')).startswith(folder+'/'):sys.modules.pop(mod,None)
        if building or plan and plan.get("promote"):
            if len(wheel)>52000:return "This release is too large for the practice library. Use only the required source files."
            reports.insert(0,'${wheelOutput}'+wheel)
        return 'PASS'+(('\n'+'\n'.join(reports[:3])) if reports else '')
    except SyntaxError as e:
        return issue(type(e).__name__+' on line '+str(e.lineno)+' in '+str(e.filename)+'. '+e.msg+'. ')
    except BaseException as e:
        frames=[f for f in traceback.extract_tb(e.__traceback__) if f.filename==main or f.filename.startswith('/tmp/')]
        where=' on line '+str(frames[-1].lineno)+' in '+os.path.basename(frames[-1].filename) if frames else ''
        return issue(type(e).__name__+where+'. '+str(e)[:180]+' ')
print(await _assess(json.loads(` +
    spec +
    `)))`
  );
}
