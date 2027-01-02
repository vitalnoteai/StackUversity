# Day 2 · Which count goes on the board?

**January 2, 2027 · Read and predict · 5–8 minutes**

Start in **Quiz**. Predict both packet runs before checking either. Then try the label pair. This lesson explains the rules afterward.

## 1. A home health handoff

A fictional office has 14 referral packets. Three more arrive before four reviewers divide the work. The intake log keeps its original count. The live queue changes.

```python
opening = 14
queue = opening
queue = queue + 3
share = queue // 4
left = queue % 4
print(opening)
print(queue)
print(share)
print(left)
if left > 0:
    print("Hold")
else:
    print("Clear")
```

| Code | Technical term | What the office sees |
| --- | --- | --- |
| `queue = opening` | Assignment | Both names refer to 14 at this point. |
| `queue = queue + 3` | Reassignment | Read 14, add 3, then put 17 under queue. The intake log still says 14. |
| `queue // 4` | Floor division | Each reviewer gets 4 whole packets. |
| `queue % 4` | Modulo | One packet remains after that round. |
| `left > 0` | Boolean comparison | One is greater than zero, so the if branch runs. |

The printed lines are

```text
14
17
4
1
Hold
```

**Check the handoff.** Four reviewers with four packets each plus one unassigned packet account for 17. The equation `4 * share + left == queue` checks the split. Check the queue against the arrivals separately. A perfect split of the wrong count can still balance.

### Checkpoint · A cancellation

Predict the three lines before opening the answer.

```python
visits = 31
visits = visits - 6
print(visits)
print(visits // 6)
print(visits % 6)
```

<details>
<summary>Check the current count and split</summary>

```text
25
4
1
```

Using 31 would also leave one. Only 25 matches the cancellations. Six groups of four plus one rebuild 25.

</details>

## 2. A label and a count

A text field can preserve leading zeros. **Type conversion** with `int()` gives you an integer for arithmetic. The **assignment target** is the name to the left of `=`. That name receives the result.

### Checkpoint · Which field changes?

Predict both lines. Then change only the name to the left of the third equals sign from `count` to `label` and start again.

```python
label = "012"
count = 0
count = int(label) + 2
print(label)
print(count)
```

<details>
<summary>Compare the two runs</summary>

The first prints `012` then `14`. The second prints `14` then `0`. Both runs calculate 14. In the second, reassigning label replaces its reference to the text. No line updates count after initialization.

</details>

## 3. When is the threshold reached?

A fictional callback queue flags a score at or above 80. A **threshold** is the cutoff used by the decision rule. The **comparison operator** `>=` includes the cutoff itself.

```python
score = 80
if score >= 80:
    print("Flag")
else:
    print("Wait")
print("Logged")
```

<details>
<summary>Check the branch and the last line</summary>

It prints `Flag` then `Logged`. The final line has no indentation, so it runs after either branch. A strict `>` would send this same score to Wait.

</details>

## Curriculum design note

D01-Q01 comes first. Hold both predictions until submission. A changed branch alone cannot identify the mistake. If the count diverges, provide only that count and collect the split again before explaining. D01-Q02 changes only the assignment target. Record prior help separately. The worked example, guided trace and multiple-choice practice provide different levels of support.
