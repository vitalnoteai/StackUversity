"""Build short, executable applied lessons. Only execute trusted author fixtures."""
import ast, sys, pathlib, json, subprocess, sqlite3, io, contextlib, copy, math, itertools
here=pathlib.Path(__file__).resolve().parent
refs=json.loads((here/"studio-refs.json").read_text())
refs.update({
 "bookse":"https://www.computer.org/education/bodies-of-knowledge/software-engineering",
 "dataclass":"https://docs.python.org/3/library/dataclasses.html",
 "descriptor":"https://docs.python.org/3/howto/descriptor.html","enums":"https://docs.python.org/3/library/enum.html","ctx":"https://docs.python.org/3/library/contextlib.html",
 "pkg":"https://docs.github.com/en/code-security/concepts/supply-chain-security/dependency-review","actioncache":"https://docs.github.com/en/actions/concepts/workflows-and-actions/dependency-caching",
 "db":"https://www.sqlite.org/lang_select.html","win":"https://www.sqlite.org/windowfunctions.html","agg":"https://www.sqlite.org/lang_aggfunc.html","with":"https://sqlite.org/lang_with.html",
 "jsmap":"https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map",
 "jsset":"https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set","option":"https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining",
 "reduce":"https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce","jssort":"https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort","settled":"https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled",
 "rmf":"https://airc.nist.gov/airmf-resources/airmf/5-sec-core/","ethics":"https://www.acm.org/code-of-ethics","post":"https://sre.google/workbook/postmortem-analysis/",
 "vectors":"https://numpy.org/doc/stable/reference/routines.linalg.html","svd":"https://numpy.org/doc/stable/reference/generated/numpy.linalg.svd.html",
 "weights":"https://www.pywhy.org/dowhy/v0.14/user_guide/causal_tasks/estimating_causal_effects/index.html",
 "meta":"https://www.statsmodels.org/dev/examples/notebooks/generated/metaanalysis1.html",
 "robot":"https://modernrobotics.northwestern.edu/nu-gm-book-resource/13-3-1-modeling-of-nonholonomic-wheeled-mobile-robots/",
 "robotctrl":"https://modernrobotics.northwestern.edu/nu-gm-book-resource/13-3-4-feedback-control-for-nonholonomic-mobile-robots/",
 "calibrate":"https://scikit-learn.org/stable/modules/calibration.html",
 "defend":"https://www.cs.stanford.edu/phd-program-requirements-university-oral-examination",
 "propose":"https://www.cs.stanford.edu/phd-program-requirements-thesis-proposal"
})
def jsrun(src,vs=None):
    driver=src if vs is None else src+'\nPromise.all('+json.dumps(vs)+'.map(x=>solve(x))).then(x=>console.log(JSON.stringify(x)))'
    text=subprocess.check_output(['node','-e',driver],text=True,timeout=10).strip()
    return text if vs is None else json.loads(text)
def runSQL(src,x):
    db=sqlite3.connect(':memory:')
    try:
        db.executescript(schema)
        for table,rows in x.items():
            for row in rows:db.execute("insert into "+table+" values ("+",".join('?'*len(row))+")",row)
        return [list(a) for a in db.execute(src)]
    finally:db.close()
def runPy(src,x):
    d={}
    exec(src,d)
    return d['solve'](copy.deepcopy(x))
def same(a,b):
    if isinstance(a,list) and isinstance(b,list):return len(a)==len(b) and all(same(x,y) for x,y in zip(a,b))
    return json.dumps(a,sort_keys=True)==json.dumps(b,sort_keys=True) or (type(a) in [float,int] and type(b) in [float,int] and math.isclose(a,b))
def portable(v):return json.loads(json.dumps(v,allow_nan=False))
def section(i,slug,engine,kit,ddl=""):
    global s,track,lang,tools,schema
    s,track,lang,tools,schema=i,slug,engine,kit.split('|'),ddl
items=[]
sol={}
def case(key,title,why,er,demo,task,hint,links,vs,good,bad):
    key=track+'-'+key
    assert key not in sol
    inputs=portable(vs)
    assert len(inputs)>=7 and len(set(json.dumps(v) for v in inputs))==len(vs),key
    assert len(why)>134 and len(er)>33 and len(hint)>24,key
    if lang=='SQL':
        out=json.dumps(runSQL(demo,{}))
        solve=lambda code:[runSQL(code,v) for v in inputs]
    elif lang=='JavaScript':
        out=jsrun(demo)
        solve=lambda code:jsrun(code,inputs)
    else:
        with contextlib.redirect_stdout(io.StringIO()) as buf:exec(demo,{})
        out=buf.getvalue().strip()
        solve=lambda code:[runPy(code,v) for v in inputs]
    a,b=portable(solve(good)),portable(solve(bad))
    fail=[i for i,(x,y) in enumerate(zip(a,b)) if not same(x,y)]
    assert 2<=len(fail)<=len(vs)-2 and min(fail)<len(vs)-2,(key,fail,a,b)
    assert len(set(map(str,a)))>=2 and out and len(out)<150,key
    sol[key]=good
    items.append(dict(s=s,track=track,lang=lang,key=key,title=title,tools=tools,why=why,er=er,demo=demo,out=out,task=task,hint=hint,refs=[refs.get(k,k) for k in links.split()],tests=list(zip(inputs,a)),bad=bad,wrong=fail,schema=schema))
    assert all(u.startswith('https://') for u in items[-1]['refs']),links
def f(body):return 'def solve(x):\n    '+body.replace('\n','\n    ')
def js(body):return 'function solve(x) {\n  '+body.replace('\n','\n  ')+'\n}'
def finish():
    if "--keys" in sys.argv:
        print(json.dumps(sol));return
    (here/'applied.json').write_text(json.dumps(items,ensure_ascii=False,separators=(',',':'))+'\n')
    print(len(items),'applied challenges',sum(len(q['tests']) for q in items),'checked examples')

section(1,'protocols','Python','Python|VS Code')
sequences=[[],[0],[1],[0,1],[4,0,5],[3,1,3],[-7,0,0,9],[2,2,0],[-2,0,4]]
case('closure','Capture the right value in a callback',
'A function can remember names from an enclosing function. This combination of code and its environment is a closure. A loop usually rebinds the same name on each pass. A callback that looks up that name later sees its latest value. A default parameter, by contrast, evaluates when the function is defined. Use a factory or an explicit parameter when callbacks need separate state.',
'Each room needs its own callback number. If every handoff points to the last line on one whiteboard, the earlier rooms all call the wrong desk.',
'callbacks = [lambda n=n: n+1 for n in [4,7]]\nprint(callbacks[0]())',
'Given integer increments x, build one callback per increment. After the loop, call each callback with 10. Return the resulting list in original order. Practice creating a separate binding for each callback.',
'When is the loop variable read? Compare the first and last callbacks after the loop exits.','control funcs',sequences,
f('jobs = [lambda v,n=n:v+n for n in x]\nreturn [job(10) for job in jobs]'),f('jobs = [lambda v:v+n for n in x]\nreturn [job(10) for job in jobs]'))
case('iter','Consume a stream only as far as needed',
'An iterator keeps a current position. Each call to next consumes one item and a second loop continues from that position. A default argument to next supplies a value on exhaustion. This makes it possible to inspect the first item, process the remaining stream once and avoid copying an entire file. Zero can be valid data, so test for exhaustion separately.',
'Taking the first ticket at the desk removes it from the waiting pile. Starting the count over from yesterday’s printout counts the ticket twice.',
'rows = iter([9, 4, 8])\nhead = next(rows)\nprint(sum(rows))',
'For a list of integers x, return [first item or None, sum of all remaining items]. Use one iterator. An empty sum is zero.',
'Which object retains the consumed position? Try a list with one nonzero element.','builtins iter',sequences,
f('it=iter(x)\nreturn [next(it,None),sum(it)]'),f('return [next(iter(x),None),sum(x)]'))
case('values','Give records explicit identity',
'A data class generates comparison methods from annotated fields. With frozen records, comparing by value is often convenient for deduplication. A changing timestamp or a local note can accidentally become part of identity. Decide which fields define the entity before using objects as dictionary keys. Immutable fields also need hashable values when used in a set.',
'Two equipment scans with the same serial number may belong to different sites. A handwritten note changes between scans without changing the device.',
'from dataclasses import dataclass\n@dataclass(frozen=True)\nclass Tag:\n    site:str\n    number:int\nprint(Tag("A",2) == Tag("B",2))',
'Rows in x are [site string, integer number, note string]. Count distinct devices using site and number together. Ignore note edits. Use a small data class or immutable tuple to represent identity.',
'Which fields stay fixed when someone corrects a note? Would the number alone be unique between sites?','dataclass classes',[[['AB'[i%2],v,str(i)] for i,v in enumerate(a)] for a in sequences]+[[['A',1,'n'],['B',1,'n']],[['A',1,'a'],['B',1,'b'],['A',1,'c']]],
f('return len({(site,num) for site,num,note in x})'),f('return len({num for site,num,note in x})'))
case('cleanup','Guarantee cleanup on a failed handoff',
'Acquiring a resource and releasing it belong together. Python executes the finally suite when a try block exits by success, exception or an early return. A context manager packages the same lifetime around a with block. Track release separately from whether the operation succeeded. Swallowing an unexpected exception can hide a failed write.',
'An equipment checkout ends with the return logged even when a planned transfer gets canceled. The log should preserve that the transfer never happened.',
'trace = []\ntry:\n    trace.append("start")\nfinally:\n    trace.append("release")\nprint(len(trace))',
'Process integer jobs in order. Acquire once per attempted job. A negative value raises ValueError and stops further processing. Count every release, including the failed job. Return [successful jobs, releases]. Use try and finally to model the cleanup.',
'Does cleanup still run if processing exits early? What happens when the first job fails?','errors ctx',sequences+[[2,-1,4],[-1,-4]],
f('n=r=0\nfor v in x:\n    try:\n        if v<0: raise ValueError()\n        n+=1\n    except ValueError: break\n    finally:r+=1\nreturn [n,r]'),f('n=0\nfor v in x:\n    if v<0:break\n    n+=1\nreturn [n,n]'))
section(2,'builds','Python','Git|GitHub Actions|Python')
changes=[[],[['api','2','2']],[['db','1','2']],[['api','2',None]],[['cli',None,'1']],[['q','1','1'],['a','2','3']],[['q',None,'1'],['a','4',None]],[['p','2','1'],['x','2','2']]]
case('review','Review the dependency graph before merging',
'A package manifest describes intent. A lockfile records the concrete versions selected by the resolver, including transitive packages pulled in by other dependencies. Reviewing only direct version changes can miss a new library or a removed dependency. Work from the resolved difference and inspect each change before deciding what to install.',
'A supply order can change the contents of a kit even when the name on the outer box stays the same. Compare the two packing lists.',
'old = {"ui":"1"}\nnew = {"ui":"1","helper":"2"}\nprint(sorted(set(new)-set(old)))',
'x contains unique package rows [name, old, new] with versions as strings and None for absence. Return all changed names alphabetically, including newly added and removed packages.',
'Which values stand for absence? What should happen when one side is absent?','pkg gitdiff',changes,
f('return sorted(k for k,a,b in x if a!=b)'),f('return sorted(k for k,a,b in x if a and b and a!=b)'))
case('cache','Separate compatible build caches',
'A cache saves work by reusing prior output. Reuse is safe only when the inputs that affect the output are equivalent. A native package can depend on the operating system, processor, runtime and lockfile. A cache hit by itself says nothing about compatibility. Pick an explicit key and define when a clean rebuild is required.',
'Two equipment drawers can share a label while holding different connector sizes. Compare the equipment requirements before treating them as interchangeable.',
'keys = [("linux",3),("mac",3),("linux",3)]\nprint(len(set(keys)))',
'Each build in x is [operating system, processor, runtime, lock revision] as four strings. Count distinct cache keys when every component must match.',
'Hold the lock revision constant and change only the processor. Is the cached binary portable?','actioncache cicd',[[['linux' if i%2 else 'win',str(i%3),'3',str(n)] for i,n in enumerate(a)] for a in sequences]+[[['w','a','3','x'],['w','b','3','x']],[['w','a','3','x'],['w','a','4','x']]],
f('return len({tuple(row) for row in x})'),f('return len({row[-1] for row in x})'))
case('pipeline','Preserve failure evidence across a pipeline',
'A build can finish several steps even after an earlier check has failed. A shell pipeline often reports the last command’s status by default. This loses evidence when a formatter or log writer succeeds after the real test fails. Make the meaning of success explicit, collect statuses before other commands replace them, and report the step that controls the outcome.',
'A chart can print successfully even when a source system failed to send one report. A successful print tells you about the printer alone.',
'codes=[0,4,0]\nprint(all(c==0 for c in codes))',
'Given the status codes in x, return the rightmost nonzero code, or 0 if no command failed. This is a model of the status rule with Bash pipefail enabled.',
'Which end determines the final failed step? Check a pipeline with two failures followed by success.','pipeio shell',[[0],[1],[1,0],[0,3],[1,2,0],[2,0,4],[2,0,0],[0,0,0]],
f('return next((v for v in reversed(x) if v),0)'),f('return x[-1]'))

refs.update({
 'rt':'https://github.com/zephyrproject-rtos/zephyr/blob/main/doc/kernel/services/scheduling/index.rst',
 'timer':'https://github.com/zephyrproject-rtos/zephyr/blob/main/doc/kernel/services/timing/timers.rst',
 'workq':'https://github.com/zephyrproject-rtos/zephyr/blob/main/doc/kernel/services/threads/workqueue.rst',
 'eng':'https://abseil.io/resources/swe-book/html/ch01.html',
 'rule':'https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets',
 'cond':'https://numpy.org/doc/stable/reference/generated/numpy.linalg.cond.html',
 'feedback':'https://ocw.mit.edu/courses/2-14-analysis-and-design-of-feedback-control-systems-spring-2014/',
 'registry':'https://mlflow.org/docs/latest/ml/model-registry/workflow',
 'mlrun':'https://mlflow.org/docs/latest/tracking/',
 'sem':'https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.sem.html',
 'pool':'https://www.statsmodels.org/stable/generated/statsmodels.stats.meta_analysis.combine_effects.html'
})
section(5,'embedded','Python','Python|Zephyr RTOS')
case('ticks','Read a wrapping hardware timer',
'A tiny counter increases on each clock tick until the next tick rolls it back to zero. For an eight-bit timer the cycle has 256 distinct states. If you know the duration is shorter than one full cycle, counting forward around the boundary recovers elapsed ticks. Without that bound, a start and end reading cannot tell you how many laps occurred.',
'A clock reading of 00:02 can follow 23:58 by four minutes. You need to know whether an additional day passed before you trust that difference.',
'print((2-14) % 16)',
'x contains [start,end], readings in 0 through 255 from an eight-bit counter. Less than a full cycle elapsed. Return the elapsed ticks. Equal readings mean zero.',
'Walk one tick forward from 255. Where do you land?','timer binary',[[0,0],[1,4],[255,0],[250,4],[0,255],[80,80],[90,8],[99,123]],
f('return (x[1]-x[0])%256'),f('return abs(x[1]-x[0])'))
case('deadline','Distinguish release from completion',
'A periodic task becomes eligible each time its timer expires. The scheduler may still be running other work. Latency from release includes the wait before execution, so measuring the code alone can make a failing system look fast. Compare completion against each job’s actual deadline. An average cannot tell you whether every deadline held.',
'An equipment pickup waits at the desk before anyone starts walking. The requester experiences both the wait and the walk.',
'released,started,work = 4,9,3\nprint(started+work-released)',
'Each row in x is [release time, starting time, run duration, allowed latency] in integer ticks. Start is at or after release. Return the indexes of jobs that finish strictly late.',
'Which timestamp starts the clock for the person waiting?','timer rt', [[],[[1,2,1,3]],[[0,4,2,3]],[[2,3,3,4]],[[0,2,3,1]],[[4,7,0,1],[0,0,3,4]],[[1,1,1,1],[1,2,1,1]],[[9,9,0,0]]],
f('return [i for i,(r,t,d,b) in enumerate(x) if t+d>r+b]'),f('return [i for i,(r,t,d,b) in enumerate(x) if d>b]'))
case('interrupt','Bound a deferred work queue',
'An interrupt handler can record a small event and leave expensive processing to a worker. A bounded buffer absorbs short bursts. If producers consistently outpace the worker, events eventually overflow. Specify whether the newest or oldest event is discarded, and instrument the loss. A count of processed items alone hides the dropped ones.',
'A runner can collect one stack per circuit. A full inbox means some new requests never entered the stack, even when the next circuit empties it.',
'capacity,queued,new = 4,3,2\nprint(max(0,queued+new-capacity))',
'x is a sequence of nonnegative burst sizes. The buffer starts empty and holds three events. Each tick accepts the burst, drops overflow, then drains one event if any. Return [total dropped, left queued].',
'The consumer runs after the burst. Can that free space rescue an event already discarded?','workq rt', [[],[1],[3],[4],[3,2],[2,2,2],[8,0,1],[1,0,4,1]],
f('d=q=0\nfor n in x:\n    d+=max(0,q+n-3)\n    q=max(0,min(3,q+n)-1)\nreturn [d,q]'),f('d=q=0\nfor n in x:\n    q=max(0,q+n-1)\n    d+=max(0,q-3)\n    q=min(3,q)\nreturn [d,q]'))
section(7,'sql-lab','SQL','SQLite|SQL','CREATE TABLE rooms(id INTEGER PRIMARY KEY, zone TEXT);\nCREATE TABLE jobs(id INTEGER PRIMARY KEY, room INTEGER, status TEXT, minutes INTEGER);')
data=[
 ([(1,'A'),(2,'B'),(3,'B')],[(1,1,'open',5),(2,1,'closed',4),(3,2,'open',7)]),
 ([(3,'A'),(2,'B')],[]),
 ([(4,'Q')],[(3,None,'open',8)]),
 ([(2,'L'),(9,'L')],[(3,None,'open',2),(1,9,'closed',2)]),
 ([(1,'A'),(2,'A')],[(1,1,'open',None),(2,2,'closed',9),(3,None,'open',10),(4,1,'open',8)]),
 ([(1,'C'),(2,'C'),(4,'D')],[(4,2,'open',10),(7,2,'open',0),(6,2,'open',10),(2,1,'closed',5),(8,1,'open',None)]),
 ([(2,'D')],[(1,2,'open',0)]),
 ([],[(1,None,'closed',5)]),
 ([(1,'X'),(2,'Y')],[(10,2,'open',8),(2,1,'open',9),(3,2,'open',8),(1,1,'open',16),(5,2,'open',7)]),
 ([(8,'Z'),(3,'B'),(4,'A')],[(12,3,'closed',None),(7,4,'open',5),(2,3,'open',None),(6,4,'open',6)]),
 ([(9,'X'),(4,'Q')],[(1,9,'closed',22),(5,9,'closed',4),(2,9,'open',3)]),
 ([(2,'V'),(4,'V')],[(1,4,'open',1),(2,4,'closed',12),(3,2,'closed',2),(4,2,'open',3)])]
db=[dict(rooms=r,jobs=j) for r,j in data]
def query(k,t,w,er,d,task,hint,ref,good,bad):case(k,t,w,er,d,task,hint,ref,db,good,bad)
query('filter','Define a precise work queue',
'A SELECT statement produces a table. Its selected columns determine what each row contains. FROM names the source and WHERE keeps rows where a condition is true. Unknown durations do not satisfy a numeric comparison. Use ORDER BY for deterministic output and specify a second key whenever equal values could arrive in either order.',
'The dispatch board shows only open requests that have waited long enough. Two with the same elapsed time still need a consistent order.',
'WITH q(n) AS (VALUES(1),(4),(3)) SELECT n FROM q WHERE n>1 ORDER BY n DESC',
'Return job id and minutes for open jobs with at least five minutes, longest first. Break ties by ascending job id.','Check a duration exactly equal to the threshold and a long closed job.','db',
"SELECT id,minutes FROM jobs WHERE status='open' AND minutes>=5 ORDER BY minutes DESC,id",
"SELECT id,minutes FROM jobs WHERE minutes>5 ORDER BY minutes DESC,id")
query('group','Keep the correct group denominator',
'GROUP BY creates buckets of rows. COUNT(*) includes rows with unknown durations. COUNT(minutes) counts only known values. A zero-minute job is measured and belongs in the second count. Showing both counts makes missing data visible before you use a mean or a percentile.',
'The number of recorded arrivals and the number that have a documented wait time are different denominators.',
'WITH q(v) AS (VALUES(0),(NULL),(4)) SELECT count(*),count(v) FROM q',
'Return status, total jobs, and jobs with known minutes for each status in ascending status order. Do not invent absent statuses.','Does a job with an unknown duration still belong to its status group?','db agg',
'SELECT status,count(*),count(minutes) FROM jobs GROUP BY status ORDER BY status',
'SELECT status,count(minutes),count(minutes) FROM jobs GROUP BY status ORDER BY status')
query('retain','Report rooms with zero work',
'A left join keeps every row on the left. Its ON condition controls which matches count. Moving a condition on the right table into WHERE can discard a preserved row because the right-hand fields are NULL. Count a non-null key from the matching table when the absence of rows means zero.',
'A room stays on the staffing board even when no transport is scheduled. An empty room must appear with a zero count.',
'WITH r(i) AS (VALUES(4)), q(i) AS (VALUES(3)) SELECT r.i, q.i FROM r LEFT JOIN q ON r.i=q.i',
'List every room id and its open job count in ascending room id order. Include rooms without any open jobs.','If no job matches, what value does the join supply for the job id?','db agg',
"SELECT r.id,count(j.id) FROM rooms r LEFT JOIN jobs j ON j.room=r.id AND j.status='open' GROUP BY r.id ORDER BY r.id",
"SELECT r.id,count(*) FROM rooms r LEFT JOIN jobs j ON j.room=r.id AND j.status='open' GROUP BY r.id ORDER BY r.id")
query('absence','Find a missing relationship safely',
'A correlated subquery can refer to the current row of its outer query. NOT EXISTS is true when no row meets the inner condition. By contrast a NOT IN list containing NULL may produce unknown. State the relationship directly when a missing assignment is a legitimate value.',
'A ticket that has no destination does not prove every room has a ticket. Check the ticket list one room at a time.',
'WITH q(v) AS (VALUES(2),(NULL)) SELECT NOT EXISTS(SELECT 1 FROM q WHERE v=5)',
'Return one column of room ids with no jobs of any status, sorted ascending. Ignore jobs with no room.','Match each room to its own jobs. Check whether an unassigned job changes any match.','db',
'SELECT id FROM rooms r WHERE NOT EXISTS(SELECT 1 FROM jobs j WHERE j.room=r.id) ORDER BY id',
'SELECT id FROM rooms WHERE id NOT IN(SELECT room FROM jobs) ORDER BY id')
query('rank','Choose one winner per room',
'Window functions annotate original rows without collapsing them. PARTITION BY restarts the calculation inside each room. ROW_NUMBER assigns a unique position under an explicit ordering. A query around the ranked results can keep the first row. Ties require an additional policy so different execution plans cannot legitimately choose different winners.',
'You need the latest update for each room. A single latest update for the entire floor would hide progress elsewhere.',
'WITH q(t) AS (VALUES(8),(1),(4)) SELECT t,row_number() OVER(ORDER BY t DESC) FROM q ORDER BY t',
'Return room and greatest job id for each non-null room, sorted by room. Include all statuses. Use a window or an equivalent aggregate.','Which column identifies a room, and which determines recency in this contract?','win db',
'SELECT room,max(id) FROM jobs WHERE room IS NOT NULL GROUP BY room ORDER BY room',
'SELECT room,min(id) FROM jobs WHERE room IS NOT NULL GROUP BY room ORDER BY room')
query('window','Compare a job with its predecessor',
'LAG reads an earlier row in the ordered partition. The prior row can exist even when one of its columns is NULL. This distinction matters when a change is meaningful only between adjacent observations. Filtering out missing rows before computing LAG silently joins observations across the gap.',
'A missing handoff time interrupts a sequence of durations. Comparing across that gap would describe two nonconsecutive handoffs.',
'WITH q(n) AS (VALUES(2),(5),(9)) SELECT n,n-lag(n) OVER(ORDER BY n) FROM q ORDER BY n',
'For jobs with a room, return id and minutes minus the immediately previous minutes in that room by job id. Keep first and unknown differences as NULL. Order final rows by id.','Separate the per-room order used for differences from the final display order.','win',
'SELECT id,minutes-lag(minutes) OVER(PARTITION BY room ORDER BY id) FROM jobs WHERE room IS NOT NULL ORDER BY id',
'SELECT id,minutes-lag(minutes) OVER(ORDER BY id) FROM jobs WHERE room IS NOT NULL ORDER BY id')
query('rollup','Prevent double counting after a join',
'Room attributes repeat for every matching job. Counting the repeated rows can inflate a zone’s inventory even when the total job count looks correct. Decide the grain of each measure first. A common table expression can summarize jobs to one row per room before joining to the room table.',
'The number of requests on a floor is different from the number of rooms generating them. Three requests from one room do not create three rooms.',
'WITH q(r) AS (VALUES(2),(2),(4)) SELECT count(*),count(DISTINCT r) FROM q',
'For each zone return zone, number of distinct rooms and total assigned jobs of any status. Include empty rooms. Sort by zone.','Check the room count after the very same room receives another job.','with agg',
'SELECT r.zone,count(DISTINCT r.id),count(j.id) FROM rooms r LEFT JOIN jobs j ON j.room=r.id GROUP BY r.zone ORDER BY r.zone',
'SELECT r.zone,count(r.id),count(j.id) FROM rooms r LEFT JOIN jobs j ON j.room=r.id GROUP BY r.zone ORDER BY r.zone')


section(8,'webjs','JavaScript','Browser JavaScript|DevTools')
case('dedupe','Keep the first appearance of every item',
'A Set stores one copy of each distinct primitive value. JavaScript iterates through it in insertion order. If a user taps a filter twice, turning the selected IDs into a set removes repeats while retaining the original order. Two separate objects with the same fields still have distinct identities. Use the ID rather than the whole object when the ID defines equality.',
'Two calls for the same transport ticket should leave one ticket at its original position in the worklist.',
'const ids = new Set([7,3,7]); console.log([...ids].join(","))',
'Given x, an array of integer IDs, return each ID once in the order of first appearance. Preserve zero and negative IDs. Return an array.',
'Which operation might reorder IDs after a second copy has been removed?','jsset',sequences,
js('return [...new Set(x)]'),js('return [...new Set(x)].sort((a,b)=>a-b)'))
counts=[[9,2,9,2],[1],[2,1],[9,2,2,9,9],[],[5,5,7],[0,0,2],[8,3,2,8],[8,3,3,3]]
case('count','Group events without shadowing an earlier key',
'A Map pairs each key with a value. Setting an existing key changes its value without moving it. To count events, read the count, substitute zero only when the key is absent, then write one more. Spreading a map produces entries in first-key order, which makes the display stable during updates.',
'A new request for the same bay increments the number beside its name on a board. It does not transfer the bay to the end of the hallway.',
'const m=new Map(); m.set(8,1); m.set(8,m.get(8)+1); console.log(m.get(8))',
'Return an array of [ID, count] pairs in first appearance order for integer IDs x. Empty input gives an empty array.',
'Trace the stored count just before and just after a second event for one ID.','jsmap',counts,
js('const m=new Map(); for(const k of x) m.set(k,(m.get(k)??0)+1); return [...m]'),js('return [...new Set(x)].map(k=>[k,1])'))
case('fallback','Distinguish missing readings from a measured zero',
'Optional chaining stops property access at null or undefined and produces undefined. A nullish fallback with ?? then substitutes a value for those two states alone. A truthiness check uses a wider category that includes zero, false and empty strings. The chosen operator changes which information survives on screen.',
'A board can show zero arrivals. A disconnected board cannot tell you whether anyone arrived.',
'const event={detail:{count:0}}; console.log(event?.detail?.count ?? "missing")',
'Read x.detail.count. Return "missing" if x, detail or count is null or absent. Preserve all other count values including 0, false and empty text.',
'Which of the values JavaScript treats as false are real entries here?','option',
[None,{},{"detail":None},{"detail":{}},{"detail":{"count":0}},{"detail":{"count":False}},{"detail":{"count":""}},{"detail":{"count":11}},{"detail":{"count":None}}],
js('return x?.detail?.count ?? "missing"'),js('return x?.detail?.count || "missing"'))
case('order','Sort numbers without rewriting view state',
'The default array sort compares string representations. That places 12 before 4. A numeric comparator should return a negative value when its first operand belongs first. sort also mutates the array it receives. Copy before sorting when the original order matters to a history or undo view.',
'You can rank rooms by elapsed time while keeping the original arrival sequence available for a later handoff.',
'const a=[11,3]; console.log([...a].sort((a,b)=>a-b).join(","))',
'For an array of integers x, return the pair [ascending numeric order, original order]. Preserve duplicates.',
'Where is the original array after sorting, and what type does a default sort compare?','jssort',
[[],[9],[2,11],[23,7,0],[2,2,1],[15,3,14,2],[-1,-2,4],[3,4,5]],
js('return [[...x].sort((a,b)=>a-b),x]'),js('return [[...x].sort(),x]'))
case('state','Reconstruct state from a sequence of actions',
'A reducer is a function that takes the current state and one event and returns the next state. Starting from an explicit initial value also defines what an empty event history means. Apply the rules at every transition. An ignored attempt to remove a nonexistent item cannot cancel an item added later.',
'If the last cart is already gone, a second remove request leaves the bay empty. A subsequent return adds a real cart.',
'console.log([-3,2].reduce((n,delta)=>Math.max(0,n+delta),0))',
'Start at 0. For each signed action in array x add the change and clamp the new count to a minimum of 0 immediately. Return the final count.',
'When exactly does the floor of zero apply? Run through [-1, 5] on paper.','reduce',sequences+[[-4,3],[3,-6,1]],
js('return x.reduce((s,n)=>Math.max(0,s+n),0)'),js('return Math.max(0,x.reduce((s,n)=>s+n,0))'))
section(9,'servicejs','JavaScript','Node.js|Browser JavaScript')
case('async','Retain successes when one dependency rejects',
'A promise represents an eventual result. Awaiting Promise.allSettled gives one entry per independent request in the original input order. A fulfilled entry has a value and a rejected one has a reason. Returning a partial answer makes sense only if callers can identify gaps. A required dependency may need to stop the whole operation instead.',
'During shift report, two units have sent counts and one has not. Preserve the reporting units and label the missing response rather than counting it as zero.',
'Promise.allSettled([Promise.resolve("ok"),Promise.reject("busy")]).then(r=>console.log(r.map(a=>a.status).join(",")))',
'Use async function solve(x). Model nonnegative integers as resolved promises and negatives as rejected ones. Return an array of values in original order with null at each rejection.',
'Does a failure remove a position that the caller is waiting to reconcile?','settled',sequences+[[-1],[4,-3,7]],
'async '+js('const jobs=x.map(n=>n<0?Promise.reject(n):Promise.resolve(n)); const rows=await Promise.allSettled(jobs); return rows.map(r=>r.status==="fulfilled"?r.value:null)'),js('return x.filter(n=>n>=0)'))
case('latest','Apply only the newest event per key',
'Delivery order and creation order are separate. A key names the record and a revision number names a state of that record. Compare incoming and saved revisions before replacing a row. Treat equal revisions consistently. A Map lets the service keep one candidate per key while scanning the stream once.',
'A delayed census update from earlier in the shift should not replace the latest room count just because it arrived later.',
'const m=new Map([["A",7]]); if(3>m.get("A"))m.set("A",3); console.log(m.get("A"))',
'Each event is [key, revision, value]. Return the values for the highest revision per key in first-key order. Keep the earlier event when revisions tie.',
'Can a lower revision arrive later? What should an equal revision do?','jsmap',
[[],[["a",1,3]],[["a",4,3],["a",3,1]],[["z",1,3],["b",4,2]],[["b",2,1],["b",2,3]],[["x",1,1],["x",2,2]],[["h",3,4],["b",1,9],["h",2,0]],[["h",1,5],["h",1,5]]],
js('const rows=new Map();for(const [k,r,v] of x){ if(!rows.has(k)||rows.get(k)[0]<r)rows.set(k,[r,v]); } return [...rows.values()].map(a=>a[1])'),
js('const m=new Map();for(const [k,r,v] of x)m.set(k,v);return [...m.values()]'))


section(10,'economics','Python','SWEBOK|Python')
case('cost','Find the first cheaper month',
'An engineering investment often pays an initial migration cost and a recurring operating cost. Compare the cumulative costs at the same time horizon. Breaking even is a tie. Strict savings start later. A replacement whose operating cost never decreases cannot recover a positive migration cost under this model. A real decision would include downtime, staffing, risk and the value of deferred spending.',
'An automated supply cabinet can save time each shift but needs installation. Counting the saved minutes alone ignores the time spent setting it up.',
'old, new, setup = 8, 5, 9\nprint(4*old > setup+4*new)',
'Input x is [current monthly cost, new monthly cost, upfront cost], nonnegative integers. Return the first whole month with strictly lower cumulative cost under the new plan, starting from month 1. Return None if never.',
'Does your return value represent equality or savings? Test a setup cost exactly divisible by monthly savings.','bookse',
[[8,5,8],[8,5,9],[4,4,0],[2,3,4],[9,3,0],[8,1,10],[8,1,14],[3,0,1]],
f('a,b,c=x\nreturn c//(a-b)+1 if a>b else None'),f('a,b,c=x\nreturn (c+a-b-1)//(a-b) if a>b else None'))
section(12,'ethics','Python','ACM Code of Ethics|NIST AI RMF')
case('audit','Make missing evidence visible in an audit',
'An aggregate rate can hide a poor outcome for a small group. Compare each group against a declared performance threshold and report insufficient evidence separately. Otherwise an improvement in the largest group can hide a failing test in the smallest one. A threshold is a policy choice. Passing this one screen does not establish fairness, safety or compliance.',
'A shift report that merges a small satellite site into the main department can hide the satellite’s unanswered calls.',
'results = [(96,100),(2,4)]\nprint([n<10 for correct,n in results])',
'Rows in x are [correct,total] for synthetic cohorts. Return a list in order. For fewer than 10 checks use "unknown". Otherwise use "review" when accuracy is below 80% and "ok" when at least 80%.',
'Should a flawless sample of one carry the same evidence as a sample of one hundred?','ethics rmf',
[[],[[8,10]],[[7,10]],[[0,0]],[[4,5],[95,100]],[[1,1]],[[79,100],[80,100]],[[1,4],[9,10]]],
f('return ["unknown" if n<10 else "ok" if 5*k>=4*n else "review" for k,n in x]'),f('return ["ok" if 5*k>=4*n else "review" for k,n in x]'))
section(13,'operations','Python','SRE Workbook|Incident review')
case('outage','Calculate downtime from overlapping incidents',
'Intervals describe when a service was unavailable. A second alert can report the same outage from a different perspective. Sort by start time, track the furthest end seen and count only the newly covered part. Half-open intervals include the start and omit the end. This makes adjacent incidents fit together without an extra minute.',
'Two calls reporting the same elevator outage should not double the time that the elevator was unavailable to transport.',
'print(len(set(range(3,8)) | set(range(6,10))))',
'Given x, a list of [start,end] minutes with end at least start, return the total unique minutes down. Handle out-of-order, overlapping, adjacent and contained intervals.',
'When one incident ends before the current covered interval, should it move the furthest endpoint backward?','post',
[[],[[2,4]],[[2,6],[5,10]],[[3,7],[1,8]],[[0,2],[2,4]],[[4,6],[2,5],[5,9]],[[0,0]],[[0,4],[0,4]]],
f('end=total=0\nfor a,b in sorted(x):\n    total+=max(0,b-max(end,a))\n    end=max(b,end)\nreturn total'),f('return sum(b-a for a,b in x)'))
section(16,'numerics','Python','Linear algebra|NumPy')
case('projection','Project a signal onto one direction',
'The dot product measures signed agreement between coordinates. The component along a direction u has the form c times u. Requiring the remaining error to be perpendicular to u gives c equal to the dot product of x and u divided by the squared length of u. The zero vector has no direction. A negative result indicates the opposite orientation.',
'A lead captures the component of an electrical vector along its viewing direction. Reversing the axis reverses the sign of the scalar reading.',
'v,u=[3,4],[1,0]\nprint(sum(a*b for a,b in zip(v,u)))',
'Input x is [signal, direction], two equal-length lists. Return the scalar coefficient c so c times direction is the projection. Return None for a zero direction.',
'If you double the direction vector, what must happen to c for the projected vector to stay unchanged?','vectors',
[[[1,2],[1,0]],[[3,1],[2,0]],[[4,3],[0,0]],[[1,2],[2,1]],[[3,1],[0,-1]],[[-2,1],[3,0]],[[0,0],[2,2]],[[1,2,3],[1,1,1]]],
f('v,u=x\nd=sum(t*t for t in u)\nreturn sum(a*b for a,b in zip(v,u))/d if d else None'),f('v,u=x\nreturn sum(a*b for a,b in zip(v,u)) if any(u) else None'))
case('rank','Choose the smallest useful decomposition',
'A singular value decomposition separates a matrix into orthogonal directions and their strengths. Squaring a singular value gives that direction’s contribution to the squared Frobenius norm. To retain a desired share of this energy, accumulate squared values from largest to smallest. A high retained share can still omit a rare but meaningful pattern.',
'A dominant periodic waveform can carry most of the signal energy. A brief unusual deflection can contribute very little to that total.',
's=[4,3]\nprint(s[0]**2/sum(t*t for t in s))',
'Given descending nonnegative singular values x, return the minimum count that retains at least 80% of squared energy. Return 0 for a matrix with zero energy.',
'Compare a ratio of lengths to a ratio of squared lengths. Test the threshold exactly.','svd',
[[],[0],[4,2],[4,3],[8,3,1],[9,1],[2,2,2],[3,2,1],[10,4,1]],
f('full=sum(t*t for t in x)\nkept=0\nif not full:return 0\nfor i,t in enumerate(x,1):\n    kept+=t*t\n    if kept*5>=full*4:return i'),
f('full=sum(x)\nif not full:return 0\nfor i in range(1,len(x)+1):\n    if sum(x[:i])*5>=full*4:return i'))
section(17,'causal','Python','DoWhy|scikit-learn')
case('overlap','Audit overlap before causal estimation',
'A comparison adjusted for a measured factor needs observations under both alternatives for the factor values you want to study. This is the intuition behind positivity. When one group has no comparable observations, fitting a smoother can hide extrapolation. Passing an overlap screen does not establish that all common causes were measured.',
'Comparing two shift formats is difficult when all night shifts use just one format. A day-shift comparison cannot directly answer the night-shift question.',
'counts=[[4,6],[0,5]]\nprint([min(row)>0 for row in counts])',
'Given [count under A,count under B] rows, return the zero-based indices of strata that contain observations but have zero observations for one alternative. Omit empty strata.',
'Which rows describe a population we observed under exactly one alternative?','weights',
[[],[[0,0]],[[0,1]],[[3,2]],[[4,0],[0,0]],[[0,0],[0,5]],[[0,2],[7,0],[1,3]],[[1,1],[0,0]]],
f('return [i for i,(a,b) in enumerate(x) if bool(a)!=bool(b)]'),f('return [i for i,row in enumerate(x) if min(row)==0]'))
case('brier','Measure the accuracy of a probability forecast',
'A threshold converts a forecast to a decision, discarding the confidence in that decision. The binary Brier score averages the squared differences between the stated probability and the observed zero-or-one outcome. Smaller is better. The score reflects both separation and calibration. Use a reliability plot as well before attributing the change to calibration alone.',
'Two forecasters both expect a busy shift. One says 51% and the other 99%. A quiet shift should count more heavily against the second forecast.',
'print((0.75-1)**2)',
'For a list x of [probability, outcome] pairs, return the mean squared probability error or None for an empty list.',
'Do you threshold the forecast before scoring? What information would that remove?','calibrate',
[[],[[1,1]],[[0,1]],[[0.5,1]],[[0.25,0],[0.75,1]],[[0,1],[1,1]],[[0.8,0],[0.1,1]],[[1,0]]],
f('return sum((p-y)**2 for p,y in x)/len(x) if x else None'),f('return sum(abs(p-y) for p,y in x)/len(x) if x else None'))
section(18,'robotics','Python','Robotics|Kinematics')
case('wheels','Infer turn rate from two wheel speeds',
'A differential-drive robot turns because the outer wheel travels farther along its arc. During a small rotation, the difference between the two distances equals the separation of the wheels times the angle in radians. Dividing by elapsed time gives angular velocity. Equal wheel speeds imply zero rotation under the no-slip model.',
'When turning a stretcher, the outside wheel follows a longer path. A straight hallway run keeps both wheel paths the same length.',
'left,right,width=1,3,2\nprint((right-left)/width)',
'For x = [left wheel speed, right wheel speed, positive track width] in consistent distance and time units, return [forward speed, angular speed]. Use their mean for forward speed and positive rotation when the right wheel is faster.',
'What is the turn direction if you exchange the wheel speeds? Test a turn in place.','robot',
[[1,1,1],[1,2,1],[1,3,2],[-1,1,0.5],[3,0,3],[0,0,2],[3,2,2],[1,-1,1]],
f('l,r,w=x\nreturn [(l+r)/2,(r-l)/w]'),f('l,r,w=x\nreturn [(l+r)/2,r-l]'))
case('feedback','Clamp an actuator command',
'A feedback controller observes a difference between target and measured state. A proportional controller multiplies that error by a gain. The mechanism may be unable to apply a command as large as the computed value. Saturation clips the command to a physical limit. The clipped value belongs in a simulation of what the device actually does.',
'A temperature-control loop can request greater correction than a heater can deliver. A display of the requested setting alone hides the limit.',
'target,seen,gain=9,6,2\nprint(gain*(target-seen))',
'Given [target, observed, gain, nonnegative maximum magnitude], return gain times signed error clipped symmetrically to the allowed range.',
'Which bound applies to a command moving in the opposite direction?','robotctrl',
[[2,1,1,4],[0,1,1,4],[7,2,2,3],[-1,4,2,1],[4,2,1,0],[4,4,2,1],[2,6,1,2],[0,2,0.5,2]],
f('target,y,k,m=x\nreturn max(-m,min(m,(target-y)*k))'),f('target,y,k,m=x\nreturn min(m,(target-y)*k)'))

finish()
