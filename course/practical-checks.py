"""Independent solutions for author tests only. No solution is imported by the app."""
import inspect,json
from pathlib import Path
subjects = json.loads(Path(__file__).with_name('catalog.json').read_text())['subjects']

def case1(x):
    running=first=0
    for i,v in enumerate(x,1):
        running+=v
        if running<0 and first==0:first=i
    return [running,first]

def case2(x):
    found=[]
    for name in x:
        if name.startswith("src/") and name.endswith(".py"):
            folders=name.split("/")
            folders[0]="tests"
            folders[-1]="test_"+folders[-1]
            relative="/".join(folders)
            if relative not in found:found.append(relative)
    return sorted(found)

def case3(x):
    a,b=x
    return [sorted({v for v in a if v not in b}),sorted({v for v in b if v not in a})]

def case4(x):
    from collections import deque
    q=deque()
    count=0
    for value in x[1]:
        if value:
            if len(q)<x[0]:q.append(value)
            else:count+=1
        elif q:q.popleft()
    return [list(q),count]

def case5(x):
    counts=[0]*4
    for v in x:counts[v%4]+=1
    return counts

def case6(x):
    code,left=x
    if code//100==2:return "OK"
    if left and (code==429 or code//100==5):return "RETRY"
    return "STOP"

def case7(x):
    counts={u:0 for u in x[0]}
    for v in x[1]:
        if v in counts:counts[v]+=1
    return [[name,counts[name]] for name in sorted(counts)]

def case8(x):
    n,idx=x
    if idx==n-1:return idx-1
    return idx

def case9(x):
    accepted={}
    conflicts=0
    for k,v in x:
        if k not in accepted:accepted[k]=v
        elif accepted[k]!=v:conflicts+=1
    return [sum(accepted.values()),conflicts]

def case10(x):
    needed={"build","review","test"}
    for name,status in x:
        if name in ("build","review","test"):
            if status:needed.discard(name)
            else:needed.add(name)
    return sorted(needed)

def case11(x):
    maximum=level=0
    for char in x:
        level+=1 if char=="(" else -1
        if level<0:return -1
        maximum=max(maximum,level)
    return -1 if level else maximum

def case12(x):
    role,team,action=x
    if action=="view":return role=="auditor" or (team and role in ("editor","reader"))
    return role=="editor" and team and action=="change"

def case13(x):
    count=0
    for i,n in enumerate(x,1):
        count=count+1 if n>=3 else 0
        if count==3:return i
    return 0

def case14(x):
    return sum(1 for m in 'ABCDE' if m in x)>=3

def case15(x):
    cutoff,rows=x
    cache={}
    for name,t,n in rows:
        if t<=cutoff and (name not in cache or t>=cache[name][0]):
            cache[name]=(t,n)
    return sum(n for t,n in cache.values())

def case16(x):
    p,t=x
    result=p-.25*2*(p-t)
    if result<0:return 0
    if result>2:return 2
    return result

def case17(x):
    return [x.count([1,1]),x.count([0,1]),x.count([1,0])]

def case18(x):
    out=[]
    for start in range(len(x)-2):
        val=sum(v*w for v,w in zip(x[start:start+3],[1,0,-1]))
        out.append(max(0,val))
    return out

def case19(x):
    retrieved,cited=x
    if not cited:return "ABSTAIN"
    if all(k in retrieved for k in cited):return "CHECK"
    return "REJECT"

def case20(x):
    return sorted({v for v in x[1] if v not in x[0]})

def case21(x):
    if not x:return None
    d=sorted(b-a for b,a in x)
    return (d[(len(d)-1)//2]+d[len(d)//2])/2

def case22(x):
    return [i for i,(a,b) in enumerate(x) if not b-1<=a<=b+1]

def case23(x):
    if len(x)<3 or any(v<=0 for v in x):return False
    return sum(x)/len(x)>=2

def case24(x):
    return [i for k,i in sorted((-v,i) for i,v in enumerate(x))]

print(json.dumps([inspect.getsource(globals()['case'+str(n)]).replace('def case'+str(n)+'(', 'def solve(') for n in (s['id'] for s in subjects)]))

