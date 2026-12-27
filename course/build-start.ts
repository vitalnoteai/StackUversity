import type { Node } from "./engine";
const first = [
  "Open a new folder in VS Code and select a Python interpreter. Create main.py and ledger.py. First read one line with input(), split it on commas and try a single valid example. Move validation into ledger.py before you add logging. Keep test runs in a temporary folder.",
  "Initialize a local Git repository and create a virtual environment. Solve the path-counting problem in a small function before adding argument parsing. Keep the virtual environment and generated results out of Git.",
  "Represent an edge as an unordered pair. Make a hand-drawn example with one reversed link and a repeated node, then turn it into a unit test before implementing the parser.",
  "Build an adjacency list. Test a one-node path and disconnected components first, then track a predecessor map so you can inspect the route while debugging.",
  "Start by compiling a minimal program with gcc -Wall -Wextra counter.c -o counter. Feed it one line on standard input. Test its handling of an invalid string before you start counting bits.",
  "Separate classification from transport. Test the pure status function, start a loopback server on an available port and use a local client to verify the actual response.",
  "Create a disposable local database and apply schema.sql. Start a new transaction for each fixture. Verify that no test rows remain afterward.",
  "Create the view in its own Next.js workspace. Keep a copy of the requested files at the submission root. Expose the pure filter through a Node adapter that reads standard input.",
  "Build the storage function first. Use a uniqueness constraint and exercise retries through FastAPI TestClient. Do not share database state between fixtures.",
  "Write the acceptance examples before implementation. Test the decision function in isolation, then render its result in a small local page and exercise the page with Playwright.",
  "Write a grammar with expressions, terms and factors. Add one test per rule. Reject trailing unconsumed tokens and test invalid input without executing it.",
  "Draw a trust boundary around the policy engine. Write a table of roles and permissions, then test every allowed combination and one unknown role.",
  "Use a local container engine and an isolated local cluster. Plan infrastructure locally. No AWS resources or paid services are needed. Keep generated state out of source control.",
  "Start with a deterministic event queue and a five-node group. Freeze message order for a baseline, then introduce delay, loss and partition scenarios one at a time.",
  "Keep the raw arrival order. Build a latest-assignment view first, then map the view into triples. Compare the graph query with an independent SQL count.",
  "Plot the loss function and work a single update by hand. Test a starting point on either side of the minimum before sweeping learning rates.",
  "Create group IDs before generating observations. Commit the split rule, then fit the baseline and the pipeline on the identical training partition.",
  "Use CPU tensors and start with a tiny synthetic batch. Check the layer shapes and parameter counts before running any training loops.",
  "Start with local fixture documents and a test double. Record the passages selected for each query, then test the policy against unsupported, conflicting and irrelevant evidence.",
  "Create a disposable branch. Specify one narrow change, write a baseline test that fails for the right reason, and inspect each changed file before executing anything.",
  "Start a versioned protocol before touching outcome data. Decide on the unit of analysis, the primary metric and an explicit stopping rule.",
  "Use an isolated Python 3.12 environment and pin scikit-learn==1.8.0. Compare the feature order to Table II before computing differences. Record package versions and use the bundled data in its original order.",
  "Search the prior literature and write down what would invalidate your hypothesis. Arrange an independent review of the proposed study before collecting final outcomes. Use non-sensitive data with permission.",
  "Select three finished builds with different strengths. Ask someone unfamiliar with one project to follow its quickstart and use their feedback to revise it.",
];
const major: Record<number, string> = {
  4: "Start with an event log and a deterministic replay function. Test the invariant after every event. Simulate demand far above capacity, then benchmark a long run.",
  11: "Start with one request that goes through the UI, API and database. Add replay handling. Introduce failure at each boundary and document the recovery.",
  20: "Freeze a local evaluation set before comparing models. Integrate the evidence service and policy checks. Run your fault drill against a disposable copy.",
  24: "Choose a single versioned release candidate. Have an independent reviewer install it in a clean environment, reproduce the main result and challenge your strongest claim.",
};
export const kickoff = (n: Node) =>
  n.kind === "cap" ? major[n.si + 1] : first[n.si];
export const command = (n: Node) =>
  n.si === 4
    ? "./counter"
    : n.si === 7
      ? "node adapter.mjs"
      : n.si === 22
        ? "python audit.py"
        : "python main.py";
