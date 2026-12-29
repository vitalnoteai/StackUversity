// One disposable SQLite database per submission, using the same sql.js
// worker and WASM byte buffer as the lesson's interactive playground.
type SqlSpec = { setup?: string; check?: string; target: string };

export function sqlJudge(spec: SqlSpec, code: string): string {
  // Parse targets once. Compare actual cells separately so tabs/newlines in a
  // single text value cannot masquerade as multiple columns or records.
  const expected = spec.target.split("\n").map((row) => row.split("\t"));
  return String.raw`self.onmessage = async ({data}) => {
    const sql = ${JSON.stringify(code)};
    const check = ${JSON.stringify(spec.check ?? "")};
    const expected = ${JSON.stringify(expected)};
    const send = message => self.postMessage(message);
    function cellMatches(value,target) {
      if (target === "NULL") return value === null;
      if (typeof value === "number") {
        if (!/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(target)) return false;
        const n=Number(target);
        return Number.isFinite(value) && Math.abs(value-n)<=1e-9*Math.max(1,Math.abs(n));
      }
      return value===target;
    }
    function rows(table) {
      if(table.columns.length===4 && table.columns.join(",")==="id,parent,notused,detail") {
        // SQLite may change internal plan IDs. An alias also changes the
        // printed table name. Preserve the actual access method and keys.
        return table.values.map(row=>[String(row[3]).replace(/^(SEARCH|SCAN) .+ USING /,"$1 USING ")]);
      }
      return table.values;
    }
    if(!sql.trim()) return send("Enter a SQL statement before checking your work.");
    try {
      const SQL = await initSqlJs({wasmBinary:new Uint8Array(data.bytes[0])});
      const db = new SQL.Database();
      try {
        db.run(${JSON.stringify(spec.setup ?? "")});
        const result=db.exec(sql);
        if(check) {
          // SQLite rejects a nested BEGIN, so an unfinished transaction
          // cannot pass just because its tentative writes are visible.
          try {db.run("BEGIN; ROLLBACK;");}
          catch {return send("Finish the transaction before submitting. Decide which changes should persist.");}
        }
        const actual=(check?db.exec(check):result).flatMap(rows);
        if (!actual.length) return send("No rows returned. Check the table, filter and selected columns.");
        const match = actual.length===expected.length && actual.every((row,i)=>
          row.length===expected[i].length && row.every((value,j)=>cellMatches(value,expected[i][j])));
        if(match)return send("PASS");
        if(check)return send("The saved database differs from the task. Check the table definition, constraints and rows after your statements run.");
        if (actual.length!==expected.length)return send("Your query returned "+actual.length+" rows. Recheck the filter and whether a row should repeat.");
        if (actual.some((row,i)=>row.length!==expected[i].length))return send("Check the number and order of columns in the result.");
        return send("The returned values differ. Review the calculation and row order on the supplied data.");
      } finally { db.close(); }
    } catch (error) {
      send("SQLite error · "+String(error.message||error).slice(0,200));
    }
  }`;
}
