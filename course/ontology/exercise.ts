import { catalog } from "../catalog.ts";
import type { Log } from "../engine.ts";
const tr = "https://www.w3.org/TR/";
const h = "@prefix h: <urn:harbor:> .\n";
const prefixes =
  h +
  "@prefix owl: <http://www.w3.org/2002/07/owl#> .\n@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .\n";
const query = "PREFIX h: <urn:harbor:>\n";
export const files = [
  {
    s: 15,
    key: "model",
    name: "model.ttl",
    title: "Author the Harbor domain ontology",
    why: "An ontology is a set of statements about the kinds of things we distinguish and what their relationships imply. Open model.ttl below. Turtle uses prefixes to shorten identifiers. Each statement has a subject, predicate, object and final dot. A semicolon continues the same subject with another predicate. Use a for a type assertion. Declare the schema without embedding current assignments.",
    er: "A monitor is a device. The room where it sits is a location. The statement connecting them should never classify the monitor as a room.",
    demo: "h:Pump a owl:Class .\nh:Pump rdfs:subClassOf h:Equipment .\nh:storedIn a owl:ObjectProperty ;\n  rdfs:domain h:Equipment ; rdfs:range h:Store .",
    task: "Complete the schema. Declare Monitor as an OWL class and subclass of Device. Make Device disjoint with Room using owl:disjointWith. Declare installedIn as an object property from Device to Room. Use the supplied h: prefix for Harbor terms.",
    starter:
      prefixes +
      "h:Device a owl:Class .\nh:Room a owl:Class .\n# Add Monitor, the disjointness axiom and installedIn.\n",
    checks:
      "The validator inspects each axiom and classifies a new monitor. It also checks that a room never becomes a device.",
    refs: ["turtle", "rdf-schema", "owl2-primer"],
  },
  {
    s: 15,
    key: "shapes",
    name: "shapes.ttl",
    title: "Validate the device registry with SHACL",
    why: "OWL describes what follows from the model. SHACL checks a specific data graph. A node shape selects focus nodes and contains property shapes. Inside square brackets a path selects the values to inspect. Counts limit how many distinct values are permitted. sh:class requires a value to have the requested type. This validation runs on explicit data before inference.",
    er: "Every registered device should have exactly one current storage room. An absent location form is itself a reportable failure.",
    demo: "h:CartRule a sh:NodeShape ;\n  sh:targetClass h:Cart ;\n  sh:property [ sh:path h:owner ;\n    sh:minCount 1 ; sh:maxCount 1 ; sh:class h:Team ] .",
    task: "Target h:Device. Require exactly one h:installedIn value of class h:Room. A device with no room, two distinct rooms or a non-room value must fail. Unrelated resources must remain outside the target.",
    starter:
      h +
      "@prefix sh: <http://www.w3.org/ns/shacl#> .\nh:RegistryRule a sh:NodeShape ;\n  sh:targetClass h:Device .\n",
    checks:
      "pySHACL runs good and bad graphs and checks the reported focus node and property path. The incoming data has no inferred types.",
    refs: ["shacl", "rdf11-concepts"],
  },
  {
    s: 15,
    key: "devices",
    name: "devices.rq",
    title: "Make a competency question executable",
    why: "A SPARQL query turns a question into a repeatable test. The caller supplies a room IRI as ?room. Match it inside the graph pattern, bind ?device and return only those devices. A query variable shared by two patterns means the same RDF term must satisfy both. An assignment may have more than one supporting statement.",
    er: "A room inventory should count actual tagged devices. A cart in the same room must be excluded if it has no device classification in this explicit snapshot.",
    demo: "SELECT DISTINCT ?cart WHERE {\n  ?cart a h:Cart .\n  ?cart h:assignedTo ?team .\n}",
    task: "Write a SELECT DISTINCT query returning only ?device. Require an explicit h:Device type and h:installedIn ?room. Use the caller’s ?room binding. Harbor will execute this query on the latest assignment for each device.",
    starter:
      query +
      "SELECT DISTINCT ?device WHERE {\n  # Add both triple patterns.\n}\n",
    checks:
      "Test empty rooms, unrelated types, multiple devices and several rooms. The query’s row count must agree with the data engineering project.",
    refs: ["sparql11-query", "rdf11-concepts"],
  },
  {
    s: 19,
    key: "chain",
    name: "coverage.ttl",
    title: "Derive coverage with an OWL property chain",
    why: "An assistant needs evidence to connect a device to its covering team. A property chain states which ordered path implies a new relationship. The list inside parentheses is ordered. The conclusion is the subject of owl:propertyChainAxiom. OWL RL applies the rule to new facts, which avoids storing a manually edited team on every device.",
    er: "Follow the device to its room, then consult the coverage roster. Two steps support one answer. The roster alone does not prove which device is there.",
    demo: "h:operatedBy owl:propertyChainAxiom\n    ( h:belongsTo h:managedBy ) .",
    task: "Declare h:assignedTeam as an OWL object property. Derive it from h:installedIn followed by h:coveredBy. A reversed path or an uncovered room must not imply coverage.",
    starter:
      prefixes +
      "h:coveredBy a owl:ObjectProperty .\nh:assignedTeam a owl:ObjectProperty .\n",
    checks:
      "An OWL RL reasoner loads your earlier schema and tests a covered room, an unstaffed room and two possible teams.",
    refs: ["owl2-profiles", "owl2-syntax"],
  },
  {
    s: 19,
    key: "teams",
    name: "teams.rq",
    title: "Retrieve only supported team assignments",
    why: "After the reasoner creates inferred edges, the retrieval layer should read those edges for the requested device. The caller binds ?device and needs a set of candidate teams. A SPARQL result with zero rows lets the caller abstain. A set of two teams preserves an ambiguity the caller must handle.",
    er: "If the roster names two covering teams, silently selecting the first masks the need for clarification.",
    demo: "SELECT DISTINCT ?manager WHERE {\n  ?worker h:reportsTo ?manager .\n}",
    task: "Return only ?team with SELECT DISTINCT. Match h:assignedTeam for the bound ?device. Keep both teams on a shared shift, return no rows where support is absent, and ignore unrelated devices.",
    starter:
      query +
      "SELECT DISTINCT ?team WHERE {\n  # Read the inferred relation.\n}\n",
    checks:
      "The test sends unseen identifiers through your saved rule and retrieval query. Its result must match each supported team set.",
    refs: ["sparql11-query", "owl2-profiles"],
  },
  {
    s: 20,
    key: "guard",
    name: "guard.rq",
    title: "Write a semantic regression test for an agent patch",
    why: "A patch might add team assertions that the source record cannot support. ASK returns a Boolean indicating whether a pattern has at least one match. FILTER NOT EXISTS evaluates a second pattern with the current variable bindings. Keep both endpoints bound so a path for a different device cannot excuse this assertion.",
    er: "An assigned team must match that device’s room. The fact that the same team covers a different room is insufficient.",
    demo: "ASK {\n  ?item h:owner ?who .\n  FILTER NOT EXISTS { ?item h:contract ?c . ?c h:party ?who . }\n}",
    task: "Write an ASK test returning true if any ?d h:assignedTeam ?team has no supporting path via h:installedIn and h:coveredBy to that same team. False means no unsupported claim was found.",
    starter:
      query +
      "ASK {\n  ?d h:assignedTeam ?team .\n  # Exclude supported assertions.\n}\n",
    checks:
      "The agent must fail on a single fabricated link mixed with legitimate claims. The empty graph and valid paths must pass.",
    refs: ["sparql11-query", "prov-o"],
  },
  {
    s: 23,
    key: "lineage",
    name: "study.ttl",
    title: "Publish a machine-readable research record",
    why: "Model a claim as a PROV-O entity and the analysis that generated it as an activity. The run uses versioned source entities. The release audit will deliberately remove evidence from the record. Keeping the run separate prevents an unrelated experiment from satisfying this claim’s checks.",
    er: "A shift summary should point to the exact review that generated it and the underlying logs used by that review.",
    demo: "h:report a prov:Entity ; prov:wasGeneratedBy h:analysis .\nh:analysis a prov:Activity ; prov:used h:input1, h:input2 .",
    task: "Connect h:claim to its generating activity h:run. That activity used exactly three entities h:P, h:R and h:T for protocol, replication and trial. All four entities are already declared. Complete the links.",
    starter:
      h +
      "@prefix prov: <http://www.w3.org/ns/prov#> .\nh:claim a prov:Entity .\nh:P a prov:Entity .\nh:R a prov:Entity .\nh:T a prov:Entity .\nh:run a prov:Activity .\n",
    checks:
      "The audit checks the direction, identity and types of every link. This exercise records the claim’s lineage. A reviewer still assesses the research itself.",
    refs: ["prov-o", "rdf11-concepts"],
  },
  {
    s: 23,
    key: "audit",
    name: "evidence.rq",
    title: "Challenge the dissertation’s evidence graph",
    why: "A list of sources is insufficient if the reported run did not use them. Follow the relationship out of the selected claim to its generating activity, then follow only that activity’s used edges. Test the query on a deliberately incomplete graph. A hard-coded answer would conceal missing evidence.",
    er: "A missing audit sheet for this shift cannot be substituted with a form from another team’s review.",
    demo: "SELECT DISTINCT ?file WHERE {\n  ?report prov:wasGeneratedBy ?job .\n  ?job prov:used ?file .\n}",
    task: "The caller binds ?claim. Return exactly the ?source entities used by the activity that generated it. Use SELECT DISTINCT. Harbor compares your results with required evidence P, R and T and counts missing items.",
    starter:
      query +
      "PREFIX prov: <http://www.w3.org/ns/prov#>\nSELECT DISTINCT ?source WHERE {\n  # Follow the selected claim to its source entities.\n}\n",
    checks:
      "Test a different claim, a missing source and a distracting run. The answer must agree with the dissertation audit under every shift.",
    refs: ["prov-o", "sparql11-query"],
  },
  {
    s: 24,
    key: "release",
    name: "release.ttl",
    title: "Hand over a versioned ontology release",
    why: "Consumers need a stable ontology identifier and a specific version to reproduce a result. Retire an obsolete term while retaining a machine-readable link to its replacement. A replacement notice documents a migration decision. It does not declare that the two predicates mean exactly the same thing.",
    er: "A revised equipment log preserves the old field name for historical charts while directing new entries to the reviewed replacement.",
    demo: "h:catalog a owl:Ontology ; owl:versionIRI h:catalogV3 .\nh:oldName owl:deprecated true ; dct:isReplacedBy h:newName .",
    task: "Version h:registry as h:registryV2 using owl:versionIRI. Mark h:placedAt deprecated with Boolean true and name h:installedIn as its replacement. Do not assert equivalence or identity between the predicates.",
    starter:
      prefixes +
      "@prefix dct: <http://purl.org/dc/terms/> .\nh:registry a owl:Ontology .\n",
    checks:
      "The release validates your migration record and replays the earlier competency queries, constraints, inference rules and research evidence.",
    refs: ["owl2-syntax", "dw-bp"],
  },
];
export type Filing = (typeof files)[number];
export const checkpoint = (f: Filing) => f.s + "-graph-" + f.key;
export const manuals = (f: Filing) => [
  ...f.refs.map((k) => tr + k + "/"),
  f.key === "shapes"
    ? "https://github.com/RDFLib/pySHACL"
    : f.key === "release"
      ? "https://www.dublincore.org/specifications/dublin-core/dcmi-terms/"
      : "https://rdflib.readthedocs.io/en/stable/",
];
export function graphFiles(log: Log, subject = catalog.count) {
  return Object.fromEntries(
    files
      .filter(
        (f) => f.s <= subject && log["pass." + checkpoint(f)]?.value?.code,
      )
      .map((f) => [f.name, log["pass." + checkpoint(f)].value.code as string]),
  );
}
