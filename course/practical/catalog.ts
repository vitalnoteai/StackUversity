import { type Module } from "./model.ts";

export const catalog: Module[] = [
  {
    chapter: "Find products with two kinds of API",
    lessons: [
      {
        key: "express-route",
        tool: "express",
        title: "Read an Express route parameter",
        goal: "Return a product for the ID in the request path.",
        idea: "Express connects a request to a JavaScript function called a handler. In a path like `/products/:id`, the colon marks a spot for a value. When a customer opens `/products/3`, the handler can read `\"3\"` from `req.params.id`, find the product and send it back as JSON.",
        why: 'Express connects a method and path with a function called a handler. A colon marks a variable part of the route. For /products/3, req.params.id is the string "3". The response object can send a JavaScript value as JSON.',
        parts: [
          [
            'app.get("/products/:id", (req, res) => {\n',
            "Register",
            "When a GET request fits this path, Express passes the request and response to this function.",
          ],
          [
            "  const id = req.params.id;\n",
            "Path value",
            "The name after the colon becomes the property name under params.",
          ],
          [
            "  const item = lookup(id);\n",
            "Select",
            "The supplied function finds a product by its ID. Here the IDs exist.",
          ],
          [
            "  res.json(item.name);\n});",
            "Respond",
            "Send just the product name for this first example. A successful response uses 200.",
          ],
        ],
        output: '200 "Tote"',
        compare: [
          'app.get("/products/:id", (req, res) => {\n  const id = req.params.id;\n  const item = lookup(id);\n  res.json(item.price);\n});',
          "200 800",
          "The handler selected the same product. It returned the price in cents this time.",
        ],
        tryIt:
          'Return item.id, then the entire item. Replace the lookup argument with "9" and see why that ignores the URL.',
        tip: "Use a route parameter to identify a resource and a request body to send new input.",
        trap: "The : character belongs in the route pattern. A visitor uses /products/9.",
        prediction: [
          'GET /products/9\napp.get("/products/:id", …)',
          "Which ID does req.params.id contain?",
          "9",
        ],
        starter:
          'app.get("/products/:id", (req, res) => {\n  res.json(lookup("3"));\n});',
        change:
          "Register GET /products/:id and return the entire matching product as JSON. The test catalog and request ID both change.",
        hint: "Use req.params.id as the lookup input and send the result with res.json.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const catalog = [{"id":"3","name":"Tote","price":800},{"id":"9","name":"Poster","price":500}];\nconst lookup = id => catalog.find(item => item.id === id);\nlet handler;\nconst app = {get(path, fn) {\n  if(path !== "/products/:id")throw Error("Check the route path");\n  handler = fn;\n}};\nconst req = {params:{id:"9"}};\nconst res = {code:200, status(code){this.code=code;return this},\n  json(value){console.log(this.code,JSON.stringify(value))}};',
              want: '200 {"id":"9","name":"Poster","price":500}',
              after: "handler(req,res);",
            },
            {
              before:
                'const catalog = [{"id":"3","name":"Tote","price":800},{"id":"9","name":"Poster","price":500}];\nconst lookup = id => catalog.find(item => item.id === id);\nlet handler;\nconst app = {get(path, fn) {\n  if(path !== "/products/:id")throw Error("Check the route path");\n  handler = fn;\n}};\nconst req = {params:{id:"3"}};\nconst res = {code:200, status(code){this.code=code;return this},\n  json(value){console.log(this.code,JSON.stringify(value))}};',
              want: '200 {"id":"3","name":"Tote","price":800}',
              after: "handler(req,res);",
            },
            {
              before:
                'const catalog = [{"id":"9","name":"Pin","price":125},{"id":"5","name":"Shirt","price":1440}];\nconst lookup = id => catalog.find(item => item.id === id);\nlet handler;\nconst app = {get(path, fn) {\n  if(path !== "/products/:id")throw Error("Check the route path");\n  handler = fn;\n}};\nconst req = {params:{id:"9"}};\nconst res = {code:200, status(code){this.code=code;return this},\n  json(value){console.log(this.code,JSON.stringify(value))}};',
              want: '200 {"id":"9","name":"Pin","price":125}',
              after: "handler(req,res);",
            },
          ],
          setup:
            'const catalog = [{"id":"3","name":"Tote","price":800},{"id":"9","name":"Poster","price":500}];\nconst lookup = id => catalog.find(item => item.id === id);\nlet handler;\nconst app = {get(path, fn) {\n  if(path !== "/products/:id")throw Error("Check the route path");\n  handler = fn;\n}};\nconst req = {params:{id:"3"}};\nconst res = {code:200, status(code){this.code=code;return this},\n  json(value){console.log(this.code,JSON.stringify(value))}};',
          observe: "handler(req,res);",
          support:
            "The local Express exercise supplies app, lookup, a request and a response recorder. It calls your registered handler. The output combines the status and JSON body.",
        },
        needs: ["build-booking", "rest-read", "next-page", "js-function"],
        context:
          "Practice sends GET /products/3. The catalog has a Tote with ID 3 and a Poster with ID 9. All prices are in cents.",
      },
      {
        key: "express-missing",
        tool: "express",
        title: "Return a useful 404",
        goal: "End the response when a product is missing.",
        idea: "Every request needs one response. A product lookup can succeed or come back empty, and the status code tells the caller which happened. `404` means the requested item was missing. Returning as soon as you send that response keeps the handler from trying to send a second one.",
        why: "A lookup can return undefined. The response status tells the client what happened. res.status(404) selects the status and returns res so .json can send a reason. A return prevents a second response.",
        parts: [
          [
            'app.get("/products/:id", (req, res) => {\n',
            "Lookup route",
            "Use the same route for known and unknown products.",
          ],
          [
            "  const item = lookup(req.params.id);\n",
            "Find",
            "An absent ID yields undefined.",
          ],
          [
            '  if (!item) return res.status(404).json({error:"Missing"});\n',
            "No match",
            "Report a missing product and leave the handler immediately.",
          ],
          [
            "  res.json(item);\n});",
            "Match",
            "Only existing products reach this line.",
          ],
        ],
        output: '404 {"error":"Missing"}',
        compare: [
          'app.get("/products/:id", (req, res) => {\n  const item = lookup("3");\n  if (!item) return res.status(404).json({error:"Missing"});\n  res.json(item);\n});',
          '200 {"id":"3","name":"Tote","price":800}',
          "A valid product bypasses the 404 branch.",
        ],
        tryIt:
          'Use a different status for the missing response and check the effect. Replace the lookup argument with "9" to test the success path.',
        tip: "Keep error bodies consistent so screens can read one error property.",
        trap: "Sending an error response without returning may let the handler try a second response.",
        prediction: [
          'GET /products/99\nlookup("99") returns undefined.',
          "What status should this route return?",
          "404",
        ],
        starter:
          'app.get("/products/:id", (req,res) => {\n  const item = lookup(req.params.id);\n  res.json(item);\n});',
        change:
          'Repair the product route. Respond with 404 and {"error":"Unknown product"} for a missing ID. Send the product with 200 otherwise. Each request must get exactly one response.',
        hint: "Check whether the lookup returned an item before sending success.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const catalog = [{"id":"3","name":"Tote","price":800},{"id":"9","name":"Poster","price":500}];\nconst lookup = id => catalog.find(item => item.id === id);\nlet handler;\nconst app = {get(path, fn) {\n  if(path !== "/products/:id")throw Error("Check the route path");\n  handler = fn;\n}};\nconst req = {params:{id:"8"}};\nconst res = {code:200, status(code){this.code=code;return this},\n  json(value){console.log(this.code,JSON.stringify(value))}};',
              want: '404 {"error":"Unknown product"}',
              after: "handler(req,res);",
            },
            {
              before:
                'const catalog = [{"id":"3","name":"Tote","price":800},{"id":"9","name":"Poster","price":500}];\nconst lookup = id => catalog.find(item => item.id === id);\nlet handler;\nconst app = {get(path, fn) {\n  if(path !== "/products/:id")throw Error("Check the route path");\n  handler = fn;\n}};\nconst req = {params:{id:"3"}};\nconst res = {code:200, status(code){this.code=code;return this},\n  json(value){console.log(this.code,JSON.stringify(value))}};',
              want: '200 {"id":"3","name":"Tote","price":800}',
              after: "handler(req,res);",
            },
            {
              before:
                'const catalog = [{"id":"9","name":"Pin","price":125},{"id":"5","name":"Shirt","price":1440}];\nconst lookup = id => catalog.find(item => item.id === id);\nlet handler;\nconst app = {get(path, fn) {\n  if(path !== "/products/:id")throw Error("Check the route path");\n  handler = fn;\n}};\nconst req = {params:{id:"3"}};\nconst res = {code:200, status(code){this.code=code;return this},\n  json(value){console.log(this.code,JSON.stringify(value))}};',
              want: '404 {"error":"Unknown product"}',
              after: "handler(req,res);",
            },
            {
              before:
                'const catalog = [{"id":"9","name":"Pin","price":125},{"id":"5","name":"Shirt","price":1440}];\nconst lookup = id => catalog.find(item => item.id === id);\nlet handler;\nconst app = {get(path, fn) {\n  if(path !== "/products/:id")throw Error("Check the route path");\n  handler = fn;\n}};\nconst req = {params:{id:"9"}};\nconst res = {code:200, status(code){this.code=code;return this},\n  json(value){console.log(this.code,JSON.stringify(value))}};',
              want: '200 {"id":"9","name":"Pin","price":125}',
              after: "handler(req,res);",
            },
          ],
          setup:
            'const catalog = [{"id":"3","name":"Tote","price":800},{"id":"9","name":"Poster","price":500}];\nconst lookup = id => catalog.find(item => item.id === id);\nlet handler;\nconst app = {get(path, fn) {\n  if(path !== "/products/:id")throw Error("Check the route path");\n  handler = fn;\n}};\nconst req = {params:{id:"99"}};\nconst res = {code:200, status(code){this.code=code;return this},\n  json(value){console.log(this.code,JSON.stringify(value))}};',
          observe: "handler(req,res);",
          support:
            "The local Express exercise supplies app, lookup, a request and a response recorder. It calls your registered handler. The output combines the status and JSON body.",
        },
        needs: ["express-route", "fastapi-error"],
        context:
          "The example asks for ID 99, which is absent. IDs 3 and 9 are present.",
      },
      {
        key: "graph-fields",
        tool: "graphql",
        title: "Ask for specific fields",
        goal: "Return only the product fields a page displays.",
        idea: "A product record might include a name, price, photo and description. With GraphQL the client chooses which fields it wants to receive. The argument inside parentheses identifies the product. The names inside the inner braces describe the information to bring back for that product.",
        why: "A GraphQL query describes the shape of the response. The product field finds one record with an id argument. The inner braces select the properties to return. Unlike the complete REST response, a short query can leave out unused fields.",
        parts: [
          ["{\n", "Begin", "Start the query selection."],
          [
            '  product(id: "3") {\n',
            "Choose",
            "Use the product field and pass the ID inside parentheses.",
          ],
          [
            "    name\n",
            "Field",
            "Ask for the product name. To request more fields, separate their names with spaces or line breaks.",
          ],
          ["  }\n}", "Close", "Close the product fields and the query."],
        ],
        output: '{"product":{"name":"Tote"}}',
        compare: [
          '{\n  product(id: "3") {\n    name price\n  }\n}',
          '{"product":{"name":"Tote","price":800}}',
          "Adding price changes the shape of the returned object.",
        ],
        tryIt:
          "Request price by itself. Try adding id, then switch to product 9. Type a made-up field and read the validation error.",
        tip: "Fetch only the fields the component needs.",
        trap: "Requesting the product without a set of fields leaves GraphQL without a response shape.",
        prediction: [
          '{ product(id:"9") { name } }',
          "Which single field is inside the returned product?",
          "name",
        ],
        starter: '{\n  product(id:"3") { id name }\n}',
        change:
          "Query product 9. Request exactly the name and price. Run the same query against two different catalogs.",
        hint: "Put 9 in quotes in the id argument. Specify the two desired fields in the inner braces.",
        lab: {
          kind: "graphql",
          cases: [
            {
              before:
                '[{"id":"3","name":"Tote","price":800},{"id":"9","name":"Poster","price":500}]',
              want: '{"product":{"name":"Poster","price":500}}',
            },
            {
              before:
                '[{"id":"9","name":"Pin","price":125},{"id":"5","name":"Shirt","price":1440}]',
              want: '{"product":{"name":"Pin","price":125}}',
            },
          ],
          setup:
            '[{"id":"3","name":"Tote","price":800},{"id":"9","name":"Poster","price":500}]',
          support:
            "Run a real GraphQL query on the supplied catalog. The lab shows the data object. Product fields are id, name and price. Prices are integer cents.",
        },
        needs: ["express-route", "json-state"],
      },
      {
        key: "graph-variable",
        tool: "graphql",
        title: "Reuse a query for another product",
        goal: "Pass an ID separately from the query text.",
        idea: "A GraphQL variable is a named space for a value supplied with a request. A shop can reuse one query for every product card by sending a different ID each time. In `$id: ID!`, the dollar sign marks the variable and the exclamation point makes a value required.",
        why: "A variable lets the screen send another product ID without rebuilding the query. The signature names the query, declares the variable and gives its type. ID! means a required identifier. The client sends a separate variables object.",
        parts: [
          [
            "query Card($id: ID!) {\n",
            "Declare",
            "The dollar sign marks a variable. ID is its type. The ! means it cannot be missing or null.",
          ],
          [
            "  product(id: $id) {\n",
            "Use",
            "Pass the variable without quotes so GraphQL reads its value from the supplied object.",
          ],
          [
            "    name price\n  }\n}",
            "Select",
            "Return the two fields for a small price card.",
          ],
        ],
        output: '{"product":{"name":"Tote","price":800}}',
        compare: [
          "query Card($id: ID!) {\n  product(id: $id) {\n    price\n  }\n}",
          '{"product":{"price":800}}',
          "The ID input is unchanged, but the response now contains only a number under price.",
        ],
        tryIt:
          'Remove one field and run again. Replace $id at the use site with "$id" and read the error about the unused variable. Restore the variable.',
        tip: "Use a named operation to identify the request when reading logs.",
        trap: "Only the query uses the $ prefix. The variables object uses the key id.",
        prediction: [
          'query Card($id: ID!) { product(id:$id) { price } }\nVariables are {"id":"9"}. A Poster costs 500 cents.',
          "What number is returned as the price?",
          "500",
        ],
        starter: "query Card($id: ID!) {\n  product(id:$id) { price }\n}",
        change:
          "Write a query with one required ID variable called id. Use that variable to select a product. Request id and name only. A missing product should return null.",
        hint: "Keep the declaration and use $id in product. Change only the selected fields.",
        lab: {
          kind: "graphql",
          cases: [
            {
              before:
                '[{"id":"3","name":"Tote","price":800},{"id":"9","name":"Poster","price":500}]',
              want: '{"product":{"id":"3","name":"Tote"}}',
              after: '{"id":"3"}',
            },
            {
              before:
                '[{"id":"9","name":"Pin","price":125},{"id":"5","name":"Shirt","price":1440}]',
              want: '{"product":{"id":"9","name":"Pin"}}',
              after: '{"id":"9"}',
            },
            {
              before:
                '[{"id":"9","name":"Pin","price":125},{"id":"5","name":"Shirt","price":1440}]',
              want: '{"product":null}',
              after: '{"id":"1"}',
            },
          ],
          setup:
            '[{"id":"3","name":"Tote","price":800},{"id":"9","name":"Poster","price":500}]',
          observe: '{"id":"3"}',
          support:
            "Run a real GraphQL query on the supplied catalog. The lab shows the data object. Product fields are id, name and price. Prices are integer cents.",
        },
        needs: ["graph-fields"],
        context:
          'The example sends {"id":"3"} as its variables. The challenge changes that value for each test.',
      },
    ],
  },
  {
    chapter: "Build a product listing and cart",
    lessons: [
      {
        key: "product-image",
        tool: "html",
        title: "Choose a product image",
        goal: "Read the file selected in an image field.",
        idea: "A file picker lets the visitor choose a file on their device. After the selection changes, the browser gives the page a list. Read the first entry with `files[0]` and check that it exists before reading its `name`. Showing the filename gives the visitor a chance to check their choice.",
        why: "A file input gives the page a list of files explicitly selected by the visitor. The first file is at files[0]. The change event fires after a selection. In this lab the image stays in the browser. A file picker does not send anything to a server by itself.",
        parts: [
          [
            '<label>Photo <input id="photo" type="file" accept="image/png"></label>\n',
            "Picker",
            "accept suggests which files to show in the picker. The lab provides a test PNG file.",
          ],
          [
            '<output id="label">No photo</output>\n<script>\n',
            "Feedback",
            "Use an output to show which file was chosen.",
          ],
          [
            'const input = document.querySelector("#photo");\ninput.onchange = () => {\n',
            "When changed",
            "Read the current selection each time a file is picked.",
          ],
          [
            "  const file = input.files[0];\n",
            "Read",
            "A cleared picker can have no first file.",
          ],
          [
            '  document.querySelector("#label").textContent = file ? file.name : "No photo";\n};\n</script>',
            "Describe",
            "Display the name if present and a clear fallback otherwise.",
          ],
        ],
        output: "tote.png",
        compare: [
          '<label>Photo <input id="photo" type="file" accept="image/png"></label>\n<output id="label">No photo</output>\n<script>\nconst input = document.querySelector("#photo");\ninput.onchange = () => {\n  const file = input.files[0];\n  document.querySelector("#label").textContent = file ? file.type : "No photo";\n};\n</script>',
          "image/png",
          "A file has separate name and type properties. The content type describes the format.",
        ],
        tryIt:
          "Run with the supplied selection. Display file.size instead of the name, then change back.",
        tip: "Use fictional files for practice. Validate any real upload on the server as well.",
        trap: "The picker’s accept hint alone cannot enforce a file type.",
        prediction: [
          "files[0] is a file named hat.png with type image/png.",
          "What does file.name display?",
          "hat.png",
        ],
        starter:
          '<label>Photo <input id="photo" type="file" accept="image/png"></label>\n<output id="label">No photo</output>\n<script>\nconst input = document.querySelector("#photo");\ninput.onchange = () => {};\n</script>',
        change:
          "Complete the file input. Display Selected followed by one space and the chosen filename in output and show Choose a file when the input is cleared. Keep the provided IDs.",
        hint: "Inside onchange, read the first file and use a conditional expression to choose the name or fallback.",
        lab: {
          kind: "html",
          cases: [
            {
              before: "",
              want: "Selected cap.png",
              after:
                'const el=one(\'#photo\');if(el.type!=="file")return "Use a file input";Object.defineProperty(el,"files",{value:[new File(["test"],"cap.png",{type:"image/png"})],configurable:true});el.dispatchEvent(new Event("change"));return text(one("#label"))',
            },
            {
              before: "",
              want: "Selected tea.png",
              after:
                'const el=one(\'#photo\');if(el.type!=="file")return "Use a file input";Object.defineProperty(el,"files",{value:[new File(["test"],"tea.png",{type:"image/png"})],configurable:true});el.dispatchEvent(new Event("change"));return text(one("#label"))',
            },
            {
              before: "",
              want: "Choose a file",
              after:
                'const el=one(\'#photo\');if(el.type!=="file")return "Use a file input";Object.defineProperty(el,"files",{value:[],configurable:true});el.dispatchEvent(new Event("change"));return text(one("#label"))',
            },
          ],
          observe:
            'const el=one(\'#photo\');Object.defineProperty(el,"files",{value:[new File(["test"],"tote.png",{type:"image/png"})],configurable:true});el.dispatchEvent(new Event("change"));delete el.files;return text(one("#label"))',
          support:
            "Practice inserts a training file named tote.png. No upload leaves this preview.",
        },
        needs: ["graph-fields", "form-feedback", "js-array"],
      },
      {
        key: "upload-image",
        tool: "js",
        title: "Store the image with the right product",
        goal: "Check a file and call the supplied upload client with a product key.",
        idea: "Uploading a photo means copying a selected file into storage where the app can find it later. The storage client needs the file and a key, the name it will use to find that copy. Building the key from the product ID gives each product its own location.",
        why: "A storage key identifies one object. Place each image under the product ID so changing one product leaves the others alone. The supplied client accepts a key and a file. Check the selected file first for quick feedback.",
        parts: [
          [
            "async function send(id,file) {\n",
            "Inputs",
            "The page knows the product ID and the selected file.",
          ],
          [
            '  if (!file || file.type !== "image/png") return "Choose PNG";\n',
            "Validate",
            "Stop if there is no file or its type differs from the allowed one.",
          ],
          [
            '  const key = "products/" + id + ".png";\n',
            "Name",
            "The folder groups images. The ID distinguishes them.",
          ],
          [
            "  return await storage.put(key,file);\n}\n",
            "Upload",
            "This local client records the object and returns its key.",
          ],
          [
            'console.log(await send("9",{name:"pin.png",type:"image/png"}));',
            "Test",
            "Use just the metadata needed for this exercise.",
          ],
        ],
        output: "products/9.png",
        compare: [
          'async function send(id,file) {\n  if (!file || file.type !== "image/png") return "Choose PNG";\n  const key = "products/" + id + ".png";\n  return await storage.put(key,file);\n}\nconsole.log(await send("9",{name:"pin.png",type:"text/plain"}));',
          "Choose PNG",
          "The wrong type stops the write before an object is stored.",
        ],
        tryIt:
          "Use a different product ID. Change the type and then try null in place of the file.",
        tip: "The actual storage service must also verify authorization, bytes and limits.",
        trap: "A universal key like photo.png makes the next image replace an unrelated one.",
        prediction: [
          'send("42",{name:"cap.png",type:"image/png"})',
          "What key is stored for this product?",
          "products/42.png",
        ],
        starter:
          'async function send(id,file) {\n  return await storage.put("photos/item.png",file);\n}',
        change:
          "Implement send(id,file) to put a PNG at photos/<id>.png. Return the key from storage.put. For no selection or another type, return Choose PNG and skip the write.",
        hint: "Reject a missing file before reading type. Build the key from the supplied id.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                "const uploads=[];\nconst storage = {async put(key,file) {\n uploads.push([key,file.name]);\n return key;\n}};",
              want: "photos/3.png 1 photos/3.png",
              after:
                'const key=await send("3",{name:"demo",type:"image/png"});console.log(key,uploads.length,uploads.length?uploads[0][0]:"none");',
            },
            {
              before:
                "const uploads=[];\nconst storage = {async put(key,file) {\n uploads.push([key,file.name]);\n return key;\n}};",
              want: "photos/9.png 1 photos/9.png",
              after:
                'const key=await send("9",{name:"demo",type:"image/png"});console.log(key,uploads.length,uploads.length?uploads[0][0]:"none");',
            },
            {
              before:
                "const uploads=[];\nconst storage = {async put(key,file) {\n uploads.push([key,file.name]);\n return key;\n}};",
              want: "Choose PNG 0 none",
              after:
                'const key=await send("9",{name:"demo",type:"text/plain"});console.log(key,uploads.length,uploads.length?uploads[0][0]:"none");',
            },
            {
              before:
                "const uploads=[];\nconst storage = {async put(key,file) {\n uploads.push([key,file.name]);\n return key;\n}};",
              want: "Choose PNG 0 none",
              after:
                'const key=await send("1",null);console.log(key,uploads.length,uploads.length?uploads[0][0]:"none");',
            },
          ],
          setup:
            "const uploads=[];\nconst storage = {async put(key,file) {\n uploads.push([key,file.name]);\n return key;\n}};",
          support:
            "This storage client keeps uploads in a list in memory. Tests inspect the call and the returned key.",
        },
        needs: ["product-image", "js-await"],
      },
      {
        key: "cart-value",
        tool: "js",
        title: "Price a cart in cents",
        goal: "Multiply a quantity by a unit price without rounding each item.",
        idea: "A line in a cart describes one product, its price for one unit and how many units the shopper wants. Multiply the price by the quantity to get the line total. Working in whole cents keeps the arithmetic simple. Three pins at 125 cents each cost 375 cents.",
        why: "This store keeps prices as whole cents. Three items at 125 cents each cost 375 cents. Keep totals in the same unit during calculations. Use a formatted amount only for display.",
        parts: [
          [
            "function cost(quantity,cents) {\n",
            "Inputs",
            "The first number counts items and the second is the price of one.",
          ],
          [
            "  return quantity * cents;\n}\n",
            "Multiply",
            "The * operator multiplies the two numbers.",
          ],
          [
            "console.log(cost(2,125));",
            "Check",
            "Two identical units contribute twice the price.",
          ],
        ],
        output: "250",
        compare: [
          "function cost(quantity,cents) {\n  return quantity * cents;\n}\nconsole.log(cost(3,125));",
          "375",
          "A third unit adds another 125 cents.",
        ],
        tryIt:
          "Test zero items and several at a different price. Confirm that the unit stays cents.",
        tip: "Document which currency and unit each price field uses.",
        trap: "Adding quantity and price mixes different units.",
        prediction: [
          "function cost(n,cents){ return n*cents; }\nconsole.log(cost(4,150));",
          "What does this display? Keep the same line breaks.",
          "600",
        ],
        starter: "function total(line) {\n  return line.price;\n}",
        change:
          "Return the total cents for one line from line.qty and line.price. The quantity can be zero for an item removed from the cart.",
        hint: "Multiply the two fields from the line record.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "375",
              after: "console.log(total({qty:3,price:125}));",
            },
            {
              before: "",
              want: "0",
              after: "console.log(total({qty:0,price:75}));",
            },
            {
              before: "",
              want: "666",
              after: "console.log(total({qty:1,price:666}));",
            },
            {
              before: "",
              want: "1000",
              after: "console.log(total({qty:2,price:500}));",
            },
          ],
        },
        needs: ["js-object", "js-function"],
      },
      {
        key: "jest-test",
        tool: "jest",
        title: "Run a Jest expectation",
        goal: "Compare a function’s actual result with an expected value.",
        idea: "A unit test runs one small piece of code and checks its answer. In Jest, `test` gives the check a name. `expect` receives the value your code produced, and `toBe` states the value you calculated independently. A mismatch tells you which behavior needs attention.",
        why: "The supplied price(quantity, cents) function should return the line total in cents. The test function names an example. Its second argument is an arrow function. expect receives the result. toBe compares it with one expected value.",
        parts: [
          [
            'test("Cart", () => {\n',
            "Case",
            "Keep the title in quotes. The empty parentheses before the arrow mean this check needs no parameters.",
          ],
          [
            "  expect(price(1, 100)).toBe(100);\n",
            "Expectation",
            "One unit at 100 cents costs 100 cents. Both inputs are numbers.",
          ],
          [
            "});",
            "Finish",
            "Close the arrow body and the test call. The lab prints the result and test name.",
          ],
        ],
        output: "PASS Cart",
        compare: [
          'test("Cart", () => {\n  expect(price(1, 100)).toBe(7);\n});',
          "FAIL Cart",
          "The function is unchanged. A wrong expected result makes this example fail.",
        ],
        tryIt:
          "Run the example. Change the expected value to see the failure, then restore it.",
        tip: "Use one behavior per test so the name tells you where to investigate.",
        trap: "A correct test must also reject a plausible defect.",
        prediction: [
          'test("Check", () => { expect(2 + 2).toBe(5); });',
          "Which status appears before Check?",
          "FAIL",
        ],
        starter:
          'test("Cart", () => {\n  expect(price(1, 100)).toBe(100);\n});',
        change:
          "Check that price(2, 100) is 200. Keep the test name Cart. It should pass on the correct function and fail on the flawed one.",
        hint: "A single unit cannot expose a missing multiplication.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const price = (n,c) => n*c;\nconst test=(name,fn)=>{try{fn();console.log("PASS",name)}catch{console.log("FAIL",name)}};\nconst expect=(v)=>({toBe:x=>{if(v!==x)throw Error("Mismatch")}});',
              want: "PASS Cart",
            },
            {
              before:
                'const price = (n,c) => c;\nconst test=(name,fn)=>{try{fn();console.log("PASS",name)}catch{console.log("FAIL",name)}};\nconst expect=(v)=>({toBe:x=>{if(v!==x)throw Error("Mismatch")}});',
              want: "FAIL Cart",
            },
          ],
          setup:
            'const price = (n,c) => n*c;\nconst test=(name,fn)=>{try{fn();console.log("PASS",name)}catch{console.log("FAIL",name)}};\nconst expect=(v)=>({toBe:x=>{if(v!==x)throw Error("Mismatch")}});',
          support:
            "An in-browser test harness runs the shown test and expect operations. In a real Jest project, save a .test.js file and run npx jest.",
        },
        needs: ["cart-value"],
      },
      {
        key: "jest-suite",
        tool: "jest",
        title: "Exercise two different cases",
        goal: "Write a second test that catches a regression.",
        idea: "A function can give the right answer for one input by accident. For example, a cart that always returns the unit price passes a one-item check. A test suite groups several checks together. Choose another quantity that makes the correct calculation and the faulty one give different answers.",
        why: "A regression is an old bug coming back. One ordinary example can pass even when another case is broken. Keep a passing example and add one where correct behavior differs from the bug.",
        parts: [
          [
            'test("Cart", () => {\n  expect(price(1, 100)).toBe(100);\n});\n',
            "First check",
            "This checks the ordinary case with one item.",
          ],
          [
            'test("Zero", () => {\n',
            "Boundary",
            "A second, named test is independent of the first.",
          ],
          [
            "  expect(price(0, 400)).toBe(0);\n",
            "Edge case",
            "Zero units cost zero regardless of unit price.",
          ],
          ["});", "End", "Look at both results separately."],
        ],
        output: "PASS Cart\nPASS Zero",
        compare: [
          'test("Cart", () => {\n  expect(price(1, 100)).toBe(100);\n});\ntest("Zero", () => {\n  expect(price(0, 400)).toBe(2);\n});',
          "PASS Cart\nFAIL Zero",
          "Only the second expectation fails. The first test still gives us information.",
        ],
        tryIt: "Break the first assertion instead, then repair both.",
        tip: "Run the whole suite after a fix to protect earlier cases.",
        trap: "Duplicating the same test with a different name leaves the same gap.",
        prediction: [
          'test("A",()=>{ expect(2).toBe(2); });\ntest("B",()=>{ expect(3).toBe(4); });',
          "Which case fails? Enter its letter.",
          "B",
        ],
        starter:
          'test("Cart", () => {\n  expect(price(1, 100)).toBe(100);\n});\ntest("Mixed", () => {\n});',
        change:
          "Keep the Cart test. Add a second named Mixed that checks price(4, 150) returns 600. It must catch the supplied broken implementation.",
        hint: "Put the new assertion inside Mixed. The first example alone cannot expose the defect.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const price = (n,c) => n*c;\nconst test=(name,fn)=>{try{fn();console.log("PASS",name)}catch{console.log("FAIL",name)}};\nconst expect=(v)=>({toBe:x=>{if(v!==x)throw Error("Mismatch")}});',
              want: "PASS Cart\nPASS Mixed",
            },
            {
              before:
                'const price = (n,c) => c;\nconst test=(name,fn)=>{try{fn();console.log("PASS",name)}catch{console.log("FAIL",name)}};\nconst expect=(v)=>({toBe:x=>{if(v!==x)throw Error("Mismatch")}});',
              want: "PASS Cart\nFAIL Mixed",
            },
          ],
          setup:
            'const price = (n,c) => n*c;\nconst test=(name,fn)=>{try{fn();console.log("PASS",name)}catch{console.log("FAIL",name)}};\nconst expect=(v)=>({toBe:x=>{if(v!==x)throw Error("Mismatch")}});',
          support:
            "An in-browser test harness runs the shown test and expect operations. In a real Jest project, save a .test.js file and run npx jest.",
        },
        needs: ["jest-test"],
      },
      {
        key: "checkout-total",
        tool: "express",
        title: "Recalculate the total on the server",
        goal: "Use the requested item and quantity with a stored catalog price.",
        idea: "A checkout request tells the server which product the shopper wants and how many. The server looks up its own price and checks whether the quantity describes a real order. `Number.isInteger` rules out fractions. A separate comparison rules out zero and negative counts before any total is calculated.",
        why: "A POST request can carry an order in its body. In this exercise the supplied JSON middleware has already decoded it as req.body. A customer can change any submitted price. Use the server catalog for the unit price and reject a nonpositive or fractional quantity.",
        parts: [
          [
            'app.post("/checkout", (req,res) => {\n',
            "Create",
            "Register the order handler. The lab supplies a parsed body.",
          ],
          [
            "  const item = lookup(req.body.id);\n",
            "Find",
            "Read the current product, including its authoritative price.",
          ],
          [
            "  const qty = req.body.qty;\n",
            "Read quantity",
            "A checkout needs at least one whole unit.",
          ],
          [
            '  if (!item || !Number.isInteger(qty) || qty < 1) {\n    return res.status(400).json({error:"Invalid"});\n  }\n',
            "Reject",
            "The course contract treats either a missing product or a bad quantity as a bad request.",
          ],
          [
            "  res.json({total:item.price * qty});\n});",
            "Calculate",
            "Ignore the submitted price and return the true cost in cents.",
          ],
        ],
        output: '200 {"total":1600}',
        compare: [
          'app.post("/checkout", (req,res) => {\n  const item = lookup(req.body.id);\n  const qty = req.body.qty;\n  if (!item || !Number.isInteger(qty) || qty < 1) {\n    return res.status(400).json({error:"Invalid"});\n  }\n  res.json({total:req.body.price * qty});\n});',
          '200 {"total":2}',
          "The test order sent a price of one cent. Trusting that value would let a customer set the price.",
        ],
        tryIt:
          "Use the provided two-unit order. Change qty to 0 inside the handler to exercise the rejection branch. Restore the submitted quantity and compare both price sources.",
        tip: "Always look up current prices when taking an order.",
        trap: "Multiplying a client-provided total by quantity still trusts the wrong source.",
        prediction: [
          "Stored price 500 cents. The request includes {qty:3, price:50}.",
          "What total should the server calculate in cents?",
          "1500",
        ],
        starter:
          'app.post("/checkout",(req,res)=>{\n  res.json({total:req.body.price * req.body.qty});\n});',
        change:
          'Implement POST /checkout. Use lookup and a positive integer quantity. Return {"total":...} using the stored price. Return 400 and {"error":"Invalid order"} for missing products or invalid counts.',
        hint: "Find the product by req.body.id. Before multiplication, check the lookup, Number.isInteger and the lower bound.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const catalog = [{"id":"3","name":"Tote","price":800},{"id":"9","name":"Poster","price":500}];\nconst lookup = id => catalog.find(item => item.id === id);\nlet handler;\nconst app = {post(path, fn) {\n  if(path !== "/checkout")throw Error("Check the route path");\n  handler = fn;\n}};\nconst req = {body:{"id":"3","qty":3,"price":1}};\nconst res = {code:200, status(code){this.code=code;return this},\n  json(value){console.log(this.code,JSON.stringify(value))}};',
              want: '200 {"total":2400}',
              after: "handler(req,res);",
            },
            {
              before:
                'const catalog = [{"id":"9","name":"Pin","price":125},{"id":"5","name":"Shirt","price":1440}];\nconst lookup = id => catalog.find(item => item.id === id);\nlet handler;\nconst app = {post(path, fn) {\n  if(path !== "/checkout")throw Error("Check the route path");\n  handler = fn;\n}};\nconst req = {body:{"id":"9","qty":2,"price":1}};\nconst res = {code:200, status(code){this.code=code;return this},\n  json(value){console.log(this.code,JSON.stringify(value))}};',
              want: '200 {"total":250}',
              after: "handler(req,res);",
            },
            {
              before:
                'const catalog = [{"id":"3","name":"Tote","price":800},{"id":"9","name":"Poster","price":500}];\nconst lookup = id => catalog.find(item => item.id === id);\nlet handler;\nconst app = {post(path, fn) {\n  if(path !== "/checkout")throw Error("Check the route path");\n  handler = fn;\n}};\nconst req = {body:{"id":"99","qty":1,"price":1}};\nconst res = {code:200, status(code){this.code=code;return this},\n  json(value){console.log(this.code,JSON.stringify(value))}};',
              want: '400 {"error":"Invalid order"}',
              after: "handler(req,res);",
            },
            {
              before:
                'const catalog = [{"id":"3","name":"Tote","price":800},{"id":"9","name":"Poster","price":500}];\nconst lookup = id => catalog.find(item => item.id === id);\nlet handler;\nconst app = {post(path, fn) {\n  if(path !== "/checkout")throw Error("Check the route path");\n  handler = fn;\n}};\nconst req = {body:{"id":"9","qty":0,"price":1}};\nconst res = {code:200, status(code){this.code=code;return this},\n  json(value){console.log(this.code,JSON.stringify(value))}};',
              want: '400 {"error":"Invalid order"}',
              after: "handler(req,res);",
            },
            {
              before:
                'const catalog = [{"id":"9","name":"Pin","price":125},{"id":"5","name":"Shirt","price":1440}];\nconst lookup = id => catalog.find(item => item.id === id);\nlet handler;\nconst app = {post(path, fn) {\n  if(path !== "/checkout")throw Error("Check the route path");\n  handler = fn;\n}};\nconst req = {body:{"id":"5","qty":1.5,"price":1}};\nconst res = {code:200, status(code){this.code=code;return this},\n  json(value){console.log(this.code,JSON.stringify(value))}};',
              want: '400 {"error":"Invalid order"}',
              after: "handler(req,res);",
            },
            {
              before:
                'const catalog = [{"id":"3","name":"Tote","price":800},{"id":"9","name":"Poster","price":500}];\nconst lookup = id => catalog.find(item => item.id === id);\nlet handler;\nconst app = {post(path, fn) {\n  if(path !== "/checkout")throw Error("Check the route path");\n  handler = fn;\n}};\nconst req = {body:{"id":"3","qty":-1,"price":1}};\nconst res = {code:200, status(code){this.code=code;return this},\n  json(value){console.log(this.code,JSON.stringify(value))}};',
              want: '400 {"error":"Invalid order"}',
              after: "handler(req,res);",
            },
            {
              before:
                'const catalog = [{"id":"3","name":"Tote","price":800},{"id":"9","name":"Poster","price":500}];\nconst lookup = id => catalog.find(item => item.id === id);\nlet handler;\nconst app = {post(path, fn) {\n  if(path !== "/checkout")throw Error("Check the route path");\n  handler = fn;\n}};\nconst req = {body:{"id":"3","qty":1,"price":25}};\nconst res = {code:200, status(code){this.code=code;return this},\n  json(value){console.log(this.code,JSON.stringify(value))}};',
              want: '200 {"total":800}',
              after: "handler(req,res);",
            },
          ],
          setup:
            'const catalog = [{"id":"3","name":"Tote","price":800},{"id":"9","name":"Poster","price":500}];\nconst lookup = id => catalog.find(item => item.id === id);\nlet handler;\nconst app = {post(path, fn) {\n  if(path !== "/checkout")throw Error("Check the route path");\n  handler = fn;\n}};\nconst req = {body:{"id":"3","qty":2,"price":1}};\nconst res = {code:200, status(code){this.code=code;return this},\n  json(value){console.log(this.code,JSON.stringify(value))}};',
          observe: "handler(req,res);",
        },
        needs: ["jest-suite", "express-missing", "receive-items"],
        context:
          "The local Express harness simulates an order for two totes. A tote costs 800 cents in the catalog. The request claims it costs one cent.",
      },
      {
        key: "discount-edge",
        tool: "js",
        title: "Test the discount threshold",
        goal: "Apply a fixed discount at exactly the advertised minimum.",
        idea: "A discount rule has a boundary where the result changes. If an offer starts at 1,000 cents, 999 is below the threshold and exactly 1,000 qualifies. The operator `>=` includes the boundary. Checking just below, at and just above it helps catch an easy one-cent mistake.",
        why: "This store subtracts 100 cents when a subtotal reaches 1,000 cents. A boundary test checks the last value below the threshold and the first eligible amount. Each value can expose a different mistake.",
        parts: [
          [
            "function discounted(cents){\n",
            "Policy",
            "Work in the same unit on both sides of the comparison.",
          ],
          [
            "  if (cents >= 1000) return cents - 100;\n",
            "Include the minimum",
            "The equality part includes an order worth exactly ten dollars.",
          ],
          [
            "  return cents;\n}\n",
            "Below the minimum",
            "Return the full cost when a sale does not qualify.",
          ],
          [
            "console.log(discounted(1000));",
            "Check",
            "Test exactly at the transition.",
          ],
        ],
        output: "900",
        compare: [
          "function discounted(cents){\n  if (cents > 1000) return cents - 100;\n  return cents;\n}\nconsole.log(discounted(1000));",
          "1000",
          "A strict comparison skips an order right at the advertised minimum.",
        ],
        tryIt:
          "Try 999, 1000 and 1001. Write down which values qualify before you run them.",
        tip: "Include both sides of a business rule in your automated tests.",
        trap: "Testing a much larger quantity alone will not catch the comparison error.",
        prediction: [
          "Subtract 100 cents for orders of at least 1,000 cents.",
          "What is the final cost for 1,001 cents?",
          "901",
        ],
        starter: "function due(cents) {\n  return cents;\n}",
        change:
          "Write due(cents). Subtract 250 cents when the order is at least 2,000 cents. Leave smaller orders unchanged.",
        hint: "Use an inclusive comparison in the qualifying branch. Return early or provide an else.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "1999",
              after: "console.log(due(1999));",
            },
            {
              before: "",
              want: "1750",
              after: "console.log(due(2000));",
            },
            {
              before: "",
              want: "1751",
              after: "console.log(due(2001));",
            },
            {
              before: "",
              want: "3750",
              after: "console.log(due(4000));",
            },
            {
              before: "",
              want: "0",
              after: "console.log(due(0));",
            },
          ],
        },
        needs: ["checkout-total", "jest-suite"],
      },
    ],
  },
];
