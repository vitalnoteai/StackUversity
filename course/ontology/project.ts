import type { Log } from "../engine.ts";
import { newProject } from "../deployments.ts";
import { graphFiles } from "./exercise.ts";

const starter = {
  "catalog.ttl": `@prefix ex: <urn:catalog:> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
ex:Notebook rdfs:subClassOf ex:Publication .
ex:Protocol rdfs:subClassOf ex:Publication .`,
  "catalog-shapes.ttl": `@prefix ex: <urn:catalog:> .
@prefix sh: <http://www.w3.org/ns/shacl#> .
ex:TitleCheck a sh:NodeShape ;
  sh:targetSubjectsOf ex:shelf ;
  sh:property [ sh:path ex:title ; sh:minCount 1 ] .`,
  "records.ttl": `@prefix ex: <urn:catalog:> .
ex:n1 a ex:Notebook ; ex:title "Shift notes" ; ex:shelf ex:A .
ex:n2 a ex:Protocol ; ex:title "Radio handoff" ; ex:shelf ex:A .
ex:n3 a ex:Notebook ; ex:title "Night run" ; ex:shelf ex:B .`,
  "shelf.rq": `PREFIX ex: <urn:catalog:>
SELECT DISTINCT ?item WHERE {
  ?item a ex:Publication .
  ?item ex:shelf ?shelf .
} ORDER BY ?item`,
};

export function graphProject(title: string, brief: string, log?: Log) {
  const prior = log ? graphFiles(log) : {};
  const fork = !!prior["devices.rq"];
  const project = newProject(
    title,
    brief.trim() ||
      (fork
        ? "Run a copy of the Harbor registry. Enter a room code such as R or S. Edit records.ttl, rerun the tests, then extend the model. This copy is separate from assessed work."
        : "Build a searchable catalog of publications. Run with A or B as the shelf code. Change records.ttl, update the query and write a counterexample in checks.py. README.md explains the workflow."),
    "Python",
  );
  const records = fork
    ? {
        ...prior,
        "records.ttl":
          "@prefix h: <urn:harbor:> .\nh:A a h:Device ; h:installedIn h:R .\nh:B a h:Device ; h:installedIn h:S .\nh:R a h:Room . h:S a h:Room .",
      }
    : starter;
  const src = `from rdflib import Graph, URIRef
from pathlib import Path
from pyshacl import validate
from owlrl import DeductiveClosure, OWLRL_Semantics

def read_graph(file):
    return Graph().parse(data=Path(file).read_text(), format='turtle')

def solve(line):
    facts = read_graph('records.ttl')
    shapes = read_graph('SHAPE')
    valid, report, summary = validate(facts, shacl_graph=shapes)
    if not valid:
        return summary
    graph = facts + read_graph('MODEL')
    DeductiveClosure(OWLRL_Semantics).expand(graph)
    target = URIRef('PREFIX_IRI' + line.strip())
    query = Path('QUERY').read_text()
    rows = graph.query(query, initBindings={'FIELD':target})
    return sorted(str(row[0]) for row in rows)
`
    .replace("SHAPE", fork ? "shapes.ttl" : "catalog-shapes.ttl")
    .replace("MODEL", fork ? "model.ttl" : "catalog.ttl")
    .replace("PREFIX_IRI", fork ? "urn:harbor:" : "urn:catalog:")
    .replace("QUERY", fork ? "devices.rq" : "shelf.rq")
    .replace("FIELD", fork ? "room" : "shelf");
  return {
    ...project,
    input: fork ? "R" : "A",
    files: {
      "main.py": src,
      "checks.py":
        (fork
          ? "assert solve('R') == ['urn:harbor:A']\nassert solve('S') == ['urn:harbor:B']"
          : "assert solve('A') == ['urn:catalog:n1', 'urn:catalog:n2']\nassert solve('B') == ['urn:catalog:n3']") +
        "\nassert solve('UNKNOWN') == []\n",
      ...records,
      "README.md":
        "# Ontology engineering\n\n1. Open records.ttl and read the synthetic facts.\n2. Run main.py with the suggested input. First the shapes validate the facts. The reasoner applies OWL RL rules to facts plus schema. A local query then selects matches.\n3. Break one constraint and inspect the report. Restore it before changing a rule.\n4. Edit checks.py to test another group and a negative control. Run tests again. Use the ZIP export to preserve this revision.\n\nThe runner loads only the files named in main.py. Additional files are available to import. These checks cover selected behaviors and cannot certify logical completeness.",
    },
  };
}
