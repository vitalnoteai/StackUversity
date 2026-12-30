import { panel, type Module } from "./model.ts";

export const api: Module[] = [
  {
    chapter: "Follow a request all the way to a product",
    lessons: [
      panel({
        key: "rest-read",
        tool: "rest",
        title: "Read one product over HTTP",
        goal: "Choose a resource path and interpret the response.",
        idea: "A web API lets one program ask another for information. An HTTP request names an action and an address. Read `GET /items/1` as “fetch the item identified by 1.” The server replies with a status code and usually some data. Changing the ID asks for a different record.",
        why: "An API lets programs communicate. In a REST API a URL identifies a resource. The method describes the action. GET requests a representation without modifying the item. This server returns status 200 and JSON for a match, or 404 when the ID is unknown.",
        fields: [
          [
            "Method",
            "GET reads the product. A POST to this single-product route has no handler.",
            ["GET", "POST"],
          ],
          [
            "Path",
            "The slash separates items from its id. Either /items/1 or /items/2 exists.",
          ],
        ],
        demo: ["GET", "/items/1"],
        compare: [
          1,
          "/items/9",
          "The server received a valid lookup request, but could not find a matching product.",
        ],
        practice:
          "Read item 2. Try a missing number and compare the response status and body.",
        tip: "Inspect both the status and returned fields.",
        trap: "A successful network connection can still carry a missing-item response.",
        predict: [
          ["GET", "/items/31"],
          "Which HTTP status does an unknown product ID return?",
          "404",
        ],
        change: "Retrieve the second product. Leave the catalog unchanged.",
        start: ["POST", "/items/1"],
        hint: "Use the method for reading and identify the product in the path.",
        expected: ['200 {"code":"Pad"}', '200 {"code":"Book"}'],
        needs: ["pg-index", "json-state", "devtools-request"],
        context: "This example API has two IDs, 1 and 2.",
        run: ([method, path], k) =>
          method !== "GET"
            ? "405 Method not allowed"
            : path === "/items/1"
              ? '200 {"code":"Pen"}'
              : path === "/items/2"
                ? '200 {"code":"' + (k ? "Book" : "Pad") + '"}'
                : '404 {"error":"missing"}',
      }),
      panel({
        key: "rest-change",
        tool: "rest",
        title: "Create and update a resource",
        goal: "Match each write to its HTTP method and destination.",
        idea: "To change a resource, choose the HTTP method that matches your intention. In this API, `POST` creates an item in the collection. `PATCH` sends changed fields to an existing item’s address. The JSON body contains the values you want to set. Check the returned ID as well as the new quantity.",
        why: "In this API POST /items creates a new record and returns 201. PATCH /items/1 changes selected fields and returns 200. DELETE /items/1 removes the record and returns 204 without a response body. The server expects a nonnegative integer for qty.",
        fields: [
          [
            "Method",
            "Select the action defined by this API.",
            ["POST", "PATCH", "DELETE"],
          ],
          [
            "Path",
            "Use the collection for a new item or the single item for an edit.",
            ["/items", "/items/1"],
          ],
          [
            "JSON",
            "Double quotes delimit the key. The number goes after the colon.",
          ],
        ],
        demo: ["PATCH", "/items/1", '{"qty":2}'],
        compare: [
          1,
          "/items",
          "A partial edit here needs the item id. An update to the entire collection is rejected.",
        ],
        practice:
          "Create a new row, then try a negative quantity to see the validation response.",
        tip: "Define the allowed values and error response before writing a client.",
        trap: "A numeric string is different from a JSON number.",
        predict: [
          ["POST", "/items", '{"qty":4}'],
          "Which creation status should appear?",
          "201",
        ],
        change:
          "Update the existing product with id 1 to four units. Do not add or remove records.",
        start: ["POST", "/items", '{"qty":4}'],
        hint: "Target one record and send the quantity as a number.",
        expected: ["200 · item 1 · 4 · 1 rows", "200 · item 1 · 4 · 2 rows"],
        needs: ["rest-read"],
        context:
          "The training catalog already has item 1. Its contract supports creating an item at /items and changing an existing one at its own URL.",
        run: ([method, path, body], k) => {
          if (method === "DELETE" && path === "/items/1") return "204";
          let qty;
          try {
            qty = JSON.parse(body).qty;
          } catch {
            return "400 Invalid JSON";
          }
          if (!Number.isInteger(qty) || qty < 0) return "422 Invalid quantity";
          return method === "POST" && path === "/items"
            ? "201 Created"
            : method === "PATCH" && path === "/items/1"
              ? "200 · item 1 · " + qty + " · " + (1 + k) + " rows"
              : "405 Check method and path";
        },
      }),
      {
        key: "fastapi-path",
        tool: "fastapi",
        title: "Bind an item ID to a Python function",
        goal: "Use the path parameter in a FastAPI route.",
        idea: "A route connects a web address to a Python function. FastAPI reads the pattern above that function. Braces around `item_id` mark the part of the path that can change. Use the same name in the function’s parameter list and mark it as an integer so a request can supply the number.",
        why: "FastAPI maps an HTTP request to a Python function. A decorator is a line beginning with @ that registers the function below it. A name inside the route’s braces matches a function argument. The annotation int means the path value should be a whole number.",
        parts: [
          [
            '@app.get("/items/{item_id}")\n',
            "Register",
            "The supplied app handles GET requests. The braced name captures the requested id.",
          ],
          [
            "def item(item_id: int):\n",
            "Parameter",
            "The colon after item_id introduces its type. The colon after the parentheses begins the body.",
          ],
          [
            "    return item_id",
            "Return",
            "Return the captured number. Practice sends a request for item 7.",
          ],
        ],
        output: "7",
        compare: [
          '@app.get("/items/{item_id}")\ndef item(item_id: int):\n    return item_id + 1',
          "8",
          "The route still receives 7. Arithmetic changes the value returned to the client.",
        ],
        tryIt:
          "Try returning a fixed number, then use the input again. Change the path to /things/{item_id} and see why the lab cannot find the original route.",
        tip: "Use meaningful parameter names in both the decorator and the function.",
        trap: "A fixed return value can look correct when you request only one id.",
        prediction: [
          '@app.get("/items/{item_id}")\ndef item(item_id: int):\n    return item_id\nGET /items/12',
          "What number does the function receive?",
          "12",
        ],
        starter:
          '@app.get("/products/{product_id}")\ndef item(product_id: int):\n    return 1',
        change:
          "Register the GET route for /products/{product_id} and return the supplied integer unchanged for every request. Keep the product_id: int annotation in your handler.",
        hint: "Use the parameter instead of a fixed number.",
        lab: {
          kind: "python",
          cases: [
            {
              before:
                'class Router:\n    def get(self,path):\n        def record(fn):\n            self.path = path\n            self.handler = fn\n            return fn\n        return record\napp = Router()\ndef request(n):\n    if app.path != "/products/{product_id}":\n        print("404 Route not found")\n    else:\n        assert app.handler.__annotations__.get("product_id") == int, "Give product_id its int annotation"\n        print(app.handler(n))',
              want: "5",
              after: "request(5)",
            },
            {
              before:
                'class Router:\n    def get(self,path):\n        def record(fn):\n            self.path = path\n            self.handler = fn\n            return fn\n        return record\napp = Router()\ndef request(n):\n    if app.path != "/products/{product_id}":\n        print("404 Route not found")\n    else:\n        assert app.handler.__annotations__.get("product_id") == int, "Give product_id its int annotation"\n        print(app.handler(n))',
              want: "17",
              after: "request(17)",
            },
          ],
          setup:
            'class Router:\n    def get(self,path):\n        def record(fn):\n            self.path = path\n            self.handler = fn\n            return fn\n        return record\napp = Router()\ndef request(n):\n    if app.path != "/items/{item_id}":\n        print("404 Route not found")\n    else:\n        print(app.handler(n))',
          observe: "request(7)",
          support:
            "The lab supplies a small local router for these Python functions. In a FastAPI project import FastAPI from fastapi and create app = FastAPI(). With the virtual environment active, install fastapi[standard] and run fastapi dev main.py on your own computer.",
        },
        needs: ["rest-read", "return-count"],
      },
      {
        key: "fastapi-error",
        tool: "fastapi",
        title: "Handle a missing item",
        goal: "Return the matching product or a clear 404.",
        idea: "A lookup can return a product or find nothing. Decide what to do with each result before sending a response. When the result is `None`, raise an `HTTPException` with status `404` and a useful detail message. Otherwise the route can return the product it found.",
        why: "The supplied lookup returns the product name or None, Python’s missing value. Use is None to check for it. Raise HTTPException to stop the normal response and report an HTTP error. A real FastAPI app imports this exception from fastapi.",
        parts: [
          [
            '@app.get("/items/{item_id}")\ndef item(item_id: int):\n',
            "Route",
            "A GET request supplies the requested integer.",
          ],
          [
            "    product = lookup(item_id)\n",
            "Lookup",
            "The training lookup knows 1 for Pen and 2 for Pad.",
          ],
          [
            "    if product is None:\n",
            "Absent",
            "Only an unknown id should enter this branch.",
          ],
          [
            '        raise HTTPException(status_code=404, detail="Missing")\n',
            "Error",
            "The named arguments specify the status and a short explanation.",
          ],
          [
            "    return product",
            "Success",
            "A known product reaches the ordinary response. The practice request is for 9.",
          ],
        ],
        output: "404 Missing",
        compare: [
          '@app.get("/items/{item_id}")\ndef item(item_id: int):\n    product = lookup(2)\n    if product is None:\n        raise HTTPException(status_code=404, detail="Missing")\n    return product',
          "Pad",
          "Forcing the id to 2 incorrectly gives a real product to a request for 9.",
        ],
        tryIt:
          "Change Missing to Unknown product. Run once and restore it. Then temporarily try lookup(1) to inspect success.",
        tip: "Test a known id and an unknown id with the same handler.",
        trap: "A success response containing the word Missing does not set the missing-item status.",
        prediction: [
          'GET /items/1\nlookup(1) returns "Pen"',
          "What product name should the route return?",
          "Pen",
        ],
        starter:
          '@app.get("/items/{item_id}")\ndef item(item_id: int):\n    product = lookup(item_id)\n    return product',
        change:
          'Use lookup for each item_id. Return the found name. Raise HTTPException with status 404 and detail "Item missing" for an unknown id.',
        hint: "Put the missing-value branch before the ordinary return.",
        lab: {
          kind: "python",
          cases: [
            {
              before:
                'class Router:\n    def get(self,path):\n        def record(fn):\n            self.path = path\n            self.handler = fn\n            return fn\n        return record\napp = Router()\ndef request(n):\n    if app.path != "/items/{item_id}":\n        print("404 Route not found")\n    else:\n        print(app.handler(n))\nclass HTTPException(Exception):\n    def __init__(self,status_code,detail):\n        self.status_code = status_code\n        self.detail = detail\ndef lookup(n):\n    if n == 1: return "Pen"\n    if n == 2: return "Pad"\n    return None\ndef read(n):\n    try: request(n)\n    except HTTPException as error:\n        print(error.status_code, error.detail)',
              want: "Pen",
              after: "read(1)",
            },
            {
              before:
                'class Router:\n    def get(self,path):\n        def record(fn):\n            self.path = path\n            self.handler = fn\n            return fn\n        return record\napp = Router()\ndef request(n):\n    if app.path != "/items/{item_id}":\n        print("404 Route not found")\n    else:\n        print(app.handler(n))\nclass HTTPException(Exception):\n    def __init__(self,status_code,detail):\n        self.status_code = status_code\n        self.detail = detail\ndef lookup(n):\n    if n == 1: return "Pen"\n    if n == 2: return "Pad"\n    return None\ndef read(n):\n    try: request(n)\n    except HTTPException as error:\n        print(error.status_code, error.detail)',
              want: "Pad",
              after: "read(2)",
            },
            {
              before:
                'class Router:\n    def get(self,path):\n        def record(fn):\n            self.path = path\n            self.handler = fn\n            return fn\n        return record\napp = Router()\ndef request(n):\n    if app.path != "/items/{item_id}":\n        print("404 Route not found")\n    else:\n        print(app.handler(n))\nclass HTTPException(Exception):\n    def __init__(self,status_code,detail):\n        self.status_code = status_code\n        self.detail = detail\ndef lookup(n):\n    if n == 1: return "Pen"\n    if n == 2: return "Pad"\n    return None\ndef read(n):\n    try: request(n)\n    except HTTPException as error:\n        print(error.status_code, error.detail)',
              want: "404 Item missing",
              after: "read(15)",
            },
          ],
          setup:
            'class Router:\n    def get(self,path):\n        def record(fn):\n            self.path = path\n            self.handler = fn\n            return fn\n        return record\napp = Router()\ndef request(n):\n    if app.path != "/items/{item_id}":\n        print("404 Route not found")\n    else:\n        print(app.handler(n))\nclass HTTPException(Exception):\n    def __init__(self,status_code,detail):\n        self.status_code = status_code\n        self.detail = detail\ndef lookup(n):\n    if n == 1: return "Pen"\n    if n == 2: return "Pad"\n    return None\ndef read(n):\n    try: request(n)\n    except HTTPException as error:\n        print(error.status_code, error.detail)',
          observe: "read(9)",
          support:
            "The lab supplies a small local router for these Python functions. In a FastAPI project import FastAPI from fastapi and create app = FastAPI(). With the virtual environment active, install fastapi[standard] and run fastapi dev main.py on your own computer.",
          syntax: ["Raise", "If"],
        },
        needs: ["fastapi-path", "missing-file"],
      },
      panel({
        key: "postman-send",
        tool: "postman",
        title: "Inspect an API response in Postman",
        goal: "Send one saved request against the intended environment.",
        idea: "Postman lets you send an HTTP request and inspect the response without writing a program. An environment stores reusable values. In `{{base}}/items/1`, Postman fills in `base` from the selected environment. The method and the rest of the path determine what you ask that server to do.",
        why: "Create an HTTP request in Postman. Set its method, supply a URL and choose Send. An environment variable between two pairs of braces supplies the base address. In the training environment {{base}} points at the inventory API.",
        fields: [
          [
            "Environment",
            "Training has the configured variable. Empty does not.",
            ["Training", "Empty"],
          ],
          ["Method", "The lookup accepts GET.", ["GET", "POST"]],
          [
            "URL",
            "Append /items/1 or /items/2 to {{base}}. Other ids are missing.",
          ],
        ],
        demo: ["Training", "GET", "{{base}}/items/1"],
        compare: [
          0,
          "Empty",
          "The client cannot resolve the address when no value is set for base.",
        ],
        practice:
          "Request item 2. Try item 8 and inspect the difference between 404 and an unresolved variable.",
        tip: "Check the base address before sending. Use the training environment only.",
        trap: "A variable name is case sensitive in this workspace.",
        predict: [
          ["Training", "GET", "{{base}}/items/7"],
          "Which HTTP status comes back?",
          "404",
        ],
        change:
          "Use the Training environment to read item 2. Keep the base URL as a variable.",
        start: ["Empty", "POST", "{{base}}/items/1"],
        hint: "Check environment, method and path separately.",
        expected: ["200 · Pad", "200 · Cup"],
        needs: ["fastapi-error"],
        context:
          "The Training environment supplies a base URL. The sample API has products 1 and 2. Other IDs have no matching product.",
        run: ([env, method, url], k) =>
          env !== "Training" || !url.startsWith("{{base}}/items/")
            ? "Unresolved environment or path"
            : method !== "GET"
              ? "405"
              : url.endsWith("/2")
                ? "200 · " + (k ? "Cup" : "Pad")
                : url.endsWith("/1")
                  ? "200 · Pen"
                  : "404 · Missing",
      }),
      panel({
        key: "postman-collection",
        tool: "postman",
        title: "Replay a request collection",
        goal: "Save both a successful lookup and an expected failure.",
        idea: "A collection keeps several API requests together so you can replay them in a chosen order. A useful pair tests a record that exists and one that is missing. Write down the expected status for each address before you run the collection, then match each response to its own request.",
        why: "A collection keeps related requests together. Save each lookup under a distinct name. Choose Run collection and compare the responses in order. A 404 can be correct when a case intentionally asks for an absent item.",
        fields: [
          [
            "First GET",
            "Item 1 and item 2 are available.",
            ["/items/1", "/items/2", "/items/9"],
          ],
          [
            "Second GET",
            "Item 9 is absent.",
            ["/items/1", "/items/2", "/items/9"],
          ],
          [
            "Action",
            "Save keeps the requests. Run collection sends both.",
            ["Save", "Run collection"],
          ],
        ],
        demo: ["/items/1", "/items/2", "Run collection"],
        compare: [
          1,
          "/items/9",
          "The second lookup now tests the error response.",
        ],
        practice:
          "Reverse the successful and missing cases. Check the order of the statuses.",
        tip: "Name requests after the expected behavior so an intentional error is easy to identify.",
        trap: "Two successful requests leave the missing-item branch untested.",
        predict: [
          ["/items/9", "/items/1", "Run collection"],
          "What is the first status?",
          "404",
        ],
        change:
          "Run a collection that requests item 2 and then item 9. Verify success followed by a missing response.",
        start: ["/items/1", "/items/2", "Save"],
        hint: "Put the known item first, the missing one second and run both.",
        expected: ["/items/2 · 200\n/items/9 · 404"],
        needs: ["postman-send", "rest-change"],
        context:
          "The training collection sends two GET requests in the displayed order. Products 1 and 2 exist. Any other ID is missing.",
        run: ([a, b, op]) =>
          op === "Save"
            ? "Saved"
            : [a, b]
                .map((p) => p + " · " + (p === "/items/9" ? "404" : "200"))
                .join("\n"),
      }),
    ],
  },
];
