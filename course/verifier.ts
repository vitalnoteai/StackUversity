import { pythonOutput } from "./output.ts";
import type { Node } from "./engine";
export function verifier(node: Node, full = false) {
  const b = node.build!;
  return `"""StackUversity local project check. Python 3.10+.
Run in your project folder. Supply your program or integration-test adapter after --.
Only run code you have reviewed. No network access is required by the verifier.
"""
import ast, csv, io, json, pathlib, hashlib, subprocess, sys
${pythonOutput}
identifier = ${JSON.stringify(node.id)}
requirements = ${JSON.stringify(b.files)}
cases = ${JSON.stringify(full ? b.cases : b.cases.slice(0, 1))}
full = ${full ? "True" : "False"}
def inspect_file(path):
    text=path.read_text(encoding="utf-8-sig")
    extension=path.suffix.lower()
    if extension==".py":
        tree=ast.parse(text)
        compile(tree,str(path),"exec")
        if not any(isinstance(n,(ast.FunctionDef,ast.AsyncFunctionDef,ast.ClassDef,ast.Call,ast.Assert,ast.Assign,ast.AnnAssign)) for n in ast.walk(tree)):
            raise ValueError("include executable code")
    elif extension==".ipynb":
        notebook=json.loads(text)
        if not any(c.get("cell_type")=="code" and "".join(c.get("source",[])).strip() for c in notebook.get("cells",[])):
            raise ValueError("save a notebook with a working code cell")
    elif extension==".json":
        if not json.loads(text):raise ValueError("empty JSON document")
    elif extension==".csv":
        rows=[r for r in csv.reader(io.StringIO(text)) if r]
        if len(rows)<2 or any(len(r)!=len(rows[0]) for r in rows):raise ValueError("use headers and consistent data rows")
    elif extension==".diff":
        if "@@" not in text:raise ValueError("include a unified diff with a change hunk")
    elif extension==".sql":
        if not any(k in text.upper() for k in ("SELECT","CREATE","ALTER","WITH","INSERT","UPDATE","DROP","DELETE","EXPLAIN","BEGIN")):
            raise ValueError("include an executable SQL statement")
    elif extension==".md" and len(text.split())<20:raise ValueError("explain your evidence in at least 20 words")
def run():
    if len(sys.argv)<3 or sys.argv[1]!="--":
        sys.exit("Usage: python verify.py -- python main.py")
    files = {}
    report=pathlib.Path("stackuversity.json")
    for name in requirements:
        p = pathlib.Path(name)
        if not full:
            if p.is_file():files[name]=hashlib.sha256(p.read_bytes()).hexdigest()
            continue
        if not p.is_file() or not p.read_bytes().strip():
            sys.exit("Missing or empty: "+name)
        if p.suffix.lower() not in (".py",".sql",".csv",".json",".ipynb",".diff") and len(p.read_bytes().strip())<20:
            sys.exit("Missing or too short: "+name)
        try:inspect_file(p)
        except (ValueError,SyntaxError,AttributeError,TypeError,csv.Error) as e:
            sys.exit("Inspect "+name+". "+str(e)[:210])
        digest=hashlib.sha256(p.read_bytes()).hexdigest()
        if digest in files.values():sys.exit("Use distinct artifacts for each deliverable. Check "+name)
        files[name]=digest
    outputs = []
    for i,(given,want) in enumerate(cases,1):
        try:
            r = subprocess.run(sys.argv[2:],input=given+chr(10),capture_output=True,text=True,timeout=120)
        except (OSError,subprocess.TimeoutExpired) as e:
            sys.exit(str(e))
        if r.returncode or not same_output(want, r.stdout):
            sys.exit(f"Check {i} failed. Input {given!r}. Received {r.stdout[:300]!r}. Check the project rule. "+r.stderr[-300:])
        outputs.append(r.stdout.strip())
        print("Passed",i)
    report.write_text(json.dumps(dict(version=1 if full else 2,id=identifier,ok=True,files=files,outputs=outputs)),encoding="utf-8")
    print("Import stackuversity.json into StackUversity. Source files stay here.")
if __name__=="__main__":
    run()
`;
}
