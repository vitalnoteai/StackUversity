// Authoring-only fixtures. Imported by test scripts, never served by the app.
import { files, checkpoint } from "./exercise.ts";
const h = "@prefix h: <urn:harbor:> .\n";
const pre =
  h +
  "@prefix owl: <http://www.w3.org/2002/07/owl#> .\n@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .\n";
const q = "PREFIX h: <urn:harbor:>\n";
export const sample = [
  pre +
    "h:Device a owl:Class ; owl:disjointWith h:Room . h:Monitor a owl:Class ; rdfs:subClassOf h:Device . h:Room a owl:Class . h:installedIn a owl:ObjectProperty ; rdfs:domain h:Device ; rdfs:range h:Room .",
  h +
    "@prefix sh: <http://www.w3.org/ns/shacl#> . h:Validator a sh:NodeShape ; sh:targetClass h:Device ; sh:property [ sh:path h:installedIn ; sh:minCount 1 ; sh:maxCount 1 ; sh:class h:Room ] .",
  q +
    "SELECT DISTINCT ?device WHERE { ?device a h:Device ; h:installedIn ?room . }",
  pre +
    "h:coveredBy a owl:ObjectProperty . h:assignedTeam a owl:ObjectProperty ; owl:propertyChainAxiom ( h:installedIn h:coveredBy ) .",
  q + "SELECT DISTINCT ?team WHERE { ?device h:assignedTeam ?team . }",
  q +
    "ASK { ?d h:assignedTeam ?team . FILTER NOT EXISTS { ?d h:installedIn/h:coveredBy ?team } }",
  h +
    "@prefix prov: <http://www.w3.org/ns/prov#> . h:claim a prov:Entity ; prov:wasGeneratedBy h:run . h:run a prov:Activity ; prov:used h:P,h:R,h:T . h:P a prov:Entity . h:R a prov:Entity . h:T a prov:Entity .",
  q +
    "PREFIX prov: <http://www.w3.org/ns/prov#>\nSELECT DISTINCT ?source WHERE { ?claim prov:wasGeneratedBy/prov:used ?source . }",
  pre +
    "@prefix dct: <http://purl.org/dc/terms/> . h:registry a owl:Ontology ; owl:versionIRI h:registryV2 . h:placedAt owl:deprecated true ; dct:isReplacedBy h:installedIn .",
];
export const faults = [
  ["rdfs:domain h:Device", "rdfs:domain h:Room"],
  ["sh:maxCount 1", "sh:maxCount 2"],
  ["a h:Device ; ", ""],
  ["h:installedIn h:coveredBy", "h:coveredBy h:installedIn"],
  ["?device h:assignedTeam", "?d h:assignedTeam"],
  ["?d h:installedIn", "?x h:installedIn"],
  [",h:T .", " ."],
  ["?claim prov:", "?x prov:"],
  ["deprecated true", "deprecated false"],
];
export function evidence() {
  return Object.fromEntries(
    files.map((f, i) => [
      "pass." + checkpoint(f),
      { at: i + 1, value: { code: sample[i] } },
    ]),
  );
}
