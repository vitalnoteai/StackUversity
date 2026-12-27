import type { Log } from "../engine.ts";
import { files, checkpoint, graphFiles, type Filing } from "./exercise.ts";

export const validator = String.raw`
import json,re
from rdflib import Graph,Namespace,URIRef,Literal,RDF,RDFS,OWL
from rdflib.namespace import SH,PROV,DCTERMS
from rdflib.plugins.sparql import prepareQuery
from owlrl import DeductiveClosure,OWLRL_Semantics
from pyshacl import validate
H=Namespace("urn:harbor:")
def require(ok,hint):
    if not ok: raise ValueError(hint)
def graph(text):
    return Graph().parse(data=text,format='turtle',publicID='urn:harbor:')
def local_query(text):
    require(not re.search(r'\b(?:SERVICE|FROM|LOAD|GRAPH|INSERT|DELETE)\b',text,re.I),'Work on the supplied local graph only.')
    return prepareQuery(text)
def results(g,q,field,bindings):
    ans=g.query(q,initBindings=bindings)
    require(ans.type=='SELECT' and [str(k) for k in ans.vars]==[field],'Check the projected variable name.')
    return sorted(str(row[0]) for row in ans)
def check_files(text,order):
    tools={}
    total=0
    current=''
    try:
        for current in order:
            src=text.get(current,'').strip()
            require(src,'Open this checkpoint from the map and save your work first.')
            item=local_query(src) if current.endswith('.rq') else graph(src)
            tools[current]=item
            if current=='model.ttl':
                for term in (H.Monitor,H.Device,H.Room):
                    require((term,RDF.type,OWL.Class) in item,'Declare all three named classes with the supplied namespace.')
                require((H.Monitor,RDFS.subClassOf,H.Device) in item,'Trace the subclass arrow from specific to general.')
                require((H.Device,OWL.disjointWith,H.Room) in item or (H.Room,OWL.disjointWith,H.Device) in item,'Which two classes cannot have a shared instance?')
                require((H.installedIn,RDF.type,OWL.ObjectProperty) in item and (H.installedIn,RDFS.domain,H.Device) in item and (H.installedIn,RDFS.range,H.Room) in item,'Check the property type and what each endpoint means.')
                a=item+graph('<urn:m> a <urn:harbor:Monitor> . <urn:box> <urn:harbor:installedIn> <urn:r> .')
                DeductiveClosure(OWLRL_Semantics).expand(a)
                require(all((URIRef('urn:'+t),RDF.type,k) in a for t,k in [('m',H.Device),('box',H.Device),('r',H.Room)]) and (URIRef('urn:r'),RDF.type,H.Device) not in a and (URIRef('urn:box'),RDF.type,H.Room) not in a,'A fresh instance acquired the wrong type. Check domain, range and class direction.')
                total+=7
            if current=='shapes.ttl':
                focus=H.testMonitor
                require(any((n,RDF.type,SH.NodeShape) in item for n in item.subjects(SH.targetClass,H.Device)),'An empty report means little unless the correct nodes are targeted.')
                for rooms,typed,should in [([H.R],True,True),([],True,False),([H.R,H.S],True,False),([H.R],False,False),([H.R,H.R],True,True)]:
                    a=Graph()
                    a.add((focus,RDF.type,H.Device))
                    a.add((H.other,RDF.type,H.Room))
                    for room in rooms:
                        a.add((focus,H.installedIn,room))
                        if typed:a.add((room,RDF.type,H.Room))
                    ok,details,msg=validate(a,shacl_graph=item,inference='none',advanced=False,js=False,do_owl_imports=False)
                    require(bool(ok)==should,'Recheck the target, class and counts for a record with '+str(len(set(rooms)))+' distinct location values. Room type asserted: '+str(typed)+'.')
                    if not ok:
                        require(any((n,SH.resultPath,H.installedIn) in details for n in details.subjects(SH.focusNode,focus)),'The validation report must point to the offending device and location property.')
                    total+=1
            if current=='devices.rq':
                a=Graph()
                for name,room in [(H.d1,H.x4),(H.d2,H.x4),(H.d3,H.y5)]:
                    a.add((name,RDF.type,H.Device));a.add((name,H.installedIn,room))
                a.add((H.cart,H.installedIn,H.x4))
                a.add((H.d1,H.tag,Literal(1)));a.add((H.d1,H.tag,Literal(2)))
                require(item.algebra.name=='SelectQuery' and item.algebra.p.name=='Distinct','Apply DISTINCT to exactly the requested projected variable.')
                for room,expected in [(H.x4,[H.d1,H.d2]),(H.y5,[H.d3]),(H.empty,[])]:
                    require(results(a,item,'device',{'room':room})==sorted(map(str,expected)),'Check both type and location. The caller can bind a different room on each run.')
                    total+=1
            if current=='coverage.ttl':
                require((H.assignedTeam,RDF.type,OWL.ObjectProperty) in item,'Declare the relationship that the rule derives.')
                require(any(list(item.items(l))==[H.installedIn,H.coveredBy] for l in item.objects(H.assignedTeam,OWL.propertyChainAxiom)),'Check which predicate is the conclusion and which path leads to it.')
                a=item+tools['model.ttl']
                for d,r in [(H.a,H.b),(H.empty,H.e),(H.other,H.x)]:a.add((d,H.installedIn,r))
                for r,t in [(H.b,H.t1),(H.b,H.t2),(H.x,H.tx)]:a.add((r,H.coveredBy,t))
                DeductiveClosure(OWLRL_Semantics).expand(a)
                for d,want in [(H.a,{H.t1,H.t2}),(H.empty,set()),(H.other,{H.tx})]:
                    require(set(a.objects(d,H.assignedTeam))==want,'Inspect the inferred teams for an empty room and a shared shift.')
                    total+=1
                tools['inferred']=a
            if current=='teams.rq':
                require(item.algebra.name=='SelectQuery' and item.algebra.p.name=='Distinct','Project distinct team identifiers.')
                a=tools['inferred']
                a.add((H.direct,H.assignedTeam,H.explicitTeam))
                for d,want in [(H.a,[H.t1,H.t2]),(H.empty,[]),(H.other,[H.tx]),(H.direct,[H.explicitTeam])]:
                    require(results(a,item,'team',{'device':d})==sorted(map(str,want)),'Read the stored relationship for the specific bound device. Keep all supported answers.')
                    total+=1
            if current=='guard.rq':
                a=Graph()
                for d,r,t in [(H.m,H.r,H.t),(H.n,H.s,H.u)]:
                    a.add((d,H.installedIn,r));a.add((r,H.coveredBy,t));a.add((d,H.assignedTeam,t))
                b=a+Graph();b.add((H.n,H.assignedTeam,H.t))
                c=Graph();c.add((H.m,H.assignedTeam,H.u))
                for g,flag in [(a,False),(b,True),(c,True),(Graph(),False)]:
                    answer=g.query(item)
                    require(answer.type=='ASK' and bool(answer)==flag,'An unsupported edge may be hidden among valid ones. Bind both endpoints in the exclusion.')
                    total+=1
            if current=='study.ttl':
                require(all((e,RDF.type,PROV.Entity) in item for e in [H.claim,H.P,H.R,H.T]) and (H.run,RDF.type,PROV.Activity) in item,'Check that each resource has its correct PROV type.')
                require(set(item.objects(H.claim,PROV.wasGeneratedBy))=={H.run},'Check which activity generated the claim.')
                require(set(item.objects(H.run,PROV.used))=={H.P,H.R,H.T},'Trace the input edges out of the activity.')
                total+=3
            if current=='evidence.rq':
                a=tools['study.ttl']+Graph()
                a.add((H.alt,PROV.wasGeneratedBy,H.other));a.add((H.other,PROV.used,H.F))
                require(item.algebra.name=='SelectQuery' and item.algebra.p.name=='Distinct','Return distinct source entities.')
                for who,want in [(H.alt,[H.F]),(H.claim,[H.P,H.R,H.T]),(H.unknown,[])]:
                    require(results(a,item,'source',{'claim':who})==sorted(map(str,want)),'Follow the run reached from the bound claim. Another run has unrelated evidence.')
                    total+=1
            if current=='release.ttl':
                require((H.registry,RDF.type,OWL.Ontology) in item and set(item.objects(H.registry,OWL.versionIRI))=={H.registryV2},'Keep one stable ontology identifier and a distinct version IRI.')
                require((H.placedAt,OWL.deprecated,Literal(True)) in item and set(item.objects(H.placedAt,DCTERMS.isReplacedBy))=={H.installedIn},'Check the deprecated flag type and direction of the replacement.')
                require(not any((a,p,b) in item for p in (OWL.equivalentProperty,OWL.sameAs) for a,b in ((H.placedAt,H.installedIn),(H.installedIn,H.placedAt))),'A migration notice alone does not license an equivalence assertion.')
                total+=3
        return tools,total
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
export function assignmentProgram(f: Filing, src: string, log: Log) {
  const order = files
    .slice(0, files.findIndex((a) => a.key === f.key) + 1)
    .map((t) => t.name);
  const saved = { ...graphFiles(log), [f.name]: src };
  return (
    validator +
    "\ntry:\n    _,count=check_files(json.loads(" +
    JSON.stringify(JSON.stringify(saved)) +
    ")," +
    JSON.stringify(order) +
    ")\n    print('PASS',count)\nexcept Exception as error: print(str(error))"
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
