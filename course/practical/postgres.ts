import { type Module } from "./model.ts";

export const postgres: Module[] = [
  {
    chapter: "Use PostgreSQL for shared inventory",
    lessons: [
      {
        key: "pg-unique",
        tool: "postgres",
        title: "Reject duplicate product codes",
        goal: "Apply a uniqueness rule to a second column.",
        idea: "A product code should identify one product, even when two people submit it at once. A `UNIQUE` constraint makes PostgreSQL check the column whenever a row is inserted or changed. Add the rule to the existing table with `ALTER TABLE`. Test with both a repeated code and a new code.",
        why: "PostgreSQL can enforce constraints for all writers. A primary key identifies a row. A separate UNIQUE constraint can also prevent two different rows from sharing a product code. ALTER TABLE changes an existing table.",
        parts: [
          [
            "ALTER TABLE items\n",
            "Table",
            "This exercise begins with items that already have distinct ids and codes.",
          ],
          [
            "ADD CONSTRAINT one_code UNIQUE (code);\n",
            "Constraint",
            "The name one_code is a label for the rule. Inside the parentheses put the column that must not repeat.",
          ],
          [
            "INSERT INTO items VALUES (3,'pen')\n",
            "Attempt",
            "This row has a fresh id but reuses an existing code.",
          ],
          [
            "ON CONFLICT DO NOTHING;\n",
            "Conflict",
            "For this lesson, skip a row that conflicts with a uniqueness rule.",
          ],
          [
            "SELECT code FROM items ORDER BY id;",
            "Check",
            "Display the saved codes. Only two remain.",
          ],
        ],
        output: "pen\npad",
        compare: [
          "ALTER TABLE items\nADD CONSTRAINT one_code UNIQUE (code);\nINSERT INTO items VALUES (3,'bag')\nON CONFLICT DO NOTHING;\nSELECT code FROM items ORDER BY id;",
          "pen\npad\nbag",
          "The new code is different from both saved codes. No conflict prevents the insert.",
        ],
        tryIt:
          "Change the new code to pad. Repeat with a code that does not exist yet.",
        tip: "Check existing records for duplicates before adding a uniqueness rule.",
        trap: "Protecting only the numeric id allows two different ids to use the same code.",
        prediction: [
          "Existing codes: pen, pad\nINSERT INTO items VALUES (9,'pad') ON CONFLICT DO NOTHING;",
          "With a unique code constraint, how many records remain?",
          "2",
        ],
        starter: "ALTER TABLE items ADD CONSTRAINT one_code UNIQUE (id);",
        change:
          "Add a UNIQUE constraint on code to the existing items table. The checker then attempts a duplicate code and a new one.",
        hint: "The primary key already protects the id column. Which other column needs its own rule?",
        lab: {
          kind: "pg",
          cases: [
            {
              before:
                "CREATE TABLE items(id INTEGER PRIMARY KEY, code TEXT NOT NULL);\nINSERT INTO items VALUES (1,'pen'),(2,'pad');",
              want: "pen\npad\nbag",
              after:
                "INSERT INTO items VALUES (3,'pen'),(4,'bag') ON CONFLICT DO NOTHING; SELECT code FROM items ORDER BY id;",
            },
            {
              before:
                "CREATE TABLE items(id INTEGER PRIMARY KEY, code TEXT NOT NULL);\nINSERT INTO items VALUES (5,'pencil'),(7,'marker');",
              want: "pencil\nmarker\npen",
              after:
                "INSERT INTO items VALUES (8,'marker'),(9,'pen') ON CONFLICT DO NOTHING; SELECT code FROM items ORDER BY id;",
            },
          ],
          setup:
            "CREATE TABLE items(id INTEGER PRIMARY KEY, code TEXT NOT NULL);\nINSERT INTO items VALUES (1,'pen'),(2,'pad');",
        },
        needs: ["sql-transaction", "create-table"],
      },
      {
        key: "pg-migrate",
        tool: "postgres",
        title: "Add a field without losing records",
        goal: "Migrate existing data to include a quantity column.",
        idea: "A migration changes the structure of a database that already has data. When you add a required column, decide what belongs there for the older rows too. A `DEFAULT` supplies a starting value when none was provided. Check the old product codes and their new quantities after the change.",
        why: "A migration is a repeatable change to the structure of a database. ALTER TABLE ADD COLUMN preserves existing rows. A DEFAULT supplies the value when a row has no value for the new column.",
        parts: [
          [
            "ALTER TABLE items\n",
            "Existing table",
            "Keep the product codes and IDs.",
          ],
          [
            "ADD COLUMN qty INTEGER NOT NULL DEFAULT 0;\n",
            "Change",
            "qty is a required whole number. Zero initializes existing rows.",
          ],
          [
            "SELECT code, qty FROM items ORDER BY id;",
            "Verify",
            "Read both the old code and the new count to confirm the result.",
          ],
        ],
        output: "pen\t0\npad\t0",
        compare: [
          "ALTER TABLE items\nADD COLUMN qty INTEGER NOT NULL DEFAULT 5;\nSELECT code, qty FROM items ORDER BY id;",
          "pen\t5\npad\t5",
          "The chosen initial quantity applies to every existing record.",
        ],
        tryIt:
          "Change the new column name in both instructions. Try removing the default and read the error on this nonempty table.",
        tip: "Rehearse a migration on a copy with representative existing rows.",
        trap: "Recreating a table can discard customer data. Change the existing structure when possible.",
        prediction: [
          "ALTER TABLE items ADD COLUMN qty INTEGER NOT NULL DEFAULT 4;",
          "How many units will an existing item have after this change?",
          "4",
        ],
        starter: "ALTER TABLE items ADD COLUMN qty INTEGER DEFAULT 1;",
        change:
          "Add an integer column called qty to items. Make it required and initialize it to two. Keep the existing items.",
        hint: "Each old row and each new default should use two. Disallow null entries.",
        lab: {
          kind: "pg",
          cases: [
            {
              before:
                "CREATE TABLE items(id INTEGER PRIMARY KEY, code TEXT NOT NULL);\nINSERT INTO items VALUES (1,'pen'),(2,'pad');",
              want: "pen\t2\npad\t2",
              after: "SELECT code, qty FROM items ORDER BY id;",
            },
            {
              before:
                "CREATE TABLE items(id INTEGER PRIMARY KEY, code TEXT NOT NULL);\nINSERT INTO items VALUES (5,'pencil'),(7,'marker');",
              want: "pencil\t2\nmarker\t2\nnew\t2",
              after:
                "INSERT INTO items (id,code) VALUES (10,'new'); SELECT code,qty FROM items ORDER BY id;",
            },
            {
              before:
                "CREATE TABLE items(id INTEGER PRIMARY KEY, code TEXT NOT NULL);\nINSERT INTO items VALUES (1,'pen'),(2,'pad');",
              want: "NO\tinteger",
              after:
                "SELECT is_nullable,data_type FROM information_schema.columns WHERE table_schema=current_schema() AND table_name='items' AND column_name='qty';",
            },
          ],
          setup:
            "CREATE TABLE items(id INTEGER PRIMARY KEY, code TEXT NOT NULL);\nINSERT INTO items VALUES (1,'pen'),(2,'pad');",
        },
        needs: ["pg-unique"],
      },
      {
        key: "pg-index",
        tool: "postgres",
        title: "Add a lookup index",
        goal: "Index the column used in frequent product lookups.",
        idea: "An index gives PostgreSQL another way to locate rows by a column, much like finding a topic at the back of a book. A `CREATE INDEX` statement names the index, the table and the column to look up. The database decides when using that index is faster than reading the table.",
        why: "An index is a separate structure that helps the database locate matching rows. It takes storage and work to update. A planner may prefer to scan a tiny table. Check which column is indexed before drawing conclusions about performance.",
        parts: [
          [
            "CREATE INDEX find_code\n",
            "Name",
            "Give the new index a name you can recognize.",
          ],
          [
            "ON items (code);",
            "Key",
            "Choose the table and the column that lookups compare. The lab displays the new index definition.",
          ],
        ],
        output: "code",
        compare: [
          "CREATE INDEX find_code\nON items (id);",
          "id",
          "An index on id would repeat the access path already supplied by the primary key.",
        ],
        tryIt:
          "Try indexing id instead of code. Use the displayed definition to see why it does not help a search by code.",
        tip: "Use EXPLAIN SELECT * FROM items WHERE code = 'pen' to inspect the planner in a PostgreSQL console.",
        trap: "Creating an index does not reorder query results. Keep ORDER BY for a stable list.",
        prediction: [
          "SELECT id FROM items WHERE code = 'pad';",
          "Which column is used to look up the matching row?",
          "code",
        ],
        starter: "CREATE INDEX by_code ON items (id);",
        change:
          "Create an index named by_code on the code column in items. Keep the primary key intact.",
        hint: "Match the column after ON items to the lookup field.",
        lab: {
          kind: "pg",
          cases: [
            {
              before:
                "CREATE TABLE items(id INTEGER PRIMARY KEY, code TEXT NOT NULL);\nINSERT INTO items VALUES (1,'pen'),(2,'pad');",
              want: "code",
              after:
                "SELECT a.attname FROM pg_index i JOIN pg_attribute a ON a.attrelid=i.indrelid AND a.attnum=i.indkey[0] WHERE i.indexrelid='by_code'::regclass AND i.indrelid='items'::regclass;",
            },
            {
              before:
                "CREATE TABLE items(id INTEGER PRIMARY KEY, code TEXT NOT NULL);\nINSERT INTO items VALUES (5,'pencil'),(7,'marker');",
              want: "7",
              after: "SELECT id FROM items WHERE code='marker';",
            },
          ],
          setup:
            "CREATE TABLE items(id INTEGER PRIMARY KEY, code TEXT NOT NULL);\nINSERT INTO items VALUES (1,'pen'),(2,'pad');",
          observe:
            "SELECT a.attname FROM pg_index i JOIN pg_attribute a ON a.attrelid=i.indrelid AND a.attnum=i.indkey[0] WHERE i.indexrelid='find_code'::regclass;",
        },
        needs: ["pg-migrate"],
      },
    ],
  },
];
