"""Generate the learner's working tree. Keep reference fixes in authoring fixtures only."""
import json,pathlib
base=pathlib.Path(__file__).parent
tickets=[]
for part in sorted((base/'authors').glob('resident*.json')):
    for row in json.loads(part.read_text()):
        assert row['s']==len(tickets)+1
        if row['s']==18:
            row=json.loads(json.dumps(row).replace('dockcache','attncache'))
        assert row['service'] not in [t['service'] for t in tickets]
        assert row.pop('fixed') and row.pop('upgrade')
        assert len(row['plan'])==3 and all(r.startswith('https://') for r in row['refs'])
        tickets.append(row)
subjects = json.loads((base.parent/'catalog.json').read_text())['subjects']
assert [t['s'] for t in tickets] == [s['id'] for s in subjects], 'Expected one ticket per subject'
(base/'tickets.json').write_text(json.dumps(tickets,ensure_ascii=False,indent=1)+'\n')
print(len(tickets),sum(len(t['tests'])+len(t['later']) for t in tickets))

