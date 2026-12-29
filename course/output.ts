// Printed answers are text. Ignore layout without joining different tokens,
// changing case, sorting sequences or coercing typed fields inside JSON.
// Keep the function self-contained. It also runs in isolated JS workers.
export function sameOutput(expected: string, actual: string): boolean {
  if (typeof expected !== "string" || typeof actual !== "string") return false;
  if (expected === actual) return true;
  const left = expected.trim(),
    right = actual.trim();
  if (/^[{\[]/.test(left) && /^[{\[]/.test(right)) {
    const equal = (a: any, b: any): boolean => {
      if (a === b) return typeof a !== "number" || Number.isFinite(a);
      if (
        !a ||
        !b ||
        typeof a !== "object" ||
        typeof b !== "object" ||
        Array.isArray(a) !== Array.isArray(b)
      )
        return false;
      const keys = Object.keys(a);
      return (
        keys.length === Object.keys(b).length &&
        keys.every((k) => Object.hasOwn(b, k) && equal(a[k], b[k]))
      );
    };
    try {
      return equal(JSON.parse(left), JSON.parse(right));
    } catch {
      // Plain logs can start with brackets.
    }
  }
  const number = /^[+-]?(?:(?:0|[1-9]\d*)(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
  const words = (s: string) => s.split(/\s+/);
  const a = words(left),
    b = words(right);
  return (
    a.length === b.length &&
    a.every((word, i) => {
      if (word === b[i]) return true;
      if (!number.test(word) || !number.test(b[i])) return false;
      const v = Number(word);
      return (
        v === Number(b[i]) &&
        Math.abs(v) <= Number.MAX_SAFE_INTEGER &&
        (v !== 0 ||
          !/[1-9]/.test((word + " " + b[i]).replace(/e[+-]?\d+/gi, "")))
      );
    })
  );
}
export const javascriptOutput =
  "const sameOutput = " + sameOutput.toString() + ";\n";

// Mirror Python's UTF-8 text streams, including .buffer, inside the sandbox.
// A diagnostic written to stderr must never become part of the answer.
export const pythonStreams = String.raw`
def capture_input(values):
    import io
    data=''.join(str(value)+'\n' for value in values).encode('utf-8')
    return io.TextIOWrapper(io.BytesIO(data), encoding='utf-8')

def capture_output():
    import io
    class Output(io.TextIOWrapper):
        def getvalue(self):
            return self.buffer.getvalue().decode('utf-8', errors='replace')
    return Output(io.BytesIO(), encoding='utf-8', write_through=True)
`;

export const pythonOutput =
  pythonStreams +
  String.raw`
def same_output(expected, actual):
    import json, re, decimal
    if not isinstance(expected, str) or not isinstance(actual, str):return False
    if expected == actual:return True
    left,right=expected.strip(),actual.strip()
    if left.startswith(('[','{')) and right.startswith(('[','{')):
        def equal(a,b):
            if isinstance(a,bool) or isinstance(b,bool):return a is b
            if isinstance(a,dict):return isinstance(b,dict) and a.keys()==b.keys() and all(equal(a[k],b[k]) for k in a)
            if isinstance(a,list):return isinstance(b,list) and len(a)==len(b) and all(equal(x,y) for x,y in zip(a,b))
            return a==b
        try:return equal(json.loads(left,parse_float=decimal.Decimal),json.loads(right,parse_float=decimal.Decimal))
        except (ValueError,RecursionError,decimal.InvalidOperation):pass
    number=re.compile(r'[+-]?(?:(?:0|[1-9][0-9]*)(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?')
    def match(a,b):
        if a==b:return True
        if not number.fullmatch(a) or not number.fullmatch(b):return False
        try:return decimal.Decimal(a)==decimal.Decimal(b)
        except decimal.InvalidOperation:return False
    a,b=left.split(),right.split()
    return len(a)==len(b) and all(match(x,y) for x,y in zip(a,b))
`;

// Shared by the lesson, regression checks and saved-work replay. A script
// sees x just as solve(x) would. A matching printed answer is sufficient.
export const pythonSolverBody = String.raw`
def printed_value(text, expected):
    import ast, json
    if isinstance(expected,str):
        return expected if same_output(expected,text) else text
    try:return json.loads(text)
    except (ValueError,RecursionError):pass
    try:return ast.literal_eval(text.strip())
    except (SyntaxError,ValueError,RecursionError):return text

def run_script(program, namespace, inputs):
    import sys, contextlib
    original=sys.stdin
    try:
        sys.stdin=capture_input(inputs)
        with contextlib.redirect_stdout(capture_output()) as out, contextlib.redirect_stderr(capture_output()):
            try:exec(program,namespace)
            except SystemExit as stop:
                if stop.code not in (None,0):raise ValueError('Exited with status '+str(stop.code))
            return out.getvalue()
    finally:
        sys.stdin=original

def make_solver(program, cases):
    import contextlib, copy
    if isinstance(program,str):
        with contextlib.redirect_stderr(capture_output()):
            program=compile(program,'your_code.py','exec')
    def run(value):
        ctx={'__name__':'__main__','__file__':'your_code.py','x':copy.deepcopy(value)}
        result=None
        output=run_script(program,ctx,[value])
        if not output.strip() and callable(ctx.get('solve')):
            with contextlib.redirect_stdout(capture_output()) as log, contextlib.redirect_stderr(capture_output()):
                result=ctx['solve'](copy.deepcopy(value))
            output=log.getvalue()
        expected=next((y for x,y in cases if type(x)==type(value) and x==value),None)
        if output.strip() or (result is None and output):
            result=printed_value(output.rstrip('\n'),expected)
        if isinstance(result,str) and same_output(expected,result):return expected
        if result is None and not callable(ctx.get('solve')) and not output:
            raise ValueError('No output. Print the result for x or define solve(x).')
        return result
    return run
`;
export const pythonSolver = pythonOutput + pythonSolverBody;
