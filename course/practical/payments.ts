import { panel, type Module } from "./model.ts";

export const payments: Module[] = [
  {
    chapter: "Take a test payment safely",
    lessons: [
      {
        key: "stripe-session",
        tool: "stripe",
        title: "Start a test checkout",
        goal: "Pass a stored price ID and quantity to a supplied checkout client.",
        idea: "A Stripe Checkout Session describes one attempt to buy something. The store chooses a price it has already set up, then pairs that price with a quantity in `line_items`. In this simulation, you can inspect the resulting total in cents before any payment takes place.",
        why: "A checkout session represents one attempt to pay. The server chooses a stored price identifier, while the customer selects the quantity. In this local model the client returns the chosen price and a total in cents. No actual checkout is created.",
        parts: [
          [
            "async function checkout(qty) {\n",
            "Purchase",
            "The caller supplies a previously checked quantity.",
          ],
          [
            "  return await stripe.checkout.sessions.create({\n",
            "Start",
            "The training client accepts an options object. It supplies the return addresses for this example.",
          ],
          ['    mode:"payment",\n', "Mode", "Select a one-time purchase."],
          [
            "    line_items:[{price:prices.tote, quantity:qty}]\n",
            "Items",
            "A line item links an existing price to a number of units. prices.tote identifies an 800-cent price.",
          ],
          ["  });\n}\n", "Finish", "Return the created session to the caller."],
          [
            "console.log((await checkout(2)).amount_total);",
            "Inspect",
            "Read the total from the test response.",
          ],
        ],
        output: "1600",
        compare: [
          'async function checkout(qty) {\n  return await stripe.checkout.sessions.create({\n    mode:"payment",\n    line_items:[{price:prices.pin, quantity:qty}]\n  });\n}\nconsole.log((await checkout(2)).amount_total);',
          "250",
          "Changing the product selects the pin price of 125 cents. The quantity stays at two.",
        ],
        tryIt:
          "Try three totes, then three pins. Compare both results with your own multiplication in cents.",
        tip: "Keep provider credentials out of client pages. Use only synthetic data in practice.",
        trap: "The price field here expects a stored price ID. Passing a number is a different thing.",
        prediction: [
          "A checkout session contains three totes at 800 cents each.",
          "What should amount_total be in cents?",
          "2400",
        ],
        starter:
          'async function order(qty){\n  return await stripe.checkout.sessions.create({\n    mode:"payment",line_items:[{price:prices.tote,quantity:1}]\n  });\n}',
        change:
          "Use the supplied checkout client to create a one-time session for pins. Pass the requested quantity. Return the resulting session. The lab checks its price ID and total.",
        hint: "Use prices.pin for price and the function argument for quantity inside the line_items array.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const prices = {tote:"price_T",pin:"price_P"};\nconst unit = {price_T:800,price_P:125};\nconst stripe = {checkout:{sessions:{async create(input) {\n  if(input.mode!=="payment")throw Error("Choose one-time payment mode");\n  const row = input.line_items[0];\n  return {price:row.price, amount_total:unit[row.price]*row.quantity};\n}}}};',
              want: "price_P 375",
              after:
                "const s = await order(3);console.log(s.price,s.amount_total);",
            },
            {
              before:
                'const prices = {tote:"price_T",pin:"price_P"};\nconst unit = {price_T:800,price_P:125};\nconst stripe = {checkout:{sessions:{async create(input) {\n  if(input.mode!=="payment")throw Error("Choose one-time payment mode");\n  const row = input.line_items[0];\n  return {price:row.price, amount_total:unit[row.price]*row.quantity};\n}}}};',
              want: "price_P 125",
              after:
                "const s = await order(1);console.log(s.price,s.amount_total);",
            },
            {
              before:
                'const prices = {tote:"price_T",pin:"price_P"};\nconst unit = {price_T:800,price_P:125};\nconst stripe = {checkout:{sessions:{async create(input) {\n  if(input.mode!=="payment")throw Error("Choose one-time payment mode");\n  const row = input.line_items[0];\n  return {price:row.price, amount_total:unit[row.price]*row.quantity};\n}}}};',
              want: "price_P 875",
              after:
                "const s = await order(7);console.log(s.price,s.amount_total);",
            },
          ],
          setup:
            'const prices = {tote:"price_T",pin:"price_P"};\nconst unit = {price_T:800,price_P:125};\nconst stripe = {checkout:{sessions:{async create(input) {\n  if(input.mode!=="payment")throw Error("Choose one-time payment mode");\n  const row = input.line_items[0];\n  return {price:row.price, amount_total:unit[row.price]*row.quantity};\n}}}};',
          support:
            "A local stand-in supplies two test prices and implements the checkout operation used here. There are no requests to Stripe.",
        },
        needs: ["checkout-total", "discount-edge", "js-await"],
      },
      panel({
        key: "stripe-cancel",
        tool: "stripe",
        title: "Handle a canceled purchase",
        goal: "Keep an unpaid order available for another attempt.",
        idea: "A shopper can leave checkout without paying and come back later. The cart remembers what they wanted, while the order records whether money was received. Keeping those facts separate lets someone try again with the same items and keeps an unfinished checkout from reducing inventory.",
        why: "This training store starts an order in pending state. When a shopper backs out of checkout, the cancel page shows the existing cart and permits retry. No payment was confirmed, so the store should keep stock and the unpaid order intact.",
        fields: [
          [
            "Shopper action",
            "The customer may leave checkout or return after submitting the test form. Neither event here is a server confirmation.",
            ["Cancel", "Return after submit"],
          ],
          [
            "Cancel destination",
            "The cancel route in the training client can point to an existing cart or an empty one.",
            ["Saved cart", "New cart"],
          ],
          [
            "On return",
            "Use the stored payment state. URL parameters alone are unreliable.",
            ["Read stored status", "Assume paid"],
          ],
        ],
        demo: ["Return after submit", "Saved cart", "Read stored status"],
        compare: [
          2,
          "Assume paid",
          "The customer returned without a verified payment. Assuming payment here would start shipping too early.",
        ],
        practice:
          "Cancel with the original cart. Compare the result with a new empty cart. Try the return after submit before any confirmation.",
        tip: "Allow retry without creating a second shipment.",
        trap: "The page a browser visits is not the payment record.",
        predict: [
          ["Cancel", "New cart", "Read stored status"],
          "What payment state remains after leaving checkout without buying?",
          "pending",
        ],
        change:
          "Handle a customer who cancels. Preserve the two items for another attempt and keep the order unpaid. A later return without a verified payment must still be pending.",
        start: ["Cancel", "New cart", "Assume paid"],
        hint: "Reopen the existing cart and let the stored status decide whether anything has been paid.",
        expected: [
          "Canceled · pending · 2 items · 0 shipments",
          "Returned · pending · 2 items · 0 shipments",
        ],
        needs: ["stripe-session"],
        context:
          "The customer has two items in a saved cart. No verified payment event has arrived. A browser visit alone cannot establish payment.",
        run: ([action, cart, method], k) => {
          const cancel = !k && action === "Cancel";
          const paid = method === "Assume paid";
          return (
            (cancel ? "Canceled" : "Returned") +
            " · " +
            (paid ? "paid" : "pending") +
            " · " +
            (cart === "Saved cart" ? 2 : 0) +
            " items · " +
            (paid ? 1 : 0) +
            " shipments"
          );
        },
      }),
      {
        key: "stripe-return",
        tool: "stripe",
        title: "Show payment status on return",
        goal: "Decide what to display using the order saved on the server.",
        idea: "A browser can return from checkout before the store receives a payment update. The page tells you where the shopper landed, and the saved order tells you what the store has confirmed. Read the order first. If payment is still uncertain, show a message that reflects what you know.",
        why: "The return page and payment event can arrive in either order. Read the stored order each time. A pending order can show Checking until the service records payment. If the shopper canceled, provide a route back to their cart.",
        parts: [
          [
            "function receipt(order, page) {\n",
            "Inputs",
            "The order is the trusted stored state. The page names the customer’s destination.",
          ],
          [
            '  if (order.paid) return "Receipt";\n',
            "Paid",
            "A confirmed order can display its receipt.",
          ],
          [
            '  if (page === "cancel") return "Retry";\n',
            "Canceled",
            "The customer may return to the saved cart.",
          ],
          [
            '  return "Checking";\n}\n',
            "Waiting",
            "The browser has returned but payment has yet to be confirmed.",
          ],
          [
            'console.log(receipt({paid:false},"success"));',
            "Race",
            "Here the browser arrives before the event.",
          ],
        ],
        output: "Checking",
        compare: [
          'function receipt(order, page) {\n  if (order.paid) return "Receipt";\n  if (page === "cancel") return "Retry";\n  return "Checking";\n}\nconsole.log(receipt({paid:true},"success"));',
          "Receipt",
          "The same URL now shows a receipt because the saved order changed.",
        ],
        tryIt:
          "Keep the order unpaid and try cancel. Then try a paid order with the same page. Which check runs first?",
        tip: "Refresh the order status from the server after processing the payment event.",
        trap: "Even a page called success can open while payment is still pending.",
        prediction: [
          'receipt({paid:false},"cancel")',
          "Which message should appear?",
          "Retry",
        ],
        starter:
          'function banner(order,page){\n  return page === "success" ? "Paid" : "Retry";\n}',
        change:
          "Implement banner(order,page). Return Paid for a confirmed order, Retry when unpaid and canceled, and Pending for every other unpaid return.",
        hint: "Check the trusted order.paid before looking at the page name.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "Pending",
              after: 'console.log(banner({paid:false},"success"));',
            },
            {
              before: "",
              want: "Paid",
              after: 'console.log(banner({paid:true},"success"));',
            },
            {
              before: "",
              want: "Retry",
              after: 'console.log(banner({paid:false},"cancel"));',
            },
            {
              before: "",
              want: "Paid",
              after: 'console.log(banner({paid:true},"cancel"));',
            },
            {
              before: "",
              want: "Pending",
              after: 'console.log(banner({paid:false},"home"));',
            },
          ],
        },
        needs: ["stripe-cancel", "js-branch"],
      },
      {
        key: "stripe-event",
        tool: "stripe",
        title: "Accept a verified payment event",
        goal: "Distinguish a confirmed payment from an unrelated notification.",
        idea: "A webhook lets a payment provider send an update directly to a store’s server. Here the supplied code checks who sent it. Your function then reads what happened and whether payment went through. The reference on a paid session connects that update to one order in the store.",
        why: "A webhook is an event sent to the server. This exercise starts after a supplied server adapter has checked the provider signature. A failed verification supplies null. A completed checkout can still have a pending payment. Check both the event type and the payment status before using the order reference.",
        parts: [
          [
            "function paidOrder(event) {\n",
            "Boundary",
            "Receive a verified event or null. The adapter is outside this exercise.",
          ],
          [
            '  if (!event || event.type !== "checkout.session.completed") return "Ignore";\n',
            "Filter",
            "Ignore failed verification and other types of notification.",
          ],
          [
            "  const session = event.data.object;\n",
            "Session",
            "The checkout information is nested inside the event.",
          ],
          [
            '  if (session.payment_status !== "paid") return "Ignore";\n',
            "Payment",
            "An unpaid session must not trigger fulfillment.",
          ],
          [
            "  return session.client_reference_id;\n}\n",
            "Match",
            "This store set the order ID when creating the session.",
          ],
          [
            "console.log(paidOrder(event));",
            "Example",
            "The training event belongs to order_7.",
          ],
        ],
        output: "order_7",
        compare: [
          'function paidOrder(event) {\n  if (!event || event.type !== "checkout.session.completed") return "Ignore";\n  const session = event.data.object;\n  if (session.payment_status !== "paid") return "Ignore";\n  return session.client_reference_id;\n}\nconsole.log(paidOrder(null));',
          "Ignore",
          "The adapter failed to verify an event. Nothing can be fulfilled.",
        ],
        tryIt:
          'Call paidOrder with null. Try assigning event.data.object.payment_status = "unpaid" before the call, then put it back.',
        tip: "The order service should reconcile the amount, currency and customer against its own stored order before shipment.",
        trap: "The browser’s success page is separate from this server event.",
        prediction: [
          "A verified checkout.session.completed event has payment_status set to unpaid.",
          "What does paidOrder return?",
          "Ignore",
        ],
        starter:
          'function payment(event) {\n  if (!event) return "Ignore";\n  return event.data.object.client_reference_id;\n}',
        change:
          "Write payment(event) to return the referenced order ID only for a verified, completed and paid checkout. Return Ignore for null, an unrelated event or an unpaid session.",
        hint: "Check event.type before using its session, then check payment_status exactly.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const event = {\n  type:"checkout.session.completed",\n  data:{object:{payment_status:"paid",client_reference_id:"order_7"}}\n};',
              want: "order_7",
              after: "console.log(payment(event));",
            },
            {
              before:
                'const event = {\n  type:"checkout.session.completed",\n  data:{object:{payment_status:"paid",client_reference_id:"order_9"}}\n};',
              want: "order_9",
              after: "console.log(payment(event));",
            },
            {
              before:
                'const event = {\n  type:"checkout.session.completed",\n  data:{object:{payment_status:"unpaid",client_reference_id:"order_7"}}\n};',
              want: "Ignore",
              after: "console.log(payment(event));",
            },
            {
              before:
                'const event = {\n  type:"other",\n  data:{object:{payment_status:"paid",client_reference_id:"order_7"}}\n};',
              want: "Ignore",
              after: "console.log(payment(event));",
            },
            {
              before: "const event=null;",
              want: "Ignore",
              after: "console.log(payment(event));",
            },
          ],
          setup:
            'const event = {\n  type:"checkout.session.completed",\n  data:{object:{payment_status:"paid",client_reference_id:"order_7"}}\n};',
          support:
            "This lab covers event handling after provider verification. It supplies trusted test fixtures or null. No live account, cards, signing key or provider SDK is used.",
        },
        needs: ["stripe-return", "js-object"],
      },
      {
        key: "stripe-retry",
        tool: "stripe",
        title: "Apply a paid order once",
        goal: "Keep the inventory correct when an event is delivered twice.",
        idea: "A provider may deliver the same payment notice twice. An operation is idempotent when repeating it leaves the same result as doing it once. Match the notice to the order and look at its saved payment state. That state tells you whether the stock adjustment has already happened.",
        why: "A payment provider can retry a delivery. An operation that produces the same effect when repeated is called idempotent. Here the stored order has a paid flag. Check it and the referenced ID before updating the order. In a shared service those writes must be atomic.",
        parts: [
          [
            "function apply(order, id) {\n",
            "Verified input",
            "id comes from the preceding verified payment check. The order stores its own stock and quantity for this model.",
          ],
          [
            "  if (order.id !== id || order.paid) return;\n",
            "Guard",
            "Wrong order or already handled means no change.",
          ],
          [
            "  order.stock -= order.qty;\n  order.paid = true;\n}\n",
            "Apply",
            "Decrease the stored stock once and mark the order paid. The -= operator subtracts and stores the result.",
          ],
          [
            'const order = {id:"A",qty:2,stock:8,paid:false};\n',
            "Start",
            "The stock begins with eight units.",
          ],
          [
            'apply(order,"A");\napply(order,"A");\nconsole.log(order.stock);',
            "Retry",
            "The second call observes the updated paid flag.",
          ],
        ],
        output: "6",
        compare: [
          'function apply(order, id) {\n  if (order.id !== id ) return;\n  order.stock -= order.qty;\n  order.paid = true;\n}\nconst order = {id:"A",qty:2,stock:8,paid:false};\napply(order,"A");\napply(order,"A");\nconsole.log(order.stock);',
          "4",
          "Without the guard, two deliveries subtract the same quantity twice.",
        ],
        tryIt:
          "Try sending a different order ID, then deliver the matching event three times. Confirm stock changes once.",
        tip: "Use durable order IDs and a transaction in production so simultaneous requests cannot race.",
        trap: "Keeping the seen status in a temporary variable inside the handler loses it on every retry.",
        prediction: [
          "A paid order with quantity 3 has already reduced stock to 9. The same event arrives again.",
          "How many units should still be in stock?",
          "9",
        ],
        starter:
          "function apply(order,id){\n  order.stock -= order.qty;\n  order.paid = true;\n}",
        change:
          "Implement apply(order,id). When an unpaid order matches the verified ID, subtract its quantity and mark it paid. Skip all other events and retries.",
        hint: "Check both the stored id and paid flag before touching either field.",
        lab: {
          kind: "js",
          cases: [
            {
              before: 'const order={id:"A",qty:2,stock:8,paid:false};',
              want: "true 6",
              after:
                'for(const id of ["A","A"])apply(order,id);console.log(order.paid,order.stock);',
            },
            {
              before: 'const order={id:"A",qty:3,stock:12,paid:false};',
              want: "false 12",
              after:
                'for(const id of ["B"])apply(order,id);console.log(order.paid,order.stock);',
            },
            {
              before: 'const order={id:"A",qty:4,stock:14,paid:true};',
              want: "true 14",
              after:
                'for(const id of ["A"])apply(order,id);console.log(order.paid,order.stock);',
            },
            {
              before: 'const order={id:"A",qty:1,stock:4,paid:false};',
              want: "true 3",
              after:
                'for(const id of ["B","A","A"])apply(order,id);console.log(order.paid,order.stock);',
            },
          ],
        },
        needs: ["stripe-event", "sqlite-shift", "sql-transaction"],
      },
    ],
  },
  {
    chapter: "Build a storefront with a test checkout",
    lessons: [
      {
        key: "cart-step",
        tool: "react",
        title: "Update a cart without losing its details",
        goal: "Change a quantity while preserving the selected product.",
        idea: "A cart row holds a product name, unit price and quantity. Clicking a button changes the quantity, and React can recalculate the total from the updated row each time it draws the screen. Copying the row with `...cart` keeps its other fields when you change the count.",
        why: "A React state value can be an entire object. Start with one unit. Copy the existing fields and replace qty. The total is calculated from that same state at render time so it cannot fall out of step when the cart changes.",
        parts: [
          [
            "function App(){\n",
            "Screen",
            "The function returns the store’s cart controls and summary.",
          ],
          [
            '  const [cart,setCart]=React.useState({name:"Pin",price:125,qty:1});\n',
            "One line",
            "A line holds the product details and a count.",
          ],
          [
            "  function add(){\n    setCart({...cart,qty:cart.qty+1});\n  }\n",
            "Add",
            "Copy the line, then overwrite the old quantity.",
          ],
          [
            "  return <div><button onClick={add}>Add</button>\n",
            "Button",
            "A click updates the state before the next render.",
          ],
          [
            "    <output>{cart.name} {cart.price*cart.qty}</output></div>;\n}",
            "Total",
            "The lab clicks Add once and reads the new amount in cents.",
          ],
        ],
        output: "Pin 250",
        compare: [
          'function App(){\n  const [cart,setCart]=React.useState({name:"Pin",price:125,qty:1});\n  function add(){\n    setCart({...cart,qty:cart.qty+2});\n  }\n  return <div><button onClick={add}>Add</button>\n    <output>{cart.name} {cart.price*cart.qty}</output></div>;\n}',
          "Pin 375",
          "Starting at one and adding two gives three units. Their combined price is 375 cents.",
        ],
        tryIt:
          "Run once and click Add again in the preview. Write a second button that reduces qty only when it is above one.",
        tip: "Derive totals during render from quantity and price. Avoid keeping a second editable total.",
        trap: "Spreading the previous fields after the changed field can replace your new value with the old one.",
        prediction: [
          "A tote costs 800 cents. Its quantity starts at 1. Click Add twice.",
          "What is the new total in cents?",
          "2400",
        ],
        starter:
          'function App(){\n  const [cart,setCart]=React.useState({name:"Pin",price:125,qty:1});\n  return <div><button id="plus">Add</button><button id="minus">Remove</button>\n    <output>{cart.name} {cart.price}</output></div>;\n}',
        change:
          "Give the Pin cart both Add and Remove. Keep a minimum of one item. Output the item name, a space and the total in cents. Keep the button IDs plus and minus.",
        hint: "Use spread in each update. Guard the decrease and derive the total during render.",
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "Pin 125",
              after: 'await click(one("#minus"));return text(one("output"))',
            },
            {
              before: "",
              want: "Pin 250",
              after: 'await click(one("#plus"));return text(one("output"))',
            },
            {
              before: "",
              want: "Pin 375",
              after: 'await click(one("#plus"));return text(one("output"))',
            },
            {
              before: "",
              want: "Pin 250",
              after: 'await click(one("#minus"));return text(one("output"))',
            },
          ],
          observe: 'await click(one("button"));return text(one("output"))',
        },
        needs: ["cart-value", "js-copy", "hold-slot"],
      },
      {
        key: "checkout-stage",
        tool: "js",
        title: "Allow only valid order transitions",
        goal: "Use the current state and the action together.",
        idea: "Think of checkout as a set of stages with rules for moving between them. The same click can mean different things depending on the current stage. A transition function receives a stage and an action and returns the next stage. When no rule applies, the stage stays put.",
        why: "A store can restrict what actions can happen next. Start at cart. Opening checkout moves to pending. Canceling a pending checkout returns to cart. A confirmed payment changes pending to paid. Ignore actions that do not fit the current state.",
        parts: [
          [
            "function next(stage, action){\n",
            "Inputs",
            "The function receives a current state and a new event.",
          ],
          [
            '  if (stage==="cart" && action==="open") return "pending";\n',
            "Open",
            "Start checkout only from the cart.",
          ],
          [
            '  if (stage==="pending" && action==="cancel") return "cart";\n',
            "Back",
            "Keep the cart contents while the stage changes.",
          ],
          [
            '  if (stage==="pending" && action==="verified") return "paid";\n',
            "Payment",
            "Only a trusted event can complete this order.",
          ],
          [
            "  return stage;\n}\n",
            "Ignore",
            "Unrecognized transitions leave the order untouched.",
          ],
          [
            'console.log(next("pending","verified"));',
            "Check",
            "This order has an active session and a matching confirmed event.",
          ],
        ],
        output: "paid",
        tryIt:
          "Send verified before opening checkout. Try cancel while pending and after payment. Confirm which steps are allowed.",
        tip: "List valid changes before adding controls so each button has a defined effect.",
        trap: "A double click can repeat an action. Verify what happens when the same action arrives again.",
        prediction: [
          "Start at cart. Apply open, cancel and open again.",
          "Which stage is active?",
          "pending",
        ],
        starter:
          'function next(stage,action) {\n  if(action==="verified")return "paid";\n  return stage;\n}',
        change:
          "Implement next(stage, action). From cart use open to reach pending. From pending, cancel returns to cart and verified reaches paid. Leave every other state unchanged.",
        hint: "Check the current stage and action together. Let the last return preserve all other states.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "pending",
              after: 'console.log(next("cart","open"));',
            },
            {
              before: "",
              want: "cart",
              after: 'console.log(next("cart","verified"));',
            },
            {
              before: "",
              want: "cart",
              after: 'console.log(next("pending","cancel"));',
            },
            {
              before: "",
              want: "paid",
              after: 'console.log(next("pending","verified"));',
            },
            {
              before: "",
              want: "paid",
              after: 'console.log(next("paid","cancel"));',
            },
            {
              before: "",
              want: "pending",
              after: 'console.log(next("pending","open"));',
            },
            {
              before: "",
              want: "cart",
              after: 'console.log(next("cart","cancel"));',
            },
          ],
        },
        needs: ["stripe-cancel", "stripe-retry", "cart-step"],
        compare: [
          'function next(stage, action){\n  if (stage==="cart" && action==="open") return "pending";\n  if (stage==="pending" && action==="cancel") return "cart";\n  if (stage==="pending" && action==="verified") return "paid";\n  return stage;\n}\nconsole.log(next("pending","cancel"));',
          "cart",
          "A customer leaving the pending checkout goes back to the saved cart.",
        ],
      },
      {
        key: "build-store",
        tool: "react",
        title: "Build the test checkout",
        goal: "Take one cart through cancellation, payment and a repeated event.",
        idea: "In a shop, the number someone wants to buy and the number on the shelf are different counts. A shopper can change their mind while payment is pending. When payment is confirmed, update the order and the stock together so the page shows one consistent result even if confirmation arrives twice.",
        why: "This project puts the previous transition rules into a working storefront. Only pending orders can receive their confirmed event. Change payment state and stock together so that a later delivery observes the completed state.",
        parts: [
          [
            'function App(){\n  const [order,setOrder]=React.useState({stage:"pending",stock:7,qty:2});\n',
            "Start",
            "Here the test customer already opened checkout for two units.",
          ],
          [
            '  function confirm(){\n    if(order.stage!=="pending") return;\n',
            "Guard",
            "Proceed only while awaiting payment.",
          ],
          [
            '    setOrder({...order,stage:"paid",stock:order.stock-order.qty});\n  }\n',
            "Update",
            "A single new object holds both the paid status and the adjusted stock.",
          ],
          [
            "  return <div><button onClick={confirm}>Confirm</button>\n    <output>{order.stage} {order.stock}</output></div>;\n}",
            "Test twice",
            "The practice harness delivers the event twice and reads the result after both.",
          ],
        ],
        output: "paid 5",
        compare: [
          'function App(){\n  const [order,setOrder]=React.useState({stage:"cart",stock:7,qty:2});\n  function confirm(){\n    if(order.stage!=="pending") return;\n    setOrder({...order,stage:"paid",stock:order.stock-order.qty});\n  }\n  return <div><button onClick={confirm}>Confirm</button>\n    <output>{order.stage} {order.stock}</output></div>;\n}',
          "cart 7",
          "The customer never started checkout. Both deliveries are ignored.",
        ],
        tryIt:
          "Start with three units. Click Confirm after the automatic two deliveries and check that stock stays unchanged. Add a canceled state and try the guard again.",
        tip: "This project starts after the test adapter has verified the payment. A deployed store needs the matching server-side transaction you practiced.",
        trap: "Checking stock alone cannot distinguish a retry from a new order.",
        prediction: [
          "A shopper orders 2 of 5 pins. Checkout is canceled, opened again and confirmed twice for that same order.",
          "How many pins are left?",
          "3",
        ],
        starter:
          'function App(){\n  const [order,setOrder]=React.useState({qty:1,price:125,stock:5,stage:"cart",paid:0});\n  function add(){}\n  function open(){}\n  function cancel(){}\n  function confirm(){}\n  return <div>\n    <h2>Enamel pin · 125 cents</h2>\n    <button id="add" onClick={add}>Add one</button>\n    <button id="open" onClick={open}>Checkout</button>\n    <button id="cancel" onClick={cancel}>Cancel</button>\n    <button id="confirm" onClick={confirm}>Deliver confirmed event</button>\n    <p>Stage / Quantity / Cents / Stock / Paid orders</p>\n    <output>{[order.stage,order.qty,order.qty*order.price,order.stock,order.paid].join(" / ")}</output>\n  </div>;\n}',
        change:
          "Finish the one-order shop. Add one only in cart up to available stock. Checkout moves cart to pending. Cancel returns pending to cart with the same quantity. A confirmed event only in pending should mark paid, count one order and reduce stock once. Ignore retries and preserve the supplied display.",
        hint: "Guard each handler using order.stage. Use one setOrder call for each change, preserving other fields with spread. Keep the total derived from the displayed quantity.",
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "cart / 1 / 125 / 5 / 0",
              after: 'await click(one("#confirm"));return text(one("output"))',
              label: "Ignore a premature event",
            },
            {
              before: "",
              want: "cart / 2 / 250 / 5 / 0",
              after: 'await click(one("#add"));return text(one("output"))',
              label: "Change quantity",
            },
            {
              before: "",
              want: "pending / 2 / 250 / 5 / 0",
              after: 'await click(one("#open"));return text(one("output"))',
              label: "Open checkout",
            },
            {
              before: "",
              want: "pending / 2 / 250 / 5 / 0",
              after: 'await click(one("#add"));return text(one("output"))',
              label: "Freeze the pending amount",
            },
            {
              before: "",
              want: "cart / 2 / 250 / 5 / 0",
              after: 'await click(one("#cancel"));return text(one("output"))',
              label: "Cancel without losing the cart",
            },
            {
              before: "",
              want: "paid / 3 / 375 / 2 / 1",
              after:
                'await click(one("#add"));await click(one("#open"));await click(one("#confirm"));return text(one("output"))',
              label: "Pay for three units",
            },
            {
              before: "",
              want: "paid / 3 / 375 / 2 / 1",
              after:
                'await click(one("#confirm"));await click(one("#cancel"));await click(one("#open"));await click(one("#add"));return text(one("output"))',
              label: "Ignore duplicate events and changes after payment",
            },
            {
              after:
                'flushSync(()=>root.render(React.createElement(App,{key:"new-order"}))); for(let i=0;i<7;i++)await click(one("#add"));return text(one("output"))',
              want: "cart / 5 / 625 / 5 / 0",
              label: "Cap the quantity in a fresh cart at available stock",
            },
          ],
          observe:
            'await click(one("button"));await click(one("button"));return text(one("output"))',
        },
        needs: [
          "checkout-stage",
          "stripe-retry",
          "checkout-total",
          "cart-step",
        ],
        context:
          "Use the local test checkout. The confirmed event button represents a matching payment delivered by the server. No actual payments or credentials are involved.",
        project: true,
      },
    ],
  },
];
