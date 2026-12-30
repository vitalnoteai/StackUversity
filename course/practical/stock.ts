import { type Module } from "./model.ts";

export const stock: Module[] = [
  {
    chapter: "Ask a database about stock",
    lessons: [
      {
        key: "columns",
        tool: "sql",
        title: "Read a database table",
        goal: "Choose which column to show.",
        idea: "A database table stores information in rows and columns. Each row describes one record and each column holds one kind of fact. A SQL query asks for some of that information. In `SELECT code FROM stock`, the word after `SELECT` names the column and the word after `FROM` names the table.",
        why: "A table stores rows with the same named columns. In the stock table, code is text and qty is an integer count. SQL lets you describe which values to return. The setup creates the table and inserts data before your query runs.",
        parts: [
          [
            "SELECT code\n",
            "Column",
            "SELECT starts a query. code names the field you want from each row.",
          ],
          [
            "FROM stock;",
            "Table",
            "FROM identifies the table. A semicolon ends a SQL statement. SQL keywords can use either case.",
          ],
        ],
        output: "Pen\nPad\nBag",
        compare: [
          "SELECT qty\nFROM stock;",
          "4\n1\n6",
          "The same rows now supply their quantities.",
        ],
        tryIt:
          "Select qty. Try SELECT code, qty to request two fields in that order.",
        tip: "Inspect a small table before writing filters. This lab resets SQLite with fresh data on each run.",
        trap: "Single quotes around a column name can select literal text. Use the column name without quotes here.",
        prediction: [
          "SELECT qty FROM stock;",
          "Which column is returned?",
          "qty",
        ],
        starter: "SELECT code FROM deliveries;",
        change:
          "Read only the units column from the deliveries table in the supplied row order.",
        hint: "After SELECT use the requested field in the new table. Check the table name after FROM.",
        lab: {
          kind: "sql",
          cases: [
            {
              before:
                "CREATE TABLE deliveries(code TEXT,units INTEGER);\nINSERT INTO deliveries VALUES ('Pen',4),('Pad',1),('Bag',6);",
              want: "4\n1\n6",
            },
            {
              before:
                "CREATE TABLE deliveries(code TEXT,units INTEGER);\nINSERT INTO deliveries VALUES ('Box',3),('Tag',0),('Lamp',2),('Kit',5);",
              want: "3\n0\n2\n5",
            },
          ],
          setup:
            "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Pen',4),('Pad',1),('Bag',6);",
        },
        needs: ["build-tasks"],
        context:
          "Practice has a stock table with code and qty. The challenge changes the table to deliveries with columns code and units.",
      },
      {
        key: "where",
        tool: "sql",
        title: "Find products below a threshold",
        goal: "Filter rows using a comparison.",
        idea: "Use `WHERE` to ask a question about each row. SQL returns the rows where the condition is true. For example, `qty < 4` includes a quantity of three and excludes a quantity of four. Read the comparison symbol carefully when the question says “fewer than” or “at most.”",
        why: "A WHERE condition decides which rows to include. Less than excludes the threshold itself. Add an equals sign to include that boundary.",
        parts: [
          ["SELECT code\n", "Choose", "Ask for each product code."],
          [
            "FROM stock\n",
            "Source",
            "The stock table has a numeric qty column.",
          ],
          [
            "WHERE qty < 4;",
            "Filter",
            "Keep only values strictly below four. A quantity of four is excluded.",
          ],
        ],
        output: "Pad",
        compare: [
          "SELECT code\nFROM stock\nWHERE qty <= 4;",
          "Pen\nPad",
          "Pen has exactly four units. The second test includes that boundary.",
        ],
        tryIt: "Try a threshold of six and then zero. Compare < with <=.",
        tip: "Use an example exactly on the boundary when testing a filter.",
        trap: "Compare the number in qty, even when the output should be the product code.",
        prediction: [
          "SELECT code FROM stock WHERE qty < 2;",
          "For Pen with 4, Pad with 1 and Bag with 6, which product code appears?",
          "Pad",
        ],
        starter: "SELECT code FROM stock WHERE qty <= 3;",
        change:
          "Select the product codes with strictly fewer than three units. Leave them in the table’s original order.",
        hint: "Check a row with exactly three units. Should it be returned?",
        lab: {
          kind: "sql",
          cases: [
            {
              before:
                "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Pen',4),('Pad',1),('Bag',6);",
              want: "Pad",
            },
            {
              before:
                "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Box',3),('Tag',0),('Lamp',2),('Kit',5);",
              want: "Tag\nLamp",
            },
            {
              before:
                "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Pen',4),('Pad',3),('Bag',6);",
              want: "",
            },
          ],
          setup:
            "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Pen',4),('Pad',1),('Bag',6);",
        },
        needs: ["columns"],
      },
      {
        key: "order-limit",
        tool: "sql",
        title: "Order and page through results",
        goal: "Use a stable order to request a slice of a large list.",
        idea: "Sort before you choose a position. `ORDER BY` puts values in ascending order with `ASC` or descending order with `DESC`. A second column breaks ties. `OFFSET` skips that many rows from the front of the sorted result, then `LIMIT` controls how many you receive.",
        why: "ORDER BY sorts rows. ASC gives smaller values first and DESC gives larger ones first. A second column breaks ties. LIMIT caps the number of rows and OFFSET skips that many rows at the start.",
        parts: [
          ["SELECT code FROM stock\n", "Rows", "Return only codes."],
          [
            "ORDER BY qty ASC, code ASC\n",
            "Sort",
            "Lowest quantities come first. Break ties by the name.",
          ],
          [
            "LIMIT 2 OFFSET 0;",
            "Page",
            "Take two results starting at the beginning.",
          ],
        ],
        output: "Pad\nPen",
        compare: [
          "SELECT code FROM stock\nORDER BY qty ASC, code ASC\nLIMIT 2 OFFSET 2;",
          "Bag",
          "Skip two rows. Only one remains on the second page.",
        ],
        tryIt:
          "Try DESC for qty. Request one record at a time with offsets zero, one and two.",
        tip: "Always establish an order when splitting a query into pages.",
        trap: "With pages of two, the next offset increases by two.",
        prediction: [
          "SELECT code FROM stock ORDER BY qty DESC, code ASC LIMIT 1;",
          "For Pen with 4, Pad with 1 and Bag with 6, which code appears?",
          "Bag",
        ],
        starter:
          "SELECT code FROM stock ORDER BY qty ASC, code ASC LIMIT 1 OFFSET 0;",
        change:
          "Return the second product when sorted by quantity from largest to smallest. Break ties by code ascending. Return just one code.",
        hint: "Skip the first row and take the next. Check which direction has the largest quantity first.",
        lab: {
          kind: "sql",
          cases: [
            {
              before:
                "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Pen',4),('Pad',1),('Bag',6);",
              want: "Pen",
            },
            {
              before:
                "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Box',3),('Tag',0),('Lamp',2),('Kit',5);",
              want: "Box",
            },
            {
              before:
                "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Pen',4),('Pad',4),('Bag',6);",
              want: "Pad",
            },
          ],
          setup:
            "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Pen',4),('Pad',1),('Bag',6);",
        },
        needs: ["where"],
      },
      {
        key: "sql-join",
        tool: "sql",
        title: "Connect a product to its shelf",
        goal: "Match related records by product code.",
        idea: "A join combines facts from two tables. One table might know how many pens you have and the other which shelf holds them. Use `ON` to match their product codes. A plain `JOIN` returns matching pairs. Prefix a column name with its table name to make its source clear.",
        why: "A second table holds product details. An inner join combines rows where the keys match. A dot identifies which table supplies a column when names overlap.",
        parts: [
          [
            "SELECT stock.code, details.shelf\n",
            "Columns",
            "Return two values from two tables.",
          ],
          [
            "FROM stock JOIN details\n",
            "Tables",
            "Start with stock and match rows from details.",
          ],
          [
            "ON stock.code = details.code\n",
            "Relationship",
            "A single equals sign tests equality in SQL. Bag has no detail record and drops out of this inner join.",
          ],
          [
            "ORDER BY stock.code;",
            "Order",
            "Sort by the stock code for a predictable result.",
          ],
        ],
        output: "Pad\tB\nPen\tA",
        compare: [
          "SELECT stock.code, stock.qty\nFROM stock JOIN details\nON stock.code = details.code\nORDER BY stock.code;",
          "Pad\t1\nPen\t4",
          "The join still removes the unmatched row. The second output column now shows quantity.",
        ],
        tryIt:
          "Change the selected column. Remove ORDER BY and compare row order.",
        tip: "Decide what to do with missing relationships before choosing the join.",
        trap: "Omitting the matching condition can pair every row with every other row.",
        prediction: [
          "Stock codes A, B, C\nDetail codes B, C\nON stock.code = details.code",
          "How many pairs match if each code occurs once?",
          "2",
        ],
        starter:
          "SELECT stock.code, stock.qty FROM stock JOIN details ON stock.code = details.code ORDER BY stock.code;",
        change:
          "Return the shelf and quantity for each matching product, in ascending stock.code order. Use one join.",
        hint: "Keep the matching condition. Check which table contains shelf.",
        lab: {
          kind: "sql",
          cases: [
            {
              before:
                "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Pen',4),('Pad',1),('Bag',6);\nCREATE TABLE details(code TEXT, shelf TEXT);\nINSERT INTO details VALUES ('Pen','A'),('Pad','B');",
              want: "B\t1\nA\t4",
            },
            {
              before:
                "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Pen',4),('Pad',1),('Bag',6);\nCREATE TABLE details(code TEXT, shelf TEXT);\nINSERT INTO details VALUES ('Bag','C'),('Pad','B');",
              want: "C\t6\nB\t1",
            },
          ],
          setup:
            "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Pen',4),('Pad',1),('Bag',6);\nCREATE TABLE details(code TEXT, shelf TEXT);\nINSERT INTO details VALUES ('Pen','A'),('Pad','B');",
        },
        needs: ["order-limit"],
      },
      {
        key: "sql-sum",
        tool: "sql",
        title: "Count products and total their units",
        goal: "Distinguish the number of rows from the sum of a column.",
        idea: "An aggregate turns several rows into one result. `COUNT(*)` counts matching rows, while `SUM(qty)` adds the quantities inside them. Two rows holding three and four units represent two products and seven units. Apply `WHERE` first to choose which rows contribute to the calculation.",
        why: "An aggregate summarizes a group of rows. COUNT(*) counts rows. SUM(qty) adds the numeric values in qty. A WHERE condition limits which rows contribute.",
        parts: [
          [
            "SELECT COUNT(*)\n",
            "Aggregate",
            "The star means to count every selected row.",
          ],
          ["FROM stock\n", "Source", "Each row describes one product."],
          ["WHERE qty <= 4;", "Subset", "Pen and Pad meet this condition."],
        ],
        output: "2",
        compare: [
          "SELECT SUM(qty)\nFROM stock\nWHERE qty <= 4;",
          "5",
          "Pen and Pad have 4 and 1 units. Together those two rows represent five units.",
        ],
        tryIt:
          "Remove the filter and compare the row count with the total units.",
        tip: "An empty set yields zero for COUNT and NULL for SUM in SQLite.",
        trap: "A product with zero units still counts as a row.",
        prediction: [
          "SELECT SUM(qty) FROM stock;",
          "The three quantities are 4, 1 and 6. What is their sum?",
          "11",
        ],
        starter: "SELECT COUNT(*) FROM stock WHERE qty < 4;",
        change:
          "Return the total number of units in rows with quantity below four.",
        hint: "Add the values in the quantity field instead of counting rows.",
        lab: {
          kind: "sql",
          cases: [
            {
              before:
                "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Pen',4),('Pad',1),('Bag',6);",
              want: "1",
            },
            {
              before:
                "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Box',3),('Tag',0),('Lamp',2),('Kit',5);",
              want: "5",
            },
            {
              before:
                "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Pen',2),('Pad',1),('Bag',6);",
              want: "3",
            },
          ],
          setup:
            "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Pen',4),('Pad',1),('Bag',6);",
        },
        needs: ["where"],
      },
    ],
  },
  {
    chapter: "Change stored data safely",
    lessons: [
      {
        key: "create-table",
        tool: "sqlite",
        title: "Design a small product table",
        goal: "Choose types and a unique nonmissing key.",
        idea: "A table definition tells the database which values each record must contain. Inside `CREATE TABLE`, list each column’s name and type. `TEXT` holds characters and `INTEGER` holds whole numbers. A `PRIMARY KEY` identifies a single row. `NOT NULL` requires the column to have a value.",
        why: "SQLite stores a database as tables. CREATE TABLE names columns inside parentheses. TEXT stores words and INTEGER stores whole numbers. PRIMARY KEY gives each record an identity. NOT NULL rejects a missing value.",
        parts: [
          ["CREATE TABLE items (\n", "Start", "Use a new table called items."],
          [
            "  code TEXT PRIMARY KEY NOT NULL,\n",
            "Key",
            "Require a unique nonmissing product code. A comma separates the next declaration.",
          ],
          [
            "  qty INTEGER NOT NULL\n",
            "Quantity",
            "Every row must have a count.",
          ],
          [
            ");",
            "Finish",
            "Close the parentheses. The lab reads the stored column definitions.",
          ],
        ],
        output: "code\tTEXT\nqty\tINTEGER",
        compare: [
          "CREATE TABLE items (\n  code TEXT PRIMARY KEY NOT NULL,\n  qty TEXT NOT NULL\n);",
          "code\tTEXT\nqty\tTEXT",
          "The declared type changes. Keep INTEGER for whole units.",
        ],
        tryIt:
          "Change the code column’s name and inspect the printed schema. Restore it before trying another type.",
        tip: "Use a stable product code even if the product name changes.",
        trap: "A constraint checks future inserts as well as the first record.",
        prediction: [
          "CREATE TABLE tasks(id INTEGER PRIMARY KEY, title TEXT NOT NULL);",
          "Which column is the primary key?",
          "id",
        ],
        starter: "CREATE TABLE products(code TEXT, qty TEXT);",
        change:
          "Create products with a required TEXT code as its primary key and a required INTEGER qty column. Keep that order.",
        hint: "Compare both types and constraints. Both columns are required.",
        lab: {
          kind: "sql",
          cases: [
            {
              before: "",
              want: "code\tTEXT\t1\t1\nqty\tINTEGER\t1\t0",
              after:
                "SELECT name,type,\"notnull\",pk FROM pragma_table_info('products');",
            },
            {
              before: "",
              after:
                "INSERT OR IGNORE INTO products VALUES ('Pen', 3), ('Pen', 8), ('Bag', NULL), (NULL, 1), ('Pad', 0); SELECT code,qty FROM products ORDER BY code;",
              want: "Pad\t0\nPen\t3",
              label: "Skip duplicate or missing fields. Preserve zero units.",
            },
          ],
          observe: "SELECT name,type FROM pragma_table_info('items');",
          support:
            "The last two columns reported by the checker are NOT NULL and primary key flags. One means enabled, zero means disabled.",
        },
        needs: ["columns"],
      },
      {
        key: "sql-insert",
        tool: "sqlite",
        title: "Insert a new item",
        goal: "Write a new row and read it back.",
        idea: "An insert adds a row to a table. Read the column list and the `VALUES` list in the same order. In `INSERT INTO stock (code, qty) VALUES ('Bag', 4)`, the text goes into code and the number goes into qty. A separate query can show you the saved row.",
        why: "INSERT INTO names a table and its destination columns. VALUES supplies one matching entry for each column. Put literal text between single quotes. Use SELECT to inspect the saved result.",
        parts: [
          [
            "INSERT INTO stock (code, qty)\n",
            "Destination",
            "The first value will become code, the second qty.",
          ],
          [
            "VALUES ('Bag', 4);\n",
            "Values",
            "The product is a string and the quantity is a number.",
          ],
          [
            "SELECT code, qty FROM stock;",
            "Read back",
            "Check both saved fields.",
          ],
        ],
        output: "Bag\t4",
        compare: [
          "INSERT INTO stock (code, qty)\nVALUES ('Bag', 6);\nSELECT code, qty FROM stock;",
          "Bag\t6",
          "The inserted value is different. The table shape is the same.",
        ],
        tryIt:
          "Insert one more row before the SELECT. Use a different code because the key is unique.",
        tip: "List columns explicitly to show the meaning of each value.",
        trap: "A duplicate primary key produces a constraint error instead of replacing a product.",
        prediction: [
          "INSERT INTO stock(code,qty) VALUES ('Pen',3);",
          "What quantity is stored?",
          "3",
        ],
        starter: "INSERT INTO stock(code,qty) VALUES ('Box',0);",
        change:
          "Add Box with a quantity of 2 to stock. The lab reads all rows afterward. Leave existing rows unchanged.",
        hint: "The second value corresponds to qty.",
        lab: {
          kind: "sql",
          cases: [
            {
              before:
                "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Pen',4),('Pad',1),('Bag',6);",
              want: "Bag\t6\nBox\t2\nPad\t1\nPen\t4",
              after: "SELECT code,qty FROM stock ORDER BY code;",
            },
            {
              before: "CREATE TABLE stock(code TEXT PRIMARY KEY,qty INTEGER);",
              want: "Box\t2",
              after: "SELECT code,qty FROM stock ORDER BY code;",
            },
          ],
          setup:
            "CREATE TABLE stock (code TEXT PRIMARY KEY NOT NULL, qty INTEGER NOT NULL);",
        },
        needs: ["create-table"],
      },
      {
        key: "sql-update",
        tool: "sqlite",
        title: "Apply a delivery to one item",
        goal: "Add units to a stored quantity using UPDATE and WHERE.",
        idea: "An update changes rows already in a table. `SET` describes the new value and `WHERE` limits the change to the rows you mean. In `qty = qty + 2`, SQL reads each matching row’s current quantity before adding two. Using a fixed value would replace the previous count.",
        why: "UPDATE changes existing rows. SET selects the field and gives it a new value. An arithmetic expression on the right can use the old value of the same row.",
        parts: [
          ["UPDATE stock\n", "Target", "Change records in the stock table."],
          [
            "SET qty = qty + 2\n",
            "Amount",
            "The left name is the destination. The right side uses the previous count.",
          ],
          [
            "WHERE code = 'Pad';",
            "Scope",
            "Only Pad should change. The practice checker reads all rows in code order.",
          ],
        ],
        output: "Bag\t6\nPad\t3\nPen\t4",
        compare: [
          "UPDATE stock\nSET qty = qty + 1\nWHERE code = 'Pad';",
          "Bag\t6\nPad\t2\nPen\t4",
          "A smaller delivery affects the same single row.",
        ],
        tryIt:
          "Change the code to Pen. Compare all three quantities. In the disposable lab remove the WHERE condition to see why it matters.",
        tip: "Select the rows with the same WHERE condition before updating a real database.",
        trap: "A fixed assignment such as qty = 2 loses the previous count.",
        prediction: [
          "UPDATE stock SET qty = qty + 2 WHERE code = 'Bag';",
          "Bag starts at 6. How many units does Bag have after this delivery?",
          "8",
        ],
        starter: "UPDATE stock SET qty = 3 WHERE code = 'Pen';",
        change:
          "Record a delivery of three Pen units. Add to the existing count and leave all other products alone.",
        hint: "Use the old count on the right side of SET.",
        lab: {
          kind: "sql",
          cases: [
            {
              before:
                "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Pen',4),('Pad',1),('Bag',6);",
              want: "Bag\t6\nPad\t1\nPen\t7",
              after: "SELECT code,qty FROM stock ORDER BY code;",
            },
            {
              before:
                "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Pen',9),('Pad',1),('Bag',6);",
              want: "Bag\t6\nPad\t1\nPen\t12",
              after: "SELECT code,qty FROM stock ORDER BY code;",
            },
            {
              before:
                "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Box',3),('Tag',0),('Lamp',2),('Kit',5);",
              want: "Box\t3\nKit\t5\nLamp\t2\nTag\t0",
              after: "SELECT code,qty FROM stock ORDER BY code;",
            },
          ],
          setup:
            "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Pen',4),('Pad',1),('Bag',6);",
          observe: "SELECT code,qty FROM stock ORDER BY code;",
        },
        needs: ["sql-insert", "where"],
      },
      {
        key: "sql-transaction",
        tool: "sqlite",
        title: "Commit or undo a change",
        goal: "Use a transaction to make a group of changes permanent together or undo it.",
        idea: "A transaction groups changes that must succeed together. Moving one unit between two locations requires a subtraction and an addition. Start the group with `BEGIN`. After both updates, `COMMIT` keeps the group and `ROLLBACK` undoes it. Check both locations, since one correct count can hide a broken transfer.",
        why: "BEGIN starts a transaction. Until it ends, the connection can see temporary edits. COMMIT keeps them. ROLLBACK restores the old state. The checker inspects the database after the transaction finishes.",
        parts: [
          ["BEGIN;\n", "Start", "Open a group of changes."],
          [
            "UPDATE stock SET qty = qty - 1 WHERE code = 'Pen';\n",
            "Sale",
            "Temporarily reduce the pen count by one.",
          ],
          ["ROLLBACK;", "Undo", "Cancel the sale before it is finalized."],
        ],
        output: "Bag\t6\nPad\t1\nPen\t4",
        compare: [
          "BEGIN;\nUPDATE stock SET qty = qty - 1 WHERE code = 'Pen';\nCOMMIT;",
          "Bag\t6\nPad\t1\nPen\t3",
          "Commit preserves the reduction. A rollback discards it.",
        ],
        tryIt:
          "Replace rollback with commit. Change the quantity. Compare the saved counts after each run.",
        tip: "Test both the success path and the rollback path.",
        trap: "An open transaction may show changes that another connection cannot yet read.",
        prediction: [
          "BEGIN;\nUPDATE stock SET qty = 9;\nROLLBACK;",
          "Pen started at 4. What remains after rollback?",
          "4",
        ],
        starter:
          "BEGIN;\nUPDATE stock SET qty = qty - 1 WHERE code = 'Bag';\nUPDATE stock SET qty = qty + 1 WHERE code = 'Pad';\nROLLBACK;",
        change:
          "Move one unit from Bag to Pad in one transaction. Subtract from Bag, add to Pad and keep both changes.",
        hint: "Choose the instruction that keeps both updates at the end.",
        lab: {
          kind: "sql",
          cases: [
            {
              before:
                "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Pen',4),('Pad',1),('Bag',6);",
              want: "Bag\t5\nPad\t2\nPen\t4",
              after: "SELECT code,qty FROM stock ORDER BY code;",
            },
            {
              before:
                "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Pen',4),('Pad',1),('Bag',3);",
              want: "Bag\t2\nPad\t2\nPen\t4",
              after: "SELECT code,qty FROM stock ORDER BY code;",
            },
          ],
          setup:
            "CREATE TABLE stock(code TEXT,qty INTEGER);\nINSERT INTO stock VALUES ('Pen',4),('Pad',1),('Bag',6);",
          observe: "SELECT code,qty FROM stock ORDER BY code;",
        },
        needs: ["sql-update"],
      },
    ],
  },
];
