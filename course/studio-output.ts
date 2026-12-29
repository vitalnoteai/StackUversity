import { pythonOutput } from "./output.ts";

// Studio and Harbor exchange text lines. Keep a module's globals for its
// checks. A plain script instead gets fresh globals and stdin for each case.
export const studioPython =
  pythonOutput +
  String.raw`
def studio_equal(expected, actual):
    if same_output(expected, actual):return True
    # print(dict) and print(list) use Python literals, not JSON spelling.
    if expected.lstrip().startswith(('{','[')) and actual.lstrip().startswith(('{','[')):
        import ast, json
        try:
            data = ast.literal_eval(actual.strip())
            return same_output(expected, json.dumps(data, allow_nan=False))
        except (TypeError, ValueError, SyntaxError, RecursionError):
            pass
    return False

def studio_capture(action, line):
    import contextlib, sys
    previous = sys.stdin
    try:
        sys.stdin = capture_input([line])
        with contextlib.redirect_stdout(capture_output()) as out, contextlib.redirect_stderr(capture_output()):
            result = None
            try:
                result = action()
            except SystemExit as exit:
                if exit.code not in (None, 0):
                    raise ValueError('Exited with status ' + str(exit.code))
            return result, out.getvalue()
    finally:
        sys.stdin = previous

def studio_call(fn, line):
    import json
    result, printed = studio_capture(lambda: fn(line), line)
    if printed:
        return printed.rstrip('\n')
    if result is None:
        raise ValueError('No output. Return a value or print the result.')
    if isinstance(result, (dict, list, tuple)):
        return json.dumps(result, ensure_ascii=False, allow_nan=False)
    return str(result)

def studio_solver(source, scope, line):
    import contextlib
    with contextlib.redirect_stderr(capture_output()):
        code = compile(source, 'main.py', 'exec')
    def script(value, namespace=None):
        if namespace is None:
            namespace = {'__name__':'__main__', '__file__':'main.py'}
        namespace['line'] = value
        _, printed = studio_capture(lambda: exec(code, namespace), value)
        return printed
    first = script(line, scope)
    # A working script may have called solve() itself. Don't invoke it twice.
    if not first and callable(scope.get('solve')):
        return scope['solve']
    def replay(value):
        nonlocal first
        if first is not None and value == line:
            saved, first = first, None
            return saved.rstrip('\n')
        return script(value).rstrip('\n')
    return replay
`;
