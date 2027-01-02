# Day 2 · Which count goes on the board?

**January 2, 2027 · Optional field guide · 5 minutes**

Start in **Shift**. Make both pairs of predictions, then play the guided round and the challenge. Come back here to work through any step that felt tricky.

## 1. A home health handoff

A fictional home health office opens with 14 referral packets. Three more arrive. Four reviewers each take the same number of whole packets. Can you clear the queue?

Read from top to bottom. A **variable** is a name for a value. For each **assignment** (`=`), work out the right side first. The name on the left receives that value.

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

`queue = opening` gives both names the value 14. Line 3 is **reassignment**. Python reads the current `queue`, adds 3, then assigns 17 back to `queue`. The opening log still shows 14.

### Three questions about the same queue

| Python | What it tells you |
| --- | --- |
| `17 / 4` | True division gives the average, 4.25 packets. |
| `17 // 4` | Floor division rounds down to 4 whole packets each. |
| `17 % 4` | Modulo gives the remainder, 1 packet still waiting. |

Each `print()` call displays the value inside its parentheses on a new line. Quotes mark text in the code. They disappear in the output.

`if left > 0:` asks whether more than zero packets remain. The comparison gives a **Boolean** value, `True` or `False`. A colon starts a block. The indented lines belong to that block. Python runs the `if` block when true and the `else` block otherwise.

**Output** · One packet still needs a reviewer.

```text
14
17
4
1
Hold
```

**Check the handoff.** First, 14 plus 3 arrivals gives 17. Then check `4 * share + left == queue`. Python multiplies first (`*`), adds the leftover packet and tests equality (`==`). The 16 assigned packets and one waiting account for all 17.

### Checkpoint · A cancellation

Six of 31 visits are canceled. The minus sign subtracts them. Predict all three lines before opening the answer.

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

Both 31 and 25 leave one when divided by six. The first printed line tells you which count Python used. Six groups of four plus one rebuild 25.

</details>

## 2. A label and a count

An intake file records a packet count as `"012"`. This **string** (`str`) keeps the leading zero. The call `int(label)` converts those digits to the **integer** (`int`) 12 for arithmetic. The original text stays in `label` until you assign something else to it.

### Checkpoint · Which field changes?

Predict both printed lines. Then imagine changing just the **assignment target**, the name left of `=` on line 3, from `count` to `label`. Start again at line 1.

```python
label = "012"
count = 0
count = int(label) + 2
print(label)
print(count)
```

<details>
<summary>Compare the two runs</summary>

The first run prints `012` then `14`. The calculation puts 14 in `count`.

The second run prints `14` then `0`. The same calculation now puts 14 in `label`. The last assignment to `count` was on line 2.

</details>

## 3. When is the threshold reached?

A fictional callback queue flags a score at or above 80. That cutoff is the **threshold**. The comparison `>=` means greater than or equal to. Predict every printed line at exactly 80.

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

It prints `Flag` then `Logged`. The last line returns to the left margin. This **dedent** ends the indented block, so the last line runs after either branch. Change `>=` to `>` and the same score prints `Wait` then `Logged`.

</details>

### From a score to a task

A **task router** decides where work goes next. Imagine one row in a task table. The ID `"012"` is a string so you can look it up exactly. The score `80` is an integer so you can compare it with a threshold.

An AI assistant could suggest an action for that row. Here the score is supplied, and a fixed Python rule prints `Flag`. This example calls no live AI and sends no task. Even `Logged` is just text on the screen.

## Curriculum design note

D01-Q01 comes first. Hold both predictions until submission. A changed branch alone cannot identify the mistake. If the count diverges, provide only that count and collect the split again before explaining. D01-Q02 changes only the assignment target. Record prior help separately. The worked example, guided trace and multiple-choice practice provide different levels of support.
