import { panel, type Module } from "./model.ts";
import { calculate, integers, deliver, scan, countWhere } from "./numeric.ts";

export const languages: Module[] = [
  {
    chapter: "Read another engineer’s inventory code",
    lessons: [
      panel({
        key: "java-method",
        tool: "java",
        title: "Return an integer from Java",
        goal: "Complete a method that calculates how much stock is left.",
        idea: "A Java method groups a calculation under a name. The type before the method name describes what it returns. An `int` holds a whole number. Trace an inventory sale by putting the supplied quantities into the method’s parameters, then work out which expression gives the units that remain.",
        why: "Java declares the type of its inputs and its result. In static int left(int stock, int sold) the first int promises a whole number back. The other two name inputs. You supply the expression between return and the ending semicolon.",
        fields: [
          [
            "int stock",
            "The calling code passes the current count as the first argument.",
          ],
          [
            "int sold",
            "The second argument is the quantity leaving the shelf.",
          ],
          [
            "return … ;",
            "Write a number or a calculation with stock and sold here. A minus sign removes a quantity.",
          ],
        ],
        demo: ["12", "3", "stock - sold"],
        compare: [
          1,
          "5",
          "Only the second argument changes. The method now returns two fewer units.",
        ],
        practice:
          "Try selling every unit. Replace the minus with a plus and compare.",
        tip: "Give methods names that describe what they return.",
        trap: "Java uses the parameter order in the call. Subtracting the first input from the second reverses the result.",
        predict: [
          ["15", "7", "stock - sold"],
          "What integer does left return?",
          "8",
        ],
        change:
          "For stock 18 and sold 6, finish the return expression for the units left. We call the same method with other counts.",
        start: ["18", "6", "sold - stock"],
        hint: "Begin with the number on the shelf and subtract the number sold.",
        expected: ["12", "0", "7", "19"],
        needs: ["return-count", "sql-update"],
        context:
          "Inside class Product, the method is static int left(int stock, int sold) { return … ; }. This is an expression simulator. Download the Java program to compile it locally.",
        supplied: 2,
        run: ([x, y, expr], k) => {
          const [stock, sold] = integers(
            k === 1 ? "9,9" : k === 2 ? "7,0" : k === 3 ? "21,2" : x + "," + y,
          );
          return String(calculate(expr, { stock, sold }));
        },
      }),
      panel({
        key: "java-field",
        tool: "java",
        title: "Store a count on an object",
        goal: "Update the field on the product receiving a delivery.",
        idea: "An object can remember values between method calls. Each Product has its own `stock` field. Inside a method, `this` refers to the particular object that received the call. A delivery to A should use A’s existing stock and the new amount, leaving B’s stock alone.",
        why: "A class describes objects. Each new Product gets its own int stock field. The method void restock(int amount) changes that field. The word void means it returns no value. this.stock means the field on the product receiving this call.",
        fields: [
          [
            "Products A, B",
            "The training constructor Product(int start) { this.stock = start; } gives each object its own starting value.",
          ],
          [
            "Deliveries",
            "Calls alternate between A and B. A third delivery goes back to A. Each call receives its own amount.",
          ],
          [
            "this.stock = … ;",
            "Read this.stock for the old value, add amount and assign the result back to the same field.",
          ],
        ],
        demo: ["2,5", "3,4,1", "this.stock + amount"],
        compare: [
          2,
          "amount",
          "Replacing the field loses the old stock, including the first delivery to A.",
        ],
        practice:
          "Add a fourth delivery to B and predict both counts. Try changing only the first starting value.",
        tip: "Test at least two objects so a shared field cannot silently mix them up.",
        trap: "Setting stock to amount throws away everything already on the shelf.",
        predict: [
          ["6,1", "3,4,2", "this.stock + amount"],
          "How many units does A end with?",
          "11",
        ],
        change:
          "Start A and B at 4 and 7. Deliver 2, 1 and 5 in that order. Repair the right side of the assignment so both products keep earlier stock.",
        start: ["4,7", "2,1,5", "amount"],
        hint: "Add the incoming amount to the existing field every time the method runs.",
        expected: ["11, 8", "4, 10", "9, 8"],
        needs: ["java-method", "js-object"],
        context:
          "Complete void restock(int amount) { this.stock = … ; } in the expression simulator. Results show product A then product B.",
        supplied: 2,
        run: ([rows, changes, expr], k) =>
          deliver(
            k === 1 ? "0,8" : k === 2 ? "6,4" : rows,
            k === 1 ? "3,0,1,2" : k === 2 ? "0,4,3" : changes,
            expr,
          ),
      }),
      panel({
        key: "c-array",
        tool: "c",
        title: "Read a C array safely",
        goal: "Find a position from the length of a nonempty array.",
        idea: "An array in C stores values in numbered positions. Counting starts at zero, so an array of length three has positions zero, one and two. Use the supplied `length` to find the last valid position of a nonempty array. Reading at the length itself would go past the end.",
        why: "An int array stores whole numbers side by side. The bracket holds an index measured from zero. For three elements, the valid positions are 0, 1 and 2. The caller supplies length separately because a C function given a pointer cannot infer the number of elements.",
        fields: [
          [
            "int counts[]",
            "These values are in storage order. An array with three entries has length 3.",
          ],
          [
            "return … ;",
            "counts[0] reads the first value. Subtract one from length inside the brackets to read the last.",
          ],
        ],
        demo: ["4,1,7", "counts[length - 1]"],
        compare: [
          1,
          "counts[0]",
          "Position zero is the start, regardless of how long the array gets.",
        ],
        practice:
          "Use counts[1], then counts[length]. The simulator reports an invalid access. Return to the final valid index.",
        tip: "Check for a zero length before reading any element. Here the caller guarantees a nonempty array.",
        trap: "The simulator stops at an invalid index. Actual C can give unpredictable results.",
        predict: [["6,2,9,3", "counts[2]"], "Which count does this read?", "9"],
        change:
          "Read the last count of 8, 4, 6, 2. Your expression must adapt to one item and to a longer array.",
        start: ["8,4,6,2", "counts[0]"],
        hint: "Place the length minus one inside the brackets.",
        expected: ["2", "13", "9"],
        needs: ["java-method", "each"],
        context:
          "Read a supplied C array in an expression simulator. The lab checks bounds before reading.",
        supplied: 1,
        run: ([raw, expr], k) => {
          const a = integers(k === 1 ? "13" : k === 2 ? "2,1,0,4,8,9" : raw);
          if (expr.includes(".")) throw Error("Use length in C.");
          return String(calculate(expr, { length: a.length }, a));
        },
      }),
      panel({
        key: "c-loop",
        tool: "c",
        title: "Include the final element",
        goal: "Use a C loop to sum every count without passing the end.",
        idea: "A C `for` loop starts an index, checks a condition before each visit and advances the index afterward. For an array, begin at zero and stop as soon as the index reaches the length. Each visit adds the value at the current position. An empty array should cause no reads at all.",
        why: "Start with int total = 0. The loop for (int i = 0; i < length; i++) { total += counts[i]; } starts i at zero, checks the condition before every read and then moves forward by one. The += operator adds into the running total.",
        fields: [
          [
            "counts",
            "The caller passes the array and its length. For an empty line, length is zero.",
          ],
          [
            "Loop condition",
            "i < length continues through the last valid index. Stop as soon as i reaches length.",
          ],
          [
            "total += … ;",
            "counts[i] reads the current item. The loop adds its value to total on each visit.",
          ],
        ],
        demo: ["3,4,2", "i < length", "counts[i]"],
        compare: [
          1,
          "i < length - 1",
          "This stops one index early. The last two units go missing.",
        ],
        practice:
          "Try an empty list and then 8. Test i <= length and inspect the first invalid index before fixing it.",
        tip: "Test zero, one and many elements whenever you work with boundaries.",
        trap: "Using <= here permits an extra iteration. No element exists at position length.",
        predict: [
          ["4,2,9", "i < length - 1", "counts[i]"],
          "Which sum does the short loop produce?",
          "6",
        ],
        change:
          "Repair the loop for 5, 1, 7. Sum the actual quantities, including the last, for every length.",
        start: ["5,1,7", "i < length - 1", "1"],
        hint: "Use the first invalid index as the stopping point and add the value read from each position.",
        expected: ["13", "0", "8", "11"],
        needs: ["c-array", "tally"],
        context:
          "Fill for (int i = 0; … ; i++) { total += … ; } in this C simulator. The sum starts at zero.",
        supplied: 1,
        run: ([raw, test, expr], k) =>
          scan(
            k === 1 ? "" : k === 2 ? "8" : k === 3 ? "3,2,2,4" : raw,
            test,
            expr,
          ),
      }),
      panel({
        key: "cpp-vector",
        tool: "cpp",
        title: "Use the vector’s size",
        goal: "Loop over a C++ collection that carries its own length.",
        idea: "A C++ vector keeps track of how many elements it holds. Ask for that count with `counts.size()` whenever the loop checks whether another index is valid. The valid positions start at zero. Read `counts[i]` inside the loop to add the quantity at each position.",
        why: "A std::vector<int> manages storage for a changing number of integers. counts.size() reports how many values are present now. const std::vector<int>& passes a read-only reference so the function can inspect the vector without copying it.",
        fields: [
          [
            "Vector",
            "The example passes the numbers as one vector. It can be empty.",
          ],
          [
            "Condition",
            "The index i starts at zero. Compare i with counts.size() at the start of each iteration.",
          ],
          [
            "total += … ;",
            "Read the element at the current index with counts[i].",
          ],
        ],
        demo: ["2,5,0", "i < counts.size()", "counts[i]"],
        compare: [
          2,
          "1",
          "Now each iteration adds one regardless of the value. You count items instead of adding their stock.",
        ],
        practice:
          "Try a list with repeated zeros. Add one per visit, then add the stock itself. Compare.",
        tip: "Use a range loop when you need values and never need their index.",
        trap: "A fixed number of iterations can overrun a short vector or ignore a long one.",
        predict: [
          ["9,7,8,1", "i < counts.size()", "1"],
          "What does the running total end at?",
          "4",
        ],
        change:
          "Use the vector’s own size to sum 4, 7, 1, 2. Keep the calculation valid for any number of items.",
        start: ["4,7,1,2", "i < 2", "1"],
        hint: "Check i against counts.size() and add the item at i.",
        expected: ["14", "0", "1", "16"],
        needs: ["c-loop"],
        context:
          "In the C++ simulator complete for (std::size_t i = 0; … ; i++) { total += … ; } with total starting at zero.",
        supplied: 1,
        run: ([raw, test, expr], k) =>
          scan(
            k === 1 ? "" : k === 2 ? "0,1" : k === 3 ? "7,5,3,1,0" : raw,
            test,
            expr,
            true,
          ),
      }),
      panel({
        key: "cpp-count",
        tool: "cpp",
        title: "Count out-of-stock products",
        goal: "Combine a range loop with a test on the current value.",
        idea: "In a range-based C++ loop, `count` holds one product’s quantity at a time. If the goal is to count products meeting a condition, increase a separate counter by one whenever it matches. A product with zero units still represents one product, so adding its quantity would lose it.",
        why: "In for (int count : counts), each value becomes count in turn. The condition inside if chooses which items to include. A double equals sign tests equality. For every match, adding 1 counts the matching products.",
        fields: [
          [
            "Vector",
            "The store passes quantities in product order. Every position represents a separate product.",
          ],
          [
            "if (…)",
            "Check each current value. count == 0 recognizes an empty shelf, while count > 0 recognizes stock.",
          ],
          [
            "total += … ;",
            "Add 1 to count a match. Adding count instead would measure units.",
          ],
        ],
        demo: ["0,3,1,5", "count > 0", "1"],
        compare: [
          1,
          "count == 0",
          "The loop now increments for empty shelves only.",
        ],
        practice:
          "Find the number of empty shelves in 0, 0, 7, 0. Repeat with an empty vector and a vector without zeros.",
        tip: "Compare your answer with SELECT COUNT(*) FROM stock WHERE qty = 0.",
        trap: "Adding the matched value cannot count empty shelves because each matched quantity is zero.",
        predict: [
          ["4,0,0,1", "count == 0", "1"],
          "How many products match?",
          "2",
        ],
        change:
          "Count out-of-stock products in 2, 0, 8, 0, 0 and in new batches.",
        start: ["2,0,8,0,0", "count > 0", "count"],
        hint: "Test for equality with zero and increment by a unit per match.",
        expected: ["3", "0", "0", "2", "2"],
        needs: ["cpp-vector", "sql-sum"],
        context:
          "In this C++ simulator complete for (int count : counts) { if (…) total += … ; }. Start with zero.",
        supplied: 1,
        run: ([raw, test, expr], k) =>
          countWhere(
            k === 1
              ? ""
              : k === 2
                ? "4,1"
                : k === 3
                  ? "0,0"
                  : k === 4
                    ? "0,1,0,3"
                    : raw,
            test,
            expr,
          ),
      }),
    ],
  },
];
