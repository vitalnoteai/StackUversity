import { sameOutput } from "../../output.ts";
import { executeModel, same, type Model } from "./machine.ts";

export type Runtime = { engine: "Python" | "JavaScript"; expected: number[] };
type Run = {
  version: 1;
  engine: Runtime["engine"];
  source: string;
  stage: number;
  inputs: number[];
  outputs: string[];
};
export type Runs = Record<number, Run>;

// Generate programs for the existing disposable lab workers. The page and
// synchronous archive reader must never execute a learner's source directly.
export function runtimeProgram(m: Model, source: string) {
  const inputs = JSON.stringify(m.input.input);
  if (m.runtime?.engine === "Python")
    return `import io, json, contextlib, sys, ast
def trial():
    text = ${JSON.stringify(source)}
    tree = ast.parse(text, "exercise.py", "exec")
    expression = len(tree.body) == 1 and isinstance(tree.body[0], ast.Expr)
    code = compile(ast.Expression(tree.body[0].value) if expression else tree, "exercise.py", "eval" if expression else "exec")
    outputs = []
    for x in ${inputs}:
        env = {"x": x, "__name__": "__main__", "__file__": "exercise.py"}
        sys.stdin = io.StringIO(str(x) + "\\n")
        with contextlib.redirect_stdout(io.StringIO()) as out:
            value = None
            try:
                if expression:
                    value = eval(code, env)
                else:
                    exec(code, env)
                    if not out.getvalue().strip() and callable(env.get("solve")):
                        value = env["solve"](x)
            except SystemExit as stop:
                if stop.code not in (None,0): raise ValueError("Exited with status " + str(stop.code))
        outputs.append((out.getvalue() if value is None else str(value)).strip())
    return outputs
try:
    print(json.dumps(trial()))
except Exception as error:
    print(type(error).__name__ + ": " + str(error)[:250])`;
  // Simple bare expressions can also run directly in this console.
  const body = /^[\s\dx.+*/%()-]+;?$/.test(source.trim())
    ? "return " + source.trim()
    : source;
  return `self.onmessage=async()=>{
    try {
      const outputs=[];
      for(const input of ${inputs}) {
        const lines=[];
        const value=await (async function(x, console){
          ${body}
          if(typeof solve==="function" && !lines.length) return solve(x)
        })(input, {log:(...args)=>lines.push(args.join(" "))})
        outputs.push((value===undefined ? lines.join("\\n") : String(value)).trim())
      }
      self.postMessage(JSON.stringify(outputs))
    }catch(e){self.postMessage(String(e).slice(0,250))}
  }`;
}

// Retain observed output, not a pass flag. Recheck each stored result against
// the current contract, bound to the exact submitted source and ordered inputs.
function verified(m: Model, source: string, run: Run) {
  return !!(
    m.runtime &&
    run?.version === 1 &&
    run.engine === m.runtime.engine &&
    run.source === source &&
    typeof source === "string" &&
    source.trim() &&
    source.length <= 1000 &&
    run.stage === m.stage &&
    same(run.inputs, m.input.input) &&
    Array.isArray(run.outputs) &&
    run.outputs.length === m.runtime.expected.length &&
    m.runtime.expected.every((v, i) => sameOutput(String(v), run.outputs[i]))
  );
}

export function replayModel(m: Model, source: string, run?: Run) {
  if (run === undefined) return executeModel(m, source);
  return {
    pass: verified(m, source, run),
    state: { ...m.input, output: run?.outputs },
  };
}

export function runtimeResult(m: Model, source: string, raw: string) {
  const { engine, expected } = m.runtime!;
  const inputs: number[] = m.input.input;
  let outputs: string[] = [];
  try {
    const parsed = JSON.parse(raw);
    if (
      Array.isArray(parsed) &&
      parsed.length === inputs.length &&
      parsed.every((v) => typeof v === "string")
    )
      outputs = parsed;
  } catch {
    // Runtime errors arrive as plain text.
  }
  const run: Run = {
    version: 1,
    source,
    engine,
    stage: m.stage,
    inputs,
    outputs,
  };
  const pass = verified(m, source, run);
  const index = expected.findIndex(
    (v, i) => !sameOutput(String(v), outputs[i]),
  );
  const failure = pass
    ? ""
    : !outputs.length
      ? raw.slice(0, 300) || "No result. Print one number per input."
      : "For x = " +
        inputs[index] +
        ", expected " +
        expected[index] +
        ", received " +
        (JSON.stringify(outputs[index]) ?? "no result") +
        ".";
  return {
    receipt: pass ? run : undefined,
    value: {
      pass,
      failure,
      state: { ...m.input, output: outputs },
      history: outputs.map((effect, i) => ({
        line: i + 1,
        command: "x = " + inputs[i],
        effect,
      })),
    },
  };
}
