# Day 1 · Read a Python program like a shift report

**January 1, 2027 · Python comprehension · 10–15 minutes**

A home health office starts with 18 visits on its schedule. Nine are added and five are canceled. How many visits go on each of five schedules in the first equal round? How many still need a slot?

Your goal is to trace a short program, predict its exact output and explain which line determined each answer. The examples use fictional counts. You can finish with a pencil or your phone.

## 1. Read the names and values

```python
opening = "18"
added = 9
total = int(opening) + added
print(total)
```

| Python term | How to read it | Scheduling equivalent |
| --- | --- | --- |
| Variable | `opening` is a name that refers to a value. | A labeled field on the shift report |
| Assignment | `=` evaluates the right side, then gives the result the name on the left. | Entering a value in a field |
| String (`str`) | `"18"` is text. The quotes mark its boundaries. | Digits imported from a text field |
| Integer (`int`) | `9` is a whole number. | A count you can add to the schedule |
| Type conversion | `int(opening)` turns the digits into a number for this calculation. | Reading the imported field as a count |
| Function call | `print(total)` displays the value passed inside the parentheses. | Showing the updated count on a screen |

The third line becomes `int("18") + 9`, then `18 + 9`, then `27`. The name `opening` still refers to the text `"18"`. The new name `total` refers to the integer `27`.

### Checkpoint 1 · Same digits, different operations

Predict both printed lines. Look for quotation marks before deciding what `+` does.

```python
visits = "12"
print(visits + "3")
print(int(visits) + 3)
```

<details>
<summary>Check the two lines</summary>

```text
123
15
```

With two strings, `+` performs **concatenation**. It joins the characters. With two integers, `+` performs **addition**. The quotes in the Python source tell you the type. A plain `print()` of a string leaves out those surrounding quotes.

</details>

## 2. Trace a change to the schedule

**Program state** includes the values each name refers to at a given moment. Think of a snapshot of a shift report. **Code tracing** means following the changes one statement at a time.

```python
opening = "18"
added = 9
canceled = 5
total = int(opening) + added
total = total - canceled
print(opening)
print(total)
```

| After line | `opening` | `added` | `canceled` | `total` |
| --- | --- | --- | --- | --- |
| 1 | `"18"` | unset | unset | unset |
| 2 | `"18"` | `9` | unset | unset |
| 3 | `"18"` | `9` | `5` | unset |
| 4 | `"18"` | `9` | `5` | `27` |
| 5 | `"18"` | `9` | `5` | `22` |

Line 5 is **reassignment**. Read the right side using the current value of `total`. Subtract five from 27, then replace the value associated with `total` with 22. The two printed lines are `18` and `22`.

### Checkpoint 2 · Which name changed?

Predict the three printed lines. Track each name separately.

```python
visits = 16
original = visits
visits = visits + 7
remaining = visits - 3
print(original)
print(visits)
print(remaining)
```

<details>
<summary>Check the three names</summary>

```text
16
23
20
```

At line 2, both names refer to the integer `16`. Line 3 reassigns only `visits`. Line 4 calculates `23 - 3` and assigns the result to a new name.

</details>

## 3. Choose the operation that answers the question

The revised schedule contains 22 visits. Five people share the first round equally.

| Scheduling question | Python operation | Result |
| --- | --- | --- |
| What is the average? | True division, `22 / 5` | `4.4`, a floating-point number (`float`) |
| How many whole visits does each person get in that round? | Floor division, `22 // 5` | `4` |
| How many visits are left over? | Modulo, `22 % 5` | `2` |

You can verify the counts by reconstructing the schedule. Five people with four visits each account for 20 visits. Two still need a slot. In Python, `5 * 4 + 2` gives `22`. **Operator precedence** makes multiplication happen before addition here. Parentheses let you group a calculation explicitly.

### Checkpoint 3 · Predict the allocation

Predict each printed line and name its operation.

```python
print(27 / 4)
print(27 // 4)
print(27 % 4)
```

<details>
<summary>Check the allocation</summary>

```text
6.75
6
3
```

True division gives the average, floor division gives the whole visits in each equal share, and modulo gives the remainder. Check your work with `4 * 6 + 3`.

</details>

## 4. Follow a decision

Suppose a fictional office highlights a schedule when every person has at least four visits in the first round and additional visits remain.

```python
assigned = 4
remaining = 2
if assigned >= 4 and remaining > 0:
    print("Review schedule")
else:
    print("No flag")
print("Checked")
```

The **comparison operator** `>=` includes equality. The comparison `4 >= 4` evaluates to `True`. So does `2 > 0`. These are **Boolean** values, which can be `True` or `False`. The **logical operator** `and` requires both comparisons to be true here.

**Conditional branching** selects the first matching path. `if` starts the decision, an optional `elif` tests another condition, and `else` handles the fallback. The colon starts a block and **indentation** shows which statements belong to it. The last line sits outside the decision, so the program prints `Review schedule` followed by `Checked`.

### Checkpoint 4 · Trace the whole shift

Start with a fresh program. Record `total` after each assignment, calculate `assigned` and `remaining`, then predict the exact three printed lines. Which value would change if you used the opening count for the allocation?

```python
opening = "19"
total = int(opening) + 8
total = total - 3
staff = 5
assigned = total // staff
remaining = total % staff

if assigned >= 5:
    print("Five or more each")
elif remaining > 0:
    print("Visits left")
else:
    print("Even split")

print(assigned)
print(remaining)
```

<details>
<summary>Check the trace and output</summary>

The two values of `total` are `27` and `24`. The equal share is `4` and the remainder is `4`. The first condition is false. The second is true.

```text
Visits left
4
4
```

Using the opening count of 19 would produce a share of 3 with 4 left. The printed message and the remainder would still look right. Checking the value of `total` before division exposes the first mistake.

</details>

## Curriculum design note

Early predictions showed that a learner could divide correctly while carrying forward the opening count. A side-by-side trace of new names and reassignment helped separate those operations. Keep the intermediate values visible during instruction. During assessment, ask for the first value that changed and avoid counting every later consequence as a separate misconception.

**Next session.** Use a new setting, such as distributing referral packets across review queues. Ask for a prediction before showing a trace. Check a case with no remainder and a case exactly on the comparison boundary. If the count is wrong, revisit reassignment. If the count is right but the distribution is wrong, isolate the division operators. Track recognition of terminology separately from independent prediction.
