"""Check only author-supplied examples and select runnable standard-library examples."""
import json, sys, contextlib, io, re
out={}
for subject in json.load(sys.stdin):
    for lab in subject["lessons"]:
        demo=lab["demo"]
        if "print(" not in demo or re.search(r"torch|numpy|sklearn|sqlite3|^python |^import ssl|^import socket|cryptography",demo):
            continue
        try:
            code=compile(demo,lab["title"],"exec")
        except SyntaxError:
            continue
        with contextlib.redirect_stdout(io.StringIO()) as buf:
            exec(code, {})
        result=buf.getvalue().rstrip()
        if result:
            expected=lab["teaching"].get("output")
            assert not expected or expected==result, (lab["title"],result,expected)
            out[lab["title"]]=result
print(json.dumps(out))
