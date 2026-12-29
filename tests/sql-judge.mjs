import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import content from "../course/content.json" with { type: "json" };
import { playground } from "../course/playground.ts";
import { sqlJudge } from "../course/sql-judge.ts";
import challenges from "../course/challenge-sql.json" with { type: "json" };
import references from "./challenge-sql.json" with { type: "json" };

// Load the exact browser assets used by public/runner.html. Reuse only the
// WASM module across submissions. Each worker creates a fresh database.
const initSqlJs = new Function(
  readFileSync("public/sql/sql-wasm-browser.js", "utf8") +
    "\nreturn initSqlJs;",
)();
const wasm = readFileSync("public/sql/sql-wasm-browser.wasm");
async function grade(spec, code) {
  const messages = [];
  const self = { postMessage: (message) => messages.push(message) };
  new Function("self", "initSqlJs", sqlJudge(spec, code))(self, initSqlJs);
  await self.onmessage({ data: { bytes: [wasm] } });
  assert.equal(messages.length, 1);
  return messages[0];
}

const cases = {
  "Open a database and make a query": [
    "select CAST(46 as REAL) - 18",
    "SELECT 46 + 18",
  ],
  "Selecting rows with SQL": [
    "select code as route from departures where platform in (4) order by 1",
    "SELECT code FROM departures WHERE platform=4 ORDER BY code DESC",
  ],
  "Keys & data modeling": [
    "create table rides(station_id INT, id INT, primary key(id), foreign key(station_id) references stations); insert into rides(station_id,id) values (22,51);",
    "CREATE TABLE rides(id INTEGER PRIMARY KEY, station_id INTEGER); INSERT INTO rides VALUES(51,22);",
    "CREATE TABLE rides(id INTEGER, station_id INTEGER REFERENCES stations(id)); INSERT INTO rides VALUES(51,22);",
    "CREATE TABLE rides(id INTEGER PRIMARY KEY,station_id INTEGER REFERENCES stations(id)); INSERT INTO rides VALUES(51,14);",
  ],
  "Joining tables": [
    "SELECT vehicle_id,j.id FROM journeys j WHERE vehicle_id IN (SELECT id FROM vehicles) ORDER BY 2",
    "SELECT vehicle_id,id FROM journeys ORDER BY id",
  ],
  "Aggregating data": [
    "WITH grouped AS (SELECT hub,COUNT(1) n FROM drivers GROUP BY hub) SELECT * FROM grouped WHERE n>2 ORDER BY hub",
    "SELECT hub,COUNT(*) FROM drivers GROUP BY hub ORDER BY hub",
  ],
  "Postgres constraints": [
    "CREATE TABLE bins(capacity int, CHECK (capacity IS NOT NULL AND capacity > -1));",
    "CREATE TABLE bins(capacity INT CHECK(capacity >= 0));",
    "CREATE TABLE bins(capacity INTEGER NOT NULL);",
    "CREATE TABLE bins(capacity INT NOT NULL CHECK(capacity>0));",
  ],
  Indexes: [
    "create index route_lookup on visits (ZONE,arrival desc);",
    "CREATE INDEX bad ON visits(arrival,zone);",
    "CREATE INDEX incomplete ON visits(zone);",
    "CREATE INDEX partial ON visits(zone,arrival) WHERE zone='West';",
  ],
  Transactions: [
    "UPDATE runs SET seats = seats - 4 WHERE id = 42; SELECT * FROM runs;",
    "BEGIN; UPDATE runs SET seats=seats-4 WHERE id=42; ROLLBACK;",
    "BEGIN; UPDATE runs SET seats=seats-4 WHERE id=42;",
    "UPDATE runs SET seats=seats-4;",
  ],
  "Query tuning": [
    "EXPLAIN QUERY PLAN SELECT boxes FROM deliveries AS d WHERE d.id=6",
    "EXPLAIN QUERY PLAN SELECT * FROM deliveries WHERE boxes=11",
    "SELECT * FROM deliveries WHERE id=4",
  ],
  "pgvector distance": [
    "WITH d AS (SELECT name,(5-x)*(5-x)+(3-y)*(3-y) AS dist FROM stations) SELECT * FROM d ORDER BY 2 LIMIT 2",
    "SELECT name,x+y FROM stations ORDER BY x+y LIMIT 2",
  ],
  Migrations: [
    "alter table rooms add capacity INT default null",
    "ALTER TABLE rooms ADD COLUMN capacity TEXT;",
    "ALTER TABLE rooms ADD COLUMN capacity INT DEFAULT 1;",
    "ALTER TABLE rooms ADD COLUMN capacity INT; DELETE FROM rooms;",
  ],
  "Warehouse grain": [
    "SELECT count(*) FROM (SELECT DISTINCT parcel_id FROM scans)",
    "SELECT count(*) FROM scans",
  ],
  "Data quality": [
    "SELECT code FROM badges GROUP BY code HAVING COUNT(code)>=2 ORDER BY 1",
    "SELECT code FROM badges GROUP BY code HAVING COUNT(*)>1 ORDER BY code",
  ],
};

const lessons = content
  .flatMap((s) => s.lessons)
  .filter((l) => l.teaching && !l.primer)
  .map(playground)
  .filter((p) => p.engine === "SQL");
const titles = lessons.map((p) => p.title).sort();
assert.equal(titles.length, 13);
for (const bank of [challenges, references, cases])
  assert.deepEqual(Object.keys(bank).sort(), titles);
let rejected = 0;
for (const practice of lessons) {
  const title = practice.title,
    spec = challenges[title];
  assert.equal(spec.engine, "SQL");
  for (const key of [
    "input",
    "question",
    "correct",
    "contrast",
    "task",
    "target",
  ])
    assert(spec[key].trim(), title + " missing " + key);
  assert.notEqual(spec.correct, spec.contrast);
  assert.notEqual(spec.correct, spec.target);
  assert.notEqual(spec.contrast, spec.target);
  if (practice.setup) assert.notEqual(spec.setup, practice.setup, title);
  const [alternate, ...incorrect] = cases[title];
  for (const src of [references[title], alternate]) {
    const result = await grade(spec, src);
    assert.equal(result, "PASS", title + " · " + result);
  }
  for (const src of [...incorrect, practice.code, "", "SELECT 0;", "SELEC 1"]) {
    const result = await grade(spec, src);
    assert.notEqual(result, "PASS", title + " accepted " + src);
    assert(result.trim());
    rejected++;
  }
}
assert.notEqual(
  await grade({ target: "A\tB" }, "SELECT 'A'||char(9)||'B'"),
  "PASS",
);
assert.notEqual(
  await grade({ target: "A\nB" }, "SELECT 'A'||char(10)||'B'"),
  "PASS",
);
assert.notEqual(await grade({ target: "NULL" }, "SELECT 'NULL'"), "PASS");
assert.equal(await grade({ target: "NULL" }, "SELECT NULL"), "PASS");
assert.equal(await grade({ target: "9" }, "SELECT 3*3.0 AS any_alias"), "PASS");
assert.notEqual(await grade({ target: "1" }, "SELECT 1; SELECT 2"), "PASS");
assert.equal(
  await grade({ target: "9" }, 'SELECT 9 AS "id,parent,notused,detail"'),
  "PASS",
);
console.log(
  "PASS",
  titles.length,
  "SQLite lesson challenges, reference and alternate answers,",
  rejected,
  "rejections, plus cell and row boundaries",
);
