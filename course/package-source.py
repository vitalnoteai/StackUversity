"""Prepare the pinned, read-only PyTorch source library. Supply a trusted installed wheel's parent directory. No library code executes."""
import sys,json,gzip,pathlib,ast,re
root=pathlib.Path(sys.argv[1])
dist=root/"torch-2.16.0+cpu.dist-info"
src=root/"torch"
assert "3136e671b6655d0fc6b0ac390914ce030fdb473c" in (src/"version.py").read_text()
target=pathlib.Path("public/reading")
target.mkdir(parents=True,exist_ok=True)
for f in target.glob("part-*.pack"):f.unlink()
def pack(f,data):
    (target/f).write_bytes(gzip.compress(json.dumps(data,separators=(',',':'),ensure_ascii=False).encode(),compresslevel=6,mtime=0))
entries=[]
index={}
part=[]
size=0
number=0
def flush():
    global part,size,number
    if part:pack("part-%d.pack"%number,part)
    part=[];size=0;number+=1
for f in sorted(src.rglob("*")):
    if f.is_symlink():continue
    path=f.relative_to(src)
    if not ((f.suffix==".py" and path.parts[0] not in ("_vendor","_appdirs.py","_six.py","_utils_internal_vendor")) or (f.suffix in (".h",".hpp",".cuh") and path.parts[:2] in [('include','ATen'),('include','c10'),('include','torch'),('include','caffe2')])):continue
    if 'third_party' in path.parts or 'vendored' in path.parts:continue
    text=f.read_text(encoding="utf-8")
    if not text.strip(): continue
    if size+len(text)>575000:flush()
    symbols=re.findall(r'^(?:async +def|def|class) +(\w+)',text,re.M)
    entries.append([str(path),number,len(part),text.count('\n')+int(not text.endswith('\n'))," ".join(symbols)])
    part.append(text);size+=len(text)
flush()
pack('manifest.pack',entries)
licenses=dist/"licenses"
assert (licenses/"LICENSE").is_file()
(target/"NOTICES.txt").write_text("Source excerpts from the unmodified Python modules and public headers in the PyTorch 2.16.0+cpu distribution.\nSource revision 3136e671b6655d0fc6b0ac390914ce030fdb473c\nhttps://github.com/pytorch/pytorch\n\n" + "\n\n".join(str(p.relative_to(licenses))+"\n"+p.read_text(errors='replace') for p in sorted(licenses.rglob("*")) if p.is_file()))
summary={"version":"2.16.0+cpu","files":len(entries),"lines":sum(r[3] for r in entries),"packs":number}
pathlib.Path("course/source-stats.json").write_text(json.dumps(summary)+"\n")
print(summary)
