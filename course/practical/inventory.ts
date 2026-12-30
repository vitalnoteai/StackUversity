import { type Module } from "./model.ts";

export const inventory: Module[] = [
  {
    chapter: "Build the inventory screen",
    lessons: [
      {
        key: "sqlite-open",
        tool: "sqlite",
        title: "Connect a screen to SQLite",
        goal: "Open a small database in JavaScript and read one value.",
        idea: "SQLite lets this page work with a database directly. A query can use `?` as a placeholder and pass the actual product code separately in an array. The result contains rows, and each row contains cells. For a lookup that selects one quantity, read the first cell of the first returned row.",
        why: "The lab loads the SQL library. new SQL.Database() opens an empty database. db.run executes a change. db.exec reads a list of result tables. The first table has a values list containing each returned row.",
        parts: [
          [
            "let db = new SQL.Database();\n",
            "Connect",
            "let holds the current database. Keep its name db so later operations use the same one.",
          ],
          [
            'db.run("CREATE TABLE stock(code TEXT PRIMARY KEY, qty INTEGER NOT NULL)");\n',
            "Create",
            "The SQL is a string argument. Give every product a unique code and a required quantity.",
          ],
          [
            "db.run(\"INSERT INTO stock VALUES ('Pen', 6), ('Bag', 3)\");\n",
            "Seed",
            "Create two starting records. The strings inside the SQL use single quotes.",
          ],
          [
            "function read(code) {\n",
            "Lookup",
            "Receive the requested code when the page asks for stock.",
          ],
          [
            '  const result = db.exec("SELECT qty FROM stock WHERE code = ?", [code]);\n',
            "Bind",
            "The question mark is a slot for data. The second argument supplies that value separately.",
          ],
          [
            "  return result[0].values[0][0];\n}\n",
            "Read",
            "Take the first table, first row and first column. Here we ask only for known products.",
          ],
          [
            'document.body.textContent = read("Bag");',
            "Display",
            "Put the returned number on the screen.",
          ],
        ],
        output: "3",
        compare: [
          'let db = new SQL.Database();\ndb.run("CREATE TABLE stock(code TEXT PRIMARY KEY, qty INTEGER NOT NULL)");\ndb.run("INSERT INTO stock VALUES (\'Pen\', 6), (\'Bag\', 3)");\nfunction read(code) {\n  const result = db.exec("SELECT qty FROM stock WHERE code = ?", [code]);\n  return result[0].values[0][0];\n}\ndocument.body.textContent = read("Pen");',
          "6",
          "Only the requested code changes. The filter chooses a different row.",
        ],
        tryIt:
          "Read Pen. Change its starting count and run again. Try adding a third product.",
        tip: "Send each input through a placeholder so data stays separate from the SQL instructions.",
        trap: "Selecting a specific row calls for a WHERE clause even if the product currently appears first.",
        prediction: [
          'The table contains Mug = 9 and Tape = 4.\nread("Tape")',
          "What value does the lookup return?",
          "4",
        ],
        starter:
          "let db = new SQL.Database();\ndb.run(\"CREATE TABLE inventory(sku TEXT PRIMARY KEY, units INTEGER NOT NULL)\");\ndb.run(\"INSERT INTO inventory VALUES ('Pen', 6), ('Bag', 3)\");\nfunction read(code) {\n  return 0;\n}",
        change:
          "Keep the supplied inventory table with its sku and units columns. Fix read(code) to return the numeric units for any known sku using a bound parameter. The tests add another item too.",
        hint: "Select units from inventory where sku matches your bound code. Read the first cell of the result.",
        lab: {
          kind: "inventory",
          cases: [
            {
              before: "",
              want: "3",
              after: 'return read("Bag")',
            },
            {
              before: "",
              want: "6",
              after: 'return read("Pen")',
            },
            {
              before: "",
              want: "11",
              after:
                'db.run("INSERT INTO inventory VALUES (\'Tea\',11)");return read("Tea")',
            },
          ],
          observe: "return document.body.textContent",
          support:
            "This editor runs JavaScript with SQLite supplied as SQL. Each run starts with a fresh database. The output below the page is read from the database.",
        },
        needs: ["sql-insert", "where", "js-array", "dom", "cpp-count"],
      },
      {
        key: "sqlite-shift",
        tool: "sqlite",
        title: "Avoid selling the last item twice",
        goal: "Apply the quantity test and the update in one SQL statement.",
        idea: "A sale should change a quantity only if the product exists and enough units remain. Combine those conditions in the `WHERE` clause of the update. Bind each value in the order its question mark appears. After the update, `getRowsModified()` tells you how many rows actually changed.",
        why: "A second buyer might act between a separate check and write. Put the condition inside the update. Subtract only when enough units are still available. db.getRowsModified() reports how many rows the last change touched. For a nonpositive sale, use an early return of 0 before running SQL.",
        parts: [
          [
            'let db = new SQL.Database();\ndb.run("CREATE TABLE stock(code TEXT PRIMARY KEY, qty INTEGER NOT NULL)");\ndb.run("INSERT INTO stock VALUES (\'Pen\', 6), (\'Bag\', 3)");\nfunction read(code) {\n  return db.exec("SELECT qty FROM stock WHERE code = ?", [code])[0].values[0][0];\n}\n',
            "Existing service",
            "Pen starts at six. Bag starts at three. read returns a quantity.",
          ],
          [
            "function sell(code, amount) {\n",
            "Request",
            "The caller supplies a known code and a positive whole number.",
          ],
          [
            '  db.run("UPDATE stock SET qty = qty - ? WHERE code = ? AND qty >= ?",\n',
            "Condition",
            "AND requires both tests to pass. The row must match and have enough stock.",
          ],
          [
            "    [amount, code, amount]);\n",
            "Bind values",
            "Supply values in the same order as the question marks. Use amount twice.",
          ],
          [
            "  return db.getRowsModified();\n}\n",
            "Outcome",
            "One changed row means a sale. Zero means this request could not be filled.",
          ],
          [
            'sell("Bag", 2);',
            "Try",
            "Sell two of three bags. Read the remaining stock below.",
          ],
        ],
        output: "1",
        compare: [
          'let db = new SQL.Database();\ndb.run("CREATE TABLE stock(code TEXT PRIMARY KEY, qty INTEGER NOT NULL)");\ndb.run("INSERT INTO stock VALUES (\'Pen\', 6), (\'Bag\', 3)");\nfunction read(code) {\n  return db.exec("SELECT qty FROM stock WHERE code = ?", [code])[0].values[0][0];\n}\nfunction sell(code, amount) {\n  db.run("UPDATE stock SET qty = qty - ? WHERE code = ? AND qty >= ?",\n    [amount, code, amount]);\n  return db.getRowsModified();\n}\nsell("Bag", 4);',
          "3",
          "The request exceeds current stock. No update runs, so all three remain.",
        ],
        tryIt:
          "Try selling all three. Then sell one more in a second call. Check the remaining stock. Add if (amount <= 0) return 0; at the start of sell, and try a negative sale.",
        tip: "Keep the stock test in the write even if a screen already checked availability.",
        trap: "The >= sign allows an exact sale. A strict > would prevent selling the last item.",
        prediction: [
          'Pen starts at 6.\nsell("Pen", 4);\nsell("Pen", 3);',
          "How many pens remain?",
          "2",
        ],
        starter:
          'let db = new SQL.Database();\ndb.run("CREATE TABLE stock(code TEXT PRIMARY KEY, qty INTEGER NOT NULL)");\ndb.run("INSERT INTO stock VALUES (\'Pen\', 6), (\'Bag\', 3)");\nfunction read(code) {\n  return db.exec("SELECT qty FROM stock WHERE code = ?", [code])[0].values[0][0];\n}\nfunction sell(code, amount) {\n  db.run("UPDATE stock SET qty = qty - ?", [amount]);\n  return db.getRowsModified();\n}',
        change:
          "Complete sell(code, amount). Decrease only the selected product when it has enough stock. Return the number of affected rows. Also reject a zero or negative amount by returning 0 before the update. This lab supplies whole numbers.",
        hint: "Check both the requested code and the remaining quantity. The filter needs two more values.",
        lab: {
          kind: "inventory",
          cases: [
            {
              before: "",
              want: "1,3,3",
              after: 'return [sell("Pen",3),read("Pen"),read("Bag")]',
            },
            {
              before: "",
              want: "0,3",
              after: 'return [sell("Bag",4),read("Bag")]',
            },
            {
              before: "",
              want: "1,0",
              after: 'return [sell("Bag",3),read("Bag")]',
            },
            {
              before: "",
              want: "0",
              after: 'return sell("Box",1)',
            },
            {
              before: "",
              after: 'return [sell("Pen",-2),sell("Pen",0),read("Pen")]',
              want: "0,0,3",
              label: "Two invalid requests leave the earlier count untouched",
            },
          ],
          observe: 'return read("Bag")',
          support:
            "This editor runs JavaScript with SQLite supplied as SQL. Each run starts with a fresh database. The output below the page is read from the database.",
        },
        needs: ["sqlite-open", "sql-transaction"],
        context:
          "Checks share a single database. Pen starts at six, Bag starts at three. A failed request should never change the stored count.",
      },
      {
        key: "sqlite-backup",
        tool: "sqlite",
        title: "Prove a backup can be restored",
        goal: "Save the current database and reopen it independently.",
        idea: "A database backup captures the state of the whole file at one moment. Here `db.export()` returns its bytes. Keep that copy while you make more changes. To restore it, close the current connection and open a new database from those saved bytes. Read more than one row to check the result.",
        why: "db.export() takes a snapshot of the current SQLite file as bytes. Passing those bytes to a new SQL.Database creates a fresh connection with that saved state. Later writes to the original do not change the saved bytes.",
        parts: [
          [
            'let db = new SQL.Database();\ndb.run("CREATE TABLE stock(code TEXT PRIMARY KEY, qty INTEGER NOT NULL)");\ndb.run("INSERT INTO stock VALUES (\'Pen\', 6), (\'Bag\', 3)");\nfunction read(code) {\n  return db.exec("SELECT qty FROM stock WHERE code = ?", [code])[0].values[0][0];\n}\n',
            "Start",
            "The current database has six pens and three bags.",
          ],
          [
            "const saved = db.export();\n",
            "Take a snapshot",
            "Capture the whole database now, before a change.",
          ],
          [
            'db.run("UPDATE stock SET qty = 0");\n',
            "Simulate a mistake",
            "Only the running database changes.",
          ],
          ["db.close();\n", "Release", "Stop using the damaged connection."],
          [
            "db = new SQL.Database(saved);",
            "Reopen",
            "Assign a fresh database built from the saved bytes to db. The same read function now uses that connection.",
          ],
        ],
        output: "6,3",
        compare: [
          'let db = new SQL.Database();\ndb.run("CREATE TABLE stock(code TEXT PRIMARY KEY, qty INTEGER NOT NULL)");\ndb.run("INSERT INTO stock VALUES (\'Pen\', 6), (\'Bag\', 3)");\nfunction read(code) {\n  return db.exec("SELECT qty FROM stock WHERE code = ?", [code])[0].values[0][0];\n}\nconst saved = db.export();\ndb.run("UPDATE stock SET qty = 0");\ndb.close();\ndb = new SQL.Database(saved);\ndb.run("UPDATE stock SET qty = 1 WHERE code = \'Bag\'");',
          "6,1",
          "After restoration, a new sale or correction changes only the reopened copy.",
        ],
        tryIt:
          "Move the snapshot below the update. Check both results, then put the snapshot before the damaging change.",
        tip: "Check backups by opening them in a fresh connection and comparing actual rows.",
        trap: "Saving after a mistake just preserves the mistake.",
        prediction: [
          "Start with 5 hats. Save the database, sell 2 and open a new database from the saved bytes.",
          "How many hats are in the restored database?",
          "5",
        ],
        starter:
          'let db = new SQL.Database();\ndb.run("CREATE TABLE stock(code TEXT PRIMARY KEY, qty INTEGER NOT NULL)");\ndb.run("INSERT INTO stock VALUES (\'Pen\', 6), (\'Bag\', 3)");\nfunction read(code) {\n  return db.exec("SELECT qty FROM stock WHERE code = ?", [code])[0].values[0][0];\n}\nfunction backup() { return null; }\nfunction restore(bytes) {\n  // Open the saved file here.\n}',
        change:
          "Write backup() to return the current database bytes. Write restore(bytes) to close db and replace it with a new database using those bytes. The tests change both products between snapshots.",
        hint: "Return db.export() when called. Make restore use its argument so it works with different saved copies.",
        lab: {
          kind: "inventory",
          cases: [
            {
              before: "",
              want: "6,3,true",
              after:
                'const old=db, s=backup();db.run("UPDATE stock SET qty=0");restore(s);return [read("Pen"),read("Bag"),db!==old]',
            },
            {
              before: "",
              want: "11,3",
              after:
                'db.run("UPDATE stock SET qty=11 WHERE code=\'Pen\'");const s=backup();db.run("DELETE FROM stock");restore(s);return [read("Pen"),read("Bag")]',
            },
          ],
          observe: 'return [read("Pen"),read("Bag")]',
          support:
            "The result shows Pen and Bag. In the first challenge check, true also confirms the restored connection is new.",
        },
        needs: ["sqlite-shift", "compose-volume"],
      },
      {
        key: "receive-items",
        tool: "sqlite",
        title: "Receive a delivery from a form",
        goal: "Turn a form value into a checked change to the selected product.",
        idea: "A button click turns a form entry into a database change. Read the chosen product and convert the quantity from text to a number. Check that it is a whole number in the allowed range before writing. Then read the saved counts again so the screen reflects what the database accepted.",
        why: "A number field still supplies text. Number converts it. Number.isInteger excludes fractions and invalid values. A guard clause returns early to leave invalid requests unchanged. The display is rebuilt from the saved values.",
        parts: [
          [
            'let db = new SQL.Database();\ndb.run("CREATE TABLE stock(code TEXT PRIMARY KEY, qty INTEGER NOT NULL)");\ndb.run("INSERT INTO stock VALUES (\'Pen\', 6), (\'Bag\', 3)");\nfunction read(code) {\n  return db.exec("SELECT qty FROM stock WHERE code = ?", [code])[0].values[0][0];\n}\nconst byId = id => document.getElementById(id);\nfunction showStock() {\n  byId("stock").textContent = read("Pen") + "," + read("Bag");\n}\nshowStock();\n',
            "Screen",
            "byId finds a form control. showStock reads Pen then Bag and puts the counts in the output. Use Receive for this exercise.",
          ],
          [
            'byId("receive").onclick = () => {\n',
            "Listen",
            "Run the following code once per click.",
          ],
          [
            '  const n = Number(byId("amount").value);\n',
            "Convert",
            "Read and convert the amount at the moment of the click.",
          ],
          [
            "  if (!Number.isInteger(n) || n <= 0) return;\n",
            "Guard",
            "The ! reverses a true or false value. The || means either problem is enough to stop.",
          ],
          [
            '  db.run("UPDATE stock SET qty = qty + ? WHERE code = ?", [n, byId("item").value]);\n',
            "Receive",
            "The selection supplies the code for a single product.",
          ],
          [
            "  showStock();\n};",
            "Render",
            "Read the database again after the change.",
          ],
        ],
        output: "8,3",
        compare: [
          'let db = new SQL.Database();\ndb.run("CREATE TABLE stock(code TEXT PRIMARY KEY, qty INTEGER NOT NULL)");\ndb.run("INSERT INTO stock VALUES (\'Pen\', 6), (\'Bag\', 3)");\nfunction read(code) {\n  return db.exec("SELECT qty FROM stock WHERE code = ?", [code])[0].values[0][0];\n}\nconst byId = id => document.getElementById(id);\nfunction showStock() {\n  byId("stock").textContent = read("Pen") + "," + read("Bag");\n}\nshowStock();\nbyId("receive").onclick = () => {\n  const n = Number(byId("amount").value);\n  if (!Number.isInteger(n) || n <= 2) return;\n  db.run("UPDATE stock SET qty = qty + ? WHERE code = ?", [n, byId("item").value]);\n  showStock();\n};',
          "6,3",
          "The sample delivery of two is now rejected. This rule wrongly blocks small valid deliveries.",
        ],
        tryIt:
          "Run once to receive two pens. Try choosing Bag and entering 4. Click Receive, then try a fraction. Add a second limit with || n > 5. Try 5 and then 6 to see which is accepted.",
        tip: "Check inputs at the service boundary too, even when the form has limits.",
        trap: 'The value "2" is text until converted. Checking the text directly with Number.isInteger would reject a good input.',
        prediction: [
          'Number("1.5") is supplied to the guard.',
          "Will the screen change? Enter yes or no.",
          "no",
          "No",
        ],
        starter:
          'let db = new SQL.Database();\ndb.run("CREATE TABLE stock(code TEXT PRIMARY KEY, qty INTEGER NOT NULL)");\ndb.run("INSERT INTO stock VALUES (\'Pen\', 6), (\'Bag\', 3)");\nfunction read(code) {\n  return db.exec("SELECT qty FROM stock WHERE code = ?", [code])[0].values[0][0];\n}\nconst byId = id => document.getElementById(id);\nfunction showStock() {\n  byId("stock").textContent = read("Pen") + "," + read("Bag");\n}\nshowStock();\nbyId("receive").onclick = () => {\n  showStock();\n};',
        change:
          "This desk accepts deliveries of one to ten units per click. Wire Receive to add only whole amounts in that range to the selected product. Use showStock after each valid change. Other buttons are for the next step.",
        hint: "Convert the value first, return for bad quantities and bind the amount and selected code in the update.",
        lab: {
          kind: "inventory",
          cases: [
            {
              before: "",
              want: "8,3",
              after: 'await click(one("#receive"));return text(one("#stock"))',
            },
            {
              before: "",
              want: "8,8",
              after:
                'await fill(one("#item"),"Bag");await fill(one("#amount"),"5");await click(one("#receive"));return text(one("#stock"))',
            },
            {
              before: "",
              want: "8,8",
              after:
                'for(const v of ["-1","0.25","0",""]){await fill(one("#amount"),v);await click(one("#receive"))}return [read("Pen"),read("Bag")]',
            },
            {
              before: "",
              after:
                'await fill(one("#amount"),"11");await click(one("#receive"));return [read("Pen"),read("Bag")]',
              want: "8,8",
              label: "Oversized shipment rejected",
            },
            {
              before: "",
              after:
                'await fill(one("#amount"),"10");await click(one("#receive"));return [read("Pen"),read("Bag")]',
              want: "8,18",
              label: "Maximum valid delivery of ten bags",
            },
          ],
          page: '<label>Product <select id="item"><option>Pen</option><option>Bag</option></select></label>\n<label>Amount <input id="amount" type="number" value="2"></label>\n<button id="receive">Receive</button><button id="sell">Sell</button>\n<button id="backup">Back up</button><button id="restore">Restore</button>\n<output id="stock"></output>',
          observe: 'await click(one("#receive"));return text(one("#stock"))',
          support:
            "Practice clicks Receive once with Pen and 2 selected. The controls remain available afterward. The output lists Pen and Bag counts.",
        },
        needs: ["sqlite-shift", "form-feedback", "js-branch"],
      },
      {
        key: "build-stock",
        tool: "sqlite",
        title: "Build the inventory system",
        goal: "Connect stock adjustments and recovery in one working screen.",
        idea: "An inventory screen must keep three things in agreement, the selected product, its saved quantity and the number shown to the user. Check each request before changing the database. A rejected sale should leave both products untouched. Save a backup, make another valid change, then restore to prove the saved copy works.",
        why: "Use one adjustment function for both buttons. A boolean sale flag chooses which SQL statement to run. A separate saved variable outlives a single click. A restore reads the saved bytes, then redraws the same screen from the new database.",
        parts: [
          [
            'let db = new SQL.Database();\ndb.run("CREATE TABLE stock(code TEXT PRIMARY KEY, qty INTEGER NOT NULL)");\ndb.run("INSERT INTO stock VALUES (\'Pen\', 6), (\'Bag\', 3)");\nfunction read(code) {\n  return db.exec("SELECT qty FROM stock WHERE code = ?", [code])[0].values[0][0];\n}\nconst byId = id => document.getElementById(id);\nfunction showStock() {\n  byId("stock").textContent = read("Pen") + "," + read("Bag");\n}\nshowStock();\nbyId("receive").onclick = () => {\n  const n = Number(byId("amount").value);\n  if (!Number.isInteger(n) || n <= 0) return;\n  db.run("UPDATE stock SET qty = qty + ? WHERE code = ?", [n, byId("item").value]);\n  showStock();\n};\nlet saved;\n',
            "Working delivery",
            "This screen already receives stock. let saved begins without a snapshot.",
          ],
          [
            'byId("backup").onclick = () => {\n  saved = db.export();\n};\n',
            "Capture",
            "Store bytes when the user clicks, so later deliveries cannot change this copy.",
          ],
          [
            'byId("restore").onclick = () => {\n  if (!saved) return;\n',
            "Check",
            "A click before the first backup is harmless.",
          ],
          [
            "  db.close();\n  db = new SQL.Database(saved);\n  showStock();\n};",
            "Recover",
            "Replace the connection and show the restored counts.",
          ],
        ],
        output: "6,3",
        compare: [
          'let db = new SQL.Database();\ndb.run("CREATE TABLE stock(code TEXT PRIMARY KEY, qty INTEGER NOT NULL)");\ndb.run("INSERT INTO stock VALUES (\'Pen\', 6), (\'Bag\', 3)");\nfunction read(code) {\n  return db.exec("SELECT qty FROM stock WHERE code = ?", [code])[0].values[0][0];\n}\nconst byId = id => document.getElementById(id);\nfunction showStock() {\n  byId("stock").textContent = read("Pen") + "," + read("Bag");\n}\nshowStock();\nbyId("receive").onclick = () => {\n  const n = Number(byId("amount").value);\n  if (!Number.isInteger(n) || n <= 0) return;\n  db.run("UPDATE stock SET qty = qty + ? WHERE code = ?", [n, byId("item").value]);\n  showStock();\n};\nlet saved;\nbyId("backup").onclick = () => {\n  saved = undefined;\n};\nbyId("restore").onclick = () => {\n  if (!saved) return;\n  db.close();\n  db = new SQL.Database(saved);\n  showStock();\n};',
          "8,3",
          "No snapshot survives. The restore leaves the extra delivery on the shelf.",
        ],
        tryIt:
          "Practice backs up, receives two pens and restores. Try receiving bags before saving. Add more, restore and compare. Rehearse the guarded sale from the earlier stock lesson.",
        tip: "Reconcile the screen against the database after each action.",
        trap: "Saving a reference to db keeps pointing to the changing data. Take a snapshot of the bytes.",
        prediction: [
          "Start with 6 pens. Receive 2, sell 3, back up, receive 4 and restore.",
          "How many pens should be visible now?",
          "5",
        ],
        starter:
          'let db = new SQL.Database();\ndb.run("CREATE TABLE stock(code TEXT PRIMARY KEY, qty INTEGER NOT NULL)");\ndb.run("INSERT INTO stock VALUES (\'Pen\', 6), (\'Bag\', 3)");\nfunction read(code) {\n  return db.exec("SELECT qty FROM stock WHERE code = ?", [code])[0].values[0][0];\n}\nconst byId = id => document.getElementById(id);\nfunction showStock() {\n  byId("stock").textContent = read("Pen") + "," + read("Bag");\n}\nshowStock();\nlet saved;\nfunction adjust(sale) {\n  const n = Number(byId("amount").value);\n  const code = byId("item").value;\n  // Validate n and make one update.\n  showStock();\n}\nbyId("receive").onclick = () => adjust(false);\nbyId("sell").onclick = () => adjust(true);\nbyId("backup").onclick = () => {};\nbyId("restore").onclick = () => {};',
        change:
          "Make Receive and Sell affect only the selected product. Accept positive whole amounts, reject overselling and let a sale reach zero. Back up the current file and restore it into a fresh database. Restore before the first backup should do nothing. After each change, show Pen and Bag as two numbers separated by a comma.",
        hint: "Use sale to pick a guarded subtraction or a filtered addition. Save exported bytes outside the click handler and redraw after restore.",
        lab: {
          kind: "inventory",
          cases: [
            {
              before: "",
              want: "8,3 · 8,3",
              after:
                'await click(one("#restore"));await click(one("#receive"));return text(one("#stock"))+" · "+[read("Pen"),read("Bag")]',
              label: "Receive two pens with no prior backup",
            },
            {
              before: "",
              want: "8,1 · 8,1",
              after:
                'await fill(one("#item"),"Bag");await click(one("#sell"));return text(one("#stock"))+" · "+[read("Pen"),read("Bag")]',
              label: "Sell two bags",
            },
            {
              before: "",
              want: "8,1 · 8,1",
              after:
                'await click(one("#sell"));for(const n of ["-2","0.4","0",""]){await fill(one("#amount"),n);await click(one("#receive"));await click(one("#sell"))}return text(one("#stock"))+" · "+[read("Pen"),read("Bag")]',
              label: "Reject overselling and invalid quantities",
            },
            {
              before: "",
              want: "8,0 · 8,0",
              after:
                'await click(one("#backup"));await fill(one("#amount"),"1");await click(one("#sell"));return text(one("#stock"))+" · "+[read("Pen"),read("Bag")]',
              label: "Back up then sell the last bag",
            },
            {
              before: "",
              want: "8,1 · 8,1",
              after:
                'const old=db;await click(one("#restore"));if(old===db)return "Open a new database";return text(one("#stock"))+" · "+[read("Pen"),read("Bag")]',
              label: "Open a fresh database from the backup",
            },
            {
              before: "",
              want: "8,5 · 8,5",
              after:
                'await fill(one("#amount"),"4");await click(one("#receive"));await click(one("#backup"));await click(one("#sell"));await click(one("#restore"));return text(one("#stock"))+" · "+[read("Pen"),read("Bag")]',
              label: "Replace the backup and recover again",
            },
          ],
          page: '<label>Product <select id="item"><option>Pen</option><option>Bag</option></select></label>\n<label>Amount <input id="amount" type="number" value="2"></label>\n<button id="receive">Receive</button><button id="sell">Sell</button>\n<button id="backup">Back up</button><button id="restore">Restore</button>\n<output id="stock"></output>',
          observe:
            'await click(one("#backup"));await click(one("#receive"));await click(one("#restore"));return text(one("#stock"))',
          support:
            "The practice run clicks Back up, Receive and Restore. Tests compare what people see with the actual SQLite rows. This local service uses no external API or storage.",
        },
        needs: ["receive-items", "sqlite-backup", "sqlite-shift", "js-branch"],
        project: true,
      },
    ],
  },
];
