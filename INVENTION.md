# Invention workshop

Choose **Studio → Original builds**. Practice at any time. An original release earns course credit when you reach that stage on the course map. Work saves to your own draft. Use only synthetic records, and keep secrets, private source and personal data out of your examples.

## Pick a decision worth changing

Observe a repeated task. Write down the steps, where someone paused or retried, and the cost of the error. Separate observations from explanations. If you cannot observe the task directly, recreate it with synthetic inputs and label the exercise as a simulation. Ask what would make the current method preferable to a new tool.

| Stage | Question for the designer | Evidence to bring to the defense |
| --- | --- | --- |
| Python utility | Can you turn inconsistent records into one reliable decision? | An input contract, an example of invalid data and a recovery test |
| Service | What happens if the same request arrives again after a timeout? | A versioned interface, state ownership, replay tests and a recovery plan |
| AI system | Does a model outperform a simpler baseline when the inputs change? | A fixed evaluation split, a subgroup failure and a threshold for abstaining or rolling back |
| Experiment | What observation would overturn the claim? | A prior result, matched comparisons, uncertainty, negative findings and a replication protocol |

## Run a comparison

1. **Discover and investigate.** Reproduce a failure in the existing method. Cite the source or describe a procedure someone else can follow. Decide what one output means and how to determine the correct answer independently.
2. **Invent and design.** Sketch three different mechanisms. Choose two that could produce different results or costs. Record a prediction before seeing outcomes. Under Design, enter the same inputs for both prototypes, each expected output and the outcome of the previous method. Choose a minimum number of correct matches. A tiny example suite can expose specific errors. It cannot estimate population accuracy.
3. **Prototype and compare.** Write two self-contained versions of `solve(line)`. Each accepts a string and returns a string or number. The two prototypes run in separate workers. Study where they disagree. If they tie, try to find a case that distinguishes them or measure an additional cost such as memory. Honest negative results are useful. You can select a design below the target, explain why and repair it before release.
4. **Find a failure and revise.** Test a new assumption with a new input. Recheck the expected result using a reference or hand calculation. Copy your preferred design into the main editor if helpful. Keep both original prototypes intact. Describe the feedback that informed your revision.
5. **Integrate and defend.** Write a caller and a regression test in the checks file. Include the exact stress input. Studio runs your tests first against the real program and then against a version that gives an incorrect response for that input. A test that misses the fault needs work. The release must also pass the declared, generated and stress cases. Document the tradeoff, evidence and limitations in your project files and notes.

### Choose the property carefully

Repeated requests test whether replaying inputs in reverse sequence preserves their answers. Other options add whitespace, vary letter case, reorder comma-separated items or repeat items. Only select a transformation that should preserve meaning in your domain. A list of unique order IDs can ignore duplicates. A list of purchased quantities usually cannot. Check that generated inputs still follow your format.

Changing the original contract, plan, baseline or prototype clears the comparison. Run it again and revisit the interpretation. The comparison counts exact matches and shows a short preview of each output. It reports the original cases separately from the additional checks. The baseline is the outcome you recorded, so preserve its provenance.

## Review a release

The ZIP contains the main project files, declared examples, engineering notes and a workshop folder with prototype code, evidence and replay cases. For review, compare the code to the written design and use the isolated Studio runner for untrusted work. The saved release keeps the revision that earned credit. A later draft does not silently replace it.

Have another person pick a new input before seeing your predictions. Ask them to challenge one assumption in the comparison, propose a cheaper alternative and name a reason to withhold the release. Record what changed after that discussion. A good defense identifies an observation that would change the decision and explains how to roll back safely.

The automatic checks verify executable behavior and the presence of required evidence. Assess originality, design quality, field observations and the strength of the argument through inspection and independent reproduction.
