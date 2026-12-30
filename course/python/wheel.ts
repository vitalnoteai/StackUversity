import type { Log } from "../engine.ts";

// Classroom installer for a single pure-Python package with no dependencies.
// No packages are fetched and no arbitrary setup scripts run in the host.
export type WheelPlan = {
  mode: "build" | "publish" | "install";
  module: "seatkit" | "my_app";
  version: string;
  preview?: boolean;
  promote?: boolean;
};
export function distName(plan: WheelPlan) {
  return "stacku-" + plan.module.replaceAll("_", "-");
}
export function wheelName(plan: WheelPlan) {
  return (
    distName(plan).replaceAll("-", "_") +
    "-" +
    plan.version +
    "-py3-none-any.whl"
  );
}
export const wheelKey = (plan: WheelPlan) =>
  "proof.studio." +
  (plan.mode === "build" || plan.preview ? "built-" : "wheel-") +
  plan.module.replaceAll("_", "-") +
  "-" +
  plan.version.replaceAll(".", "-");
export const inputKey = (plan: WheelPlan) =>
  plan.promote
    ? wheelKey({ ...plan, mode: "build" })
    : plan.mode === "install"
      ? wheelKey(plan)
      : undefined;
export const getWheel = (log: Log, plan: WheelPlan) => {
  const text = log[wheelKey(plan)]?.value?.bytes;
  return typeof text === "string" &&
    text.length <= 52000 &&
    /^UEsD[A-Za-z0-9+/]+=*$/.test(text)
    ? text
    : undefined;
};
export function inputWheel(log: Log, plan?: WheelPlan) {
  return plan && inputKey(plan)
    ? getWheel(log, plan.promote ? { ...plan, mode: "build" } : plan)
    : undefined;
}
export function manifest(plan: WheelPlan) {
  return (
    '[build-system]\nrequires = ["setuptools>=68"]\nbuild-backend = "setuptools.build_meta"\n\n[project]\nname = "' +
    distName(plan) +
    '"\nversion = "' +
    plan.version +
    '"\nrequires-python = ">=3.11"\n'
  );
}
export const wheelOutput = "WHEEL ";
export const wheelRuntime = String.raw`
import base64, hashlib, csv, zipfile, tomllib, importlib.metadata
from pathlib import Path
def _digest(data):
    return 'sha256='+base64.urlsafe_b64encode(hashlib.sha256(data).digest()).rstrip(b'=').decode()
def _build_wheel(plan):
    if not Path('pyproject.toml').is_file():raise ValueError("Add pyproject.toml to this project.")
    meta=tomllib.loads(Path('pyproject.toml').read_text(encoding='utf-8'))
    project=meta.get('project',{})
    mod=plan['module']
    dist=plan['name']
    version=plan['version']
    if project.get('name')!=dist:raise ValueError('Check the project name. This build expects '+dist+'.')
    if project.get('version')!=version:raise ValueError('Set the project version to '+version+'.')
    if project.get('requires-python')!='>=3.11':raise ValueError('Keep the Python requirement at >=3.11.')
    if project.get('dependencies') or project.get('dynamic'):raise ValueError('This practice package uses only the standard library.')
    build=meta.get('build-system',{})
    if build.get('build-backend')!='setuptools.build_meta' or build.get('requires')!=['setuptools>=68']:
        raise ValueError('Keep the supplied build settings so the source also works outside the lab.')
    files={}
    for path in sorted(Path(mod).glob('*.py')):
        code=path.read_bytes()
        compile(code,str(path),'exec')
        files[path.as_posix()]=code
    if mod+'/__init__.py' not in files:raise ValueError('Include '+mod+'/__init__.py in the package.')
    info=dist.replace('-','_')+'-'+version+'.dist-info/'
    files[info+'METADATA']=('Metadata-Version: 2.1\nName: '+dist+'\nVersion: '+version+'\nRequires-Python: >=3.11\n\n').encode()
    files[info+'WHEEL']=b'Wheel-Version: 1.0\nGenerator: StackUversity\nRoot-Is-Purelib: true\nTag: py3-none-any\n'
    record=io.StringIO()
    writer=csv.writer(record,lineterminator='\n')
    for name,data in files.items():writer.writerow([name,_digest(data),len(data)])
    writer.writerow([info+'RECORD','',''])
    files[info+'RECORD']=record.getvalue().encode()
    buffer=io.BytesIO()
    with zipfile.ZipFile(buffer,'w') as archive:
        for name,data in files.items():
            entry=zipfile.ZipInfo(name,date_time=(2020,1,1,0,0,0))
            entry.external_attr=0o100644<<16
            archive.writestr(entry,data,compress_type=zipfile.ZIP_DEFLATED)
    return base64.b64encode(buffer.getvalue()).decode('ascii')
def _install_wheel(plan, text):
    if not text:raise ValueError('The wheel is missing. Return to the private release lesson and publish it here first.')
    mod,dist,version=plan['module'],plan['name'],plan['version']
    info=dist.replace('-','_')+'-'+version+'.dist-info/'
    root=Path('isolated')/'site-packages'
    root.mkdir(parents=True,exist_ok=True)
    with zipfile.ZipFile(io.BytesIO(base64.b64decode(text,validate=True))) as archive:
        names=archive.namelist()
        if (len(set(names))!=len(names) or len(names)>15 or sum(i.file_size for i in archive.infolist())>48000):
            raise ValueError('Invalid practice wheel contents.')
        records={name:(digest,size) for name,digest,size in csv.reader(io.StringIO(archive.read(info+'RECORD').decode()))}
        if set(records)!=set(names) or records.get(info+'RECORD')!=('',''):raise ValueError('The wheel file list is incomplete.')
        if archive.read(info+'WHEEL').splitlines()[-1]!=b'Tag: py3-none-any':raise ValueError('Only pure Python practice wheels are supported.')
        for name in names:
            path=Path(name)
            if path.is_absolute() or len(path.parts)!=2 or '..' in path.parts or str(path)!=name or not (
              (path.parts[0]==mod and path.suffix=='.py' and path.stem.isidentifier()) or
              name in (info+'METADATA',info+'WHEEL',info+'RECORD')):
                raise ValueError('Unexpected file in this practice wheel.')
            content=archive.read(name)
            if name!=info+'RECORD' and records[name]!=(_digest(content),str(len(content))):
                raise ValueError('The saved file differs from its entry in RECORD.')
            dest=root/path
            dest.parent.mkdir(parents=True,exist_ok=True)
            dest.write_bytes(content)
    if not (root/mod/'__init__.py').is_file():raise ValueError('Missing import file in this release.')
    sys.path.insert(0,str(root.resolve()))
    importlib.invalidate_caches()
    if importlib.metadata.version(dist)!=version:raise ValueError("The installed version does not match the release.")
    package=importlib.import_module(mod)
    if not Path(package.__file__).resolve().is_relative_to(root.resolve()):raise ValueError('The import bypassed the practice installation.')
    return package
`;
