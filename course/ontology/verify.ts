import type { Log } from "../engine.ts";
import { files, checkpoint, graphFiles, type Filing } from "./exercise.ts";

export const validator = String.raw`
import json
from rdflib import Graph,Namespace,URIRef,Literal,RDF,RDFS,OWL
from rdflib.namespace import SH,PROV,DCTERMS
from rdflib.plugins.sparql.parser import parseQuery
from rdflib.plugins.sparql.parserutils import CompValue
from rdflib.plugins.sparql.algebra import translateQuery
from pyparsing import ParseResults
from owlrl import DeductiveClosure,OWLRL_Semantics
from pyshacl import validate
H=Namespace("urn:harbor:")
def require(ok,hint):
    if not ok: raise ValueError(hint)
def compare(case,actual,expected):
    require(actual==expected,case+' · Recheck the graph and the bindings for this result.')
def graph(text):
    return Graph().parse(data=text,format='turtle',publicID='urn:harbor:')
def local_query(text):
    # Inspect operations, not words in comments, literals, prefixes or variable names.
    # parseQuery rejects update statements before any evaluation.
    tree=parseQuery(text)
    pending=[tree]
    while pending:
        node=pending.pop()
        if isinstance(node,CompValue):
            require(node.name not in ('DatasetClause','GraphGraphPattern','ServiceGraphPattern'),'Work on the supplied local graph only.')
            pending.extend(node.values())
        elif isinstance(node,(ParseResults,list,tuple)):
            pending.extend(node)
    return translateQuery(tree)
def results(g,q,field,bindings):
    ans=g.query(q,initBindings=bindings)
    compare('Query result type',ans.type,'SELECT')
    compare('Result columns',[str(k) for k in ans.vars],[field])
    return sorted(str(row[0]) for row in ans)
def classify(item):
    a=item+graph('<urn:m> a <urn:harbor:Monitor> . <urn:box> <urn:harbor:installedIn> <urn:r> .')
    DeductiveClosure(OWLRL_Semantics).expand(a)
    return a
def check_files(text,order,full=True,preview=False):
    def cases(rows):return rows if full else rows[:1]
    tools={}
    total=0
    current=''
    try:
        for current in order:
            src=text.get(current,'').strip()
            require(src,'Open this checkpoint from the map and save your work first.')
            item=local_query(src) if current.endswith('.rq') else graph(src)
            tools[current]=item
            if preview and current=='model.ttl':
                a=classify(item)
                return tools,{name:sorted(str(k) for k in a.objects(URIRef('urn:'+name),RDF.type)
                                  if str(k).startswith(str(H))) for name in ('m','box','r')}
            # Inspect the parsed triples before checking a student's assertions.
            if preview and isinstance(item,Graph) and current not in ('shapes.ttl','coverage.ttl'):
                return tools, item.serialize(format='nt').strip() or 'No triples.'
            if current=='model.ttl':
                for term in (H.Monitor,H.Device,H.Room):
                    require((term,RDF.type,OWL.Class) in item,'Missing OWL class declaration for '+str(term)+'.')
                require((H.Monitor,RDFS.subClassOf,H.Device) in item,'Trace the subclass arrow from specific to general.')
                require((H.Device,OWL.disjointWith,H.Room) in item or (H.Room,OWL.disjointWith,H.Device) in item,'Which two classes cannot have a shared instance?')
                require((H.installedIn,RDF.type,OWL.ObjectProperty) in item and (H.installedIn,RDFS.domain,H.Device) in item and (H.installedIn,RDFS.range,H.Room) in item,'Check the property type and what each endpoint means.')
                a=classify(item)
                require(all((URIRef('urn:'+t),RDF.type,k) in a for t,k in [('m',H.Device),('box',H.Device),('r',H.Room)]) and (URIRef('urn:r'),RDF.type,H.Device) not in a and (URIRef('urn:box'),RDF.type,H.Room) not in a,'A fresh instance acquired the wrong type. Check domain, range and class direction.')
                total+=7
            if current=='shapes.ttl':
                # One graph and one report. In the authoring suite, replay
                # the same constraints on isolated devices as well.
                devices=[(H.good,[H.R]),(H.missing,[]),(H.many,[H.R,H.S]),(H.untyped,[H.U]),(H.repeated,[H.R,H.R])]
                for group in ([[row] for row in devices] if full else [devices]):
                    a=Graph()
                    for room in [H.R,H.S,H.other]:a.add((room,RDF.type,H.Room))
                    a.add((H.other,H.installedIn,H.U))
                    for focus,rooms in group:
                        a.add((focus,RDF.type,H.Device))
                        for room in rooms:a.add((focus,H.installedIn,room))
                    ok,details,msg=validate(a,shacl_graph=item,inference='none',advanced=False,js=False,do_owl_imports=False)
                    if preview:return tools,msg
                    expected={d for d,_ in group if d in (H.missing,H.many,H.untyped)}
                    compare('Devices failing validation',sorted(map(str,set(details.objects(None,SH.focusNode)))),sorted(map(str,expected)))
                    compare('Registry valid',bool(ok),not expected)
                    for focus in expected:
                        require(any((n,SH.resultPath,H.installedIn) in details for n in details.subjects(SH.focusNode,focus)),'Point to the affected device and location property.')
                    total+=1
            if current=='devices.rq':
                a=Graph()
                for name,room in [(H.d1,H.x4),(H.d2,H.x4),(H.d3,H.y5)]:
                    a.add((name,RDF.type,H.Device));a.add((name,H.installedIn,room))
                a.add((H.cart,H.installedIn,H.x4))
                a.add((H.d1,H.tag,Literal(1)));a.add((H.d1,H.tag,Literal(2)))
                for room,expected in cases([(H.x4,[H.d1,H.d2]),(H.y5,[H.d3]),(H.empty,[])]):
                    rows=results(a,item,'device',{'room':room})
                    if preview:return tools,rows
                    compare('room '+str(room),rows,sorted(map(str,expected)))
                    total+=1
            if current=='coverage.ttl':
                if not preview:require((H.assignedTeam,RDF.type,OWL.ObjectProperty) in item,'Declare the relationship that the rule derives.')
                a=item+tools.get('model.ttl',Graph())
                for d,r in [(H.a,H.b),(H.empty,H.e),(H.other,H.x)]:a.add((d,H.installedIn,r))
                for r,t in [(H.b,H.t1),(H.b,H.t2),(H.x,H.tx)]:a.add((r,H.coveredBy,t))
                a.add((H.empty,H.coveredBy,H.rev))
                a.add((H.rev,H.installedIn,H.wrong))
                DeductiveClosure(OWLRL_Semantics).expand(a)
                if preview:return tools,sorted((str(d),str(t)) for d,t in a.subject_objects(H.assignedTeam))
                for d,want in [(H.a,{H.t1,H.t2}),(H.empty,set()),(H.other,{H.tx})]:
                    compare('Assigned teams for '+str(d),sorted(map(str,a.objects(d,H.assignedTeam))),sorted(map(str,want)))
                    total+=1
                tools['inferred']=a
            if current=='teams.rq':
                a=tools.get('inferred',Graph())
                if not full:
                    for d,t in [(H.a,H.t1),(H.a,H.t2),(H.other,H.tx)]:a.add((d,H.assignedTeam,t))
                a.add((H.direct,H.assignedTeam,H.explicitTeam))
                for d,want in cases([(H.a,[H.t1,H.t2]),(H.empty,[]),(H.other,[H.tx]),(H.direct,[H.explicitTeam])]):
                    rows=results(a,item,'team',{'device':d})
                    if preview:return tools,rows
                    compare('device '+str(d),rows,sorted(map(str,want)))
                    total+=1
            if current=='guard.rq':
                a=Graph()
                for d,r,t in [(H.m,H.r,H.t),(H.n,H.s,H.u)]:
                    a.add((d,H.installedIn,r));a.add((r,H.coveredBy,t));a.add((d,H.assignedTeam,t))
                b=a+Graph();b.add((H.n,H.assignedTeam,H.t))
                c=Graph();c.add((H.m,H.assignedTeam,H.u))
                for idx,(g,flag) in enumerate(cases([(a,False),(b,True),(c,True),(Graph(),False)]),1):
                    answer=g.query(item)
                    if preview:return tools,bool(answer) if answer.type=='ASK' else answer.type
                    compare('Case '+str(idx),bool(answer) if answer.type=='ASK' else answer.type,flag)
                    total+=1
            if current=='study.ttl':
                require(all((e,RDF.type,PROV.Entity) in item for e in [H.claim,H.P,H.R,H.T]) and (H.run,RDF.type,PROV.Activity) in item,'Check that each resource has its correct PROV type.')
                require(set(item.objects(H.claim,PROV.wasGeneratedBy))=={H.run},'Check which activity generated the claim.')
                require(set(item.objects(H.run,PROV.used))=={H.P,H.R,H.T},'Trace the input edges out of the activity.')
                total+=3
            if current=='evidence.rq':
                a=tools.get('study.ttl',Graph())+Graph()
                if not full:
                    a.add((H.claim,PROV.wasGeneratedBy,H.run))
                    for source in [H.P,H.R,H.T]:a.add((H.run,PROV.used,source))
                a.add((H.alt,PROV.wasGeneratedBy,H.other));a.add((H.other,PROV.used,H.F))
                for who,want in cases([(H.claim,[H.P,H.R,H.T]),(H.alt,[H.F]),(H.unknown,[])]):
                    rows=results(a,item,'source',{'claim':who})
                    if preview:return tools,rows
                    compare('claim '+str(who),rows,sorted(map(str,want)))
                    total+=1
            if current=='release.ttl':
                require((H.registry,RDF.type,OWL.Ontology) in item and set(item.objects(H.registry,OWL.versionIRI))=={H.registryV2},'Keep one stable ontology identifier and a distinct version IRI.')
                require((H.placedAt,OWL.deprecated,Literal(True)) in item and set(item.objects(H.placedAt,DCTERMS.isReplacedBy))=={H.installedIn},'Check the deprecated flag type and direction of the replacement.')
                require(not any((a,p,b) in item for p in (OWL.equivalentProperty,OWL.sameAs) for a,b in ((H.placedAt,H.installedIn),(H.installedIn,H.placedAt))),'A migration notice alone does not license an equivalence assertion.')
                total+=3
        return tools,total if full else 1
    except Exception as err:
        raise ValueError(current+' · '+str(err)[:320]) from None

def crosscheck(tools,key,line,got):
    if key=='devices' and 'devices.rq' in tools:
        *events,target=line.split()
        data=Graph()
        for code,r in dict(row.split(':') for row in events).items():
            data.add((H[code],RDF.type,H.Device));data.add((H[code],H.installedIn,H[r]))
        ids=results(data,tools['devices.rq'],'device',{'room':H[target]})
        require(str(len(ids))==got,'The saved SPARQL query and the ledger disagree on the current devices.')
        return 1
    if key=='missing' and 'evidence.rq' in tools:
        required,supplied=line.split()
        data=tools['study.ttl']+Graph()
        for source in set(required.split(','))-set(supplied.split(',')):data.remove((H.run,PROV.used,H[source]))
        ids=results(data,tools['evidence.rq'],'source',{'claim':H.claim})
        require(str(len({str(H[k]) for k in required.split(',')}-set(ids)))==got,'The PROV-O audit disagrees with this dissertation claim.')
        return 1
    return 0
`;
export function assignmentProgram(
  f: Filing,
  src: string,
  log: Log,
  full = false,
  preview = false,
) {
  const order =
    full && !preview
      ? files
          .slice(0, files.findIndex((a) => a.key === f.key) + 1)
          .map((t) => t.name)
      : [f.name];
  const saved = { ...(full && !preview ? graphFiles(log) : {}), [f.name]: src };
  return (
    validator +
    "\ntry:\n    _,count=check_files(json.loads(" +
    JSON.stringify(JSON.stringify(saved)) +
    ")," +
    JSON.stringify(order) +
    (preview ? ",False,True" : full ? ",True" : ",False") +
    (preview ? ")\n    print(count)" : ")\n    print('PASS',count)") +
    "\nexcept Exception as error: print(str(error))"
  );
}
export function suite(log: Log, s: number) {
  const saved = graphFiles(log, s),
    order = files.filter((f) => f.s <= s);
  return {
    saved,
    order: order.filter((f) => log["pass." + checkpoint(f)]).map((f) => f.name),
    missing: order
      .filter((f) => !log["pass." + checkpoint(f)])
      .map((f) => f.name),
  };
}
