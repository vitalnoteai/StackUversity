"""Validate trusted authors' examples locally and export learner-safe curriculum data.
Never execute submissions, learner drafts or user progress in this build script."""
import json, pathlib,sys,io,contextlib, math, re, os
base=pathlib.Path(__file__).parent
subject_ids = [s['id'] for s in json.loads((base/'catalog.json').read_text())['subjects']]
sys.path.insert(0,str(base.parent/"public"/"ontology.zip"))
def same(a,b):
    if isinstance(a,bool) or isinstance(b,bool):return a is b
    if isinstance(a,(int,float)) and isinstance(b,(int,float)):return math.isclose(a,b,rel_tol=1e-9,abs_tol=1e-9)
    if isinstance(a,list) and isinstance(b,list):return len(a)==len(b) and all(same(x,y) for x,y in zip(a,b))
    if isinstance(a,dict) and isinstance(b,dict):return a.keys()==b.keys() and all(same(a[k],b[k]) for k in a)
    return type(a) is type(b) and a==b
def call(f,x):
    loc={}
    with contextlib.redirect_stdout(io.StringIO()):
        exec(f,loc)
        out=loc['solve'](json.loads(json.dumps(x)))
    return json.loads(json.dumps(out,allow_nan=False))
def check(a):
    title=a['title']
    assert a['s'] in subject_ids and re.fullmatch('[a-z0-9-]+',a['key']) and len(a['key'])<46,title
    assert len(a['why'])>120 and len(a['er'])>25 and len(a['steps'])>=2 and len(a['field'])>=3 and a['hint'] and a['trap'] and len(a['task'])>30,title
    assert len(a['refs']) and all(r.startswith('https://') for r in a['refs']),title
    with contextlib.redirect_stdout(io.StringIO()) as f: exec(a['demo'],{})
    demo=f.getvalue().strip()
    assert demo and len(demo.splitlines())==1 and len(demo)<=150,(title,demo)
    assert len(a['tests'])>=6 and len(set(json.dumps(k,sort_keys=True) for k,v in a['tests']))==len(a['tests']),title
    wrong=[]
    for i,(x,y) in enumerate(a['tests']):
        g=call(a['good'],x)
        assert same(g,y),(title,x,g,y)
        b=call(a['bad'],x)
        if not same(b,y):wrong.append(i)
    assert 2<=len(wrong)<=len(a['tests'])-2 and 1 in wrong and 0 not in wrong,(title,wrong)
    assert len(set(json.dumps(y,sort_keys=True) for x,y in a['tests']))>=2,title
    return {**{k:v for k,v in a.items() if k!='good'},'out':demo,'wrong':wrong}
def main():
    data=[]
    for file in sorted((base/'banks').glob('*.json')):data.extend(json.loads(file.read_text()))
    data.sort(key=lambda x:x['s'])
    keys=set();result=[]; n=0
    for a in data:
        assert (a['s'],a['key']) not in keys,a['key']
        keys.add((a['s'],a['key']))
        if n!=a['s']:n=a['s'];print('Checking subject',n)
        try:result.append(check(a))
        except Exception as e:print(a['s'],a['key'],str(e));raise
    if '--draft' not in sys.argv:
        for i in subject_ids:assert sum(x['s']==i for x in data)>=5,i
    (base/'studio.json').write_text(json.dumps(result,separators=(',',':'),ensure_ascii=False)+'\n')
    print(len(data),'workshops.',sum(len(x['tests']) for x in data),'distinct input cases. Good, faulty and demo code tested.')
if __name__=='__main__':main()
