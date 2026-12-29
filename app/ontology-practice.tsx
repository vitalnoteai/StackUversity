import type { Log } from "../course/engine";
import type { Entry } from "../course/stack";
import { validator } from "../course/ontology/verify";
import Lab from "./lab";

// Use the course's isolated RDF tools, including its local-only query policy.
// Each exercise supplies its own garden data, independent of any saved graph.
const turtle = "@prefix g: <urn:garden:> .\n";
const owl =
  turtle +
  "@prefix owl: <http://www.w3.org/2002/07/owl#> .\n@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .\n";
const select = "PREFIX g: <urn:garden:>\n";
const prov = "<http://www.w3.org/ns/prov#>";
type Exercise = { task: string; starter: string; check: string };
export const garden: Record<string, Exercise> = {
  model: {
    task: "Define Tree as an OWL class and a subclass of Plant. Plants and beds are disjoint classes. Declare rootedIn as an object property from Plant to Bed. Use the garden prefix g:.",
    starter:
      owl +
      "g:Plant a owl:Class .\ng:Bed a owl:Class .\n# Add Tree and the planting rules.\n",
    check: `require(all((name,RDF.type,OWL.Class) in data for name in [G.Plant,G.Tree,G.Bed]),'Declare all three classes.')
require((G.Tree,RDFS.subClassOf,G.Plant) in data,'Check which class is more specific.')
require((G.Plant,OWL.disjointWith,G.Bed) in data or (G.Bed,OWL.disjointWith,G.Plant) in data,'Which classes cannot share an instance?')
require((G.rootedIn,RDF.type,OWL.ObjectProperty) in data and (G.rootedIn,RDFS.domain,G.Plant) in data and (G.rootedIn,RDFS.range,G.Bed) in data,'Review the type and endpoints of rootedIn.')
data.add((G.ash,RDF.type,G.Tree))
data.add((G.lily,G.rootedIn,G.patio))
DeductiveClosure(OWLRL_Semantics).expand(data)
require((G.ash,RDF.type,G.Plant) in data and (G.lily,RDF.type,G.Plant) in data and (G.patio,RDF.type,G.Bed) in data and (G.patio,RDF.type,G.Plant) not in data,'Classifying a new planting produced unexpected types.')`,
  },
  shapes: {
    task: "Validate explicit g:Plant records with SHACL. Each plant must have exactly one g:rootedIn value of type g:Bed. Ignore records outside the target class.",
    starter:
      turtle +
      "@prefix sh: <http://www.w3.org/ns/shacl#> .\ng:PlantRule a sh:NodeShape ;\n  sh:targetClass g:Plant .\n",
    check: `require(any((n,RDF.type,SH.NodeShape) in data for n in data.subjects(SH.targetClass,G.Plant)), 'Which class does this shape target?')
for beds,typed,want in [([G.north],True,True),([],True,False),([G.north,G.south],True,False),([G.south],False,False)]:
    sample=Graph()
    sample.add((G.fern,RDF.type,G.Plant))
    sample.add((G.other,RDF.type,G.Bed))
    for bed in beds:
        sample.add((G.fern,G.rootedIn,bed))
        if typed: sample.add((bed,RDF.type,G.Bed))
    ok,report,_=validate(sample,shacl_graph=data,inference='none',advanced=False,js=False,do_owl_imports=False)
    require(bool(ok)==want,'Check the number of distinct beds and their explicit types.')
    if not ok: require(any((n,SH.resultPath,G.rootedIn) in report for n in report.subjects(SH.focusNode,G.fern)), 'The report should identify the offending plant and path.')`,
  },
  devices: {
    task: "Given a bound ?bed, return only distinct ?plant values with an explicit g:Plant type and a g:rootedIn link to that bed. Some objects in the bed have no plant classification.",
    starter:
      select +
      "SELECT DISTINCT ?plant WHERE {\n  # Find the plants in this bed.\n}\n",
    check: `sample=Graph()
for plant,bed in [(G.ash,G.sun),(G.rose,G.sun),(G.fern,G.shade)]:
    sample.add((plant,RDF.type,G.Plant))
    sample.add((plant,G.rootedIn,bed))
sample.add((G.stake,G.rootedIn,G.sun))
for bed,want in [(G.sun,[G.ash,G.rose]),(G.shade,[G.fern]),(G.empty,[])]:
    require(results(sample,data,'plant',{'bed':bed})==sorted(map(str,want)),'Check both the classification and the bound bed.')`,
  },
  chain: {
    task: "Declare g:caredForBy as an OWL object property. An ordered chain through g:rootedIn and g:tendedBy should infer the crew responsible for a plant. Preserve all crews when a bed is shared.",
    starter:
      owl +
      "g:rootedIn a owl:ObjectProperty .\ng:tendedBy a owl:ObjectProperty .\n",
    check: `require((G.caredForBy,RDF.type,OWL.ObjectProperty) in data,'Declare the resulting property.')
require(any(list(data.items(head))==[G.rootedIn,G.tendedBy] for head in data.objects(G.caredForBy,OWL.propertyChainAxiom)), 'Follow the path from the plant to the crew.')
data.add((G.rose,G.rootedIn,G.sun))
data.add((G.fern,G.rootedIn,G.shade))
for crew in [G.a,G.b]: data.add((G.sun,G.tendedBy,crew))
DeductiveClosure(OWLRL_Semantics).expand(data)
require(set(data.objects(G.rose,G.caredForBy))=={G.a,G.b} and not list(data.objects(G.fern,G.caredForBy)),'Inspect the inferences on shared and uncovered beds.')`,
  },
  teams: {
    task: "The reasoner has already added g:caredForBy links. Return only distinct ?crew values for the bound ?plant. Keep all crews and return no rows for an unassigned plant.",
    starter:
      select +
      "SELECT DISTINCT ?crew WHERE {\n  # Read the stored assignment.\n}\n",
    check: `sample=Graph()
for p,c in [(G.rose,G.a),(G.rose,G.b),(G.ash,G.c)]: sample.add((p,G.caredForBy,c))
for p,want in [(G.rose,[G.a,G.b]),(G.ash,[G.c]),(G.fern,[])]:
    require(results(sample,data,'crew',{'plant':p})==sorted(map(str,want)), 'Trace the binding for a shared plant and an unassigned plant.')`,
  },
  guard: {
    task: "Write an ASK query that flags any g:caredForBy assertion without a supporting path from that same plant through g:rootedIn and g:tendedBy to that same crew. A valid or empty garden should pass the audit.",
    starter:
      select +
      "ASK {\n  ?plant g:caredForBy ?crew .\n  # Exclude supported assignments.\n}\n",
    check: `valid=Graph()
for p,b,c in [(G.rose,G.sun,G.a),(G.fern,G.shade,G.b)]:
    valid.add((p,G.rootedIn,b))
    valid.add((b,G.tendedBy,c))
    valid.add((p,G.caredForBy,c))
mixed=valid+Graph()
mixed.add((G.fern,G.caredForBy,G.a))
for sample,want in [(valid,False),(mixed,True),(Graph(),False)]:
    answer=sample.query(data)
    require(answer.type=='ASK' and bool(answer)==want,'Test an unsupported link hidden among valid records.')`,
  },
  lineage: {
    task: "Record the provenance of a flowering forecast. Connect g:forecast to the generating activity g:analysis. Its inputs are exactly g:survey, g:weather and g:calendar. The entity and activity types are supplied.",
    starter:
      turtle +
      "@prefix prov: " +
      prov +
      " .\ng:forecast a prov:Entity .\ng:analysis a prov:Activity .\ng:survey a prov:Entity .\ng:weather a prov:Entity .\ng:calendar a prov:Entity .\n",
    check: `require(all((x,RDF.type,PROV.Entity) in data for x in [G.forecast,G.survey,G.weather,G.calendar]) and (G.analysis,RDF.type,PROV.Activity) in data,'Keep the supplied entity and activity types.')
require(set(data.objects(G.forecast,PROV.wasGeneratedBy))=={G.analysis},'Trace the forecast to its generating activity.')
require(set(data.objects(G.analysis,PROV.used))=={G.survey,G.weather,G.calendar},'Check which inputs this activity used.')`,
  },
  audit: {
    task: "The caller binds ?forecast. Return only distinct ?input values used by its generating activity. A separate analysis may have different inputs and an unknown forecast should yield no rows.",
    starter:
      select +
      "PREFIX prov: " +
      prov +
      "\nSELECT DISTINCT ?input WHERE {\n  # Follow the selected forecast.\n}\n",
    check: `sample=Graph()
sample.add((G.first,PROV.wasGeneratedBy,G.run1))
sample.add((G.later,PROV.wasGeneratedBy,G.run2))
for item in (G.calendar,G.survey): sample.add((G.run1,PROV.used,item))
sample.add((G.run2,PROV.used,G.weather))
for forecast,want in [(G.first,[G.calendar,G.survey]),(G.later,[G.weather]),(G.other,[])]:
    require(results(sample,data,'input',{'forecast':forecast})==sorted(map(str,want)), 'Keep the generating activity tied to the selected forecast.')`,
  },
  release: {
    task: "Set owl:versionIRI on g:garden to g:gardenV3. Deprecate g:plantedAt with a Boolean and record g:rootedIn as its Dublin Core replacement. A replacement does not imply identity or equivalence.",
    starter:
      owl +
      "@prefix dct: <http://purl.org/dc/terms/> .\ng:garden a owl:Ontology .\n",
    check: `require((G.garden,RDF.type,OWL.Ontology) in data and set(data.objects(G.garden,OWL.versionIRI))=={G.gardenV3},'Check the stable name and version IRI.')
require((G.plantedAt,OWL.deprecated,Literal(True)) in data and set(data.objects(G.plantedAt,DCTERMS.isReplacedBy))=={G.rootedIn},'Check the flag type and replacement direction.')
require(not any((a,p,b) in data for p in (OWL.sameAs,OWL.equivalentProperty) for a,b in [(G.plantedAt,G.rootedIn),(G.rootedIn,G.plantedAt)]),'Avoid declaring equivalent or identical terms.')`,
  },
};

export function gardenProgram(key: string, source: string) {
  const { starter, check } = garden[key];
  const query = starter.startsWith("PREFIX");
  const distinct = starter.includes("SELECT DISTINCT");
  const checks = [
    'G=Namespace("urn:garden:")',
    "data=" +
      (query ? "local_query" : "graph") +
      "(" +
      JSON.stringify(source) +
      ")",
    ...(distinct
      ? [
          "require(data.algebra.name=='SelectQuery' and data.algebra.p.name=='Distinct','Return distinct values for the requested variable.')",
        ]
      : []),
    check,
    "print('PASS')",
  ];
  return (
    validator +
    "\ntry:\n    " +
    checks.join("\n").replaceAll("\n", "\n    ") +
    "\nexcept Exception as error: print(str(error)[:320])"
  );
}

export function OntologyPractice({
  n,
  log,
  save,
}: {
  n: Entry;
  log: Log;
  save: (k: string, v: any) => void;
}) {
  const { key, name } = n.ontology!;
  const f = garden[key],
    draft = "draft.practice." + n.id;
  return (
    <>
      <h3>Botanical garden · {name}</h3>
      <p>{f.task}</p>
      <Lab
        key={n.id}
        filename={"garden-" + name}
        code={f.starter}
        draft={log[draft]?.value?.code}
        write={(code) => save(draft, { code })}
        judge={(src) => gardenProgram(key, src)}
      />
      <small>
        Practice uses a separate garden graph. Tests here never change your
        saved Harbor files or score.
      </small>
    </>
  );
}
