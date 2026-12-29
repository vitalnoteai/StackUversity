// Optional full scripts extend the short practice bank with hands-on examples.
export const programs: Record<string, string> = {
  "Classes & instances":
    'class Stop:\n    def __init__(self, name):\n        self.label = name\n\nfirst = Stop("Ash")\nsecond = Stop("Elm")\nsecond.label = "Oak"\nprint(first.label, second.label)',
  "Type hints":
    'def size(words: list[str]) -> int:\n    return len(words)\n\nprint(size(["North", "station"]))',
  "Hash tables":
    'counts = {"van": 11, "bus": 14}\ncounts["van"] = 7\ncounts["rail"] = 21\nprint(len(counts))',
  "Graph traversal":
    'queue = ["A", "B"]\nnew_neighbors = ["C", "D"]\nvisited = queue.pop(0)\nqueue.extend(new_neighbors)\nprint(queue[0])',
  "DNS resolution": "lifetime = 60\nelapsed = 60\nprint(elapsed < lifetime)",
  "Threat modeling":
    'path = ["app", "store", "api"]\ncrossings = [a != b for a,b in zip(path,path[1:])]\nprint(sum(crossings))',
  "Monitoring signals": "failed = 14\ntotal = 200\nprint(100 * failed / total)",
  Derivatives:
    "# The slope of a*x² is 2*a*x.\ndef slope(a, x):\n    return 2 * a * x\n\nprint(slope(3, 11))",
  "Conditional probability":
    "verified, alerts = 11, 20\nprint(100 * verified // alerts)",
  "Precision & recall":
    "hits, missed, false_alarms = 13, 7, 4\nprint(100 * hits // (hits + missed))",
  "Causal inference":
    "differences = [10, 20]\nprint(sum(differences) / len(differences))",
  "Reinforcement learning":
    "gain, discount, next_value = 3, 0.5, 30\nprint(gain + discount * next_value)",
  "Inference monitoring":
    "sent, token, completed = 16, 33, 71\nprint(token - sent)",
  "Evidence before merge":
    'checked = "build-19"\ncandidate = "build-20"\ngreen = True\nprint(green and checked == candidate)',
  "Paired estimates":
    "first, second = [26, 22], [12, 8]\ngaps = [a - b for a, b in zip(first, second)]\nprint(sum(gaps) / len(gaps))",
  "Independent rerun":
    'runs = [17, 18, 19, 20]\nfirst_two = runs[:2]\nprint("Subtotal", sum(first_two))',
  "Writing the dissertation":
    "statements = set(range(21))\nsupported = {1,3,5,7}\nprint(len(statements - supported))",
  "Defending limitations":
    'regions = {"east", "south"}\nreported = {"east"}\nprint(reported <= regions)',
};

export const experiments: Record<string, string> = {
  "Your first Python program":
    "Change the gate name inside the quotes. Compare the text on screen with the punctuation in your program.",
  "Read Python’s basic rules":
    "Move the number sign outside the closing quote. Compare the printed message with the trailing comment.",
  "Calculate with expressions":
    "Add parentheses around the subtraction. Compare which operation runs first.",
  "Build a handoff display":
    "Change one quantity in the parentheses. Track how many badges remain.",
  "Values & variables":
    "Inspect the ticket count. Replace the addition with subtraction and run again.",
  "Numbers & text":
    "Replace the numeric text with a word. Find the conversion that fails and repair the input.",
  "Format a useful report":
    "Add a second expression inside braces for twice the total. Compare the values with the surrounding text.",
  Booleans:
    "Change the count to one below the threshold. Compare it with the result at equality.",
  Branching: "Reduce the number of riders by one. Check which branch now runs.",
  "Lists & positions":
    "Replace the negative index with 0, then try an index beyond the list.",
  "Read and split an input line":
    "Remove the repeated slash. Inspect the number of fields before and after the change.",
  Dictionaries:
    "Ask for a color absent from the dictionary. Check which fallback is returned.",
  "Reusable functions":
    "Call the same function with two strings instead of two numbers. Compare the meaning of addition.",
  "For loops":
    "Add a print inside the loop to see the running total after each box.",
  "Repeat a known number of times":
    "Change the stop by one and inspect how many values Python produces.",
  "While loops":
    "Change the quantity moved per trip. Inspect the number of trips and the final stock.",
  "Tuples & sets":
    "Repeat another label in the tuple. Compare its length with the size of its set.",
  "Handling errors":
    "Try valid numeric text and compare which block runs. Then return to the malformed input.",
  "Classes & instances":
    "Run both instances. Change only the second label and check whether the first object keeps its original name.",
  Modules: "Compare floor and ceil on the same decimal using the module alias.",
  "Type hints":
    "The annotation list[str] describes a list of text values. Add another item and compare the count.",
  "Turn a statement into a test":
    "Make one seat available. Compare the result with a fully booked trip.",
  "Logic gates":
    "Move the input just inside the upper boundary. Change one condition at a time.",
  "Logical implication":
    "Leave late true and make called false. Then change late and compare both outcomes.",
  "Set operations":
    "Replace the intersection with a union. Compare how many distinct elements survive.",
  Counterexamples:
    "Replace one load with zero. Find the value that disproves the claim.",
  "Inductive proof":
    "Change n and print the subtotal before adding the next integer. Check it against the new total.",
  "Counting choices":
    "Change the selection size from two to three. Compare how many unordered groups exist.",
  "Graph degree":
    "Add a connection. Count the change in the total degree across all vertices.",
  "Trace a search by hand":
    "Look for the first tag instead of the last. Compare how many entries were examined.",
  "Big O":
    "Halve both loop bounds. Compare how many times the inner statement runs.",
  Arrays:
    "Move the insertion one place to the right. Print the whole array and inspect the indexed value.",
  "Hash tables":
    "Inspect the dictionary after updating a key and adding a new one. Change rail to bus and compare the number of keys.",
  "Stacks & queues":
    "Compare removing two items from the left with removing them from the right.",
  "Binary search":
    "Increase the midpoint and trace the first candidate still possible in the right half.",
  "Tree lookup":
    "Try a key on each side of the split. What happens at the boundary?",
  "Graph traversal":
    "Use a list as a small queue. Remove the front item, add neighbors at the back and inspect who waits at the front. Try adding a third neighbor.",
  "Stable sorting":
    "Give both rows the same numeric key. Swap their original order and observe which label appears first.",
  Recursion:
    "Try a depth of zero and then four. Count the call that reaches the base case.",
  "Dynamic programming":
    "Extend the loop by one step. Inspect the list of saved answers with the variable viewer.",
  "Binary representation":
    "Change the rightmost binary digit. Compare its effect with changing the leftmost digit.",
  "Processes & isolation":
    "Change the copied value. Print both dictionaries and inspect which one retains the original.",
  "Race conditions":
    "Make the second reader take its snapshot after the first update. Compare the resulting balance.",
  "IP addresses":
    "Try the last address before this subnet boundary and the first address after it.",
  "TCP streams":
    "Move the boundary between the byte chunks without changing their joined content. Compare the separator count.",
  "DNS resolution":
    "Set the cache age just below the lifetime. Compare that result with an age exactly at expiry.",
  Timeouts:
    "Move elapsed time under the limit. Compare with a run that has already used its whole allowance.",
  Authentication:
    "Change the signed-in state and inspect the simulated HTTP status.",
  "Reliable queues":
    "Repeat an existing job ID, then add a new one. Compare the set sizes.",
  "Cache freshness":
    "Change the age to exactly the freshness limit. Inspect the strict comparison.",
  "Make a requirement executable":
    "Try boarding exactly at capacity, then one rider below capacity.",
  "Testable requirements":
    "Move the arrival one unit past the deadline. Observe how equality is handled.",
  "Readable code":
    "Add a second call with half as many minutes and compare the result.",
  "Design patterns":
    "Change the number of subscribers. Inspect how many deliveries one event produces.",
  "Architecture boundaries":
    "Supply a different load through the function argument. Keep the capacity rule unchanged.",
  "Safe refactoring":
    "Rewrite the multiplication as repeated addition and compare results on the same input.",
  "Build a tiny language recognizer":
    "Replace the final letter with Z. Then change only the first letter and trace the state saved after each character.",
  "Finite automata":
    "Change the number of transitions from odd to even and inspect the final state.",
  Computability:
    "Reduce the step budget below the required work. Compare an unfinished search with a completed one.",
  "Search complexity":
    "Reduce the sequence length by one. Compare how quickly the number of possible inputs grows.",
  "Scope in programming languages":
    "Print both the function’s return value and the outer variable. Try changing only the local assignment.",
  "Compiler front ends":
    "Change the operation name and print each token with its position.",
  "Expression trees":
    "Remove the parentheses. Compare which operation sits at the root of the parsed expression.",
  "Test a permission rule safely":
    "Try two different fictional identities. Then use None as the user and inspect the decision.",
  "Threat modeling":
    "Put two adjacent actions in the same zone. Count the remaining boundary crossings.",
  "OWASP access control":
    "Ask for an unknown role. Inspect which set is used when a role is missing.",
  "Privacy by design":
    "Add another fictional field to the input. Print the filtered dictionary and check which keys survive.",
  "HIPAA safeguards":
    "Give one missing record a fictional actor. Inspect how many incomplete audit entries remain.",
  "Kubernetes reconciliation":
    "Lower the online count below the requested replicas and compare the number to add.",
  "AWS identity":
    "Test an action that belongs to the fictional allow-list, then try an unlisted action.",
  "Monitoring signals":
    "Double the request volume without changing the number of errors. Compare the percentages.",
  "Incident response":
    "Compute time to mitigation alongside time to recovery. Compare their starting point.",
  "Model a request that arrives twice":
    "Repeat an event and then introduce a new identifier. Inspect which operation changes the count.",
  "Scaling capacity":
    "Choose a multiple of worker capacity, then add a single job. Inspect how rounding affects staffing.",
  "Replication lag":
    "Advance the replica by one revision. Compare its lag with a fully caught-up replica.",
  "Consensus quorums":
    "Try odd and even cluster sizes. Find the smallest group larger than half the cluster.",
  "Reliability budgets":
    "Change the consumed allowance. Inspect the remaining budget when usage exceeds the limit.",
  "Retries & backoff":
    "Compare an early retry with one far beyond the delay cap.",
  "Cost per outcome":
    "Keep the cost fixed and double the number of deliveries. Compare the cost per success.",
  "Import a table and check its shape":
    "Add another data line with the same header. Print both records to inspect their keys.",
  "Streaming windows":
    "Change arrival time while keeping event time fixed. Then move the event across a window boundary.",
  "Turn observations into a matrix":
    "Swap the row and column indices and locate both selected measurements in the table.",
  "Vectors & dot products":
    "Change one component to zero and compare which products contribute to the sum.",
  Derivatives:
    "Change the coefficient of the quadratic, then compare opposite inputs and the signs of their slopes.",
  "Conditional probability":
    "Increase the confirmed count while holding the flagged group fixed. Inspect the conditional percentage.",
  "Sampling variability":
    "Increase the sample size from 9 to 36. Compare how much the standard error changes.",
  "Gradient descent":
    "Try a smaller learning rate and compare the distance moved toward zero.",
  "Build the simplest prediction first":
    "Change the unseen outcome without changing training data. Inspect the baseline and the prediction error separately.",
  "Feature engineering":
    "Set the input equal to the center. Then move the input by exactly one scale unit.",
  "Precision & recall":
    "Change false positives only. Compare the effect on recall with the effect of changing missed positives.",
  "Causal inference":
    "Change the sign of one paired effect. Check whether the average still suggests a benefit.",
  "Run a tiny neural computation":
    "Make the preactivation negative. Compare the score with the value that passes through the activation.",
  "Causal transformers":
    "Move the query position to the first token. Inspect which key positions remain visible.",
  "Reinforcement learning":
    "Set the discount to zero and then to one. Compare the contribution from the future reward.",
  "Inspect a model call before sending it":
    "Edit only the nested reply text. Check that the same field access still works.",
  "Local LLM APIs":
    "Add a role beside the content field. Print the inner message object before selecting its text.",
  "Prompt contracts":
    "Compare the same reply in uppercase and lowercase against the allowed vocabulary.",
  "Retrieval ranking":
    "Increase the second document’s score. Observe when the selected document changes.",
  "Grounded responses":
    "Replace an unsupported citation with a retrieved one. Check whether all citations are now accounted for.",
  "Fine-tuning":
    "Double the adapter rank and compare the parameter count with fixed input and output widths.",
  "Agent control loops":
    "Make the call budget smaller than the job count. Inspect the remaining work and the calls used.",
  "Evaluation suites":
    "Correct one mismatched prediction, then introduce a different mistake. Compare the aggregate score.",
  Guardrails:
    "Ask for an unlisted action and inspect how the permission check responds.",
  "Model deployment":
    "Select samples immediately below and at the rollout boundary. Compare the assigned versions.",
  "Inference monitoring":
    "Change only the end timestamp. Contrast the time to first token with total completion time.",
  "Inspect a proposed code change":
    "Check a proposed load just above the limit and compare with an equal load.",
  "Reviewing an agent diff":
    "Try an input just below the boundary. Find a case where the proposed and original rules disagree.",
  "Evidence before merge":
    "Change the proposed build identifier to match the tested one. Then simulate a failed test.",
  "Extract a claim you can test":
    "Make the updated time greater than the original. Check how the sign of the saving changes.",
  "Reading a paper":
    "Change the updated rate and compare a percentage-point difference with the original baseline.",
  "Experimental controls":
    "Add a third method to every block. Inspect how the number of paired runs grows.",
  "Paired estimates":
    "Change one observation in the second group. Inspect each pair’s difference before taking the mean.",
  "Bootstrap uncertainty":
    "Repeat a different observation in the resampled indices. Compare the sum with a sample containing each index once.",
  Preregistration:
    "Try a measured effect equal to the registered threshold and one just below it.",
  "Prepare a clean reproduction folder":
    "Append a fourth timing. Rerun the same calculation and check that the divisor follows the sample size.",
  "Define the target":
    "Move the target from the last column to the first. Inspect which column the index now selects.",
  "Quantifying agreement":
    "Compare gaps of 9, 10 and 11 thousandths with the same tolerance.",
  "Independent rerun":
    "Extend this slice by one item and inspect how the subtotal changes. Check which index the stop excludes.",
  "Design a study that can fail":
    "Keep the gain fixed and complete the remaining trial. Inspect both acceptance conditions.",
  "A falsifiable proposal":
    "Increase the new duration by one and check whether the proposal still clears the promised saving.",
  "Research prototype":
    "Replace the supplied operation with a different function while keeping the trial wrapper unchanged.",
  "Experiment tracking":
    "Increase the number of failures. Check that failed attempts still count toward the total.",
  "Ablation studies":
    "Give the reduced model a better score than the full version. Interpret the sign of the measured difference.",
  "Writing the dissertation":
    "Link one more claim to evidence and inspect how many claims remain unsupported.",
  "Defending limitations":
    "Add a region outside the tested set. Check whether the claim still fits the evidence.",
  "Make a project another engineer can run":
    "Change the function while leaving its assertion alone. Inspect what stops the verification message.",
  "Portfolio evidence":
    "Change the starting latency while holding the updated latency fixed. Inspect the baseline used for the percentage.",
  "Technical interviews":
    "Repeat an earlier value at the end. Then introduce a repeat sooner and observe where the loop stops.",
  "Technical leadership":
    "Remove the named owner but leave the review flag set. Inspect whether both conditions still hold.",
};
