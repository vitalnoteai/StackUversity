"""Desktop smoke tests. Only versioned teaching examples and developer
fixtures are run here. Never load account data or submissions into this test.
"""
import contextlib
import io
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import tkinter as tk
from unittest.mock import patch


ROOT = Path(__file__).resolve().parents[1]


def read_lesson_data():
    script = """
import {path} from './course/python/index.ts';
import {sample,changed} from './course/python/model.ts';
console.log(JSON.stringify(Object.fromEntries(path.flatMap(n=>{
    const l=n.tests[0].python;
    return l?.desktop ? [[l.key,{...l, demos:[
        [sample(l),l.output],[changed(l),l.change[2]],[l.predict[0],l.predict[1]]
    ]}]] : [];
}))));
"""
    output = subprocess.check_output(
        ["node", "--input-type=module", "-e", script], cwd=ROOT, encoding="utf-8"
    )
    return json.loads(output)


def fixtures(group):
    return json.loads((ROOT / "tests/python" / (group + ".json")).read_text(encoding="utf-8"))


@contextlib.contextmanager
def project():
    with tempfile.TemporaryDirectory() as name, contextlib.chdir(name):
        yield Path(name)


@contextlib.contextmanager
def real_window(source):
    # Let the real Tcl/Tk event loop process the controls in a withdrawn
    # window. Test callbacks directly, without displaying a window on the PC.
    roots = []
    errors = []

    class QuietWindow(tk.Tk):
        def __init__(self):
            super().__init__()
            self.withdraw()
            roots.append(self)
            self.entered = False

        def mainloop(self):
            self.entered = True
            self.after_idle(self.quit)
            super().mainloop()

        def report_callback_exception(self, exception, value, tb):
            errors.append(value)

    with patch.object(tk, "Tk", QuietWindow), contextlib.redirect_stdout(io.StringIO()) as stream:
        try:
            namespace = {"__name__": "__main__", "__file__": "window.py"}
            exec(compile(source, "window.py", "exec"), namespace)
            assert len(roots) == 1 and roots[0].entered, "Expected one working event loop"
            yield roots[0], namespace, stream.getvalue().rstrip()
            assert not errors, errors
        finally:
            for root in roots:
                root.destroy()


def press(root, text):
    controls = root.pack_slaves()
    field, = [w for w in controls if isinstance(w, tk.Entry)]
    button, = [w for w in controls if isinstance(w, tk.Button)]
    labels = [w for w in controls if isinstance(w, tk.Label)]
    field.delete(0, tk.END)
    field.insert(0, text)
    button.invoke()
    return labels[-1].cget("text")


def test_windows(lessons):
    for key, source in fixtures("windows").items():
        for program, expected in lessons[key]["demos"]:
            if "tkinter" in program:
                with real_window(program) as (_, _, output):
                    assert output == expected, (key, output, expected)
            else:
                with contextlib.redirect_stdout(io.StringIO()) as stream:
                    exec(program, {})
                assert stream.getvalue().rstrip()==expected, key
        with real_window(source) as (root, ns, _):
            if key == "window-title":
                assert root.title() == "North" and root.pack_slaves()[0].cget("text") == "Open"
            elif key == "window-field":
                ns["field"].insert(0, "  Ana Li ")
                assert ns["read_name"]() == "Ana Li"
            elif key == "window-click":
                assert press(root, "Ana") == "Hello Ana"
                assert press(root, "Lu") == "Hello Lu"
            elif key == "window-error":
                assert press(root, "  ") == "Enter a name"
                assert press(root, " Jo ") == "Saved Jo"
            elif key == "window-app":
                assert press(root, "3") == "Seats 6"
                assert press(root, "?") == "Enter pairs"
                assert press(root, "7") == "Seats 14"
            else:
                raise AssertionError(key)
    print("PASS native Tkinter examples, comparisons, predictions and five working windows")


def launch(source, *arguments):
    Path("practice.py").write_text(source, encoding="utf-8")
    run = subprocess.run([sys.executable, "-X", "utf8", "practice.py", *arguments],
                         text=True, encoding="utf-8", capture_output=True, timeout=35)
    assert run.returncode == 0, run.stderr
    return run.stdout.rstrip()


def test_computer(lessons):
    for key, lesson in lessons.items():
        if lesson["desktop"] not in ("threads", "processes", "pools", "child", "cli", "setup", "script"):
            continue
        for source, expected in lesson["demos"]:
            result = launch(source, "orders.txt")
            assert result == expected, (key, result, expected)
    tools, workers = fixtures("tools"), fixtures("waiting")
    Path("shift 2.txt").write_text("tea\n\n   \nsoup\n", encoding="utf-8")
    assert launch(tools["standalone"], "shift 2.txt") == "Orders 2"
    assert launch(tools["standalone"], "missing.txt") == "File missing"
    for key, trial, expected in [
        ("helper-program", 'badge("Jo Li")', "Pass Jo Li"),
        ("helper-failure", 'check("old")', "Problem Expired"),
        ("helper-failure", 'check("bad")', "Problem Wrong desk"),
        ("helper-failure", 'check("today")', "Admit today"),
        ("arguments", 'source()', "shift 2.txt"),
        ("flags", 'options(["in.txt","--limit","9"])', "['in.txt', 9]"),
    ]:
        for name, text in lessons[key].get("extras", {}).items():
            Path(name).write_text(text, encoding="utf-8")
        assert launch(tools[key] + "\nprint(" + trial + ")", "shift 2.txt") == expected
    # Actually start both types of executor. Windows starts fresh interpreters.
    Path("red.txt").write_text("RED", encoding="utf-8")
    Path("blue.txt").write_text("BLUE", encoding="utf-8")
    for key, trial, expected in [
        ("thread-pool", 'labels(["blue.txt", "red.txt"])', "['BLUE', 'RED']"),
        ("shared-count", 'total([["A"], ["B", "C"]])', "3"),
        ("process-pool", "batch([3,4])", "[5, 14]\n[14, 30]"),
        ("choose-workers", 'run("files",["red.txt"])', "['RED']"),
        ("choose-workers", 'run("math",[3,4])', "[14, 30]"),
    ]:
        program = workers[key] + '\nif __name__ == "__main__":\n    print(' + trial + ')'
        assert launch(program) == expected, key
    print("PASS desktop scripts, commands, child processes, thread pools and process pools")


def test_environment(lessons):
    import base64
    import hashlib
    wheel = json.loads((ROOT / "course/python/external.json").read_text(encoding="utf-8"))
    raw = base64.b64decode(wheel["bytes"], validate=True)
    assert hashlib.sha256(raw).hexdigest() == wheel["sha256"]
    Path(wheel["name"]).write_bytes(raw)
    answers = fixtures("packages")
    # The two example commands make private environments in this throwaway
    # project. All subsequent package operations run inside them, offline.
    for source, expected in lessons["isolate-project"]["demos"]:
        assert launch(source) == expected
    assert launch(answers["isolate-project"] + '\nprint(prepare("challenge_env"))') == "0"

    def run(env, *args):
        launcher = Path(env) / ("Scripts/python.exe" if sys.platform == "win32" else "bin/python")
        proc = subprocess.run([str(launcher), "-X", "utf8", *args], text=True,
                              encoding="utf-8", capture_output=True, timeout=50)
        assert proc.returncode == 0, proc.stderr
        return proc.stdout.rstrip()

    for demo, expected in lessons["get-package"]["demos"]:
        assert run("desk_env", "-c", demo) == expected
    code = answers["get-package"] + '\nprint(setting("room", 4))'
    assert run("challenge_env", "-c", code) == "room = 4"
    for demo, expected in lessons["pin-version"]["demos"]:
        assert run("desk_env", "-c", demo) == expected
    code = answers["pin-version"] + '\nprint(record("tomli-w"))'
    assert run("challenge_env", "-c", code) == "tomli-w==1.2.0"
    assert Path("requirements.txt").read_text(encoding="utf-8").strip() == "tomli-w==1.2.0"
    run("second_env", "-m", "pip", "install", "--no-index", "--find-links", ".", "-r", "requirements.txt")
    number = run("second_env", "-c", 'from importlib.metadata import version\nprint(version("tomli-w"))')
    assert number == "1.2.0"
    print("PASS venv creation, offline pip install, real TOML writer and reinstall from the pinned version")


def test_own_app(lessons):
    answers = fixtures("graduation")
    Path("my_app").mkdir()
    for name, key in [("my_app/__init__.py", "app-submit"),
                      ("my_app/rules.py", "app-refuse"),
                      ("my_app/storage.py", "app-storage"), ("plan.json", "app-idea")]:
        Path(name).write_text(answers[key], encoding="utf-8")
    for demo, expected in lessons["personal-window"]["demos"]:
        if "tkinter" in demo:
            with real_window(demo) as (_, _, output):
                assert output == expected
    cases = json.loads(answers["app-third"])
    record = Path("record.json")
    sys.path.insert(0, str(Path.cwd()))
    try:
        for step in cases["steps"]:
            # A fresh window must still be able to use the last saved record.
            with real_window(answers["personal-window"]) as (root, _, _):
                assert root.title() == json.loads(answers["app-idea"])["title"]
                assert press(root, step["entry"]) == step["reply"]
                assert json.loads(record.read_text(encoding="utf-8")) == step["state"]
                previous = record.read_bytes()
                assert press(root, cases["reject"])
                assert record.read_bytes() == previous
    finally:
        sys.path.pop(0)
    print("PASS native desktop capstone, three launches, screen replies and preserved records after mistakes")


if __name__ == "__main__":
    lessons = read_lesson_data()
    with project():
        test_windows(lessons)
        test_computer(lessons)
    with project():
        test_own_app(lessons)
    with project():
        test_environment(lessons)
