"""Reference CLI behavior for the published project contracts, for course QA only.
These small functions check expected interface behavior. A submitted implementation
still needs the artifacts, systems and independent reviews in its brief.
"""
import sys, json, collections, re, statistics, ast, operator
def arithmetic(node):
    if isinstance(node,ast.Constant) and type(node.value)==int:return node.value
    if isinstance(node,ast.BinOp):
        return {ast.Add:operator.add,ast.Mult:operator.mul}[type(node.op)](arithmetic(node.left),arithmetic(node.right))
    raise ValueError()
def answer(key, line):
    parts=line.split()
    vals=line.split(',')
    if key=='1':
        try:return sum(int(x) for x in vals)
        except ValueError:return 'INVALID'
    if key=='2':return len({v for v in vals if v.endswith('.py')})
    if key=='3':
        edges={frozenset(v.split('-')) for v in vals}
        if any(len(v)<2 for v in edges):return 'INVALID'
        return f'{len(set.union(set(),*edges))}/{len(edges)}'
    if key=='4':
        a,b=parts[1].split(':')
        g=collections.defaultdict(set)
        for s in parts[0].split(','):
            u,v=s.split('-')
            g[u].add(v);g[v].add(u)
        q=collections.deque([(a,0)]);seen=set()
        while q:
            u,d=q.popleft()
            if u==b:return d
            if u not in seen:
                seen.add(u)
                q.extend((v,d+1) for v in g[u] if v not in seen)
        return -1
    if key=='4c':
        cap=int(parts[0]);active=set();waiting=[]
        for e in parts[1:]:
            unit=e[1:]
            if e[0]=='+' and unit not in active and unit not in waiting:
                waiting.append(unit)
            if e[0]=='-':active.discard(unit)
            if len(active)<cap and waiting:active.add(waiting.pop(0))
        return f'{len(active)}/{len(waiting)}'
    if key=='5':return int(line).bit_count() if line.isdecimal() and int(line)<256 else 'INVALID'
    if key=='6':return {2:'OK',5:'RETRY'}.get(int(line)//100,'STOP')
    if key=='7':return parts[0].split(',').count(parts[-1])
    if key=='8':return vals.count('open')
    if key=='9':return f'{len(set(vals))}/{len(vals)-len(set(vals))}'
    if key=='10':return 'SHIP' if int(vals[0])==int(vals[1])>0 else 'HOLD'
    if key=='11':
        try:return arithmetic(ast.parse(line,mode='eval').body)
        except (SyntaxError,ValueError,KeyError):return 'ERROR'
    if key=='11c':
        s=set()
        for item in parts:
            act,i=item.split(':')
            (s.add if act=='OPEN' else s.discard)(i)
        return len(s)
    if key=='12':return 'ALLOW' if parts[1] in {'viewer':['read'],'editor':['read','write']}.get(parts[0],[]) else 'DENY'
    if key=='13':return max(0,int(parts[0])-int(parts[1]))
    if key=='14':return 'COMMIT' if int(parts[1])>int(parts[0])//2 else 'WAIT'
    if key=='15':return list(dict(v.split(':') for v in parts[:-1]).values()).count(parts[-1])
    if key=='16':return f'{float(parts[0])*.5**int(parts[1]):.2f}'
    if key=='17':
        tp,fp,fn=map(int,parts)
        return '/'.join(str(round(100*tp/max(1,tp+n))) for n in (fp,fn))
    if key=='18':return (int(parts[0])+1)*int(parts[1])
    if key=='19':return 'BLOCK' if parts[0]!='lookup' else 'ANSWER' if int(parts[1])>0 else 'ABSTAIN'
    if key=='20':return 'MERGE' if all(int(d)==1 for d in line) else 'HOLD'
    if key=='20c':
        a,e,r=map(int,parts)
        return 'DENY' if not a else 'DEFER' if r<2 else 'ABSTAIN' if not e else 'SERVE'
    if key=='21':return f'{statistics.mean(int(x)-int(y) for x,y in (i.split(":") for i in vals)):.2f}'
    if key=='22':
        from sklearn.datasets import load_iris
        from sklearn.model_selection import cross_val_score
        from sklearn.svm import SVC
        data=load_iris()
        a,b=(data.data[data.target==list(data.target_names).index(label)].mean(axis=0) for label in ['setosa','versicolor'])
        if line=='accuracy':
            results=cross_val_score(SVC(kernel='linear',C=1,random_state=42),data.data,data.target,cv=5)
            assert [round(r*30) for r in results]==[29,30,29,29,30]
            return f'{results.mean():.3f}'
        return ' '.join(f'{x:.3f}' for x in {'setosa':a,'versicolor':b,'delta':b-a}[line])
    if key=='23':return len(set(parts[0].split(','))-set(parts[1].split(',')))
    if key=='24':return 'READY' if {'owner','evidence','problem'}<=set(parts) else 'DRAFT'
    if key=='24c':return next((name for name,v in zip(['REPRO','SAFETY','TESTS','REVIEW'],parts) if v!='1'),'READY')
    raise ValueError(key)
if __name__=='__main__':
    count=0
    for subject in json.load(sys.stdin):
        for kind in ['project','capstone']:
            if kind not in subject:continue
            key=str(subject['id'])+('c' if kind=='capstone' else '')
            for line,expected in subject[kind]['cases']:
                got=str(answer(key,line))
                assert got==expected, (key,line,got,expected)
                count+=1
    print(count,'project CLI cases independently computed')
