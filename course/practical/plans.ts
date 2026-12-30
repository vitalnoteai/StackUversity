import { panel, type Module } from "./model.ts";

export const plans: Module[] = [
  {
    chapter: "Define a subscription change",
    lessons: [
      panel({
        key: "linear-report",
        tool: "linear",
        title: "Make a bug report reproducible",
        goal: "Record which team is affected and how a teammate can see the problem.",
        idea: "A good bug report lets a teammate see the same problem you saw. In Linear, an issue keeps that report in one place. Name the affected account and screen, describe the actions someone can repeat, then separate what appeared from what should have appeared. That difference defines the bug.",
        why: "A Linear issue gives an engineering team a shared record of work. Use a specific title, a reproducible sequence, the observed result and the expected result. In this test app, saving a plan works, but reloading Billing shows the old label.",
        fields: [
          [
            "Team",
            "Use the fictional account mentioned in the support request.",
            ["Lake", "Pine"],
          ],
          [
            "Issue title",
            "Name the screen and symptom so a teammate can recognize the problem.",
            [
              "Billing shows the old plan after refresh",
              "Billing needs work",
              "Update the dashboard design",
            ],
          ],
          [
            "Steps to reproduce",
            "Include the action that triggers the faulty view.",
            [
              "Open Billing",
              "Upgrade to Pro, then reload Billing",
              "Edit team name",
            ],
          ],
          [
            "Actual",
            "Record the label the customer currently sees.",
            ["Free", "Pro"],
          ],
          [
            "Expected",
            "State what the saved subscription should show.",
            ["Pro", "Free"],
          ],
        ],
        demo: [
          "Lake",
          "Billing shows the old plan after refresh",
          "Upgrade to Pro, then reload Billing",
          "Free",
          "Pro",
        ],
        compare: [
          2,
          "Open Billing",
          "Opening the page alone misses the upgrade and the reload that expose the bug.",
        ],
        practice:
          "Switch the report to Pine and remove the reload. Restore the full sequence and compare a vague title with the specific title.",
        tip: "Use sample account names and remove personal details before sharing a report.",
        trap: "Switching the expected and actual results can send the investigation in the wrong direction.",
        predict: [
          [
            "Pine",
            "Billing shows the old plan after refresh",
            "Open Billing",
            "Free",
            "Pro",
          ],
          "Can the reviewer reproduce the issue without upgrading? Enter reproduce or cannot reproduce.",
          "cannot reproduce",
        ],
        change:
          "File the training issue for Pine. The team upgraded successfully to Pro, but after reloading Billing they still see Free. Include the exact reproduction sequence and distinguish actual from expected.",
        start: ["Lake", "Billing needs work", "Open Billing", "Pro", "Free"],
        hint: "Choose a title that names the symptom. Capture the plan change, refresh and both labels.",
        expected: [
          "Pine · Upgrade to Pro, then reload Billing · actual Free · expected Pro",
        ],
        needs: ["build-chat", "jira-story"],
        context:
          "The support report says the wrong label appears only after the upgrade and a refresh.",
        run: ([team, title, steps, actual, expected]) => {
          if (!title.includes("after refresh"))
            return "Reviewer needs a specific symptom";
          if (!steps.includes("reload")) return "Reviewer cannot reproduce";
          return (
            team +
            " · " +
            steps +
            " · actual " +
            actual +
            " · expected " +
            expected
          );
        },
      }),
      panel({
        key: "linear-fix",
        tool: "linear",
        title: "Link and verify the fix",
        goal: "Close an issue only when the original steps pass.",
        idea: "Each Linear issue has an ID so people can follow a report from the first complaint to the change that fixed it. Linking the code change makes that connection visible. Before closing the issue, repeat the original steps and compare the result with what the customer expected.",
        why: "The team assigned BILL-18 to the wrong-plan issue and BILL-19 to a color issue. Include the issue ID in the pull request so the next person can find the change. Repeating the original steps tests what the customer reported.",
        fields: [
          [
            "Linked issue",
            "Choose the issue identifier matching the tested feature.",
          ],
          [
            "Verification",
            "The reload in the original report must be repeated on the fixed build.",
            ["Test the button only", "Upgrade and refresh", "Review colors"],
          ],
          [
            "Result after refresh",
            "The training build shows the stored plan after a verified fix.",
            ["Pro", "Free"],
          ],
          [
            "Status",
            "Leave unresolved work open. Mark a verified change Done according to this team’s workflow.",
            ["In Progress", "Done"],
          ],
        ],
        demo: ["BILL-18", "Upgrade and refresh", "Free", "In Progress"],
        compare: [
          2,
          "Pro",
          "The customer’s steps now work. The issue can move to Done after verification.",
        ],
        practice:
          "Try closing the broken version. Test the corrected version and link it to the right issue before marking it Done.",
        tip: "Keep the original reproduction and add the verification result to the issue history.",
        trap: "A merged patch alone does not prove the refreshed page reflects the stored plan.",
        predict: [
          ["BILL-18", "Upgrade and refresh", "Free", "Done"],
          "Is closure accepted or blocked?",
          "blocked",
        ],
        change:
          "Verify the repaired subscription issue and close it. Link the correct issue, repeat the customer’s steps and confirm the fixed view.",
        start: ["BILL-19", "Test the button only", "Free", "Done"],
        hint: "BILL-18 tracks the billing defect. Confirm Pro survives the original reload.",
        expected: ["BILL-18 · verified · Done"],
        needs: ["linear-report", "github-pr"],
        context:
          "BILL-18 reports a stale Free label after a Pro upgrade and refresh. BILL-19 reports a color issue. Use the same steps as the customer.",
        run: ([id, probe, label, status]) => {
          if (id !== "BILL-18") return "Wrong issue";
          if (probe !== "Upgrade and refresh")
            return "Missing the reproduction";
          if (label !== "Pro")
            return status === "Done" ? "Closure blocked" : "Defect remains";
          return id + " · verified · " + status;
        },
      }),
      {
        key: "team-role",
        tool: "js",
        title: "Check a role inside the chosen team",
        goal: "Find the role that belongs to this user and this team together.",
        idea: "A person can manage billing for one team and be a regular member of another. The role belongs to the membership that connects a person to a team. Check both values together when finding that membership. If the pair is missing, there is no role to grant access.",
        why: "A software service can host several customer organizations. A person might administer one team and be a regular member of another. Array.find returns the first record that meets the condition, or undefined when none matches. Match both identifiers before granting access.",
        parts: [
          [
            "function mayBill(rows,user,team){\n",
            "Inputs",
            "The server provides membership records from the database.",
          ],
          [
            "  const row = rows.find(r=>r.user===user && r.team===team);\n",
            "Both conditions",
            "Only a row with the correct person and organization counts.",
          ],
          [
            '  if(!row)return false;\n  return row.role==="admin";\n}\n',
            "Role",
            "A missing membership or a regular member cannot change billing.",
          ],
          [
            'const rows=[{user:"Sam",team:"A",role:"admin"}];\nconsole.log(mayBill(rows,"Sam","B"));',
            "Try another team",
            "Sam’s role in A does not apply to B.",
          ],
        ],
        output: "false",
        compare: [
          'function mayBill(rows,user,team){\n  const row = rows.find(r=>r.user===user && r.team===team);\n  if(!row)return false;\n  return row.role==="admin";\n}\nconst rows=[{user:"Sam",team:"A",role:"admin"}];\nconsole.log(mayBill(rows,"Sam","A"));',
          "true",
          "Sam is a confirmed admin for A.",
        ],
        tryIt:
          "Give Sam a second row as a member of B. Test both teams and a third one with no membership.",
        tip: "Use the team ID on queries and updates as well as in role checks.",
        trap: "Looking up just the user can accidentally reuse a role from another account.",
        prediction: [
          "Pat is an admin of Pine and a member of Lake.",
          "Can Pat change Lake billing? Enter yes or no.",
          "no",
          "No",
        ],
        starter:
          'function isAdmin(rows,user,team) {\n  const row=rows.find(r=>r.user===user);\n  return row.role==="admin";\n}',
        change:
          "Write isAdmin(rows,user,team). Return true only for the person’s admin membership in that exact team. No match means false.",
        hint: "Match both IDs inside find. Check for a missing row before inspecting role.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const rows=[{user:"pat",team:"Pine",role:"admin"},{user:"pat",team:"Lake",role:"member"},{user:"sam",team:"Lake",role:"admin"}];',
              want: "true",
              after: 'console.log(isAdmin(rows,"pat","Pine"));',
            },
            {
              before:
                'const rows=[{user:"pat",team:"Pine",role:"admin"},{user:"pat",team:"Lake",role:"member"},{user:"sam",team:"Lake",role:"admin"}];',
              want: "false",
              after: 'console.log(isAdmin(rows,"pat","Lake"));',
            },
            {
              before:
                'const rows=[{user:"pat",team:"Pine",role:"admin"},{user:"pat",team:"Lake",role:"member"},{user:"sam",team:"Lake",role:"admin"}];',
              want: "true",
              after: 'console.log(isAdmin(rows,"sam","Lake"));',
            },
            {
              before:
                'const rows=[{user:"pat",team:"Pine",role:"admin"},{user:"pat",team:"Lake",role:"member"},{user:"sam",team:"Lake",role:"admin"}];',
              want: "false",
              after: 'console.log(isAdmin(rows,"sam","Pine"));',
            },
            {
              before:
                'const rows=[{user:"pat",team:"Pine",role:"admin"},{user:"pat",team:"Lake",role:"member"},{user:"sam",team:"Lake",role:"admin"}];',
              want: "false",
              after: 'console.log(isAdmin(rows,"lee","Pine"));',
            },
          ],
        },
        needs: ["linear-fix", "room-member", "booking-role"],
      },
    ],
  },
  {
    chapter: "Keep billing separate by team",
    lessons: [
      {
        key: "team-plan",
        tool: "js",
        title: "Change one subscription",
        goal: "Update the selected team without modifying any other customer.",
        idea: "Imagine two companies sharing one dashboard. Changing one subscription should leave both companies’ usage records intact. With nested JavaScript objects, copy the collection, then copy the selected team and replace just its plan. Each copy preserves the fields you intend to keep at that level.",
        why: "The training app uses a record keyed by the team ID. Spreading the outer object keeps other teams. Spreading the inner team keeps its name and usage. Replace only the plan in that copy. This mirrors an update filtered by team ID.",
        parts: [
          [
            "function upgrade(teams,id) {\n",
            "Existing accounts",
            "Each known ID has a plan and a usage count.",
          ],
          [
            "  const team = teams[id];\n  if (!team) return teams;\n",
            "Find",
            "A change to an unknown team must leave existing customers alone.",
          ],
          [
            '  return {...teams,[id]:{...team,plan:"Pro"}};\n}\n',
            "Two copies",
            "The inner copy keeps usage. The outer copy keeps neighboring teams.",
          ],
          [
            'const teams={A:{plan:"Free",usage:4},B:{plan:"Free",usage:8}};\nconst result=upgrade(teams,"A");\nconsole.log(result.A.plan,result.B.plan);',
            "Compare",
            "Check the selected team and its neighbor.",
          ],
        ],
        output: "Pro Free",
        compare: [
          'function upgrade(teams,id) {\n  const team = teams[id];\n  if (!team) return teams;\n  return {...teams,[id]:{...team,plan:"Pro"}};\n}\nconst teams={A:{plan:"Free",usage:4},B:{plan:"Free",usage:8}};\nconst result=upgrade(teams,"B");\nconsole.log(result.A.plan,result.B.plan);',
          "Free Pro",
          "The same operation now changes B and preserves A.",
        ],
        tryIt:
          "Check that usage for the selected team is still available. Try a missing ID and verify that no new team appears.",
        tip: "An update operation should preserve unrelated settings even when one field changes.",
        trap: "A shallow copy of the outer object still shares inner team objects until you copy them too.",
        prediction: [
          "Team A has usage 4 and team B has usage 8. Upgrade B without changing its usage.",
          "What is B’s usage?",
          "8",
        ],
        starter:
          "function change(teams,id,plan){\n  teams.A.plan=plan;\n  return teams;\n}",
        change:
          "Implement change(teams,id,plan). Return new state with only the selected existing team’s plan changed. Preserve counts and the input object. Leave unknown teams alone.",
        hint: "Copy the existing team and the outer record. Use [id] for the selected team.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const teams={A:{plan:"Free",usage:4},B:{plan:"Free",usage:8}};',
              want: "Free Pro 4 8 Free Free 2",
              after:
                'const t=change(teams,"B","Pro");console.log(t.A.plan,t.B.plan,t.A.usage,t.B.usage,teams.A.plan,teams.B.plan,Object.keys(t).length);',
            },
            {
              before:
                'const teams={A:{plan:"Free",usage:4},B:{plan:"Free",usage:8}};',
              want: "Pro Free 4 8 Free Free 2",
              after:
                'const t=change(teams,"A","Pro");console.log(t.A.plan,t.B.plan,t.A.usage,t.B.usage,teams.A.plan,teams.B.plan,Object.keys(t).length);',
            },
            {
              before:
                'const teams={A:{plan:"Free",usage:4},B:{plan:"Free",usage:8}};',
              want: "Free Free 4 8 Free Free 2",
              after:
                'const t=change(teams,"X","Pro");console.log(t.A.plan,t.B.plan,t.A.usage,t.B.usage,teams.A.plan,teams.B.plan,Object.keys(t).length);',
            },
            {
              before:
                'const teams={A:{plan:"Free",usage:4},B:{plan:"Free",usage:8}};',
              want: "Basic Free 4 8 Free Free 2",
              after:
                'const t=change(teams,"A","Basic");console.log(t.A.plan,t.B.plan,t.A.usage,t.B.usage,teams.A.plan,teams.B.plan,Object.keys(t).length);',
            },
          ],
        },
        needs: ["team-role", "hold-slot", "js-copy"],
      },
      {
        key: "stripe-recurring",
        tool: "stripe",
        title: "Start a recurring test plan",
        goal: "Associate a recurring checkout with one team and seat count.",
        idea: "A subscription charges a customer again at an agreed interval. For a team plan, the recurring price sets the cost and interval for one seat, and the quantity tells Stripe how many seats to bill. A team reference helps the store match a later payment update to the right customer.",
        why: "In the subscription exercise the server selects a recurring price and mode subscription. The hosted session starts the process. The server still waits for the appropriate verified billing event before granting features. The team reference ties the event to the selected account.",
        parts: [
          [
            "async function begin(team,seats){\n",
            "Inputs",
            "The server has already confirmed that the caller administers this team.",
          ],
          [
            "  return await stripe.checkout.sessions.create({\n",
            "Test client",
            "Use the same supplied test adapter as in the shop.",
          ],
          [
            '    mode:"subscription",client_reference_id:team,\n',
            "Reference",
            "A subscription is recurring. The stored team ID links this checkout to the right owner.",
          ],
          [
            "    line_items:[{price:prices.monthly,quantity:seats}]\n  });\n}\n",
            "Plan",
            "Here each seat is charged monthly.",
          ],
          [
            'const s=await begin("Pine",2);\nconsole.log(s.team,s.price,s.seats);',
            "Inspect",
            "Read back the session parameters before anyone pays.",
          ],
        ],
        output: "Pine monthly_pro 2",
        compare: [
          'async function begin(team,seats){\n  return await stripe.checkout.sessions.create({\n    mode:"subscription",client_reference_id:team,\n    line_items:[{price:prices.yearly,quantity:seats}]\n  });\n}\nconst s=await begin("Pine",2);\nconsole.log(s.team,s.price,s.seats);',
          "Pine annual_pro 2",
          "Only the billing interval changes. The customer and seat count stay the same.",
        ],
        tryIt:
          "Try a second team and a different seat count. Switch from monthly to annual and inspect the result.",
        tip: "Check the team and recurring price on the server before enabling a plan.",
        trap: "A checkout session is a purchase attempt. Creating it does not grant a paid subscription.",
        prediction: [
          "The client starts an annual subscription for Lake with 5 seats.",
          "What is the line item quantity?",
          "5",
        ],
        starter:
          'async function annual(team,seats){\n  return await stripe.checkout.sessions.create({mode:"payment",line_items:[{price:prices.monthly,quantity:1}]});\n}',
        change:
          "Complete annual(team,seats) for a recurring subscription using prices.yearly. Include the team reference and seat count. Return the session from the practice client.",
        hint: "Use subscription mode and client_reference_id. Set price and quantity inside the first line item.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const prices={monthly:"monthly_pro",yearly:"annual_pro"};\nconst stripe={checkout:{sessions:{create: async input=>{\n  const line=input.line_items[0];\n  return {mode:input.mode,team:input.client_reference_id,price:line.price,seats:line.quantity};\n}}}};',
              want: "subscription Lake annual_pro 3",
              after:
                'const s=await annual("Lake",3);console.log(s.mode,s.team,s.price,s.seats);',
            },
            {
              before:
                'const prices={monthly:"monthly_pro",yearly:"annual_pro"};\nconst stripe={checkout:{sessions:{create: async input=>{\n  const line=input.line_items[0];\n  return {mode:input.mode,team:input.client_reference_id,price:line.price,seats:line.quantity};\n}}}};',
              want: "subscription Pine annual_pro 7",
              after:
                'const s=await annual("Pine",7);console.log(s.mode,s.team,s.price,s.seats);',
            },
          ],
          setup:
            'const prices={monthly:"monthly_pro",yearly:"annual_pro"};\nconst stripe={checkout:{sessions:{create: async input=>{\n  const line=input.line_items[0];\n  return {mode:input.mode,team:input.client_reference_id,price:line.price,seats:line.quantity};\n}}}};',
          support:
            "The local training adapter checks selected fields. It never creates a live subscription.",
        },
        needs: ["stripe-session", "team-plan"],
      },
      {
        key: "cycle-end",
        tool: "stripe",
        title: "Honor a paid period after cancellation",
        goal: "Calculate access before, at and after the end of a paid period.",
        idea: "Scheduling a cancellation lets a customer keep the time they have already paid for. The app needs today’s date and the first day without access. If that day is 30, the member still has access on day 29. A renewing plan follows a different rule because no cancellation is scheduled.",
        why: "This store lets a team cancel renewal and keep paid access until the next billing boundary. The billing adapter provides the plan, a cancelAtEnd flag and an endDay. The first unpaid day is endDay. For this exercise the service uses whole days and has already processed any renewal events.",
        parts: [
          [
            "function active(sub,day){\n",
            "Inputs",
            "A service supplies the latest subscription state and today’s day number.",
          ],
          [
            '  if(sub.plan!=="Pro")return false;\n',
            "Plan",
            "Only a paid plan could include this feature.",
          ],
          [
            "  if(sub.cancelAtEnd)return day<sub.endDay;\n",
            "Boundary",
            "The final day of access is one day before endDay.",
          ],
          [
            "  return true;\n}\n",
            "Renewal",
            "This exercise treats a confirmed renewing Pro subscription as active.",
          ],
          [
            'console.log(active({plan:"Pro",cancelAtEnd:true,endDay:30},29));',
            "Test",
            "The customer has canceled renewal. Day 29 remains paid.",
          ],
        ],
        output: "true",
        compare: [
          'function active(sub,day){\n  if(sub.plan!=="Pro")return false;\n  if(sub.cancelAtEnd)return day<sub.endDay;\n  return true;\n}\nconsole.log(active({plan:"Pro",cancelAtEnd:true,endDay:30},30));',
          "false",
          "The day equals the boundary, so access has ended.",
        ],
        tryIt:
          "Try cancelAtEnd false, then a Free plan. Compare days 29, 30 and 31 for a canceled Pro subscription.",
        tip: "Test time-based rules with a supplied clock. Avoid waiting a month for a test result.",
        trap: "Using <= would grant an extra day of access under this policy.",
        prediction: [
          "A Pro subscription cancels at the end of its period. endDay is 12.",
          "Which is the last paid day?",
          "11",
        ],
        starter: "function access(sub,day){\n  return sub.plan;\n}",
        change:
          "Implement access(sub,day). Return Pro for a confirmed renewing Pro subscription or a canceled Pro subscription before endDay. Return Free for all others.",
        hint: "Return Free when cancellation is scheduled and day is at least endDay. Apply the rule to the given subscription.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "Pro",
              after:
                'console.log(access({plan:"Pro",cancelAtEnd:true,endDay:8},7));',
            },
            {
              before: "",
              want: "Free",
              after:
                'console.log(access({plan:"Pro",cancelAtEnd:true,endDay:8},8));',
            },
            {
              before: "",
              want: "Free",
              after:
                'console.log(access({plan:"Pro",cancelAtEnd:true,endDay:8},9));',
            },
            {
              before: "",
              want: "Free",
              after:
                'console.log(access({plan:"Free",cancelAtEnd:false,endDay:8},1));',
            },
            {
              before: "",
              want: "Pro",
              after:
                'console.log(access({plan:"Pro",cancelAtEnd:false,endDay:8},10));',
            },
          ],
        },
        needs: ["stripe-recurring", "discount-edge"],
      },
      {
        key: "plan-feature",
        tool: "js",
        title: "Enforce a paid feature on the server",
        goal: "Require an active subscription and a member of that team.",
        idea: "A paid feature may have two conditions. The team needs a plan that includes it and the person asking must belong to that team. `&&` requires both checks to succeed. Once they do, a usage count of zero is a perfectly valid result for a new team.",
        why: "An entitlement is a rule about which features a subscription includes. Here a member of an active Pro team can export its usage. Only an admin can manage billing. Apply the rule when handling the request, even if a button is hidden on the screen.",
        parts: [
          [
            "function canExport(team,user){\n",
            "Inputs",
            "The team contains its current access level and verified membership IDs.",
          ],
          [
            '  return team.access==="Pro" && team.members.includes(user);\n}\n',
            "Two checks",
            "The paid feature requires both an eligible plan and membership.",
          ],
          [
            'console.log(canExport({access:"Pro",members:["A"]},"A"));',
            "Attempt",
            "A is a member of a paid team.",
          ],
        ],
        output: "true",
        compare: [
          'function canExport(team,user){\n  return team.access==="Pro" && team.members.includes(user);\n}\nconsole.log(canExport({access:"Free",members:["A"]},"A"));',
          "false",
          "Membership stays the same but the free plan lacks exports.",
        ],
        tryIt:
          "Try an account from another team. Then try a paid team with an empty membership list.",
        tip: "Use the access level after applying the cancellation rule.",
        trap: "Checking just whether a person is signed in ignores team membership.",
        prediction: [
          "Lee is a member of Pine only. Lake has Pro.",
          "Can Lee export Lake’s report? Enter true or false.",
          "false",
        ],
        starter: "function report(team,user){\n  return team.usage;\n}",
        change:
          "Write report(team,user). Return the team’s numeric usage only for a member with Pro access. Return Denied otherwise. Zero usage is a valid report.",
        hint: "Check both team.access and team.members.includes(user) before accessing usage.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "4",
              after:
                'console.log(report({members:["a"],access:"Pro",usage:4},"a"));',
            },
            {
              before: "",
              want: "0",
              after:
                'console.log(report({members:["a"],access:"Pro",usage:0},"a"));',
            },
            {
              before: "",
              want: "Denied",
              after:
                'console.log(report({members:["a"],access:"Pro",usage:7},"b"));',
            },
            {
              before: "",
              want: "Denied",
              after:
                'console.log(report({members:["a"],access:"Free",usage:9},"a"));',
            },
          ],
        },
        needs: ["cycle-end", "team-role", "room-member"],
      },
      {
        key: "usage-chart",
        tool: "react",
        title: "Show account usage on a dashboard",
        goal: "Keep an accessible chart tied to the selected team’s numbers.",
        idea: "A meter shows how much of a known allowance has been used. Three reports out of ten fill less of the bar than three out of four. Give the meter the team’s current count and its own limit, then put the numbers and team name in the label so everyone can read them.",
        why: "A meter shows a numeric value within a known range. The quota is the upper bound. Its value comes from usage. A visible label includes both numbers so people can read the result without judging bar length or color.",
        parts: [
          [
            "function Usage({team}){\n",
            "Props",
            "The component receives the selected team.",
          ],
          [
            "  return <label>{team.name} {team.used}/{team.limit}\n",
            "Text",
            "Keep the team name and the ratio visible.",
          ],
          [
            '    <meter min="0" max={team.limit} value={team.used}/>\n  </label>;\n}\n',
            "Chart",
            "Use the team’s own limit for max and current usage for value.",
          ],
          [
            'function App(){\n  return <Usage team={{name:"Lake",used:3,limit:10}}/>;\n}',
            "Render",
            "The preview reads the label and the actual value of the meter.",
          ],
        ],
        output: "Lake 3/10 · 3",
        compare: [
          'function Usage({team}){\n  return <label>{team.name} {team.used}/{team.limit}\n    <meter min="0" max={team.limit} value={team.used}/>\n  </label>;\n}\nfunction App(){\n  return <Usage team={{name:"Lake",used:8,limit:10}}/>;\n}',
          "Lake 8/10 · 8",
          "The bar and text both use the same changing record.",
        ],
        tryIt:
          "Try an empty quota usage of zero, then set used equal to limit. Add another Usage component for a different team.",
        tip: "Provide labels alongside charts and use limits that actually apply to the selected team.",
        trap: "Using an unchanged max for a different quota misrepresents the proportion.",
        prediction: [
          "A meter displays 4 of 16 units.",
          "What numeric value goes in max?",
          "16",
        ],
        starter:
          'function Usage({team}){\n  return <label>{team.name} <meter min="0" max="10" value="0"/></label>;\n}\nfunction App(){\n return <div><Usage team={{name:"Pine",used:5,limit:9}}/><Usage team={{name:"Lake",used:2,limit:8}}/></div>;\n}',
        change:
          "Complete Usage({team}) for the two supplied accounts. Each labeled meter must show name, a space and used/limit. Use the correct value and maximum from each account.",
        hint: "Use JSX braces around the changing properties in the text and the attributes. Read the same team for each.",
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "Pine 5/9,Lake 2/8",
              after: 'return all("label").map(text).join(",")',
            },
            {
              before: "",
              want: "5/9,2/8",
              after:
                'return all("label meter").map(x=>x.value+"/"+x.max).join(",")',
            },
            {
              before: "",
              want: "Vale 6/14",
              after:
                'flushSync(()=>root.render(React.createElement(Usage,{team:{name:"Vale",used:6,limit:14}})));return text(one("label"))',
            },
          ],
          observe: 'return text(one("label"))+" · "+one("meter").value',
        },
        needs: ["props", "plan-feature"],
      },
    ],
  },
];
