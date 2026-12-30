import type { Unit } from "./model.ts";

export const waiting: Unit = {
  "name": "Do useful work while waiting",
  "purpose": "Decide which jobs can share memory, which need separate workers and which can take turns while waiting for answers.",
  "finish": "Build a batch checker that limits simultaneous work, reports failures and stops waiting on time.",
  "reference": "https://docs.python.org/3/library/asyncio-task.html",
  "lessons": [
    {
      "key": "thread-pool",
      "title": "Read independent files with threads",
      "needs": [
        68,
        126,
        147,
        155
      ],
      "story": "Use two worker threads to read separate files and keep their replies in the right order.",
      "idea": "One program can have several threads. They share memory, so while one waits for a file, another can begin a different read. A thread pool limits how many workers you allow at once.",
      "why": "Give `pool.map` a function and the inputs it should receive. It returns answers in input order even if a later job finishes first. The phone lab runs the jobs in sequence to check the code. Use the downloaded example to see real desktop threads.",
      "everyday": "Two clerks fetch folders from different shelves. The person at the counter still lays the replies out in the order you requested them.",
      "tip": "Threads can help with waiting. The paperwork of starting workers can cost more than a tiny read. Measure the real task on your computer before claiming a speedup.",
      "demo": [
        [
          "from concurrent.futures import ThreadPoolExecutor\nfrom pathlib import Path\nPath(\"a.txt\").write_text(\"Tea\", encoding=\"utf-8\")\nPath(\"b.txt\").write_text(\"Soup\", encoding=\"utf-8\")",
          "Two separate jobs",
          "Create two small files. Each can be read without waiting for the other file’s answer."
        ],
        [
          "def read(name):\n    return Path(name).read_text(encoding=\"utf-8\")",
          "Define one job",
          "A worker will call this function with one name at a time."
        ],
        [
          "with ThreadPoolExecutor(max_workers=2) as pool:\n    answers = list(pool.map(read, [\"a.txt\", \"b.txt\"]))\nprint(answers)",
          "Collect in input order",
          "At most two threads work at once on desktop. map gives back answers in the order of the names. Leaving with closes the pool."
        ]
      ],
      "output": "['Tea', 'Soup']",
      "change": [
        "[\"a.txt\", \"b.txt\"]",
        "[\"b.txt\", \"a.txt\"]",
        "['Soup', 'Tea']",
        "Reversing the input reverses the returned list. Completion speed cannot change that order."
      ],
      "predict": [
        "from concurrent.futures import ThreadPoolExecutor\nwith ThreadPoolExecutor(max_workers=2) as pool:\n    print(list(pool.map(len, [\"blue\", \"a\"])))",
        "[4, 1]",
        "The shorter job may be quicker. map still returns the length of blue first."
      ],
      "job": "Use the supplied `read` function in `labels(names)`. Open a `ThreadPoolExecutor` with two workers in a `with` block. Map read over the names and return a list of replies in input order, including repeats.",
      "starter": "from concurrent.futures import ThreadPoolExecutor\nfrom pathlib import Path\n\ndef read(name):\n    return Path(name).read_text(encoding=\"utf-8\").strip()\n\ndef labels(names):\n    return []",
      "hint": "Pass read itself to map, then the list of names. Collect the results before leaving the with block.",
      "checks": [
        {
          "call": "labels([\"b.txt\", \"a.txt\"])",
          "want": [
            "Late",
            "Day"
          ],
          "files": {
            "a.txt": "Day\n",
            "b.txt": " Late "
          },
          "verify": "pool=_desk[\"pools\"][-1]\nassert pool.kind==\"thread\" and pool.limit==2 and pool.closed, \"Use a two-worker thread pool and close it with a with block.\"\nassert len(pool.jobs)==2, \"Submit one job per input.\"\nassert all(job[0] is read for job in pool.jobs), \"Send read itself to the workers.\"\nevidence=\"Checked 2 jobs with the thread pool in the sequential browser lab.\""
        },
        {
          "call": "labels([])",
          "want": []
        },
        {
          "call": "labels([\"one.txt\",\"one.txt\",\"two.txt\"])",
          "want": [
            "Café",
            "Café",
            "UK"
          ],
          "files": {
            "one.txt": "Café",
            "two.txt": "UK\n"
          },
          "verify": "pool=_desk[\"pools\"][-1]\nassert pool.kind==\"thread\" and pool.limit==2 and pool.closed, \"Use a two-worker thread pool and close it with a with block.\"\nassert len(pool.jobs)==3, \"Submit one job per input.\"\nassert all(job[0] is read for job in pool.jobs), \"Send read itself to the workers.\"\nevidence=\"Checked 3 jobs with the thread pool in the sequential browser lab.\""
        }
      ],
      "reference": "https://docs.python.org/3/library/concurrent.futures.html#threadpoolexecutor",
      "desktop": "threads",
      "uses": [
        "With",
        "call:ThreadPoolExecutor",
        "call:map"
      ],
      "trap": "Calling read while preparing the job does the work before the thread gets it. Give map the function and let the pool call it."
    },
    {
      "key": "shared-count",
      "title": "Collect results without a race",
      "needs": [
        123,
        143,
        149,
        156
      ],
      "story": "Avoid lost updates by letting workers return answers and combining them in one place.",
      "idea": "Two threads can both read a shared total before either writes its update. One update can disappear. That timing-dependent mistake is called a race condition. Give each worker its own answer and combine them in one place.",
      "why": "`submit` sends one job and returns a future, a handle for its eventual answer. Start all the jobs first. Calling `result()` waits for that answer and surfaces any error. Only the parent adds the results.",
      "everyday": "Two clerks each count their stack on a separate slip. The manager adds the two slips. Nobody has to erase and rewrite the same total at the same time.",
      "tip": "The browser runs the jobs one by one, so a passing run cannot rule out races. Returning independent answers removes the need for shared updates in this job.",
      "demo": [
        [
          "from concurrent.futures import ThreadPoolExecutor\nbatches = [[\"A\", \"B\"], [\"C\"]]",
          "Split the work",
          "Two groups can be counted independently. Neither count needs to edit the other group."
        ],
        [
          "with ThreadPoolExecutor(max_workers=2) as pool:\n    jobs = [pool.submit(len, group) for group in batches]",
          "Keep the claim slips",
          "Each call schedules len for one group and returns a future. Keep them all before asking any for an answer."
        ],
        [
          "    counts = [job.result() for job in jobs]\nprint(sum(counts))",
          "Add in one place",
          "Collect the two individual counts and add them once. The worker threads never write to a shared counter."
        ]
      ],
      "output": "3",
      "change": [
        "[\"C\"]",
        "[\"C\", \"D\", \"E\"]",
        "5",
        "The second count grew from one to three. The parent still adds exactly two answers."
      ],
      "predict": [
        "from concurrent.futures import ThreadPoolExecutor\nwith ThreadPoolExecutor(max_workers=2) as pool:\n    job = pool.submit(len, [\"A\", \"B\"])\n    print(job.result() + 1)",
        "3",
        "The future’s result is two. The addition happens after that answer arrives."
      ],
      "job": "Write `total(batches)` with a two-worker thread pool. Submit one call to the supplied `count` for every batch before asking any future for its result. Add the returned counts in the caller. Return zero for no batches.",
      "starter": "from concurrent.futures import ThreadPoolExecutor\n\ndef count(batch):\n    return len(batch)\n\ndef total(batches):\n    return 0",
      "hint": "Make a list of futures in one pass. Get their results in a separate pass and use sum. Use with so the pool closes.",
      "checks": [
        {
          "call": "total([[\"tea\",\"tea\"],[\"pie\"]])",
          "want": 3,
          "verify": "pool=_desk[\"pools\"][-1]\nassert pool.kind==\"thread\" and pool.limit==2 and pool.closed, \"Use a two-worker thread pool and close it with a with block.\"\nassert len(pool.jobs)==2, \"Submit one job per input.\"\nassert all(job[0] is count for job in pool.jobs), \"Send count itself to the workers.\"\nevidence=\"Checked 2 jobs with the thread pool in the sequential browser lab.\"\nassert pool.retrievals == [2,2], \"Submit both jobs before collecting answers.\""
        },
        {
          "call": "total([])",
          "want": 0
        },
        {
          "call": "total([[], [\"red\"], [\"a\", \"b\", \"c\"]])",
          "want": 4,
          "verify": "pool=_desk[\"pools\"][-1]\nassert pool.kind==\"thread\" and pool.limit==2 and pool.closed, \"Use a two-worker thread pool and close it with a with block.\"\nassert len(pool.jobs)==3, \"Submit one job per input.\"\nassert all(job[0] is count for job in pool.jobs), \"Send count itself to the workers.\"\nevidence=\"Checked 3 jobs with the thread pool in the sequential browser lab.\"\nassert pool.retrievals == [3,3,3], \"Start all jobs before collecting.\""
        }
      ],
      "reference": "https://docs.python.org/3/library/concurrent.futures.html#future-objects",
      "desktop": "threads",
      "uses": [
        "With",
        "call:submit",
        "call:result"
      ],
      "trap": "Waiting on the first result before submitting the next job stops the two tasks from overlapping."
    },
    {
      "key": "process-pool",
      "title": "Split heavy calculations across processes",
      "needs": [
        90,
        97,
        142,
        149,
        155,
        156
      ],
      "story": "Use separate Python processes for independent calculations and prevent each worker from starting more workers.",
      "idea": "Two long Python calculations can compete for one interpreter’s attention. Multiprocessing gives separate Python processes their own memory and interpreters. Each can work on a different piece and return its answer.",
      "why": "Use `ProcessPoolExecutor` for independent calculations big enough to justify startup and copying. Give it a top-level function and simple inputs it can send to another process. The browser checks those calls one by one. A saved script on a computer can run real processes.",
      "everyday": "Give two survey teams different districts. Each team brings back a count. They have separate notebooks, so changing a note on one team’s page leaves the other team’s page alone.",
      "tip": "Run this from a saved file on a computer. The small numbers make the answers easy to check. Starting processes for such small jobs often takes longer than doing the work directly.",
      "demo": [
        [
          "from concurrent.futures import ProcessPoolExecutor\n\ndef cubes(limit):\n    return sum(n ** 3 for n in range(1, limit + 1))",
          "One independent calculation",
          "Each worker can find this function at the top level of the file. It adds cubes from one through the given limit."
        ],
        [
          "if __name__ == \"__main__\":",
          "Start only once",
          "A new Python process may import this file. Only the original launch should create the pool."
        ],
        [
          "    with ProcessPoolExecutor(max_workers=2) as pool:\n        totals = list(pool.map(cubes, [2, 3]))\n    print(totals)",
          "Divide the number work",
          "Each process receives one limit and returns one total. Two gives 1 + 8. Three adds another 27."
        ]
      ],
      "output": "[9, 36]",
      "change": [
        "[2, 3]",
        "[1, 2]",
        "[1, 9]",
        "The first worker now adds just one cube. The second worker adds the first two cubes."
      ],
      "predict": [
        "from concurrent.futures import ProcessPoolExecutor\ndef square(n):\n    return n * n\nif __name__ == \"__main__\":\n    with ProcessPoolExecutor(max_workers=2) as pool:\n        print(list(pool.map(square, [4, 2])))",
        "[16, 4]",
        "Each worker receives one input. The list keeps their original order."
      ],
      "job": "Finish `batch(limits)` in `workers.py`. Use a two-worker `ProcessPoolExecutor` inside `with` and map the supplied top-level `squares` function over the limits. Return a list in order. Keep the example under its direct-launch guard.",
      "starter": "from concurrent.futures import ProcessPoolExecutor\n\ndef squares(limit):\n    return sum(n * n for n in range(1, limit + 1))\n\ndef batch(limits):\n    return []\n\nif __name__ == \"__main__\":\n    print(batch([2, 3]))",
      "hint": "Reuse the map pattern from the file readers. Change which kind of pool owns the workers. Keep squares outside batch.",
      "checks": [
        {
          "call": "batch([2, 4])",
          "want": [
            5,
            30
          ],
          "verify": "pool=_desk[\"pools\"][-1]\nassert pool.kind==\"process\" and pool.limit==2 and pool.closed, \"Use a two-worker process pool and close it with a with block.\"\nassert len(pool.jobs)==2, \"Submit one job per input.\"\nassert all(job[0] is squares for job in pool.jobs), \"Send squares itself to the workers.\"\nevidence=\"Checked 2 jobs with the process pool in the sequential browser lab.\"\nimport ast\nsource=ast.parse(open(\"workers.py\").read())\nguards=[n for n in source.body if isinstance(n,ast.If) and \"__name__\" in ast.unparse(n.test) and \"__main__\" in ast.unparse(n.test)]\nassert guards and any(isinstance(t,ast.Call) and getattr(t.func,\"id\",\"\")==\"batch\" for g in guards for t in ast.walk(g)), \"Keep the demonstration under the direct-launch guard.\"\nassert _desk[\"pools\"][0].kind==\"process\" and len(_desk[\"pools\"])==2, \"Run the demo once and handle the lab input separately.\""
        },
        {
          "call": "batch([])",
          "want": [],
          "verify": "assert _desk[\"pools\"][0].closed, \"The example pool should close before the next call.\""
        },
        {
          "call": "batch([3, 1, 0])",
          "want": [
            14,
            1,
            0
          ],
          "verify": "pool=_desk[\"pools\"][-1]\nassert pool.kind==\"process\" and pool.limit==2 and pool.closed, \"Use a two-worker process pool and close it with a with block.\"\nassert len(pool.jobs)==3, \"Submit one job per input.\"\nassert all(job[0] is squares for job in pool.jobs), \"Send squares itself to the workers.\"\nevidence=\"Checked 3 jobs with the process pool in the sequential browser lab.\""
        }
      ],
      "reference": "https://docs.python.org/3/library/concurrent.futures.html#processpoolexecutor",
      "desktop": "processes",
      "file": "workers.py",
      "uses": [
        "With",
        "call:ProcessPoolExecutor",
        "call:map"
      ],
      "trap": "A lambda or a function hidden inside another function can be unavailable to new processes. Keep the worker at the top of an importable file."
    },
    {
      "key": "choose-workers",
      "title": "Choose the workers for a mixed job",
      "needs": [
        84,
        119,
        126,
        150,
        155,
        156,
        157,
        158
      ],
      "story": "Choose a pool for each job, collect results in order and reject unknown jobs.",
      "idea": "A daily report reads files and then performs calculations. The right way to divide the work depends on where time goes. Waiting on independent files and spending time on long calculations are different problems.",
      "why": "A thread pool shares memory while workers wait on files. A process pool can spread number work across interpreters. Let the caller identify the job, then give it the matching worker function and pool.",
      "everyday": "A manager can ask colleagues in one office to wait on separate phone calls. A long inventory count can be split across separate teams that bring back totals.",
      "tip": "Time the entire job on a computer, including setup and transfer. The phone lab checks your choice and runs each job in turn. It cannot measure real overlap.",
      "demo": [
        [
          "from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor\n\ndef square(n):\n    return n * n",
          "A reusable calculation",
          "Remember to put the job where a separate process can import it."
        ],
        [
          "def send(pool_type, rule, data):\n    with pool_type(max_workers=2) as pool:\n        return list(pool.map(rule, data))",
          "Reuse the setup",
          "A class can be passed to a function too. Call the supplied class to make a pool. Give that pool the work."
        ],
        [
          "if __name__ == \"__main__\":\n    print(send(ProcessPoolExecutor, square, [2, 5]))",
          "Choose a worker",
          "Use this tiny example to check the wiring. In a real report you would first measure whether the job was large enough."
        ]
      ],
      "output": "[4, 25]",
      "change": [
        "send(ProcessPoolExecutor",
        "send(ThreadPoolExecutor",
        "[4, 25]",
        "Both kinds can give correct squares. Switching workers changes how the work runs on a computer. The numbers alone cannot tell you which was faster."
      ],
      "predict": [
        "kind = \"files\"\nif kind == \"files\":\n    print(\"Threads\")\nelse:\n    print(\"Processes\")",
        "Threads",
        "This report has identified file waiting as the job."
      ],
      "job": "Complete `run(kind, items)`. For `\"files\"` use two threads with `read`. For `\"math\"` use two processes with `calculate`. Return results in order. Close the pool using `with`. Refuse any other kind with `ValueError` before creating a pool.",
      "starter": "from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor\nfrom pathlib import Path\n\ndef read(name):\n    return Path(name).read_text(encoding=\"utf-8\").strip()\n\ndef calculate(n):\n    return sum(i * i for i in range(1, n + 1))\n\ndef run(kind, items):\n    pass",
      "hint": "Choose the pool class and the function together. Then use one with block and one map call for either choice.",
      "checks": [
        {
          "call": "run(\"files\", [\"b.txt\",\"a.txt\"])",
          "want": [
            "Blue",
            "Amber"
          ],
          "files": {
            "a.txt": "Amber\n",
            "b.txt": "Blue"
          },
          "verify": "pool=_desk[\"pools\"][-1]\nassert pool.kind==\"thread\" and pool.limit==2 and pool.closed, \"Use a two-worker thread pool and close it with a with block.\"\nassert len(pool.jobs)==2, \"Submit one job per input.\"\nassert all(job[0] is read for job in pool.jobs), \"Send read itself to the workers.\"\nevidence=\"Checked 2 jobs with the thread pool in the sequential browser lab.\""
        },
        {
          "call": "run(\"math\", [1,3,2])",
          "want": [
            1,
            14,
            5
          ],
          "verify": "pool=_desk[\"pools\"][-1]\nassert pool.kind==\"process\" and pool.limit==2 and pool.closed, \"Use a two-worker process pool and close it with a with block.\"\nassert len(pool.jobs)==3, \"Submit one job per input.\"\nassert all(job[0] is calculate for job in pool.jobs), \"Send calculate itself to the workers.\"\nevidence=\"Checked 3 jobs with the process pool in the sequential browser lab.\""
        },
        {
          "label": "Try a job named fake. Refuse it before opening a pool.",
          "want": "Refused an unknown job",
          "verify": "try:\n    run(\"fake\", [])\nexcept ValueError:\n    assert not _desk[\"pools\"], \"Check the job name before you start a pool.\"\n    result=\"Refused an unknown job\"\nelse:\n    raise AssertionError(\"Reject unknown jobs with ValueError.\")"
        },
        {
          "call": "run(\"files\", [])",
          "want": []
        }
      ],
      "reference": "https://docs.python.org/3/library/concurrent.futures.html",
      "desktop": "pools",
      "uses": [
        "With",
        "call:map"
      ],
      "trap": "Sending a large data set to a process for a few additions can cost more than the calculation. Measure a realistic sample before deciding."
    },
    {
      "key": "await",
      "title": "Wait for an answer",
      "needs": [
        23,
        88,
        126,
        134,
        155,
        159
      ],
      "story": "Ask for a result that won’t be ready immediately.",
      "why": "Calling an async function makes a pending piece of work called a coroutine. Await lets it run and gets the eventual answer. The lab already runs the scheduler, called the event loop, so you can use await on the last line here.",
      "everyday": "A waiter hands a ticket to the kitchen. The waiter can serve another table while the cook is busy, then come back to collect the finished meal.",
      "tip": "On your own computer, a plain Python script usually starts the outer async function with `asyncio.run(main())`. The built-in lab already has a running loop, so use `await main()` here.",
      "idea": "A faster search won’t help when you’re waiting for someone else’s reply. Use `async def` to describe a job that can pause and `await` where it needs an answer. While the job waits, Python can give other ready jobs a turn. The practice desk uses local waits. It sends no real messages.",
      "demo": [
        [
          "import asyncio",
          "Scheduler",
          "This module gives you Python tools for coordinating work that can pause."
        ],
        [
          "async def reply(name):",
          "A job that can wait",
          "The space between async and def matters. Calling reply creates a coroutine."
        ],
        [
          "    await asyncio.sleep(0)\n    return f\"Ready {name}\"",
          "Yield a turn",
          "A sleep of zero gives other ready work a chance to run. The next line produces the reply."
        ],
        [
          "message = await reply(\"Lee\")\nprint(message)",
          "Collect",
          "Wait for the answer before displaying it. The lab supports await outside a function."
        ]
      ],
      "output": "Ready Lee",
      "change": [
        "reply(\"Lee\")",
        "reply(\"Ana\")",
        "Ready Ana",
        "A different request travels through the same pause and comes back with its own name."
      ],
      "predict": [
        "import asyncio\nasync def read():\n    await asyncio.sleep(0)\n    return 4\nprint(await read())",
        "4",
        "The display happens once the return value is ready."
      ],
      "job": "Complete `async def status(name)`. Use `await asyncio.sleep(0)` to give other work a turn, then return `Ready` followed by a space and the supplied name. The lab awaits your function.",
      "starter": "import asyncio\n\nasync def status(name):\n    return name",
      "hint": "Place the pause inside the async function, then build the message after that pause.",
      "checks": [
        {
          "call": "status(\"Kim\")",
          "want": "Ready Kim",
          "verify": "import inspect\nassert inspect.iscoroutinefunction(status),\"Define status with async def.\""
        },
        {
          "call": "status(\"Bay 4\")",
          "want": "Ready Bay 4"
        },
        {
          "call": "status(\"D\")",
          "want": "Ready D"
        }
      ],
      "uses": [
        "AsyncFunctionDef",
        "Await",
        "call:sleep"
      ],
      "trap": "Calling an async function without awaiting or scheduling it leaves you holding a coroutine. The body has not supplied its answer yet."
    },
    {
      "key": "in-order",
      "title": "Keep dependent steps in order",
      "needs": [
        88,
        126,
        160
      ],
      "story": "Use the first reply to prepare the next request.",
      "why": "The desk needs a room code before it can ask whether that room is free. The first await gives you the code. The second uses that actual value. Starting the second request earlier would leave it without the required information.",
      "everyday": "You need a parcel’s tracking number before you can look up its journey. Two calls can both involve waiting and still need to happen in order.",
      "tip": "Draw an arrow between two jobs if one needs the other’s answer. An arrow gives you a reason to wait before starting the next one.",
      "idea": "Some jobs depend on an earlier answer. In that case, wait for the first result and pass it into the next operation. This is sequential work. Writing `async` allows a pause. It doesn’t change which facts you need first.",
      "demo": [
        [
          "async def room(name):\n    return \"West\"",
          "Look up",
          "The first service supplies a room code for the guest."
        ],
        [
          "async def check(code):\n    return f\"{code} open\"",
          "Ask",
          "The next service expects that room code."
        ],
        [
          "async def plan(name):\n    code = await room(name)\n    return await check(code)",
          "Connect",
          "The second call waits until the name has become a room code."
        ],
        [
          "print(await plan(\"Jo\"))",
          "Use",
          "Collect the finished answer from the plan."
        ]
      ],
      "output": "West open",
      "change": [
        "return \"West\"",
        "return \"East\"",
        "East open",
        "The next request uses the returned code, so a change to the first reply reaches the final display."
      ],
      "predict": [
        "async def add(n):\n    return n + 1\nfirst = await add(3)\nprint(await add(first))",
        "5",
        "Finish the first addition before starting the second one."
      ],
      "job": "Write `async def route(name, find, check)`. The lab gives two async functions. Await `find(name)` once, then await `check` with the returned code. Return the second result. The first example finds room A for Lee.",
      "starter": "async def route(name, find, check):\n    return await check(name)",
      "hint": "Check which fact the second service expects. Is a name the same thing as a room code?",
      "checks": [
        {
          "call": "route(\"Lee\", find, check)",
          "want": "A ready",
          "before": "events=[]\nasync def find(name):\n    events.append(name)\n    return \"A\"\nasync def check(code):\n    events.append(code)\n    return code+\" ready\"",
          "verify": "assert events==[\"Lee\",\"A\"],\"Ask once for each answer and use them in order.\"",
          "label": "The first service gives A. The second adds the word ready."
        },
        {
          "call": "route(\"Lee\", find, check)",
          "want": "North ready",
          "before": "events=[]\nasync def find(name):\n    events.append(name)\n    return \"North\"\nasync def check(code):\n    events.append(code)\n    return code+\" ready\"",
          "verify": "assert events==[\"Lee\",\"North\"],\"Ask once for each answer and use them in order.\"",
          "label": "The first service gives North. The second adds the word ready."
        }
      ],
      "uses": [
        "AsyncFunctionDef",
        "Await"
      ],
      "trap": "The `return` line can also contain an await. Returning the pending operation itself would make the caller wait a second time."
    },
    {
      "key": "start-task",
      "title": "Start a job and come back to it",
      "needs": [
        92,
        126,
        160,
        161
      ],
      "story": "Let an independent job begin before you need its answer.",
      "why": "The desk asks for a map first, then prints its own message. The await gives the event loop a chance to finish the map request. The desk collects its answer using the same ticket.",
      "everyday": "Leave a coat at the checkroom and keep the numbered ticket. The attendant can put away the coat while you finish signing in. You need the ticket again to collect it.",
      "tip": "Keep a reference to every task you start. The caller must eventually collect it or deliberately stop it, including when the task fails.",
      "idea": "Sometimes a reply can be requested now while you handle another part of the job. `asyncio.create_task` schedules a coroutine to run when the event loop has a turn. Hold on to the task and await it when you need the result.",
      "demo": [
        [
          "import asyncio\nasync def fetch():\n    return \"Map\"",
          "An independent job",
          "This small request can start before we need its answer."
        ],
        [
          "ticket = asyncio.create_task(fetch())",
          "Schedule",
          "Call fetch to make its coroutine. Hand that coroutine to create_task. Keep the task under ticket."
        ],
        [
          "print(\"Desk\")",
          "Other work",
          "The current code can continue without waiting for the answer yet."
        ],
        [
          "print(await ticket)",
          "Collect",
          "Await the saved task. This retrieves its answer or reports its error."
        ]
      ],
      "output": "Desk\nMap",
      "change": [
        "print(\"Desk\")\nprint(await ticket)",
        "print(await ticket)\nprint(\"Desk\")",
        "Map\nDesk",
        "Moving the await changes when the main program uses the reply. The order of these two visible messages is under your control."
      ],
      "predict": [
        "import asyncio\nasync def read():\n    return 7\nt = asyncio.create_task(read())\nprint(1)\nprint(await t)",
        "1\n7",
        "The first print does not wait for the number."
      ],
      "job": "Use `asyncio.create_task` in `start(job, notes)`. Schedule `job()` once, append `desk` to the list, then await that task and return its result. The lab supplies an async function that returns a number.",
      "starter": "import asyncio\n\nasync def start(job, notes):\n    return await job()",
      "hint": "Save the task before appending the note. Collect the same task afterward without starting a second job.",
      "checks": [
        {
          "call": "start(job, notes)",
          "want": 3,
          "label": "The job returns 3.",
          "before": "import asyncio\nnotes=[]\nparent=asyncio.current_task()\nasync def job():\n    assert asyncio.current_task() is not parent,\"Schedule the job separately.\"\n    notes.append(\"job\")\n    return 3",
          "verify": "assert notes==[\"desk\",\"job\"], \"Leave the desk note before waiting and run only one job.\""
        },
        {
          "call": "start(job, notes)",
          "want": 9,
          "label": "The job returns 9.",
          "before": "import asyncio\nnotes=[]\nparent=asyncio.current_task()\nasync def job():\n    assert asyncio.current_task() is not parent,\"Schedule the job separately.\"\n    notes.append(\"job\")\n    return 9",
          "verify": "assert notes==[\"desk\",\"job\"], \"Leave the desk note before waiting and run only one job.\""
        }
      ],
      "uses": [
        "call:create_task",
        "Await"
      ],
      "trap": "Starting a task lets Python schedule it. A long calculation with no pause can still keep other tasks waiting."
    },
    {
      "key": "together",
      "title": "Start independent requests together",
      "needs": [
        125,
        143,
        160,
        161,
        162
      ],
      "story": "Ask about several rooms without making each wait for the previous one.",
      "why": "Each request already has the name it needs. Gather can run them together. It hands the answers back in input order even when one result arrives sooner.",
      "everyday": "You can ask three friends which time suits them without waiting for the first friend to reply before you ask the second.",
      "tip": "Write the names on a sheet before you start. Check that each reply ends up next to the right name, including when two names repeat.",
      "idea": "Independent tasks can take turns while the others wait. This is concurrency. `asyncio.gather` schedules the requests you give it and waits for the results. For a list of requests use a star to unpack them as separate arguments.",
      "demo": [
        [
          "import asyncio\nasync def room(name):\n    await asyncio.sleep(0)\n    return name.upper()",
          "One request",
          "Each request can pause without relying on another room’s result."
        ],
        [
          "calls = [room(n) for n in [\"oak\", \"bay\"]]",
          "Prepare",
          "Each call creates a coroutine. The list holds two pending jobs."
        ],
        [
          "answers = await asyncio.gather(*calls)",
          "Start together",
          "The star passes each pending job to gather. Await collects all the finished results."
        ],
        [
          "print(answers)",
          "Keep order",
          "The first result belongs to oak, the second to bay."
        ]
      ],
      "output": "['OAK', 'BAY']",
      "change": [
        "[\"oak\", \"bay\"]",
        "[\"bay\", \"oak\"]",
        "['BAY', 'OAK']",
        "The reply list follows the new request order."
      ],
      "predict": [
        "import asyncio\nasync def double(n):\n    return n * 2\nprint(await asyncio.gather(double(4), double(1)))",
        "[8, 2]",
        "The position of each call tells you where its answer goes."
      ],
      "job": "Write `async def together(names, ask)` using `asyncio.gather`. Ask every name once, allowing the requests to overlap, and return replies in the original order. The lab’s `ask` changes each name to uppercase. Empty input returns `[]`.",
      "starter": "import asyncio\n\nasync def together(names, ask):\n    replies = []\n    for name in names:\n        replies.append(await ask(name))\n    return replies",
      "hint": "Make the list of pending calls without awaiting inside the loop. Let gather schedule and collect them.",
      "checks": [
        {
          "call": "together([\"oak\",\"bay\"], ask)",
          "want": [
            "OAK",
            "BAY"
          ],
          "before": "import asyncio\nrunning=0\npeak=0\nasync def ask(n):\n    global running,peak\n    running+=1\n    peak=max(peak,running)\n    await asyncio.sleep(0)\n    running-=1\n    return n.upper()",
          "verify": "assert peak==2, \"Some requests were waiting for earlier replies. Schedule the independent calls together.\""
        },
        {
          "call": "together([\"b\",\"b\",\"a\"], ask)",
          "want": [
            "B",
            "B",
            "A"
          ],
          "before": "import asyncio\nrunning=0\npeak=0\nasync def ask(n):\n    global running,peak\n    running+=1\n    peak=max(peak,running)\n    await asyncio.sleep(0)\n    running-=1\n    return n.upper()",
          "verify": "assert peak==3, \"Some requests were waiting for earlier replies. Schedule the independent calls together.\""
        },
        {
          "call": "together([], ask)",
          "want": [],
          "before": "import asyncio\nrunning=0\npeak=0\nasync def ask(n):\n    global running,peak\n    running+=1\n    peak=max(peak,running)\n    await asyncio.sleep(0)\n    running-=1\n    return n.upper()",
          "verify": "assert peak==0, \"Some requests were waiting for earlier replies. Schedule the independent calls together.\""
        }
      ],
      "uses": [
        "Await",
        "call:gather"
      ],
      "trap": "An await inside an ordinary loop can finish each request before the next one starts. The right answers alone don’t prove the requests overlapped."
    },
    {
      "key": "partial-reply",
      "title": "Keep the good replies",
      "needs": [
        70,
        84,
        132,
        163
      ],
      "story": "Report one unavailable room without throwing away the other replies.",
      "why": "Put the recovery around one operation. Each call can then return its own useful label when an expected problem occurs. Gather still receives one result for each room. Unexpected programming errors keep their normal meaning.",
      "everyday": "One closed ticket window doesn’t mean every train is cancelled. Mark that window unavailable and leave the other answers in place.",
      "tip": "Test a successful reply, an expected outage and a completely different error. The last one should still reach somebody who can investigate it.",
      "idea": "A batch may contain both successes and failures. If one request raises an error, awaiting `gather` normally raises it to the caller. When a specific failure is expected, catch it inside a helper for one request and return a clear fallback in that position.",
      "demo": [
        [
          "import asyncio\nasync def request(name):\n    if name == \"Bay\":\n        raise ConnectionError(\"Offline\")\n    return name",
          "Simulate",
          "ConnectionError describes a connection problem. This example raises one locally for Bay."
        ],
        [
          "async def safe(name):\n    try:\n        return await request(name)\n    except ConnectionError:\n        return \"Unknown\"",
          "Protect one",
          "Handle exactly the expected problem and preserve other replies."
        ],
        [
          "print(await asyncio.gather(safe(\"Oak\"), safe(\"Bay\")))",
          "Combine",
          "One room reports its name. Bay gets the fallback."
        ]
      ],
      "output": "['Oak', 'Unknown']",
      "change": [
        "safe(\"Bay\")",
        "safe(\"Elm\")",
        "['Oak', 'Elm']",
        "Changing the second room removes the expected outage. Both replies now carry names."
      ],
      "predict": [
        "async def run():\n    try:\n        raise ConnectionError()\n    except ConnectionError:\n        return \"Later\"\nprint(await run())",
        "Later",
        "The handler returns the result for this one failed request."
      ],
      "job": "Complete `async def safe(name, ask)`. Return the reply from `ask(name)`. For `ConnectionError` return `Unavailable`. Other exceptions must reach the caller. The lab supplies a different service for each check.",
      "starter": "async def safe(name, ask):\n    return await ask(name)",
      "hint": "Put the await inside try. Catch only the exception that means the room could not be contacted.",
      "checks": [
        {
          "call": "safe(\"Bay\", ask)",
          "want": "Unavailable",
          "before": "async def ask(n):raise ConnectionError()",
          "label": "Bay is offline."
        },
        {
          "call": "safe(\"Oak\", ask)",
          "want": "OK Oak",
          "before": "async def ask(n):return \"OK \"+n"
        },
        {
          "call": "safe(\"Z\", ask)",
          "want": null,
          "before": "async def ask(n):raise ValueError(\"bad room\")",
          "raises": "ValueError"
        }
      ],
      "uses": [
        "Await",
        "Try"
      ],
      "trap": "A connection failure cannot tell you whether a room is full. An honest answer is that availability is unknown."
    },
    {
      "key": "time-limit",
      "title": "Give a slow request a limit",
      "needs": [
        70,
        160,
        164
      ],
      "story": "Stop waiting for a late reply and show an honest status.",
      "why": "The slow job would need a tenth of a second. The limit is one hundredth. Python asks it to stop and reports TimeoutError. A quicker job can still return a normal answer.",
      "everyday": "When a host cannot reach a guest by the agreed cutoff, the host records that the reply is late. Silence alone says nothing about the guest’s answer.",
      "tip": "Test both a quick answer and a request that never finishes on its own. A timeout is useful only if the caller can move on afterward.",
      "idea": "A service might never answer. Wrap the operation in `asyncio.wait_for` and give it a limit in seconds. When the time runs out, Python asks the operation to cancel and raises `TimeoutError` after cancellation finishes. A slow cleanup can take extra time.",
      "demo": [
        [
          "import asyncio\nasync def check():\n    await asyncio.sleep(0.1)\n    return \"Open\"",
          "A slow room",
          "One tenth of a second stands in for an outside service. The whole experiment stays on your device."
        ],
        [
          "try:\n    result = await asyncio.wait_for(check(), timeout=0.01)\n    print(result)",
          "Set a limit",
          "The pending call goes inside wait_for. The outer await waits for the result or an error."
        ],
        [
          "except TimeoutError:\n    print(\"Late\")",
          "Recover",
          "A timeout is a separate result from an actual answer."
        ]
      ],
      "output": "Late",
      "change": [
        "sleep(0.1)",
        "sleep(0)",
        "Open",
        "The answer is now available after a single turn, before the limit."
      ],
      "predict": [
        "import asyncio\nasync def data():\n    return 7\nprint(await asyncio.wait_for(data(), timeout=1))",
        "7",
        "The function returns immediately. The time limit does not add a one-second delay."
      ],
      "job": "Write `async def timed(job, seconds)`. Use `asyncio.wait_for` with the supplied limit. Return the job’s answer or `Late` for a timeout. Leave other errors visible.",
      "starter": "import asyncio\n\nasync def timed(job, seconds):\n    try:\n        return await job()\n    except TimeoutError:\n        return \"Late\"",
      "hint": "Give wait_for the pending call, then await wait_for. Waiting on the job first defeats the limit.",
      "checks": [
        {
          "call": "timed(job, 0.01)",
          "want": "Late",
          "before": "import asyncio\nclosed=[]\nasync def job():\n    try:await asyncio.sleep(0.1)\n    finally:closed.append(True)\n    return \"Finished\"",
          "verify": "assert closed==[True], \"Make sure the timed-out job stops.\"",
          "label": "This simulated job takes a tenth of a second."
        },
        {
          "call": "timed(job, 1)",
          "want": "Done",
          "before": "async def job():return \"Done\""
        },
        {
          "call": "timed(job, 1)",
          "want": null,
          "before": "async def job():raise ValueError(\"Oops\")",
          "raises": "ValueError"
        }
      ],
      "uses": [
        "call:wait_for",
        "Await"
      ],
      "trap": "A limit of 1 means one second. One hundredth of a second is written `0.01`. Keep practice waits short.",
      "reference": "https://docs.python.org/3/library/asyncio-task.html#asyncio.wait_for"
    },
    {
      "key": "try-again",
      "title": "Retry only a safe request",
      "needs": [
        91,
        142,
        160,
        164,
        165
      ],
      "story": "Give a temporary connection problem one more chance.",
      "why": "The job creates a new request each time. A successful answer ends the loop immediately. A connection problem can use one more turn. The loop has a fixed ending even if the desk never replies.",
      "everyday": "Calling twice to ask whether a jacket is in stock is very different from placing the same paid order twice. Here you are only asking for information.",
      "tip": "Count attempts, including the first call. A maximum of two attempts means one original request and at most one retry.",
      "idea": "A connection can drop for a moment. Retrying means making a fresh attempt after a failure. Retry only a request you know is safe to repeat. Give the service a short pause and set a limit. A mistake in the request itself usually needs a change before you try again.",
      "demo": [
        [
          "import asyncio\nattempts = iter([False, True])",
          "Two outcomes",
          "The first attempt is offline and the next is available."
        ],
        [
          "async def read():\n    if not next(attempts):\n        raise ConnectionError()\n    return \"Ready\"",
          "One try",
          "Each call consumes just one answer from the iterator."
        ],
        [
          "async def ask():\n    for turn in range(2):\n        try:\n            return await read()\n        except ConnectionError:\n            await asyncio.sleep(0)\n    return \"Offline\"",
          "Limit",
          "Two turns are allowed. A successful return ends the whole function early. A pause of zero keeps this demonstration quick."
        ],
        [
          "print(await ask())",
          "Result",
          "The second attempt works."
        ]
      ],
      "output": "Ready",
      "change": [
        "[False, True]",
        "[False, False]",
        "Offline",
        "Both attempts failed. The caller gets the agreed fallback instead of an endless wait."
      ],
      "predict": [
        "async def try_it():\n    for n in range(3):\n        if n == 1:\n            return n\n    return 9\nprint(await try_it())",
        "1",
        "The first successful turn ends the function immediately."
      ],
      "job": "Write `async def retry(read, limit)` for a safe lookup. Call `read()` up to `limit` times. Return the first success. Retry only a `ConnectionError`. Give up with `Offline`, including when the limit is zero. Let other errors through.",
      "starter": "async def retry(read, limit):\n    try:\n        return await read()\n    except ConnectionError:\n        return \"Offline\"",
      "hint": "Start a fresh read inside each turn. Keep the fallback outside the loop so the first failure leaves a chance to retry.",
      "checks": [
        {
          "call": "retry(read, 2)",
          "label": "Available replies in order · offline, ready",
          "want": "Ready",
          "before": "attempts=iter([False,True])\nevents=[]\nasync def read():\n    events.append(1)\n    if not next(attempts):raise ConnectionError()\n    return \"Ready\"",
          "verify": "assert len(events)==2,\"Count every attempt, including the first.\""
        },
        {
          "call": "retry(read, 4)",
          "label": "Available replies in order · ready",
          "want": "Ready",
          "before": "attempts=iter([True])\nevents=[]\nasync def read():\n    events.append(1)\n    if not next(attempts):raise ConnectionError()\n    return \"Ready\"",
          "verify": "assert len(events)==1,\"Count every attempt, including the first.\""
        },
        {
          "call": "retry(read, 2)",
          "label": "Available replies in order · offline, offline, ready",
          "want": "Offline",
          "before": "attempts=iter([False,False,True])\nevents=[]\nasync def read():\n    events.append(1)\n    if not next(attempts):raise ConnectionError()\n    return \"Ready\"",
          "verify": "assert len(events)==2,\"Count every attempt, including the first.\""
        },
        {
          "call": "retry(read, 0)",
          "label": "Available replies in order · no attempts",
          "want": "Offline",
          "before": "attempts=iter([])\nevents=[]\nasync def read():\n    events.append(1)\n    if not next(attempts):raise ConnectionError()\n    return \"Ready\"",
          "verify": "assert len(events)==0,\"Count every attempt, including the first.\""
        },
        {
          "call": "retry(read, 2)",
          "want": null,
          "before": "async def read():raise ValueError()",
          "raises": "ValueError"
        }
      ],
      "uses": [
        "Await",
        "Try"
      ],
      "trap": "Create a fresh pending call on each attempt. A coroutine you already awaited cannot simply be awaited again."
    },
    {
      "key": "cancel-task",
      "title": "Stop a job you no longer need",
      "needs": [
        133,
        160,
        162,
        165
      ],
      "story": "Cancel a request and wait for its cleanup before moving on.",
      "why": "A task can be cancelled while it waits. Python delivers CancelledError inside that task. Its finally block gets a chance to finish. Awaiting the task lets the caller know the stop has actually happened.",
      "everyday": "A hotel guest cancels an airport pickup. The desk needs confirmation from the driver before promising the car to someone else.",
      "tip": "Let the worker start first in this experiment. Cancelling before it ever enters the try block would give its cleanup no chance to run.",
      "idea": "When someone leaves a screen, an old request may no longer be useful. `cancel()` asks a scheduled task to stop. Await it afterward so the caller can see the cancellation and know when cleanup has finished. A request to stop is only the first part.",
      "demo": [
        [
          "import asyncio\nasync def worker():\n    try:\n        await asyncio.sleep(1)\n    finally:\n        print(\"Closed\")",
          "Worker",
          "The pause stands in for a slow request. Finally marks the desk free."
        ],
        [
          "t = asyncio.create_task(worker())\nawait asyncio.sleep(0)",
          "Start",
          "Give the new task a turn so it reaches its wait."
        ],
        [
          "t.cancel()",
          "Ask to stop",
          "The cancellation request goes to the scheduled task."
        ],
        [
          "try:\n    await t\nexcept asyncio.CancelledError:\n    print(\"Stopped\")",
          "Confirm",
          "The caller that deliberately cancelled the task waits for its cleanup and handles the cancellation."
        ],
        [
          "print(t.cancelled())",
          "Confirm the outcome",
          "Once the task has finished, cancelled() tells you whether cancellation ended it. The earlier cancel() only asked it to stop."
        ]
      ],
      "output": "Closed\nStopped\nTrue",
      "change": [
        "print(\"Closed\")",
        "print(\"Released desk\")",
        "Released desk\nStopped\nTrue",
        "The worker still releases the desk before the caller announces the stop."
      ],
      "predict": [
        "import asyncio\nasync def work():\n    await asyncio.sleep(1)\nt = asyncio.create_task(work())\nt.cancel()\ntry:\n    await t\nexcept asyncio.CancelledError:\n    print(t.cancelled())",
        "True",
        "After the caller observes cancellation, the task reports that it was cancelled."
      ],
      "job": "Write `async def stop(task)` for a task the lab has already started. Ask it to cancel, await it, return `Stopped` when you catch `asyncio.CancelledError` and return `Finished` if it had already completed normally.",
      "starter": "import asyncio\n\nasync def stop(task):\n    task.cancel()\n    return \"Stopped\"",
      "hint": "The request alone can return before cleanup. Await the same task and use the error to decide which message to return.",
      "checks": [
        {
          "call": "stop(task)",
          "want": "Stopped",
          "label": "The task is still waiting.",
          "before": "import asyncio\nnotes=[]\nasync def work():\n    try:await asyncio.sleep(0.25)\n    finally:notes.append(\"closed\")\ntask=asyncio.create_task(work())\nawait asyncio.sleep(0)",
          "verify": "assert task.cancelled() and notes==[\"closed\"],\"Wait for the worker to finish its cleanup.\""
        },
        {
          "call": "stop(task)",
          "want": "Finished",
          "label": "The task finished before the stop request.",
          "before": "import asyncio\nasync def work():return 1\ntask=asyncio.create_task(work())\nawait task"
        }
      ],
      "uses": [
        "Await",
        "call:cancel"
      ],
      "trap": "In a worker, let cancellation travel back to its owner after cleanup. The owner handles the stop it requested."
    },
    {
      "key": "limit-work",
      "title": "Limit how many requests run at once",
      "needs": [
        135,
        163,
        167
      ],
      "story": "Let two jobs progress without sending every request at once.",
      "why": "One shared semaphore holds two permits. Each job borrows one while inside the async with block and returns it on the way out. A third job waits for a permit, even when gather knows about all three jobs.",
      "everyday": "A swimming pool has two lane passes. A person borrows one before entering. The third person can enter as soon as either swimmer hands theirs back.",
      "tip": "Create the limit outside the worker. If every request brings its own supply of passes, none of them are actually sharing a limit.",
      "idea": "A busy service may handle two requests comfortably but stall under a hundred. A semaphore is a shared count of available places. `async with` lets a task wait for a place without freezing the others and gives that place back when the task leaves.",
      "demo": [
        [
          "import asyncio\nslots = asyncio.Semaphore(2)",
          "Two places",
          "All the workers below use this same limit."
        ],
        [
          "async def visit(n):\n    async with slots:",
          "Wait your turn",
          "Entry can pause. Once inside, this request has one place."
        ],
        [
          "        await asyncio.sleep(0)\n        return n * 2",
          "Use a place",
          "Leaving the block returns the place, even on a return."
        ],
        [
          "print(await asyncio.gather(visit(1), visit(2), visit(3)))",
          "Collect",
          "All three jobs finish, with at most two inside at a time."
        ],
        [
          "async with slots:\n    print(slots.locked())",
          "Check a spare place",
          "One place is in use here. locked() answers whether a new arrival would have to wait. With two places in total, one is still free."
        ]
      ],
      "output": "[2, 4, 6]\nFalse",
      "change": [
        "Semaphore(2)",
        "Semaphore(1)",
        "[2, 4, 6]\nTrue",
        "With one place, the next arrival would have to wait. Both versions produce the same doubled numbers, but only one has a spare place."
      ],
      "predict": [
        "import asyncio\nlimit = asyncio.Semaphore(1)\nasync with limit:\n    print(limit.locked())\nprint(limit.locked())",
        "True\nFalse",
        "Here locked means that another request would have to wait. The only place is returned on exit."
      ],
      "job": "Write `async def batch(items, ask)` using one shared `asyncio.Semaphore(2)`, `async with` and `gather`. Let two calls overlap when possible. Return `ask(item)` results in order. The supplied async function doubles each number. The lab records how many jobs run together.",
      "starter": "import asyncio\n\nasync def batch(items, ask):\n    return await asyncio.gather(*(ask(x) for x in items))",
      "hint": "Define a small worker inside batch. Share one limit across workers and put the actual await inside its block.",
      "checks": [
        {
          "call": "batch([1,2,3,4,5], ask)",
          "want": [
            2,
            4,
            6,
            8,
            10
          ],
          "before": "import asyncio\nactive=peak=0\nasync def ask(n):\n    global active,peak\n    active+=1\n    peak=max(peak,active)\n    await asyncio.sleep(0)\n    active-=1\n    return n*2",
          "verify": "assert peak==2 and active==0,\"Check the maximum number of simultaneous calls and release every place.\"\nevidence=f\"Your busiest moment had {peak} active requests. All places were returned.\""
        },
        {
          "call": "batch([7], ask)",
          "want": [
            14
          ],
          "before": "import asyncio\nactive=peak=0\nasync def ask(n):\n    global active,peak\n    active+=1\n    peak=max(peak,active)\n    await asyncio.sleep(0)\n    active-=1\n    return n*2",
          "verify": "assert peak==1 and active==0,\"Check the maximum number of simultaneous calls and release every place.\""
        },
        {
          "call": "batch([], ask)",
          "want": [],
          "before": "import asyncio\nactive=peak=0\nasync def ask(n):\n    global active,peak\n    active+=1\n    peak=max(peak,active)\n    await asyncio.sleep(0)\n    active-=1\n    return n*2",
          "verify": "assert peak==0 and active==0,\"Check the maximum number of simultaneous calls and release every place.\""
        },
        {
          "call": "batch([3,8,1], ask)",
          "want": [
            6,
            16,
            2
          ],
          "before": "import asyncio\nactive=peak=0\nasync def ask(n):\n    global active,peak\n    active+=1\n    peak=max(peak,active)\n    await asyncio.sleep(0)\n    active-=1\n    return n*2",
          "verify": "assert peak==2 and active==0,\"Check the maximum number of simultaneous calls and release every place.\""
        }
      ],
      "uses": [
        "AsyncWith",
        "call:Semaphore",
        "call:gather"
      ],
      "trap": "A limit of one is safe but does not overlap requests. A different semaphore inside each call won’t limit the whole group.",
      "reference": "https://docs.python.org/3/library/asyncio-sync.html#semaphore"
    },
    {
      "key": "waiting-line",
      "title": "Share a queue of requests",
      "needs": [
        39,
        91,
        92,
        160,
        168
      ],
      "story": "Let workers pick up waiting jobs in arrival order.",
      "why": "Each put adds an item at the back. Get removes the oldest one. A special value at the end tells the worker that no more jobs are coming. Without a stopping rule a worker could wait on an empty queue forever.",
      "everyday": "At a busy counter, every new visitor takes the next number. A free clerk helps the person who has waited longest.",
      "tip": "If you use one stopping item per worker, count the workers before you close. An empty queue can simply mean that the next item hasn’t arrived yet.",
      "idea": "A semaphore limits how many workers are active. A queue holds the work still waiting for someone to take it. `asyncio.Queue` lets a producer add items with `put` and a worker take the next one with `get`. Either operation can wait without blocking the whole program.",
      "demo": [
        [
          "import asyncio\nline = asyncio.Queue()",
          "Waiting line",
          "Start with an empty queue."
        ],
        [
          "for item in [\"Oak\", \"Bay\", None]:\n    await line.put(item)",
          "Add",
          "The first two items are requests. In this example None means the desk is closing."
        ],
        [
          "while True:\n    name = await line.get()",
          "Take",
          "True keeps the loop running until a break. Get waits when no item is available."
        ],
        [
          "    if name is None:\n        break\n    print(name)",
          "Finish",
          "Stop at the agreed signal. All earlier names have been handled."
        ]
      ],
      "output": "Oak\nBay",
      "change": [
        "\"Oak\", \"Bay\"",
        "\"Bay\", \"Oak\"",
        "Bay\nOak",
        "The order of arrival determines who is served first."
      ],
      "predict": [
        "import asyncio\nq = asyncio.Queue()\nawait q.put(3)\nawait q.put(5)\nprint(await q.get())",
        "3",
        "Take the earliest value still waiting in the queue."
      ],
      "job": "Write `async def drain(line)`. Await each `get` from the supplied queue and collect the items into a list until you take `None`. Return the list in arrival order. Keep zero as a real item and leave anything after the signal in the queue.",
      "starter": "async def drain(line):\n    item = await line.get()\n    return [item]",
      "hint": "Use a loop and test specifically for None. The queue already contains the stopping item.",
      "checks": [
        {
          "call": "drain(line)",
          "label": "Waiting items · [\"Oak\", \"Bay\", None, \"Late\"]",
          "want": [
            "Oak",
            "Bay"
          ],
          "before": "import asyncio\nline=asyncio.Queue()\nfor x in [\"Oak\", \"Bay\", None, \"Late\"]: await line.put(x)",
          "verify": "assert line.qsize()==1,\"Stop immediately after taking the end signal.\""
        },
        {
          "call": "drain(line)",
          "label": "Waiting items · [None, \"later\"]",
          "want": [],
          "before": "import asyncio\nline=asyncio.Queue()\nfor x in [None, \"later\"]: await line.put(x)",
          "verify": "assert line.qsize()==1,\"Stop immediately after taking the end signal.\""
        },
        {
          "call": "drain(line)",
          "label": "Waiting items · [0, 1, 0, None, 9]",
          "want": [
            0,
            1,
            0
          ],
          "before": "import asyncio\nline=asyncio.Queue()\nfor x in [0, 1, 0, None, 9]: await line.put(x)",
          "verify": "assert line.qsize()==1,\"Stop immediately after taking the end signal.\""
        }
      ],
      "uses": [
        "Await",
        "call:get"
      ],
      "trap": "Do not wait for another item after the agreed signal. Also avoid treating zero or empty text as that signal.",
      "reference": "https://docs.python.org/3/library/asyncio-queue.html"
    },
    {
      "key": "task-family",
      "title": "Finish a group before leaving",
      "needs": [
        133,
        135,
        162,
        163,
        167,
        168
      ],
      "story": "Keep related jobs from running after their owner has finished.",
      "why": "The group keeps track of the tasks it starts. When the block ends, it waits for them. If a task fails unexpectedly, the group requests cancellation of its unfinished siblings and waits for cleanup before reporting the errors together.",
      "everyday": "Imagine a teacher taking a group on a trip. They account for everyone before the bus leaves, including anyone who needed help along the way.",
      "tip": "Read the indentation of the final line. A task’s result is safe to read once the group has finished successfully.",
      "idea": "If two jobs belong to one operation, give them a clear owner. `asyncio.TaskGroup` creates a block that waits for all its tasks on exit. Use it when leaving a related job running after a failure would be a mistake. The `result()` method reads an already completed task.",
      "demo": [
        [
          "import asyncio\nasync def double(n):\n    await asyncio.sleep(0)\n    return n * 2",
          "The work",
          "The two calls can make progress independently."
        ],
        [
          "async with asyncio.TaskGroup() as group:",
          "Owner",
          "Opening this block gives you a group for related tasks."
        ],
        [
          "    first = group.create_task(double(2))\n    second = group.create_task(double(3))",
          "Schedule",
          "These tasks belong to the group. Keep the two handles so you can read the results."
        ],
        [
          "print(first.result(), second.result())",
          "Finish",
          "The print is outside the block. Getting here means both tasks finished successfully."
        ]
      ],
      "output": "4 6",
      "change": [
        "double(3)",
        "double(5)",
        "4 10",
        "The second answer changed. The group still waits for both jobs."
      ],
      "predict": [
        "import asyncio\nasync def name():\n    return \"Oak\"\nasync with asyncio.TaskGroup() as group:\n    task = group.create_task(name())\nprint(task.result())",
        "Oak",
        "Leaving the block waits for this result."
      ],
      "job": "Use `asyncio.TaskGroup` in `async def paired(first, second)`. Start both supplied async functions in the same group. After leaving the block return their two results in argument order. Let the group report an unexpected failure as an `ExceptionGroup`.",
      "starter": "import asyncio\n\nasync def paired(first, second):\n    return [await first(), await second()]",
      "hint": "Save the two tasks created through the group. Keep the return outside the indented block and read each completed result.",
      "checks": [
        {
          "call": "paired(first, second)",
          "want": [
            3,
            5
          ],
          "label": "The first job gives 3 and the second gives 5.",
          "before": "import asyncio\nnotes=[]\nasync def first():\n    notes.append(1)\n    await asyncio.sleep(0)\n    assert 2 in notes,\"Schedule both jobs before waiting.\"\n    return 3\nasync def second():\n    notes.append(2)\n    return 5"
        },
        {
          "call": "paired(first, second)",
          "want": [
            "A",
            "B"
          ],
          "before": "async def first():return \"A\"\nasync def second():return \"B\""
        },
        {
          "call": "paired(first, second)",
          "want": null,
          "before": "import asyncio\nasync def first():raise ValueError(\"broken\")\nasync def second():await asyncio.sleep(0.2)",
          "raises": "ExceptionGroup"
        }
      ],
      "uses": [
        "AsyncWith",
        "call:TaskGroup"
      ],
      "reference": "https://docs.python.org/3/library/asyncio-task.html#task-groups",
      "trap": "`result()` reads an answer that already exists. Calling it before the job finishes can raise InvalidStateError."
    },
    {
      "key": "async-desk",
      "title": "Build a live availability check",
      "needs": [
        126,
        160,
        163,
        164,
        165,
        167,
        168,
        170
      ],
      "story": "Collect answers in order while handling slow or unreachable rooms.",
      "why": "A place in the shared limit covers only a request that is actually being tried. Start the timeout after the worker gets that place. A person waiting in line shouldn’t lose the time set aside for their own consultation.",
      "everyday": "A help desk has two phones and five people to call. It can make two calls at once. A busy line and an unanswered call need different notes. The final list should still follow the original schedule.",
      "tip": "Try an empty list, duplicate names and a limit of one. Then try a batch that has both a late reply and a connection failure.",
      "idea": "The desk now has several requirements at once. Treat them separately. Limit simultaneous calls, give each active request a deadline and decide which failures can be recorded as ordinary answers. Keep the input order so nobody sees someone else’s reply.",
      "demo": [
        [
          "import asyncio\nasync def read(name):\n    await asyncio.sleep(0)\n    return name.upper()",
          "Simulate a call",
          "The example deliberately stays on this device."
        ],
        [
          "async def one(name, slots):\n    async with slots:\n        return await asyncio.wait_for(read(name), timeout=1)",
          "Protect one request",
          "Acquire a place first. Only then start waiting for the reply with a one-second limit."
        ],
        [
          "slots = asyncio.Semaphore(2)\ncalls = [one(n, slots) for n in [\"A\", \"b\", \"c\"]]",
          "Share",
          "Every call receives the same limit."
        ],
        [
          "print(await asyncio.gather(*calls))",
          "Deliver",
          "Gather returns results in request order. Your challenge adds failure handling."
        ]
      ],
      "output": "['A', 'B', 'C']",
      "change": [
        "[\"A\", \"b\", \"c\"]",
        "[\"b\", \"b\"]",
        "['B', 'B']",
        "Two separate requests can share a name. The reply list keeps both positions."
      ],
      "predict": [
        "import asyncio\nasync def check(name):\n    if name == \"B\":\n        return \"Late\"\n    return name\nprint(await asyncio.gather(check(\"B\"), check(\"A\")))",
        "['Late', 'A']",
        "Place each answer at its original position, including the late one."
      ],
      "job": "Build `async def check_rooms(names, ask, limit, seconds)` from scratch. For a limit below one raise `ValueError`. Use a shared semaphore to allow up to `limit` calls to overlap. Await `ask(name)` once per entry using `wait_for` with `seconds` for each active request. Return the replies in order. Use `Late` for a timeout and `Offline` for `ConnectionError`. Leave other errors visible. The lab’s successful replies are uppercase.",
      "starter": "",
      "hint": "Write a worker for one request inside check_rooms. Catch the two expected failures in that worker. Use gather or a task group to run the workers with a shared limit.",
      "checks": [
        {
          "call": "check_rooms([\"oak\",\"bay\",\"oak\"], ask, 2, 0.04)",
          "want": [
            "OAK",
            "BAY",
            "OAK"
          ],
          "before": "import asyncio\nactive=peak=0\ncalls=[]\nfinished=[]\nasync def ask(n):\n    global active,peak\n    calls.append(n)\n    active+=1\n    peak=max(peak,active)\n    try:\n        await asyncio.sleep(0)\n        if n==\"offline\":raise ConnectionError()\n        if n==\"bug\":raise ValueError()\n        if n==\"slow\":await asyncio.sleep(0.20)\n        return n.upper()\n    finally:\n        active-=1\n        finished.append(n)",
          "label": "The lab tracks every request and its cleanup.",
          "verify": "assert peak==2,\"Check how many active calls overlap.\"\nassert active==0 and sorted(calls)==sorted(finished)==sorted([\"oak\",\"bay\",\"oak\"]),\"Run every request once and wait for cleanup.\""
        },
        {
          "call": "check_rooms([\"slow\",\"a\",\"offline\",\"b\"], ask, 2, 0.04)",
          "want": [
            "Late",
            "A",
            "Offline",
            "B"
          ],
          "before": "import asyncio\nactive=peak=0\ncalls=[]\nfinished=[]\nasync def ask(n):\n    global active,peak\n    calls.append(n)\n    active+=1\n    peak=max(peak,active)\n    try:\n        await asyncio.sleep(0)\n        if n==\"offline\":raise ConnectionError()\n        if n==\"bug\":raise ValueError()\n        if n==\"slow\":await asyncio.sleep(0.20)\n        return n.upper()\n    finally:\n        active-=1\n        finished.append(n)",
          "label": "The lab makes slow wait too long and offline raise ConnectionError.",
          "verify": "assert peak==2,\"Check how many active calls overlap.\"\nassert active==0 and sorted(calls)==sorted(finished)==sorted([\"slow\",\"a\",\"offline\",\"b\"]),\"Run every request once and wait for cleanup.\"\nevidence=f\"{len(calls)} requests finished with a peak of {peak} active calls. No calls were left running.\""
        },
        {
          "call": "check_rooms([\"a\",\"a\"], ask, 1, 0.04)",
          "want": [
            "A",
            "A"
          ],
          "before": "import asyncio\nactive=peak=0\ncalls=[]\nfinished=[]\nasync def ask(n):\n    global active,peak\n    calls.append(n)\n    active+=1\n    peak=max(peak,active)\n    try:\n        await asyncio.sleep(0)\n        if n==\"offline\":raise ConnectionError()\n        if n==\"bug\":raise ValueError()\n        if n==\"slow\":await asyncio.sleep(0.20)\n        return n.upper()\n    finally:\n        active-=1\n        finished.append(n)",
          "label": "The lab tracks every request and its cleanup.",
          "verify": "assert peak==1,\"Check how many active calls overlap.\"\nassert active==0 and sorted(calls)==sorted(finished)==sorted([\"a\",\"a\"]),\"Run every request once and wait for cleanup.\""
        },
        {
          "call": "check_rooms([], ask, 2, 0.04)",
          "want": [],
          "before": "import asyncio\nactive=peak=0\ncalls=[]\nfinished=[]\nasync def ask(n):\n    global active,peak\n    calls.append(n)\n    active+=1\n    peak=max(peak,active)\n    try:\n        await asyncio.sleep(0)\n        if n==\"offline\":raise ConnectionError()\n        if n==\"bug\":raise ValueError()\n        if n==\"slow\":await asyncio.sleep(0.20)\n        return n.upper()\n    finally:\n        active-=1\n        finished.append(n)",
          "label": "The lab tracks every request and its cleanup.",
          "verify": "assert peak==0,\"Check how many active calls overlap.\"\nassert active==0 and sorted(calls)==sorted(finished)==sorted([]),\"Run every request once and wait for cleanup.\""
        },
        {
          "call": "check_rooms([\"one\",\"two\",\"three\",\"four\",\"five\"], ask, 3, 0.04)",
          "want": [
            "ONE",
            "TWO",
            "THREE",
            "FOUR",
            "FIVE"
          ],
          "before": "import asyncio\nactive=peak=0\ncalls=[]\nfinished=[]\nasync def ask(n):\n    global active,peak\n    calls.append(n)\n    active+=1\n    peak=max(peak,active)\n    try:\n        await asyncio.sleep(0)\n        if n==\"offline\":raise ConnectionError()\n        if n==\"bug\":raise ValueError()\n        if n==\"slow\":await asyncio.sleep(0.20)\n        return n.upper()\n    finally:\n        active-=1\n        finished.append(n)",
          "label": "The lab tracks every request and its cleanup.",
          "verify": "assert peak==3,\"Check how many active calls overlap.\"\nassert active==0 and sorted(calls)==sorted(finished)==sorted([\"one\",\"two\",\"three\",\"four\",\"five\"]),\"Run every request once and wait for cleanup.\""
        },
        {
          "call": "check_rooms([], ask, 0, 1)",
          "before": "import asyncio\nactive=peak=0\ncalls=[]\nfinished=[]\nasync def ask(n):\n    global active,peak\n    calls.append(n)\n    active+=1\n    peak=max(peak,active)\n    try:\n        await asyncio.sleep(0)\n        if n==\"offline\":raise ConnectionError()\n        if n==\"bug\":raise ValueError()\n        if n==\"slow\":await asyncio.sleep(0.20)\n        return n.upper()\n    finally:\n        active-=1\n        finished.append(n)",
          "want": null,
          "raises": "ValueError"
        },
        {
          "call": "check_rooms([\"bug\"], ask, 1, 1)",
          "before": "import asyncio\nactive=peak=0\ncalls=[]\nfinished=[]\nasync def ask(n):\n    global active,peak\n    calls.append(n)\n    active+=1\n    peak=max(peak,active)\n    try:\n        await asyncio.sleep(0)\n        if n==\"offline\":raise ConnectionError()\n        if n==\"bug\":raise ValueError()\n        if n==\"slow\":await asyncio.sleep(0.20)\n        return n.upper()\n    finally:\n        active-=1\n        finished.append(n)",
          "want": null,
          "raises": "ValueError"
        }
      ],
      "uses": [
        "call:Semaphore",
        "call:wait_for",
        "AsyncWith"
      ],
      "file": "availability.py",
      "trap": "A task waiting for permission to start is different from a slow reply. Give each call its own timeout once it enters."
    }
  ]
};
