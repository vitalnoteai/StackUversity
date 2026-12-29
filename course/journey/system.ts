import { files as graphAssignments, checkpoint } from "../ontology/exercise.ts";
import { suite, validator } from "../ontology/verify.ts";
import subjects from "../content.json" with { type: "json" };
import catalog from "./connections.json" with { type: "json" };
import examples from "../solutions.json" with { type: "json" };
import tickets from "../residency/tickets.json" with { type: "json" };
import practicals from "../practicals.json" with { type: "json" };
import { source } from "../residency/service.ts";
import { tag, type Ticket } from "../residency/plan.ts";
import type { Log } from "../engine.ts";
import type { Project } from "../projects.ts";

export const { links, shifts } = catalog;
export const keyFor = (id: string) => "proof.studio.submitted.mission-" + id;
export const moduleFor = (id: string) => links.find((x) => x.id === id);
export const wireFile = "connect.py";
export const starter = (id: string) => moduleFor(id)!.starter;
export const findProject = (id: string, log: Log): Project | undefined =>
  log[keyFor(id)]?.value;
export function withWire(p: Project | undefined): Project | undefined {
  if (
    !p ||
    p.kind !== "mission" ||
    !p.origin ||
    !moduleFor(p.origin) ||
    wireFile in p.files
  )
    return p;
  return { ...p, files: { ...p.files, [wireFile]: starter(p.origin) } };
}
export function inputsAt(id: string, row: number) {
  const link = moduleFor(id)!;
  return Object.fromEntries(
    link.needs.map((k) => [
      k,
      links.find((v) => v.key === k)?.cases[row]?.[1] ??
        (shifts[row].state as Record<string, string>)[k],
    ]),
  );
}
export function provenance(id: string, log: Log) {
  return links
    .slice(
      0,
      links.findIndex((l) => l.id === id),
    )
    .map((l) => {
      const project = findProject(l.id, log),
        pass = log["pass." + l.id];
      return {
        id: l.id,
        name: l.key,
        at: pass?.at || 0,
        mode: !pass
          ? "preview"
          : !project?.files?.["main.py"]
            ? "reference"
            : !project?.files?.[wireFile]
              ? "adapter"
              : "submitted",
      };
    });
}
export function signatureFor(id: string, log: Log) {
  const through = parseInt(id);
  const prior = provenance(id, log).map(
    (x) => x.at + "." + x.mode + "." + (log[keyFor(x.id)]?.at || 0),
  );
  const inputs = Array.from({ length: through }, (_, i) => [
    tag(0, i + 1, 4),
    tag(0, i + 1, 1),
    i + 1 + "-practical",
  ]).flat();
  if (id.includes("-cap-"))
    inputs.push(
      ...[4, 11, 20, 24]
        .filter((s) => through === 24 || through === s)
        .map((s) => s + "-invention"),
    );
  inputs.push(
    ...graphAssignments.filter((f) => f.s <= through).map(checkpoint),
  );
  if (through >= 21) inputs.push(tag(4, 21, 1));
  return [...prior, ...inputs.map((k) => log["pass." + k]?.at || 0)].join("/");
}
export type Report = {
  rows: string[][];
  tests: number;
  originals: string[];
  ontology: number;
  study?: string;
  compat: string[];
};
export function integrationChecks(
  id: string,
  log: Log,
  working?: Pick<Project, "files">,
) {
  const last = links.findIndex((x) => x.id === id);
  if (last < 0) throw Error("Unknown Harbor module");
  const replay: {
    key: string;
    src: string;
    cases: unknown[][];
    suite?: string;
  }[] = [];
  const stages = links.slice(0, last + 1).map((a, j) => {
    const current = j === last && !!working;
    const p = current ? working : findProject(a.id, log);
    const files = p?.files;
    const receipt = log["pass." + a.id]?.value;
    const missing =
      !!receipt?.harbor &&
      !current &&
      (!files?.["main.py"] || !files?.[wireFile]);
    const payload = files?.["main.py"]
      ? files
      : { "main.py": examples[j].source };
    const compatibility = !current && !missing && !files?.[wireFile];
    if (a.id.includes("-project-")) {
      const s = parseInt(a.id),
        t = tickets[s - 1] as unknown as Ticket;
      const maintenance = log["pass." + tag(0, s, 4)]?.value?.code;
      const regression = log["pass." + tag(0, s, 1)]?.value?.code;
      const practical = log["pass." + s + "-practical"]?.value?.code;
      if (maintenance)
        replay.push({
          key: t.service,
          src: source(t, maintenance),
          suite: regression,
          cases: t.tests.concat(t.later),
        });
      if (practical)
        replay.push({
          key: "practical " + s,
          src: practical,
          cases: practicals[s - 1].tests,
        });
    }
    const sub = subjects[parseInt(a.id) - 1];
    const project = a.id.includes("-cap-") ? sub.capstone! : sub.project;
    const contract = [
      ...project.cases,
      ...(compatibility ? [] : examples[j].cases),
    ];
    return { ...a, files: payload, missing, compatibility, contract };
  });
  const study = last >= 23 ? log["pass." + tag(4, 21, 1)]?.value?.data : null;
  const graph = suite(log, parseInt(id));
  return { stages, replay, shifts, study, graph };
}
export function harness(id: string, log: Log, working?: Project) {
  const payload = integrationChecks(id, log, working);
  const { graph } = payload;
  return (
    "import contextlib,os,tempfile,sys,io,pathlib,json,copy,statistics,traceback,math\n" +
    (graph.order.length ? validator + "\n" : "") +
    "_bundle=json.loads(" +
    JSON.stringify(JSON.stringify(payload)) +
    ")\n" +
    String.raw`def run_harbor(bundle):
    def same(a,b):
        if isinstance(a,bool) or isinstance(b,bool):return a is b
        if isinstance(a,(float,int)) and isinstance(b,(float,int)):return math.isclose(a,b,rel_tol=1e-9,abs_tol=1e-9)
        if isinstance(a,list) and isinstance(b,list):return len(a)==len(b) and all(same(x,y) for x,y in zip(a,b))
        if isinstance(a,dict) and isinstance(b,dict):return a.keys()==b.keys() and all(same(a[k],b[k]) for k in a)
        return type(a)==type(b) and a==b
    shift_inputs=[dict(x['state']) for x in bundle['shifts']]
    outputs=[[] for row in shift_inputs]
    compat=[]
    total=0
    study=None
    label='preflight'
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            linked,graph_count={},0
            graph_input=bundle['graph']
            if graph_input['order']:
                label='ontology'
                linked,graph_count=check_files(graph_input['saved'],graph_input['order'])
                total+=graph_count
            if graph_input['missing']:compat.append('unavailable ontology files ('+str(len(graph_input['missing']))+')')
            for item in bundle['replay']:
                label=item['key']+' regression'
                ctx={}
                exec(item['src'],ctx)
                if item.get('suite'):
                    tests={}
                    exec(item['suite'],tests)
                    tests['test'](ctx['solve'])
                    total+=1
                for number,(raw,expected) in enumerate(item['cases'],1):
                    label=item['key']+' regression · case '+str(number)+' · input '+repr(raw)[:210]
                    got=ctx['solve'](copy.deepcopy(raw))
                    if not same(json.loads(json.dumps(got,allow_nan=False)),expected): return 'A previous check failed in '+label+'. Expected '+repr(expected)[:180]+', received '+repr(got)[:180]+'. Inspect the saved work before integrating.'
                    total+=1
            for stage in bundle['stages']:
                name=stage['key']
                label=name
                files=stage['files']
                if stage['missing']:return 'Saved files for '+name+' are unavailable. Sync the device with the original submission or resubmit the module.'
                if not stage['compatibility'] and not files.get('connect.py','').strip():return 'Add connect.py to '+name+' and define connect(state).'
                if stage['compatibility']:compat.append(name)
                with tempfile.TemporaryDirectory() as folder,contextlib.chdir(folder):
                    for filename,body in files.items():
                        if pathlib.Path(filename).name!=filename: return 'Use simple file names.'
                        pathlib.Path(filename).write_text(body,encoding='utf8')
                    prior_path=sys.path[:]
                    prior_stdin=sys.stdin
                    sys.path.insert(0,folder)
                    previous={k[:-3]:sys.modules.pop(k[:-3],None) for k in files if k.endswith('.py') and k not in ('main.py','checks.py','connect.py')}
                    try:
                        ctx={'__name__':'__main__','__file__':'main.py'}
                        sys.stdin=io.StringIO(stage['cases'][0][0]+'\n')
                        exec(compile(files['main.py'],'main.py','exec'),ctx)
                        bridge={}
                        if not stage['compatibility']:
                            exec(compile(files['connect.py'],'connect.py','exec'),bridge)
                            if not callable(bridge.get('connect')): return 'Define connect(state) in '+name+'/connect.py.'
                        for i,record in enumerate(shift_inputs):
                            label=name+' · '+bundle['shifts'][i]['name']
                            arg={k:record[k] for k in stage['needs']}
                            request,expected=stage['cases'][i]
                            actual=request if stage['compatibility'] else bridge['connect'](dict(arg))
                            if actual!=request:
                                return label+' · connect.py returned '+repr(actual)[:150]+'. Expected '+repr(request)[:160]+'. Check the incoming fields '+repr(arg)[:180]+' and the input format. Keep the return type as text.'
                            got=str(ctx['solve'](actual))
                            if got!=expected:
                                return label+' · main.py returned '+repr(got)[:120]+'. Expected '+repr(expected)[:160]+' on '+repr(actual)[:180]+'. Check how solve handles the input from connect.py.'
                            if linked:
                                verified=crosscheck(linked,name,actual,got)
                                graph_count+=verified
                                total+=verified
                            outputs[i].append(got)
                            record[name]=got
                            total+=1
                        for number,(raw,needed) in enumerate(stage['contract'],1):
                            label=name+' project regression · case '+str(number)+' · main.py on '+repr(raw)[:180]
                            observed=str(ctx['solve'](raw))
                            if observed!=needed:return label+' expected '+repr(needed)[:180]+', returned '+repr(observed)[:180]
                            total+=1
                        if name=='gain' and bundle.get('study') and not stage['compatibility']:
                            label='your frozen experiment'
                            pairs=bundle['study']
                            line=','.join(str(a)+':'+str(b) for a,b in pairs)
                            actual=bridge['connect']({'evidence':'SERVE','candidate':line,'control':'0:0'})
                            study=str(ctx['solve'](actual))
                            if actual!=line or study!=format(statistics.mean(a-b for a,b in pairs),'.2f'):
                                return 'Study connection expected '+repr(line)[:160]+', got '+repr(actual)[:160]+'. Expected mean '+format(statistics.mean(a-b for a,b in pairs),'.2f')+', got '+repr(study)[:160]+'.'
                            total+=1
                    finally:
                        sys.path[:]=prior_path
                        sys.stdin=prior_stdin
                        for k,module in previous.items():
                            sys.modules.pop(k,None)
                            if module is not None:sys.modules[k]=module
        return 'PASS\n'+json.dumps(dict(rows=outputs,tests=total,study=study,compat=compat,originals=[],ontology=graph_count),separators=(',',':'))
    except Exception as error:
        locations=[x for x in traceback.extract_tb(error.__traceback__) if x.filename in ('main.py','connect.py')]
        loc=' · '+locations[-1].filename+' line '+str(locations[-1].lineno) if locations else ''
        return label+loc+' · '+type(error).__name__+' · '+str(error)[:180]
print(run_harbor(_bundle))`
  );
}
export function report(raw: string, through: string) {
  if (!raw.startsWith("PASS\n")) return;
  try {
    const result = JSON.parse(raw.slice(5)) as Report;
    const width = links.findIndex((x) => x.id === through) + 1;
    if (
      width > 0 &&
      result.rows.length === shifts.length &&
      result.rows.every(
        (r, i) =>
          r.length === width && r.every((x, j) => x === links[j].cases[i][1]),
      ) &&
      result.tests >= width * shifts.length &&
      Array.isArray(result.compat) &&
      Array.isArray(result.originals)
    )
      return result;
  } catch {}
}
