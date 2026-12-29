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

def studio_call(fn, line):
    import contextlib, io, json
    with contextlib.redirect_stdout(io.StringIO()) as out:
        result = fn(line)
    if result is None:
        if not out.getvalue():
            raise ValueError('No output. Return a value or print the result.')
        return out.getvalue().rstrip('\n')
    if isinstance(result, (dict, list, tuple)):
        return json.dumps(result, ensure_ascii=False, allow_nan=False)
    return str(result)

def studio_solver(source, scope, line):
    import contextlib, io, sys
    code = compile(source, 'main.py', 'exec')
    def script(value, namespace=None):
        if namespace is None:
            namespace = {'__name__':'__main__', '__file__':'main.py'}
        namespace['line'] = value
        previous = sys.stdin
        try:
            sys.stdin = io.StringIO(value + '\n')
            with contextlib.redirect_stdout(io.StringIO()) as out:
                try:
                    exec(code, namespace)
                except SystemExit as exit:
                    if exit.code not in (None, 0):
                        raise ValueError('Exited with status ' + str(exit.code))
                return out.getvalue().rstrip('\n')
        finally:
            sys.stdin = previous
    first = script(line, scope)
    if callable(scope.get('solve')):
        return scope['solve']
    def replay(value):
        nonlocal first
        if first is not None and value == line:
            saved, first = first, None
            return saved
        return script(value)
    return replay
`;
