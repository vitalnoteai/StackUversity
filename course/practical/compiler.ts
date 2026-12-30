import ts from "typescript";

// Read only the in-memory exercise and the pinned standard library. No
// filesystem host, resolution of imports, plugins or execution of student text.
const contracts: Record<string, string> = {
  "ts-field": `type ExpectedInput = Exact<Parameters<typeof increase>,[number]>;
 type ExpectedResult = Exact<ReturnType<typeof increase>,number>;`,
  "ts-object": `type ExpectedTask = Exact<Task,{title:string;done:boolean}>;
 type ExpectedInput = Exact<Parameters<typeof finished>,[Task]>;
 type ExpectedResult = Exact<ReturnType<typeof finished>,boolean>;`,
  "record-fields": `type ExpectedEntry = Exact<Entry,{id:number;label:string;done:boolean}>;
 type ExpectedInput = Exact<Parameters<typeof create>,[number,string]>;
 type ExpectedResult = Exact<ReturnType<typeof create>,Entry>;`,
};
function typeTests(key?: string) {
  if (!key || !Object.hasOwn(contracts, key)) return "";
  // Check the actual function signature before stripping types. A missing
  // field, optional field or 'any' could otherwise pass all runtime examples.
  return `
 type Exact<A,B> = (<T>()=>T extends A ? 1 : 2) extends (<T>()=>T extends B ? 1 : 2) ? true : false;
 type MustMatch<T extends true> = T;
 ${contracts[key]}
 type InputCheck = MustMatch<ExpectedInput>;
 type OutputCheck = MustMatch<ExpectedResult>;
 ${key === "ts-object" ? "type TaskCheck = MustMatch<ExpectedTask>;" : key === "record-fields" ? "type EntryCheck = MustMatch<ExpectedEntry>;" : ""}`;
}
export function compile(
  source: string,
  jsx: boolean,
  library: string,
  challenge?: string,
) {
  const length = source.length;
  if (!jsx && challenge) {
    if (/@ts-(nocheck|ignore|expect-error)/.test(source))
      throw Error("Keep type checking enabled. Fix the value or its type.");
    source += typeTests(challenge);
  }
  const filename = jsx ? "component.tsx" : "exercise.ts";
  const options: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2020,
    module: ts.ModuleKind.None,
    jsx: ts.JsxEmit.React,
    skipLibCheck: true,
    noResolve: true,
    strict: true,
    noEmitOnError: true,
    types: [],
  };
  const file = ts.createSourceFile(
    filename,
    source,
    ts.ScriptTarget.ES2020,
    true,
  );
  const lib = ts.createSourceFile(
    "lib.d.ts",
    library + "\ndeclare const console: {log(...values: unknown[]):void};",
    ts.ScriptTarget.ES2020,
    true,
  );
  let code = "";
  const host: ts.CompilerHost = {
    fileExists: (n) => n === filename || n === "lib.d.ts",
    readFile: (n) => (n === filename ? source : undefined),
    getSourceFile: (n) =>
      n === filename ? file : n === "lib.d.ts" ? lib : undefined,
    getDefaultLibFileName: () => "lib.d.ts",
    writeFile: (_, js) => {
      code = js;
    },
    getCurrentDirectory: () => "",
    getDirectories: () => [],
    getCanonicalFileName: (n) => n,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
  };
  // React lessons use JSX transpilation. Typed lessons also require semantic checks.
  const program = ts.createProgram(
    [filename],
    { ...options, noCheck: jsx },
    host,
  );
  const error =
    program.getSyntacticDiagnostics(file)[0] ||
    (!jsx && program.getSemanticDiagnostics(file)[0]);
  if (error) {
    if ((error.start ?? 0) >= length)
      throw Error(
        "Check your function name, parameter types, return type and all required fields. Keep the exact types in the instructions.",
      );
    const line = file.getLineAndCharacterOfPosition(error.start ?? 0).line + 1;
    throw Error(
      "Line " +
        line +
        " · " +
        ts.flattenDiagnosticMessageText(error.messageText, "\n"),
    );
  }
  program.emit(file);
  if (!code) throw Error("The compiler could not build this example.");
  return code;
}
