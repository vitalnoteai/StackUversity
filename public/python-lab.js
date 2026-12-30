// Executed in a fresh opaque-origin frame's worker, with networking disabled.
// All five CPython runtime files are read by the host before the frame runs.
self.onmessage = async ({ data }) => {
  let output = "",
    maxOutput = 4000;
  const record = (s) => {
    if (output.length < maxOutput)
      output += (String(s) + "\n").slice(0, maxOutput - output.length);
  };
  try {
    const [wasm, zip, lock, ontology] = data.bytes;
    self.fetch = async (resource) => {
      const path = String(resource);
      if (path.endsWith("/pyodide.asm.wasm"))
        return new Response(wasm, {
          headers: { "Content-Type": "application/wasm" },
        });
      if (path.endsWith("/python_stdlib.zip")) return new Response(zip);
      throw Error("This exercise runs offline.");
    };
    const base = "https://local.invalid/python/";
    const py = await loadPyodide({
      indexURL: base,
      packageBaseUrl: base,
      jsglobals: {},
      lockFileContents: new TextDecoder().decode(lock),
      stdout: record,
      stderr: record,
    });
    if (ontology) {
      py.unpackArchive(new Uint8Array(ontology), "zip", {
        extractDir: "/semantic",
      });
      py.runPython("import sys\nsys.path.insert(0,'/semantic')");
    }
    let program = data.program;
    if (data.waitForProgram) {
      // A failed startup can be retried safely before the host releases code.
      program = await new Promise((resolve) => {
        self.onmessage = (event) => resolve(event.data.program);
        self.postMessage({ pythonReady: true });
      });
    } else if (data.notifyReady) self.postMessage({ pythonReady: true });
    if (
      program?.startsWith("# StackUversity practice folder\n") ||
      program?.startsWith("# StackUversity package exercise\n")
    )
      maxOutput = 60000;
    // Keep the original synchronous path for the foundation and archive.
    if (
      maxOutput > 4000 ||
      program?.startsWith("# StackUversity asynchronous exercise\n") ||
      /^(?:async |await )/m.test(program)
    )
      await py.runPythonAsync(program);
    else py.runPython(program);
    self.postMessage(
      output.trimEnd().slice(0, maxOutput) ||
        "Ran successfully. Use print() to show a value.",
    );
  } catch (e) {
    self.postMessage(
      (
        output +
        String(e.message || e).replace(/^[\s\S]*?(?=  File "<exec>")/, "")
      ).slice(-3000),
    );
  }
};
