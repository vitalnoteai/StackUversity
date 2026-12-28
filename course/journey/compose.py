"""Author dispatch contracts and test cases using reviewed, trusted worked examples only."""
from pathlib import Path
import json
root=Path(__file__).parent
answers=json.loads((root.parent/"solutions.json").read_text())
catalog=json.loads((root.parent/"catalog.json").read_text())
ends={stage["through"] for stage in catalog["stages"]}
expected=[]
for subject in catalog["subjects"]:
    s=subject["id"]
    expected.append(f"{s}-project-0")
    if s in ends:
        expected.append(f"{s}-cap-0")
assert [a["id"] for a in answers] == expected, "Regenerate project solutions for the current catalog"
links=[]
refs={}
def add(tag, needs, instructions, implementation, scaffold=""):
    solution=answers[len(links)]
    fn="def connect(state):\n"+"\n".join("    "+line for line in implementation.splitlines())+"\n"
    scope={}
    exec(solution["source"],scope)
    exec(fn,scope)
    refs[tag]=(scope,fn)
    links.append(dict(id=solution['id'],key=tag,needs=needs.split(),instructions=instructions,starter="def connect(state):\n"+"\n".join("    "+line for line in (scaffold or "return ''  # Replace with the input line for solve").splitlines())+"\n",cases=[]))
add("capacity","changes",
"Feed the shift’s signed change list into your ledger. It already arrives as comma-separated text. The connection is filled in for this first project. Your ledger result becomes the number of places available for dispatch.",
"return state['changes']","return state['changes']")
add("files","capacity",
"Choose which source files need tests. Always include ledger.py. Include queue.py when the ledger reports fewer than three places. Return the comma-separated names in that order. Your count becomes part of the release gate.",
"return 'ledger.py,queue.py' if int(state['capacity']) < 3 else 'ledger.py'","places = int(state['capacity'])\nreturn 'ledger.py'  # Include the second path on short shifts.")
add("coverage","capacity trunk local",
"The full route map needs two crews. Return the trunk map when capacity is at least two and the local map otherwise. Coverage is reported as vertices/edges.",
"return state['trunk'] if int(state['capacity']) >= 2 else state['local']","places = int(state['capacity'])\nreturn state['local']")
add("hops","coverage trunk local",
"Only the trunk map covers four vertices. Select it when the vertex count from coverage is 4, otherwise use the local map. Append a space and A:D to request a route. A disconnected destination must stay unreachable.",
"return (state['trunk'] if state['coverage'].split('/')[0]=='4' else state['local'])+' A:D'","vertices = int(state['coverage'].split('/')[0])\nreturn state['local'] + ' A:D'")
add("dispatch","capacity hops events",
"Admit arrivals only when A can reach D. Send capacity, one space and the event stream. If hops is negative, use zero capacity. Preserve the arrival order. Your simulator returns active/waiting.",
"return ('0' if int(state['hops'])<0 else state['capacity'])+' '+state['events']","places = state['capacity']\nreturn places + ' ' + state['events']")
add("signals","dispatch",
"Encode one low bit for each active assignment in the dispatch result. For three active crews the mask is binary 111, decimal 7. Return the decimal mask as text. Zero active crews gives 0.",
"return str((1 << int(state['dispatch'].split('/')[0]))-1)","active = int(state['dispatch'].split('/')[0])\nreturn str(active)  # Convert the count into a bit mask.")
add("transport","signals outage",
"Send status 503 if the event counter found no signals or outage is yes. Otherwise send 200. The resulting client decision determines which arrivals enter the warehouse.",
"return '503' if state['signals']=='0' or state['outage']=='yes' else '200'")
add("arrivals","transport visits",
"Load visits on OK. Otherwise quarantine the batch by using the sentinel Z as the only row. Append a space and A to count accepted rows for depot A.",
"return (state['visits'] if state['transport']=='OK' else 'Z')+' A'")
add("board","arrivals",
"Use one open status per accepted depot A arrival, followed by one held status for the supervisor. Send a comma-separated list without spaces. Even an empty batch has a held row.",
"return ','.join(['open']*int(state['arrivals'])+['held'])")
add("intake","board",
"The queue board reports an open count. Build one request ID per open row from the start of ABCD, then replay the first ID once. Return comma-separated IDs. If no row is open, send only H for a heartbeat.",
"n=int(state['board'])\nreturn ','.join(list('ABCD'[:n])+['A']) if n else 'H'")
add("gate","files transport intake",
"Budget one check per changed Python file and one per distinct request. The intake reply is unique/duplicates. All checks pass on OK. Otherwise exactly one fails. Return passed,total.",
"total=int(state['files'])+int(state['intake'].split('/')[0])\nreturn str(total-int(state['transport']!='OK'))+','+str(total)")
add("weight","gate board capacity",
"Gate the priority rule with the release decision. On SHIP, return a tiny language expression in the exact form open*2+capacity with both names replaced by decimal counts. Otherwise return the expression 0.",
"return state['board']+'*2+'+state['capacity'] if state['gate']=='SHIP' else '0'")
add("console","weight board intake",
"A positive priority opens one bin per visible job using A, B, C, D in that order. Append one extra OPEN:A when intake reports a duplicate. Separate commands with a single space. At zero priority send OPEN:A CLOSE:A to exercise safe cancellation.",
"if int(state['weight'])==0: return 'OPEN:A CLOSE:A'\nops=['OPEN:'+c for c in 'ABCD'[:int(state['board'])]]\nif int(state['intake'].split('/')[1]): ops.append('OPEN:A')\nreturn ' '.join(ops)")
add("access","role console",
"Request a write when the console has open bins and a read otherwise. Send the shift role, a space and the action. Unauthorized changes must stay denied.",
"return state['role']+(' write' if int(state['console']) else ' read')")
add("shortfall","access console ready",
"Set the desired replica count to at least one, otherwise the open bin count. Count ready replicas only on ALLOW. Send the target and the effective ready count separated by one space.",
"return str(max(1,int(state['console'])))+' '+(state['ready'] if state['access']=='ALLOW' else '0')")
add("commit","shortfall access",
"A three-member cluster loses one vote for each missing replica. Never go below zero votes. Denied access means zero votes. Send 3, a space, and the available votes.",
"return '3 '+str(max(0,3-int(state['shortfall'])) if state['access']=='ALLOW' else 0)")
add("devices","commit readings",
"Publish the device assignments in readings on COMMIT. Otherwise use one unconfirmed assignment A:Q. Append a space and R to count the devices whose last known assignment is R.",
"return (state['readings'] if state['commit']=='COMMIT' else 'A:Q')+' R'")
add("residual","devices iterations",
"Use eight units of initial error per device in R. Send the integer initial error, one space and the shift’s iterations. This is a synthetic cost model for the optimization exercise.",
"return str(8*int(state['devices']))+' '+state['iterations']")
add("quality","residual devices calibrated stressed",
"Select the stored confusion counts from calibrated if there is at least one device and the remaining error is at most 4. Otherwise use stressed. Both contain true positives, false positives and false negatives. The benchmark returns integer precision/recall percentages.",
"return state['calibrated'] if int(state['devices']) and float(state['residual'])<=4 else state['stressed']")
add("parameters","quality",
"Use the screened recall percentage, the second number in precision/recall. For this experiment, below 70 selects a wider 8-input candidate. Otherwise use 4 inputs. Return widths for one output, such as 4 1. This selects candidates for testing and makes no claim about which is better.",
"return '8 1' if int(state['quality'].split('/')[1])<70 else '4 1'")
add("assistant","parameters budget devices access",
"Build a read-only lookup request. Use the device count as evidence only when access is ALLOW and the candidate’s parameter count fits the budget. Otherwise use zero evidence. Send lookup, a space and the count.",
"return 'lookup '+(state['devices'] if state['access']=='ALLOW' and int(state['parameters'])<=int(state['budget']) else '0')")
add("merge","gate assistant reviewed revision",
"Construct the three binary merge checks in order. Tests require SHIP. Review requires both a recorded review flag of 1 and a supported ANSWER. The last bit is the supplied revision flag. Concatenate the digits.",
"return str(int(state['gate']=='SHIP'))+str(int(state['reviewed']=='1' and state['assistant']=='ANSWER'))+state['revision']")
add("evidence","access assistant devices commit merge",
"Send three integers separated by spaces. Authorization is 1 only for ALLOW. Use the device count only for ANSWER, otherwise zero. Use 3 live replicas when the cluster reports COMMIT and the change reports MERGE, otherwise 1.",
"return ' '.join([str(int(state['access']=='ALLOW')),state['devices'] if state['assistant']=='ANSWER' else '0','3' if state['commit']=='COMMIT' and state['merge']=='MERGE' else '1'])")
add("gain","evidence candidate control",
"Run the paired experiment only on the served path. On SERVE return candidate, the matched baseline:proposal pairs. Otherwise return control, the no-change pairs. This separates a routing check from a claim about a model.",
"return state['candidate'] if state['evidence']=='SERVE' else state['control']")
add("replica","gain",
"Use the independent reproduction project as a calibration check. A positive gain requests the pooled accuracy with accuracy. Otherwise request the contrast of species means with delta. These historical results check your calculations and do not validate Harbor.",
"return 'accuracy' if float(state['gain'])>0 else 'delta'")
add("missing","replica gain verified",
"Audit evidence IDs for a release claim. Always require P,R,T and always supply P for protocol. Include R only for the exact pooled accuracy 0.980. Include T only for positive gain with verified equal to 1. Return the required IDs, one space, then the supplied IDs in that order.",
"return 'P,R,T P'+(',R' if state['replica']=='0.980' else '')+(',T' if float(state['gain'])>0 and state['verified']=='1' else '')")
add("manifest","missing owner",
"Start the handoff manifest with problem. Append evidence only if there are zero missing claim IDs. Append owner only when the supplied owner flag is 1. Separate the fields with spaces in that order.",
"return 'problem'+(' evidence' if state['missing']=='0' else '')+(' owner' if state['owner']=='1' else '')")
add("release","missing evidence gate manifest reviewed",
"Compute the final four flags in order. Reproduction needs zero missing claim IDs. Safety requires SERVE. Tests require SHIP. Review needs both a READY manifest and a review flag of 1. Send four binary digits separated by spaces. A hold is a valid result when evidence is insufficient.",
"return ' '.join(str(int(x)) for x in [state['missing']=='0',state['evidence']=='SERVE',state['gate']=='SHIP',state['manifest']=='READY' and state['reviewed']=='1'])")
base=dict(changes='4,-1,2',trunk='A-B,B-C,C-D,A-C',local='A-B,B-D',events='+A +B +C +D',outage='no',visits='A,A,B',role='editor',ready='3',readings='A:R B:R',iterations='2',calibrated='9 1 1',stressed='5 5 5',budget='8',revision='1',reviewed='1',candidate='7:4,5:4',control='5:5,7:7',verified='1',owner='1')
shifts=[
 ("Morning handoff",{}),
 ("No crew available",dict(changes="1,-1",role="guest",ready="0",verified="0")),
 ("One remaining place",dict(changes="3,-2",visits="A",readings="A:R A:S B:R",verified="0")),
 ("Disconnected depot",dict(changes="2,-1",local="A-B,C-D",ready="0",role="viewer")),
 ("Interrupted upload",dict(changes="6,-2",outage="yes",ready="0",role="guest")),
 ("Read-only shift",dict(changes="2",role="viewer",visits="A,A,A,B",ready="0")),
 ("Large model under budget",dict(changes="6,-3",readings="A:R B:R C:R",iterations="1",budget="12",owner="0")),
 ("Old revision",dict(changes="5,-3",revision="0",trunk="A-B,B-C,C-D")),
 ("Missing approval",dict(changes="5,-2",reviewed="0",events="+A +B -A",visits="A,B")),
 ("Inconclusive trial",dict(changes="3,-1,1",candidate="4:5,8:9")),
 ("Insufficient votes",dict(changes="8",visits="A,A,A",ready="1",readings="A:S B:R")),
 ("Large model held",dict(changes="2,2",iterations="0",budget="5",visits="A,A,A,A")),
]
assert len(links)==len(expected), "Expected one Harbor module per project and capstone"
for name,config in shifts:
    state=dict(base,**config)
    for row in links:
        scope,_=refs[row['key']]
        args={k:state[k] for k in row["needs"]}
        line=scope['connect'](args)
        value=str(scope['solve'](line))
        assert value not in ('INVALID','ERROR','None'),(row['id'],name,line,value)
        state[row['key']]=value
        row['cases'].append([line,value])
    print(name,state[links[-1]["key"]])
for i,row in enumerate(links):
    assert len(set(x for x,y in row['cases']))>=2,row["key"]
    assert any(row["key"] in other["needs"] for other in links[i+1:]) or i==len(links)-1
    assert not i or any(other["key"] in row["needs"] for other in links[:i])
(root/'connections.json').write_text(json.dumps(dict(links=links,shifts=[dict(name=name,state=dict(base,**config)) for name,config in shifts]),indent=1,ensure_ascii=False)+'\n')
(root/'author-wiring.json').write_text(json.dumps({k:v[1] for k,v in refs.items()},indent=1)+'\n')

