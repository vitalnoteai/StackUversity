import { type Module } from "./model.ts";

export const exchange: Module[] = [
  {
    chapter: "Exchange inventory data with another team",
    lessons: [
      {
        key: "stock-import",
        tool: "python",
        title: "Read stock counts from a CSV export",
        goal: "Convert the quantity field from text before adding it to inventory.",
        idea: "A CSV reader gives you text, even in a column that looks numeric. Convert the quantity with `int` before adding it to a running total. Keep a separate counter for the records you visit. A row containing six units increases the unit total by six and the record count by one.",
        why: "A supplier CSV file has a header followed by product rows. Even when a column contains digits, DictReader gives you text. The int function converts a whole-number string to a number. Use the real CSV reader so a quoted comma in a product name stays inside one field.",
        parts: [
          [
            "import csv\nfrom pathlib import Path\n",
            "Tools",
            "Use Python’s standard modules for paths and CSV.",
          ],
          [
            'text=Path("stock.csv").read_text()\nrows=csv.DictReader(text.splitlines())\n',
            "Open",
            "The file has code and qty columns. Each practice record occupies one line.",
          ],
          [
            "total=0\nfor row in rows:\n",
            "Loop",
            "Start with zero units and visit each product.",
          ],
          [
            '    total = total + int(row["qty"])\n',
            "Convert",
            "Turn the quantity text into a number before adding.",
          ],
          [
            "print(total)",
            "Verify",
            "The output is one total for the entire file.",
          ],
        ],
        output: "20",
        compare: [
          'import csv\nfrom pathlib import Path\ntext=Path("stock.csv").read_text()\nrows=csv.DictReader(text.splitlines())\ntotal=0\nfor row in rows:\n    total = total + 1\nprint(total)',
          "2",
          "Adding one counts product rows instead of counting the units on the shelves.",
        ],
        tryIt:
          "Print each code and its numeric count. Compare the row count and unit sum. Run again with a starting total of 10 and explain the change.",
        tip: "Validate the whole input before applying changes to a live database. These training files contain valid whole numbers.",
        trap: "Adding two strings joins their text. Converting a count to an integer is essential before arithmetic.",
        prediction: [
          'parts = ["2","10"]\nprint(int(parts[0])+int(parts[1]))',
          "What does this display? Keep the same line breaks.",
          "12",
        ],
        starter:
          'import csv\nfrom pathlib import Path\nrows = csv.DictReader(Path("stock.csv").read_text().splitlines())\nunits=0\nproducts=0\nfor row in rows:\n    products = products+1\nprint(units)\nprint(products)',
        change:
          "Read stock.csv with DictReader. Each product has a code and qty. Print the sum of all units on the first line and the number of product records on the second. Handle an empty data section.",
        hint: 'Keep a unit total and a row count. Convert row["qty"] before adding its value to the unit total.',
        lab: {
          kind: "python",
          cases: [
            {
              before:
                'from pathlib import Path\nPath("stock.csv").write_text("code,qty\\nPen,8\\nBag,12")',
              want: "20\n2",
            },
            {
              before:
                'from pathlib import Path\nPath("stock.csv").write_text("code,qty\\n\\"Small, blue\\",3\\nPen,0\\nCap,4")',
              want: "7\n3",
            },
            {
              before:
                'from pathlib import Path\nPath("stock.csv").write_text("code,qty\\n")',
              want: "0\n0",
            },
            {
              before:
                'from pathlib import Path\nPath("stock.csv").write_text("code,qty\\nP,012")',
              want: "12\n1",
            },
          ],
          syntax: ["For"],
          setup:
            'from pathlib import Path\nPath("stock.csv").write_text("code,qty\\nPen,8\\nBag,12")',
        },
        needs: ["csv-rows", "tally", "sql-sum", "read-file"],
      },
      {
        key: "stock-export",
        tool: "python",
        title: "Write a CSV another program can read",
        goal: "Export a header and the current quantities without corrupting product names.",
        idea: "An export writes the same fields in the same order for every record. Open the destination for writing and give the file to `csv.writer`. Call `writerow` once for the column headings and once for each product. The writer handles names containing commas so they stay in a single field.",
        why: "A CSV writer adds quotes to fields containing commas. Open the target file for writing with newline set to the empty string so the CSV module controls line endings. A with block keeps the file open during the indented work and closes it afterward.",
        parts: [
          [
            "import csv\n",
            "Writer",
            "Use the same CSV module for writing that you used for reading.",
          ],
          [
            'with open("copy.csv","w",newline="") as file:\n',
            "Open",
            "w creates or replaces this practice export. The name file refers to the opened stream inside the with block.",
          ],
          [
            '    writer=csv.writer(file)\n    writer.writerow(["code","qty"])\n',
            "Header",
            "A writer turns one list into a row. Write the field names before the data.",
          ],
          [
            '    for item in items:\n        writer.writerow([item["code"],item["qty"]])',
            "Data",
            "Keep each value in the same position as its header. Use a further four spaces inside the loop.",
          ],
        ],
        output: "code,qty\nPen,6\nBag,3",
        compare: [
          'import csv\nwith open("copy.csv","w",newline="") as file:\n    writer=csv.writer(file)\n    writer.writerow(["code","qty"])\n    for item in items:\n        writer.writerow([item["code"],item["qty"] + 1])',
          "code,qty\nPen,7\nBag,4",
          "An export should reflect the saved values. Adding one to every quantity corrupts the copy.",
        ],
        tryIt:
          "Reverse the order of both header and row values. Keep the same file name for practice so you can inspect the result. Change the column names once and compare.",
        tip: "Read the exported file back as data to compare the rows, including names with commas.",
        trap: "Joining raw strings with a comma cannot distinguish a comma inside a name from a column boundary.",
        prediction: [
          'A record has code "Medium, blue" and qty 4. The file has a code column and a qty column.',
          "How many fields should a CSV reader return for this product?",
          "2",
        ],
        starter:
          'import csv\nwith open("inventory.csv","w",newline="") as file:\n    writer=csv.writer(file)\n    writer.writerow(["code","qty"])',
        change:
          "Write inventory.csv from the supplied items. Output a header of qty then code, followed by each product in that order. Preserve integer zero and product names containing commas. Write the header even when items is empty.",
        hint: "Write qty in the first column of both the header and the row values. Let csv.writer add any required quotes.",
        lab: {
          kind: "python",
          cases: [
            {
              before: 'items=[{"code":"Pen","qty":0},{"code":"Bag","qty":9}]',
              want: '[["qty","code"],["0","Pen"],["9","Bag"]]',
              after:
                'import csv, json\nwith open("inventory.csv",newline="") as result:\n    print(json.dumps(list(csv.reader(result)),separators=(",",":")))',
            },
            {
              before:
                'items=[{"code":"Small, blue","qty":0},{"code":"Long \\"strip\\"","qty":9}]',
              want: '[["qty","code"],["0","Small, blue"],["9","Long \\"strip\\""]]',
              after:
                'import csv, json\nwith open("inventory.csv",newline="") as result:\n    print(json.dumps(list(csv.reader(result)),separators=(",",":")))',
            },
            {
              before: "items=[]",
              want: '[["qty","code"]]',
              after:
                'import csv, json\nwith open("inventory.csv",newline="") as result:\n    print(json.dumps(list(csv.reader(result)),separators=(",",":")))',
            },
          ],
          syntax: ["With", "For"],
          setup: 'items=[{"code":"Pen","qty":6},{"code":"Bag","qty":3}]',
          observe:
            'from pathlib import Path\nprint(Path("copy.csv").read_text().strip())',
          support:
            "Practice reads back copy.csv. The challenge reads inventory.csv with a CSV reader and shows the fields as a nested list. The lab supplies items.",
        },
        needs: ["stock-import", "write-file", "records"],
      },
    ],
  },
];
