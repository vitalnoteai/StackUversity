import ts from "typescript";

// Read only the in-memory exercise and the pinned standard library. No
// filesystem host, resolution of imports, plugins or execution of student text.
export function compile(source:string,jsx:boolean,library:string) {
  const filename = jsx ? "component.tsx" : "exercise.ts";
  const options:ts.CompilerOptions = { target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.None,
    jsx:ts.JsxEmit.React,skipLibCheck:true,noResolve:true,strict:true,noEmitOnError:true,types:[] };
  const file=ts.createSourceFile(filename,source,ts.ScriptTarget.ES2020,true);
  const lib=ts.createSourceFile("lib.d.ts",library+"\ndeclare const console: {log(...values: unknown[]):void};",ts.ScriptTarget.ES2020,true);
  let code="";
  const host:ts.CompilerHost={
    fileExists:n=>n===filename||n==="lib.d.ts", readFile:n=>n===filename?source:undefined,
    getSourceFile:n=>n===filename?file:n==="lib.d.ts"?lib:undefined,
    getDefaultLibFileName:()=> "lib.d.ts",writeFile:(_,js)=>{code=js},
    getCurrentDirectory:()=>"", getDirectories:()=>[],getCanonicalFileName:n=>n,
    useCaseSensitiveFileNames:()=>true,getNewLine:()=>"\n"
  };
  // React lessons use JSX transpilation. Typed lessons also require semantic checks.
  const program=ts.createProgram([filename],{...options,noCheck:jsx},host);
  const error=program.getSyntacticDiagnostics(file)[0]||(!jsx&&program.getSemanticDiagnostics(file)[0]);
  if(error) {
    const line=file.getLineAndCharacterOfPosition(error.start??0).line+1;
    throw Error("Line "+line+" · "+ts.flattenDiagnosticMessageText(error.messageText,"\n"));
  }
  program.emit(file);
  if(!code)throw Error("The compiler could not build this example.");
  return code;
}
