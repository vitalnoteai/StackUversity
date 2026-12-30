import wheel from "./external.json" with { type: "json" };

// Pyodide has neither venv nor pip. Check a real argv list without
// contacting an index or executing a host command. Only the pinned,
// bundled wheel can be installed into a fresh temporary import directory.
export function installRuntime(mode: "venv" | "pip" | "installed") {
  return String.raw`from unittest.mock import patch
from pathlib import Path
import subprocess
state["commands"]=[]
${mode === "venv" ? "" : installer}
def run(argv, *, check=False, capture_output=False, text=False):
    if not isinstance(argv,list) or not all(isinstance(s,str) for s in argv) or argv[:2]!=[sys.executable,"-m"]:
        raise ValueError("Use this Python followed by -m and the module name.")
    if not check:raise ValueError("Use check=True to stop if setup fails.")
    state["commands"].append(argv.copy())
    ${mode === "venv" ? 'if len(argv)!=4 or argv[2]!="venv" or not argv[3].strip():raise ValueError("Give venv one project folder name.")' : "install(argv[2:])"}
    return subprocess.CompletedProcess(argv,0)
stack.enter_context(patch.object(subprocess,"run",run))
${mode === "installed" ? 'install(["pip","install","--no-index","--find-links",".","tomli-w==1.2.0"])' : ""}`;
}

const installer = String.raw`import io, hashlib, base64, zipfile, importlib, importlib.metadata
def install(words):
    expected=["pip","install","--no-index","--find-links",".","tomli-w==1.2.0"]
    if words!=expected:
        raise ValueError("Use pip install --no-index --find-links . and the exact tomli-w version from the lesson.")
    raw=base64.b64decode("${wheel.bytes}")
    if hashlib.sha256(raw).hexdigest()!="${wheel.sha256}":
        raise ValueError("The bundled practice package could not be verified.")
    site=stack.enter_context(tempfile.TemporaryDirectory())
    with zipfile.ZipFile(io.BytesIO(raw)) as archive:
        for name in archive.namelist():
            if name.split("/")[0] not in ("tomli_w","tomli_w-1.2.0.dist-info") or ".." in Path(name).parts:
                raise ValueError("Unexpected file in the practice package.")
            dest=Path(site)/name
            dest.parent.mkdir(exist_ok=True)
            dest.write_bytes(archive.read(name))
    sys.path.insert(0,site)
    def remove_site():
        if site in sys.path:sys.path.remove(site)
        for key in list(sys.modules):
            if key=="tomli_w" or key.startswith("tomli_w."):sys.modules.pop(key,None)
        sys.path_importer_cache.pop(site,None)
    stack.callback(remove_site)
    importlib.invalidate_caches()
    state["installed"]=importlib.metadata.version("tomli-w")`;
