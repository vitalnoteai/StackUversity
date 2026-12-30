// The app's subject and examples belong to the learner. Common checks observe
// its public behavior, including a reload, a refused change and a new file.
// They do not decide whether a person's explanation is persuasive.
export const projectRuntime = String.raw`
import json as _json, copy as _copy, inspect as _inspect
from pathlib import Path as _Path

def _read(name):
    path=_Path(name)
    assert path.is_file(), 'Open '+name+' from the earlier lesson. Sync that work first if the file is missing.'
    try:return _json.loads(path.read_text(encoding='utf-8'))
    except _json.JSONDecodeError as e:raise ValueError(f'Check {name} on line {e.lineno}, character {e.colno}. {e.msg}') from None

def _words(v, label, low=1, high=240):
    assert isinstance(v,str) and low<=len(v.strip())<=high, f'Write {label} in {low} to {high} characters.'
    assert v.strip()==v and '\n' not in v and '\r' not in v, 'Use one line without extra spaces at either end for '+label+'.'
    return v

def _brief():
    plan=_read('plan.json')
    assert type(plan) is dict,'Keep the four fields inside one pair of braces.'
    _words(plan.get('title'),'a title',2,48)
    _words(plan.get('person'),'who will use it',3,100)
    _words(plan.get('purpose'),'what that person will accomplish',12,240)
    _words(plan.get('prompt'),'the label above the box',3,80)
    assert len({plan[k].casefold() for k in ('title','person','purpose','prompt')})==4,'Give each field its own job.'
    return plan

def _cases(amount=2):
    cases=_read('cases.json')
    assert type(cases) is dict and type(cases.get('steps')) is list,'Use a list called steps in cases.json.'
    steps=cases['steps']
    assert len(steps)==amount,f'Include {amount} steps in order, starting with an empty dictionary.'
    previous={}
    entries=set()
    for number,row in enumerate(steps,1):
        tag=f'example {number}'
        assert type(row) is dict, 'Keep '+tag+' inside its own braces.'
        entry=_words(row.get('entry'),'the entry for '+tag,1,100)
        assert entry not in entries,'Choose a different entry for each example.'
        entries.add(entry)
        _words(row.get('reply'),'the reply for '+tag)
        state=row.get('state')
        assert type(state) is dict and state!=previous,'Show the changed dictionary after '+tag+'.'
        _json.dumps(state,allow_nan=False)
        previous=state
    assert _words(cases.get('reject'),'an entry to refuse',1,100) not in entries,'Choose a rejected entry different from each good one.'
    return cases

def _require_error(call):
    try:call()
    except ValueError as exc:
        assert str(exc).strip(),'Give the person a useful error message in ValueError.'
        return
    raise AssertionError('Refuse this entry with ValueError before saving any change.')

def _rule(handle,cases,refusals=True):
    state={}
    for number,row in enumerate(cases['steps'],1):
        entry=row['entry']
        reply=handle(state,entry)
        assert type(reply) is str and reply==row['reply'],f"Example {number} should say {row['reply']!r}. It said {reply!r}."
        assert state==row['state'],f"After example {number}, expected {row['state']!r} and found {state!r}."
        assert _json.loads(_json.dumps(state,allow_nan=False))==state,'Use values that keep their meaning when saved as JSON.'
        state=_copy.deepcopy(state)
    if refusals:
        for invalid in ('','   ',cases['reject']):
            before=_copy.deepcopy(state)
            _require_error(lambda:handle(state,invalid))
            assert state==before,'Refusing an entry must leave the old dictionary alone.'
        fresh={}
        _require_error(lambda:handle(fresh,cases['reject']))
        assert not fresh,'An invalid first entry changed an empty record.'
    return len(cases['steps'])

def _files(load,save):
    filename='reports.json'
    assert load(filename)=={} and not _Path(filename).exists(),'Start a missing file with an empty dictionary in memory.'
    old={'first':['café',4], 'last':False}
    save(filename,_copy.deepcopy(old))
    assert _read(filename)==old and load(filename)==old,'Save a complete dictionary as UTF-8 JSON and read it back.'
    save(filename,{'replacement':3})
    assert load(filename)=={'replacement':3},'Replace the old contents when the person saves again.'
    for text in ('[','[]','42','null'):
        path=_Path('broken.json')
        path.write_text(text,encoding='utf-8')
        _require_error(lambda:load(str(path)))
        assert path.read_text(encoding='utf-8')==text,'Preserve the damaged file for repair.'
    return True

def _exercise(app,cases):
    original=_Path('one.json')
    second=_Path('two.json')
    for index,row in enumerate(cases['steps']):
        reply=app.submit(str(original),row['entry'])
        assert reply==row['reply'],f"On entry {index+1} expected {row['reply']!r} and got {reply!r}."
        assert _read(str(original))==row['state'],f'Save the dictionary after entry {index+1}.'
        if index==0:
            assert app.submit(str(second),row['entry'])==row['reply'],'A new person starts with an empty record.'
    assert _read(str(second))==cases['steps'][0]['state'],'Keep the two files separate.'
    return True

def _damage(app,cases):
    file=_Path('saved.json')
    for original,entry in [(None,cases['reject']),(_json.dumps(cases['steps'][0]['state']),cases['reject']),('[]',cases['steps'][0]['entry']),('{',cases['steps'][0]['entry'])]:
        if original is not None:file.write_text(original,encoding='utf-8')
        _require_error(lambda:app.submit(str(file),entry))
        assert (file.read_text(encoding='utf-8') if file.exists() else None)==original,'The refused operation must leave the file exactly as it was.'
    return True

def _catch(check,handle,cases,kind):
    visited=[]
    def broken(state,entry):
        visited.append(entry)
        if kind=='accept' and entry==cases['reject']:return 'Accepted'
        if kind=='corrupt' and entry==cases['reject']:
            state.clear()
            raise ValueError('Wrong input')
        reply=handle(state,entry)
        if entry==cases['steps'][1]['entry']:
            if kind=='reply':return reply+'?'
            if kind=='save':state['__extra__']='wrong'
        return reply
    try:check(broken,_copy.deepcopy(cases))
    except AssertionError:
        needed=cases['reject'] if kind in ('accept','corrupt') else cases['steps'][1]['entry']
        assert needed in visited,'Try the input that should reveal the mistake.'
        return True
    raise AssertionError('Your test passed a broken rule. Check '+{'reply':'the second reply','save':'the dictionary after each entry','accept':'that a bad entry raises ValueError','corrupt':'that an error leaves the dictionary unchanged'}[kind]+'.')

def _guide(cases):
    doc=_Path('README.md').read_text(encoding='utf-8')
    assert len([line for line in doc.splitlines() if line.strip()])>=4,'Use four or more lines to explain who, how, why and what happens on a mistake.'
    assert len(doc.split())>=30,'Write at least 30 words so a new user can follow the example and your reasoning.'
    for word in [cases['steps'][0]['entry'],cases['steps'][0]['reply'],cases['reject'],'ValueError','handle']:
        assert word in doc,'Include this exact part of your example or code in the explanation: '+word
    return True

def _preview(app,cases):
    path=_Path('trial.json')
    for row in cases['steps']:
        before=path.read_bytes() if path.exists() else None
        value=app.preview(str(path),row['entry'])
        assert value==row['reply'],'Preview must show the same answer as a real change.'
        assert (path.read_bytes() if path.exists() else None)==before,'Preview must never write a file.'
        assert app.submit(str(path),row['entry'])==value,'An actual change must still work after a preview.'
    before=path.read_bytes()
    _require_error(lambda:app.preview(str(path),cases['reject']))
    assert path.read_bytes()==before,'Even a failed preview must keep the saved work.'
    return True
`;
