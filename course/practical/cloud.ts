import { panel, type Module } from "./model.ts";

export const cloud: Module[] = [
  {
    chapter: "Store and check private reports",
    lessons: [
      {
        key: "s3-put",
        tool: "aws",
        title: "Save a report in an S3 bucket",
        goal: "Give each team a unique object key in one training bucket.",
        idea: "Amazon S3 stores files as objects in containers called buckets. A key identifies an object inside its bucket, and the body holds the actual contents. Including a team name in the key gives each customer a separate place for a report even when every file is named `usage.csv`.",
        why: "An S3 bucket contains objects. Each object is addressed by a key. In Lake/usage.csv the slash is part of the key. A write to that same key replaces its current contents in this model. The client has access to only the private training bucket.",
        parts: [
          [
            "async function save(team,csv){\n",
            "Inputs",
            "Receive a verified team name and the text of its report.",
          ],
          [
            "  const request = new PutObjectCommand({\n",
            "Prepare",
            "The training client follows the AWS SDK command pattern. Use new to create the command object.",
          ],
          [
            '    Bucket:"reports-lab", Key:team+"/usage.csv", Body:csv\n  });\n',
            "Address and data",
            "The bucket stays constant. The team prefix separates reports. Body is the file content.",
          ],
          [
            "  await s3.send(request);\n}\n",
            "Write",
            "Send the command using the provided training identity.",
          ],
          [
            'await save("Lake","lake,5");\nconsole.log(files.get("Lake/usage.csv"));',
            "Inspect",
            "The exercise shows the value stored under the requested key.",
          ],
        ],
        output: "lake,5",
        compare: [
          'async function save(team,csv){\n  const request = new PutObjectCommand({\n    Bucket:"reports-lab", Key:team+"/usage.csv", Body:csv\n  });\n  await s3.send(request);\n}\nawait save("Pine","lake,5");\nconsole.log(files.get("Lake/usage.csv"));',
          "lake,4",
          "Writing under Pine leaves the previous Lake report unchanged. Always check the destination as well as the content.",
        ],
        tryIt:
          "Change the report value. Save two teams with different prefixes and inspect both keys.",
        tip: "Keep private exports under team-specific keys and check the requester’s team before granting access.",
        trap: "A shared key like usage.csv replaces the last customer’s current report.",
        prediction: [
          'Bucket reports-lab receives an object with Key equal to "Pine/usage.csv".',
          "Which key identifies Pine’s object inside that bucket?",
          "Pine/usage.csv",
        ],
        starter:
          'async function save(team,csv){\n  await s3.send(new PutObjectCommand({Bucket:"reports-lab",Key:"usage.csv",Body:csv}));\n}',
        change:
          "Implement save(team,csv). Put the text into reports-lab at <team>/usage.csv. The supplied training client will write and read back two reports under different keys.",
        hint: "Use the exact field names Bucket, Key and Body. Include the selected team and slash in Key.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const files=new Map([["Lake/usage.csv","lake,4"],["Pine/usage.csv","pine,7"]]);\nclass PutObjectCommand{constructor(input){this.input=input}}\nclass GetObjectCommand{constructor(input){this.input=input}}\nconst s3={send:async command=>{\n const {Bucket,Key,Body}=command.input;\n if(Bucket!=="reports-lab")throw Error("The training identity can only use reports-lab.");\n if(command instanceof PutObjectCommand){files.set(Key,Body);return {};}\n if(!files.has(Key))throw Error("Object not found");\n return {Body:{transformToString:async()=>files.get(Key)}};\n}};',
              want: "lake,8 pine,2",
              after:
                'await save("Pine","pine,2");await save("Lake","lake,8");console.log(files.get("Lake/usage.csv"),files.get("Pine/usage.csv"));',
            },
            {
              before:
                'const files=new Map([["Lake/usage.csv","lake,4"],["Pine/usage.csv","pine,7"]]);\nclass PutObjectCommand{constructor(input){this.input=input}}\nclass GetObjectCommand{constructor(input){this.input=input}}\nconst s3={send:async command=>{\n const {Bucket,Key,Body}=command.input;\n if(Bucket!=="reports-lab")throw Error("The training identity can only use reports-lab.");\n if(command instanceof PutObjectCommand){files.set(Key,Body);return {};}\n if(!files.has(Key))throw Error("Object not found");\n return {Body:{transformToString:async()=>files.get(Key)}};\n}};',
              want: "vale,9 lake,4",
              after:
                'await save("Vale","vale,9");console.log(files.get("Vale/usage.csv"),files.get("Lake/usage.csv"));',
            },
          ],
          setup:
            'const files=new Map([["Lake/usage.csv","lake,4"],["Pine/usage.csv","pine,7"]]);\nclass PutObjectCommand{constructor(input){this.input=input}}\nclass GetObjectCommand{constructor(input){this.input=input}}\nconst s3={send:async command=>{\n const {Bucket,Key,Body}=command.input;\n if(Bucket!=="reports-lab")throw Error("The training identity can only use reports-lab.");\n if(command instanceof PutObjectCommand){files.set(Key,Body);return {};}\n if(!files.has(Key))throw Error("Object not found");\n return {Body:{transformToString:async()=>files.get(Key)}};\n}};',
        },
        needs: ["plan-feature", "upload-image", "js-await"],
        context:
          "The S3 client is an in-memory training adapter. It starts with Lake/usage.csv containing lake,4 and Pine/usage.csv containing pine,7.",
      },
      {
        key: "s3-get",
        tool: "aws",
        title: "Read back an exported report",
        goal: "Retrieve a saved object by bucket and key.",
        idea: "One way to check an upload is to read the file back and compare it with the original. S3 returns a response containing a stream of data. For a small CSV report, `transformToString()` gathers that stream into text you can compare character by character.",
        why: "Use a GetObjectCommand to ask for one stored object. The response Body represents the data stream. transformToString reads this small text report into a string. Compare the result with the source before telling a customer their report is ready.",
        parts: [
          [
            "async function load(team){\n",
            "Input",
            "The service has already confirmed that the team can read this report.",
          ],
          [
            "  const response = await s3.send(new GetObjectCommand({\n",
            "Read",
            "Use the Get command with no upload body.",
          ],
          [
            '    Bucket:"reports-lab", Key:team+"/usage.csv"\n  }));\n',
            "Find",
            "Use the same bucket and key format as the writer.",
          ],
          [
            "  return await response.Body.transformToString();\n}\n",
            "Decode",
            "Collect the small CSV body as text.",
          ],
          [
            'console.log(await load("Pine"));',
            "Check",
            "Read the stored content for Pine.",
          ],
        ],
        output: "pine,7",
        compare: [
          'async function load(team){\n  const response = await s3.send(new GetObjectCommand({\n    Bucket:"reports-lab", Key:team+"/usage.csv"\n  }));\n  return await response.Body.transformToString();\n}\nconsole.log(await load("Lake"));',
          "lake,4",
          "The training bucket contains two distinct reports.",
        ],
        tryIt:
          "Read Lake, then try a missing team. Compare the missing-object error with a valid report.",
        tip: "A successful upload does not tell you whether you used the intended key. Verify each one.",
        trap: "Returning the whole response object does not give the caller its text.",
        prediction: [
          "Lake/usage.csv contains lake,4 and Pine/usage.csv contains pine,7.",
          'What text should load("Lake") return?',
          "lake,4",
        ],
        starter: "async function verify(team,expected){\n  return true;\n}",
        change:
          "Complete verify(team,expected). Read that team’s usage.csv from reports-lab and return true only if the decoded body exactly matches expected.",
        hint: "Build the key, await the Get command and compare the text obtained from response.Body with expected.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const files=new Map([["Lake/usage.csv","lake,4"],["Pine/usage.csv","pine,7"]]);\nclass PutObjectCommand{constructor(input){this.input=input}}\nclass GetObjectCommand{constructor(input){this.input=input}}\nconst s3={send:async command=>{\n const {Bucket,Key,Body}=command.input;\n if(Bucket!=="reports-lab")throw Error("The training identity can only use reports-lab.");\n if(command instanceof PutObjectCommand){files.set(Key,Body);return {};}\n if(!files.has(Key))throw Error("Object not found");\n return {Body:{transformToString:async()=>files.get(Key)}};\n}};',
              want: "true",
              after: 'console.log(await verify("Lake","lake,4"));',
            },
            {
              before:
                'const files=new Map([["Lake/usage.csv","lake,4"],["Pine/usage.csv","pine,7"]]);\nclass PutObjectCommand{constructor(input){this.input=input}}\nclass GetObjectCommand{constructor(input){this.input=input}}\nconst s3={send:async command=>{\n const {Bucket,Key,Body}=command.input;\n if(Bucket!=="reports-lab")throw Error("The training identity can only use reports-lab.");\n if(command instanceof PutObjectCommand){files.set(Key,Body);return {};}\n if(!files.has(Key))throw Error("Object not found");\n return {Body:{transformToString:async()=>files.get(Key)}};\n}};',
              want: "false",
              after: 'console.log(await verify("Pine","lake,4"));',
            },
            {
              before:
                'const files=new Map([["Lake/usage.csv","lake,4"],["Pine/usage.csv","pine,7"]]);\nclass PutObjectCommand{constructor(input){this.input=input}}\nclass GetObjectCommand{constructor(input){this.input=input}}\nconst s3={send:async command=>{\n const {Bucket,Key,Body}=command.input;\n if(Bucket!=="reports-lab")throw Error("The training identity can only use reports-lab.");\n if(command instanceof PutObjectCommand){files.set(Key,Body);return {};}\n if(!files.has(Key))throw Error("Object not found");\n return {Body:{transformToString:async()=>files.get(Key)}};\n}};',
              want: "true",
              after: 'console.log(await verify("Pine","pine,7"));',
            },
            {
              before:
                'const files=new Map([["Lake/usage.csv","lake,4"],["Pine/usage.csv","pine,7"]]);\nclass PutObjectCommand{constructor(input){this.input=input}}\nclass GetObjectCommand{constructor(input){this.input=input}}\nconst s3={send:async command=>{\n const {Bucket,Key,Body}=command.input;\n if(Bucket!=="reports-lab")throw Error("The training identity can only use reports-lab.");\n if(command instanceof PutObjectCommand){files.set(Key,Body);return {};}\n if(!files.has(Key))throw Error("Object not found");\n return {Body:{transformToString:async()=>files.get(Key)}};\n}};',
              want: "false",
              after: 'console.log(await verify("Lake","lake,40"));',
            },
          ],
          setup:
            'const files=new Map([["Lake/usage.csv","lake,4"],["Pine/usage.csv","pine,7"]]);\nclass PutObjectCommand{constructor(input){this.input=input}}\nclass GetObjectCommand{constructor(input){this.input=input}}\nconst s3={send:async command=>{\n const {Bucket,Key,Body}=command.input;\n if(Bucket!=="reports-lab")throw Error("The training identity can only use reports-lab.");\n if(command instanceof PutObjectCommand){files.set(Key,Body);return {};}\n if(!files.has(Key))throw Error("Object not found");\n return {Body:{transformToString:async()=>files.get(Key)}};\n}};',
          support:
            "The same local training adapter supplies sample reports. No AWS account or credentials are used.",
        },
        needs: ["s3-put"],
      },
    ],
  },
  {
    chapter: "Configure an isolated release",
    lessons: [
      panel({
        key: "azure-setting",
        tool: "azure",
        title: "Change a staging app setting",
        goal: "Read the deployment slot before changing an App Service label.",
        idea: "Azure App Service can run a staging copy and a public copy of an app side by side. Each copy runs in a slot. During a swap, some settings should stay with their slot. A label that identifies the staging environment should keep identifying staging after a different version moves in.",
        why: "A deployment slot is a separate running version of an app. The training Azure App Service has staging and production slots. An app setting becomes an environment value for the selected app process. Use a slot-specific setting when the label belongs to staging across a swap.",
        fields: [
          [
            "Slot",
            "Choose the environment whose process should read RELEASE_LABEL. Production is read-only here.",
            ["staging", "production"],
          ],
          [
            "RELEASE_LABEL",
            "Use a public release label, such as preview-1. It appears on the diagnostic page.",
          ],
          [
            "Deployment slot setting",
            "A slot-specific value stays with the slot in the simulated swap. A shared value travels with the release.",
            ["Keep with slot", "Travel with release"],
          ],
          [
            "Action",
            "Apply the saved configuration and check the restarted process.",
            ["Edit only", "Save and restart"],
          ],
        ],
        demo: ["staging", "preview-1", "Keep with slot", "Save and restart"],
        compare: [
          2,
          "Travel with release",
          "The label moves with the app in the simulated swap. The new staging release loses its environment label.",
        ],
        practice:
          "Change preview-1 to beta. Compare editing alone with restarting and then test both swap settings.",
        tip: "Leave credentials out of public status or release information.",
        trap: "An accurate label today can still be wrong after a slot swap.",
        predict: [
          ["staging", "test-3", "Keep with slot", "Save and restart"],
          "What label stays on staging after the simulated swap?",
          "test-3",
        ],
        change:
          "Set the staging-only release label to west-2 and restart the selected app. Keep the public label stable before and after a training swap.",
        start: ["staging", "west-1", "Travel with release", "Edit only"],
        hint: "Apply the configuration to staging and mark it as belonging to that slot.",
        expected: [
          "staging · west-2 · production · stable\nAfter swap · west-2 / stable",
        ],
        needs: ["railway-env", "s3-get"],
        context:
          "The staging slot starts with the preview label. The production slot starts with stable. The simulation swaps the two app versions after your edit.",
        run: ([slot, label, setting, action]) => {
          if (slot !== "staging") return "Production is read-only";
          const live = action === "Edit only" ? "preview" : label.trim();
          return (
            "staging · " +
            live +
            " · production · stable\nAfter swap · " +
            (setting === "Keep with slot"
              ? live + " / stable"
              : "stable / " + live)
          );
        },
      }),
      {
        key: "azure-config",
        tool: "azure",
        title: "Keep private settings off a status page",
        goal: "Read the public release label from an environment object.",
        idea: "A running app can read many settings, including values a visitor should never see. A public status page needs only a few of them. Build a fresh object containing the specific value you intend to share. A fallback gives the page a useful label when that setting is empty.",
        why: "An App Service process can read settings from its environment. A diagnostic page needs only a few public fields. Choose those fields explicitly. The supplied environment also contains a synthetic private marker so you can see what might accidentally be exposed.",
        parts: [
          [
            "function status(env){\n",
            "Server values",
            "A real Node handler would pass its process.env object. The lab passes sample values.",
          ],
          [
            '  return {release:env.RELEASE_LABEL || "unknown"};\n}\n',
            "Public response",
            "Create a new object containing only the public label. A missing label uses a fallback.",
          ],
          [
            'const env={RELEASE_LABEL:"west-2",INTERNAL:"sample-only"};\nconsole.log(JSON.stringify(status(env)));',
            "Display",
            "Only the selected property reaches the page.",
          ],
        ],
        output: '{"release":"west-2"}',
        compare: [
          'function status(env){\n  return {release:env.RELEASE_LABEL || "unknown"};\n}\nconst env={RELEASE_LABEL:"",INTERNAL:"sample-only"};\nconsole.log(JSON.stringify(status(env)));',
          '{"release":"unknown"}',
          "An empty setting triggers the fallback without exposing the other fields.",
        ],
        tryIt:
          "Add a private-looking fake field and check the response. Remove RELEASE_LABEL and inspect the fallback. Never enter a real credential.",
        tip: "Keep server-only settings in the provider’s protected configuration. Use an allowlist for public outputs.",
        trap: "Returning all of env would expose values the visitor never needed.",
        prediction: [
          "RELEASE_LABEL is test-4. INTERNAL is example.",
          "Which label should be displayed?",
          "test-4",
        ],
        starter: "function publicInfo(env){\n  return env;\n}",
        change:
          "Build publicInfo(env). Return exactly one field named version from RELEASE_LABEL. Use unset when it is empty or missing. Never expose the other settings.",
        hint: "Construct a new object. Set its version from the public environment key and provide the fallback with ||.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: '{"version":"beta"}',
              after:
                'console.log(JSON.stringify(publicInfo({"INTERNAL":"private-marker","RELEASE_LABEL":"beta"})));',
            },
            {
              before: "",
              want: '{"version":"unset"}',
              after:
                'console.log(JSON.stringify(publicInfo({"INTERNAL":"private-marker","RELEASE_LABEL":""})));',
            },
            {
              before: "",
              want: '{"version":"unset"}',
              after:
                'console.log(JSON.stringify(publicInfo({"INTERNAL":"private-marker"})));',
            },
          ],
        },
        needs: ["azure-setting", "js-object"],
      },
      panel({
        key: "cloud-run",
        tool: "gcp",
        title: "Route a test request to a revision",
        goal: "Match a Cloud Run service, its revision and the returned version.",
        idea: "A Cloud Run service has a stable address, even as the code behind it changes. Each deployed version is called a revision. Traffic settings decide which revision answers a request to that address. Reading its version and health response lets you check what a customer would actually reach.",
        why: "A Cloud Run service can have multiple revisions. Directing traffic changes which release receives requests. The training project contains web and reports services. Each has a stable r1, a healthy r2 and a broken r3. A deployment by itself does not tell you which version served a request.",
        fields: [
          [
            "Service",
            "Select the service whose traffic will change. The other remains on r1.",
            ["web", "reports"],
          ],
          [
            "Revision",
            "In this exercise all test traffic goes to one revision.",
            ["r1", "r2", "r3"],
          ],
          [
            "Destination",
            "Send a request to a training service. Its version endpoint reports the selected revision.",
            ["web", "reports"],
          ],
        ],
        demo: ["web", "r2", "web"],
        compare: [
          2,
          "reports",
          "A probe against a different service still sees its original revision.",
        ],
        practice:
          "Route reports to r2 and inspect both endpoints. Select r3 to see the failing revision’s health response.",
        tip: "Record the known good revision before a release.",
        trap: "A healthy unrelated service can hide a failing deployment if you probe the wrong URL.",
        predict: [
          ["reports", "r2", "web"],
          "Which revision answers on web?",
          "r1",
        ],
        change:
          "Route the reports service to revision r2 and check its version and health. Keep web unchanged.",
        start: ["web", "r2", "reports"],
        hint: "Select reports for both traffic and the probe.",
        expected: ["reports · r2 · 200", "web · r1 · 200"],
        needs: ["railway-undo", "azure-config"],
        context:
          "Both training services initially send traffic to r1. Changing one service leaves the other alone. Check the service named in the request.",
        run: ([service, rev, path], k) => {
          const target = k ? "web" : path;
          const live = service === target ? rev : "r1";
          return (
            target + " · " + live + " · " + (live === "r3" ? "503" : "200")
          );
        },
      }),
      panel({
        key: "cloud-recover",
        tool: "gcp",
        title: "Recover from a failed rollout",
        goal: "Use logs and traffic history to restore the known good revision.",
        idea: "A release can start successfully and still fail when someone asks for a report. Logs record which service handled the request, which revision ran and what went wrong. Use that information to identify the affected service, then check the last revision that successfully performed the same task.",
        why: "The reports service went from r1 to r2 yesterday and successfully exported files. Today r3 started returning 503. The event log lists r3 failing to load the report template. To recover quickly, route all affected traffic back to the last working release, then check both health and export.",
        fields: [
          [
            "Logs",
            "Read the failing service’s log around deployment time.",
            ["web · r2 · 200", "reports · r3 · missing template"],
          ],
          [
            "Service",
            "Choose the service whose traffic must move.",
            ["web", "reports"],
          ],
          [
            "Target",
            "r1 predates exports. r2 passed both probes. r3 has the current error.",
            ["r1", "r2", "r3"],
          ],
          [
            "Traffic",
            "A small test share is useful during a rollout. During this recovery all affected traffic must leave r3.",
            ["10%", "100%"],
          ],
        ],
        demo: ["reports · r3 · missing template", "reports", "r1", "10%"],
        compare: [
          3,
          "100%",
          "All traffic now reaches r1. Although the server responds, export is still missing. Check that feature before selecting a recovery target.",
        ],
        practice:
          "Compare r1 and r2 under a full recovery. Why can a successful health check still leave export broken?",
        tip: "Verify the customer action after recovery, then fix and retest the broken revision separately.",
        trap: "Restarting the same bad revision does not restore a missing template.",
        predict: [
          ["reports · r3 · missing template", "reports", "r3", "100%"],
          "Which status does the failing reports service return on r3?",
          "503",
        ],
        change:
          "Identify the relevant log. Restore the last known working revision for all reports traffic and preserve web at r2. Confirm both probes succeed.",
        start: ["web · r2 · 200", "reports", "r3", "100%"],
        hint: "The failing log names reports. Select the previous revision that still supports exporting.",
        expected: ["reports r2 · health 200 · export 200 · web r2"],
        needs: ["cloud-run", "linear-fix"],
        context:
          "Reports r2 passed both checks yesterday. The new r3 returns 503 after a template failure. The web service is healthy on r2.",
        run: ([log, service, rev, share]) => {
          if (!log.startsWith("reports")) return "Inspect the failing log";
          if (service !== "reports")
            return "Wrong service · reports still failing";
          if (share !== "100%") return "90% of requests still reach r3";
          return (
            "reports " +
            rev +
            " · health " +
            (rev === "r3" ? "503" : "200") +
            " · export " +
            (rev === "r1" ? "404" : rev === "r2" ? "200" : "503") +
            " · web r2"
          );
        },
      }),
    ],
  },
  {
    chapter: "Connect a domain and check HTTPS",
    lessons: [
      panel({
        key: "dns-name",
        tool: "cloudflare",
        title: "Point a training hostname at an app",
        goal: "Set up a CNAME record without disturbing another host.",
        idea: "A domain name gives people a memorable way to reach an app. DNS is the system that looks up where a name leads. A `CNAME` record gives an existing host another name. In this exercise the local name belongs to your domain and the target is the hosting provider’s address.",
        why: "DNS associates hostnames with destinations. In the training example.test zone a CNAME points a host name to another host name. The record’s Name is the local part, such as preview. The Target is the supplied app host with no path or scheme. This exercise models a DNS-only record.",
        fields: [
          [
            "Type",
            "Use CNAME to refer to another hostname. An A record expects an IPv4 address.",
            ["CNAME", "A"],
          ],
          [
            "Name",
            "Write only the label inside example.test. The existing www record belongs to the public site.",
          ],
          [
            "Target",
            "The supplied app endpoints are ui.apps.test and api.apps.test. Do not include https:// or a path.",
          ],
          [
            "Lookup",
            "Resolve the full training hostname to check what changed.",
          ],
        ],
        demo: ["CNAME", "preview", "ui.apps.test", "preview.example.test"],
        compare: [
          2,
          "api.apps.test",
          "The same public name now resolves to an API instead of the user interface.",
        ],
        practice:
          "Create a practice alias named staging and change the lookup to match it. Look up www.example.test to check the original site.",
        tip: "Check the hostname and DNS response separately from the content of the page.",
        trap: "A target such as https://ui.apps.test/login is a URL. A CNAME uses a hostname.",
        predict: [
          ["CNAME", "api", "api.apps.test", "api.example.test"],
          "Which target does api.example.test resolve to?",
          "api.apps.test",
        ],
        change:
          "Connect staging.example.test to ui.apps.test. Resolve the new name. The lab also checks that www still reaches the existing site.",
        start: ["A", "staging", "https://ui.apps.test", "staging.example.test"],
        hint: "Use the alias record type and the short local name. Enter the supplied hostname as the target.",
        expected: [
          "staging.example.test → ui.apps.test",
          "www.example.test → site.apps.test",
        ],
        needs: ["cloud-recover", "devtools-request"],
        context:
          "The simulated zone is example.test. The short name www already serves the public reference site. Use only the training hostnames.",
        run: ([type, key, target, lookup], k) => {
          if (
            type !== "CNAME" ||
            !/^[a-z][a-z0-9-]*$/.test(key) ||
            !["api.apps.test", "ui.apps.test"].includes(target)
          )
            return "Check record type, name and hostname";
          if (key === "www") return "Existing public record is read-only";
          const records = new Map([
            ["www.example.test", "site.apps.test"],
            [key + ".example.test", target],
          ]);
          const q = k ? "www.example.test" : lookup;
          return q + " → " + (records.get(q) ?? "not found");
        },
      }),
      panel({
        key: "https-probe",
        tool: "cloudflare",
        title: "Check the page after DNS resolves",
        goal: "Verify the requested hostname, HTTPS response and app content.",
        idea: "Reaching an app through a custom domain involves several checks. DNS points the name to a host, HTTPS checks that the host presents a certificate valid for that name, and the server routes the request to an app. A health response naming the app helps you check that final step.",
        why: "The training host already resolves. HTTPS lets the browser check the host’s certificate before loading the application. This exercise models a hosted domain with a managed certificate and a route to one app. Both must match the URL for an accepted release.",
        fields: [
          [
            "Address",
            "The URL includes a scheme, the full hostname and the path the reviewer will check.",
          ],
          [
            "Active domain",
            "This training app has a valid managed certificate only for the selected hostname.",
            ["preview.example.test", "staging.example.test"],
          ],
          [
            "Application",
            "The route maps to either a billing dashboard or a static placeholder.",
            ["Billing", "Placeholder"],
          ],
        ],
        demo: [
          "https://preview.example.test/health",
          "preview.example.test",
          "Billing",
        ],
        compare: [
          1,
          "staging.example.test",
          "The browser cannot verify the requested name with a certificate for another hostname.",
        ],
        practice:
          "Match the active domain to the requested address. Try routing to Placeholder and notice why a 200 status alone misses the problem.",
        tip: "Verify an expected release marker or heading as well as the response status.",
        trap: "A correct DNS answer alone tells you nothing about the certificate or returned app.",
        predict: [
          [
            "https://staging.example.test/health",
            "staging.example.test",
            "Placeholder",
          ],
          "Which app label is returned?",
          "Placeholder",
        ],
        change:
          "Use the managed staging domain to request /health over HTTPS. It must reach Billing with a valid domain match.",
        start: [
          "http://staging.example.test/health",
          "preview.example.test",
          "Placeholder",
        ],
        hint: "Use the same hostname in the URL and active domain. Select the intended application.",
        expected: ["staging.example.test · 200 · Billing"],
        needs: ["dns-name"],
        context:
          "The test browser visits a health endpoint. It checks the URL scheme, the certificate name and the application behind that host.",
        run: ([url, host, app]) => {
          const u = new URL(url);
          if (u.protocol !== "https:") return "HTTPS required";
          if (u.host !== host) return "Certificate name mismatch";
          return (
            host + " · " + (u.pathname === "/health" ? "200 · " + app : "404")
          );
        },
      }),
      {
        key: "worker-route",
        tool: "cloudflare",
        title: "Serve a small health check",
        goal: "Inspect a URL path inside a Worker handler.",
        idea: "A Cloudflare Worker can run a function when a web request arrives. The request contains a full URL. `new URL(request.url).pathname` picks out the path, such as `/health`, so your function can choose a response. The response carries both a message and a status code for the caller.",
        why: "A Cloudflare Worker can respond to HTTP requests at the edge. Here a supplied adapter calls an async handler with a request object. new URL splits the address and .pathname returns only the path. A Response has a text body and a status. Keep the health response small.",
        parts: [
          [
            "async function handle(request){\n",
            "Request",
            "The training adapter supplies the same URL and Response interface used in the handler.",
          ],
          [
            "  const url = new URL(request.url);\n",
            "Parse",
            "Read the requested path separately from query parameters.",
          ],
          [
            '  if(url.pathname==="/health")return new Response("ready");\n',
            "Health",
            "A normal response defaults to status 200.",
          ],
          [
            '  return new Response("missing",{status:404});\n}\n',
            "Other path",
            "Use an explicit missing response instead of a false health success.",
          ],
          [
            'const r=await handle({url:"https://staging.example.test/health"});\nconsole.log(r.status,await r.text());',
            "Probe",
            "Read back both the HTTP status and textual content.",
          ],
        ],
        output: "200 ready",
        compare: [
          'async function handle(request){\n  const url = new URL(request.url);\n  if(url.pathname==="/health")return new Response("ready");\n  return new Response("missing",{status:404});\n}\nconst r=await handle({url:"https://staging.example.test/not-here"});\nconsole.log(r.status,await r.text());',
          "404 missing",
          "The path is different, so the status and message change together.",
        ],
        tryIt:
          "Add a query such as ?probe=1 to the sample health URL. Try a different path and compare the responses.",
        tip: "Keep private configuration and tokens out of health responses.",
        trap: "Testing the whole URL for equality breaks when harmless query parameters are present.",
        prediction: [
          'new URL("https://example.test/health?check=1").pathname',
          "Which path will the Worker read?",
          "/health",
        ],
        starter:
          'async function handle(request){\n return new Response("Billing");\n}',
        change:
          "Write handle(request) to return a Response with Billing and status 200 for /health. For any other path return missing with status 404.",
        hint: "Use new URL(request.url).pathname. Return an explicit status for the fallback response.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "200 Billing",
              after:
                'const r=await handle({url:"https://staging.example.test/health"});console.log(r.status,await r.text());',
            },
            {
              before: "",
              want: "200 Billing",
              after:
                'const r=await handle({url:"https://staging.example.test/health?v=2"});console.log(r.status,await r.text());',
            },
            {
              before: "",
              want: "404 missing",
              after:
                'const r=await handle({url:"https://staging.example.test/"});console.log(r.status,await r.text());',
            },
            {
              before: "",
              want: "404 missing",
              after:
                'const r=await handle({url:"https://staging.example.test/admin"});console.log(r.status,await r.text());',
            },
          ],
          support:
            "The JavaScript lab runs the handler locally using the standard URL and Response APIs. It does not publish a Worker.",
        },
        needs: ["https-probe", "express-missing", "js-await"],
      },
    ],
  },
  {
    chapter: "Scale workers and investigate failures",
    lessons: [
      panel({
        key: "kube-scale",
        tool: "k8s",
        title: "Scale only the report workers",
        goal: "Read desired and ready replicas for two deployments.",
        idea: "A replica is one running copy of a workload. In Kubernetes, a Deployment records how many copies you want. Scaling changes that target. Starting the new copies takes time, so the number ready to do work may lag behind the number requested. Check readiness after the change.",
        why: "A Kubernetes Deployment keeps copies of an application running. The desired count is the target. Ready counts only replicas prepared to serve work. In the practice cluster, web starts with two replicas and reports starts with one. Scaling changes a named deployment.",
        fields: [
          [
            "Command",
            "kubectl scale deployment/reports --replicas=3 sets the reports target to three. The deployment name follows the slash.",
            "lines",
          ],
          [
            "Check time",
            "At the first observation new copies are still starting. After readiness checks pass, the ready count reaches the target.",
            ["Immediately", "After readiness checks"],
          ],
        ],
        demo: ["kubectl scale deployment/reports --replicas=3", "Immediately"],
        compare: [
          1,
          "After readiness checks",
          "The requested count was already three. The ready count catches up after startup.",
        ],
        practice:
          "Set reports to two. Observe it twice. Then scale web instead and notice which workload stays unchanged.",
        tip: "Confirm the image name and readiness alongside the requested capacity.",
        trap: "A target of five is no guarantee that five replicas are serving requests yet.",
        predict: [
          [
            "kubectl scale deployment/reports --replicas=5",
            "After readiness checks",
          ],
          "How many report replicas are ready?",
          "5",
        ],
        change:
          "Scale reports to four replicas. Wait for readiness in the simulation. Keep web at two and verify that the reports image is still worker:v2.",
        start: ["kubectl scale deployment/web --replicas=4", "Immediately"],
        hint: "Target deployment/reports. Inspect the later observation to allow new replicas to become ready.",
        expected: ["web 2/2 ready · web:v1\nreports 4/4 ready · worker:v2"],
        needs: ["compose-host", "queue-jobs", "worker-route"],
        context:
          "The web deployment starts with two ready replicas. The reports deployment starts with one. Wait for readiness to see the final count.",
        run: ([cmd, when]) => {
          const result =
            /^kubectl\s+scale\s+deployment\/(web|reports)\s+--replicas=([1-9])$/.exec(
              cmd.trim(),
            );
          if (!result)
            return "Use a training deployment and a target from 1 through 9.";
          return ["web", "reports"]
            .map((name) => {
              const n = name === "web" ? 2 : 1;
              const wanted = result[1] === name ? Number(result[2]) : n;
              const ready =
                when === "Immediately" ? Math.min(n, wanted) : wanted;
              return (
                name +
                " " +
                ready +
                "/" +
                wanted +
                " ready · " +
                (name === "web" ? "web:v1" : "worker:v2")
              );
            })
            .join("\n");
        },
      }),
      panel({
        key: "kube-rollout",
        tool: "k8s",
        title: "Recover an unhealthy worker image",
        goal: "Inspect a failed rollout and restore the last working deployment.",
        idea: "A rollout replaces running copies of an application with an updated version. If every new copy fails for the same reason, look at the image they share. Kubernetes keeps a history of Deployment revisions, so you can restore an earlier image and watch the replacements become ready.",
        why: "The reports deployment requested worker:v3. Its new replicas fail readiness because the image lacks a template. Scaling the same image repeats the failure. kubectl rollout undo returns a deployment to its previous revision. The status command checks whether the replacement became ready.",
        fields: [
          [
            "Evidence",
            "Choose the event that explains the unavailable report workers.",
            ["reports · v3 · missing template", "web · v1 · ready"],
          ],
          [
            "Recovery command",
            "kubectl rollout undo deployment/reports restores the previous image in this training cluster.",
            "lines",
          ],
          [
            "Follow-up",
            "kubectl rollout status deployment/reports waits for the rollout result for that same workload.",
            "lines",
          ],
        ],
        demo: [
          "reports · v3 · missing template",
          "kubectl scale deployment/reports --replicas=5",
          "kubectl rollout status deployment/web",
        ],
        compare: [
          1,
          "kubectl rollout undo deployment/reports",
          "Undo restores the reports image. The follow-up checks web, so it gives no proof that reports is ready.",
        ],
        practice:
          "Undo the reports rollout, then try checking the status of web instead. Inspect the difference.",
        tip: "Check the worker’s actual result after the rollout. Readiness is the first signal.",
        trap: "Scaling a revision with a missing file adds more copies of the same failure.",
        predict: [
          [
            "reports · v3 · missing template",
            "kubectl scale deployment/reports --replicas=4",
            "kubectl rollout status deployment/reports",
          ],
          "Which image still fails when the same version is scaled?",
          "worker:v3",
        ],
        change:
          "Use the events to recover the broken reports deployment. Restore the previous image and check rollout status for reports. Keep the four requested workers.",
        start: [
          "web · v1 · ready",
          "kubectl scale deployment/reports --replicas=4",
          "kubectl rollout status deployment/web",
        ],
        hint: "Use the same deployment name on undo and status. First select the event naming the failed workload.",
        expected: ["reports · worker:v2 · 4/4 ready · web unchanged"],
        needs: ["kube-scale", "cloud-recover"],
        context:
          "The failing worker image is worker:v3. Version worker:v2 passed readiness checks.",
        run: ([event, fix, probe]) => {
          if (!event.startsWith("reports")) return "Check the failed workload";
          if (fix.trim() !== "kubectl rollout undo deployment/reports")
            return "worker:v3 · readiness failed";
          if (probe.trim() !== "kubectl rollout status deployment/reports")
            return "Reports rollout unverified";
          return "reports · worker:v2 · 4/4 ready · web unchanged";
        },
      }),
      {
        key: "release-alert",
        tool: "js",
        title: "Turn failures into a useful alert",
        goal: "Count server failures for a single release before raising an alert.",
        idea: "An alert turns a stream of requests into a decision about a release. Start with a time window, keep the rows for the version you are checking and count responses from 500 through 599. Compare that count with the alert threshold. Including failures from another version could trigger the wrong recovery.",
        why: "The test monitor receives a window of request logs. Each row has a release ID and status. Server errors have status 500 through 599. The team wants an alert when two or more requests fail on the selected release within that window.",
        parts: [
          [
            "function alertFor(logs,release){\n",
            "Window",
            "The lab has already selected a short time period.",
          ],
          [
            "  const errors=logs.filter(r=>r.release===release && r.status>=500 && r.status<600);\n",
            "Filter",
            "Check the release and the full error range before counting. A 404 is a different type of problem.",
          ],
          [
            "  return errors.length>=2;\n}\n",
            "Threshold",
            "Two failures in this window trigger an alert.",
          ],
          [
            'const logs=[{release:"v3",status:503},{release:"v3",status:500}];\nconsole.log(alertFor(logs,"v3"));',
            "Observe",
            "Both rows are failures in the release under review.",
          ],
        ],
        output: "true",
        compare: [
          'function alertFor(logs,release){\n  const errors=logs.filter(r=>r.release===release && r.status>=500 && r.status<600);\n  return errors.length>=2;\n}\nconst logs=[{release:"v3",status:503},{release:"v3",status:404}];\nconsole.log(alertFor(logs,"v3"));',
          "false",
          "There is now only one server failure in the window.",
        ],
        tryIt:
          "Change one release ID. Add a healthy request, then another server failure. Inspect which changes affect the alert.",
        tip: "Attach the affected release, service and time range to a real alert.",
        trap: "Combining two releases can make a healthy one appear broken.",
        prediction: [
          "Release v2 has 503, 404 and 200. Release v3 has 500 and 502.",
          "Which release triggers the two-error threshold?",
          "v3",
        ],
        starter:
          "function shouldRecover(logs,release){\n  return logs.length>=3;\n}",
        change:
          "Write shouldRecover(logs,release). Return true when the selected release has at least three server errors in the provided window. Ignore unrelated releases and non-server errors.",
        hint: "Filter by the release and status range first. Only count those matching entries.",
        lab: {
          kind: "js",
          cases: [
            {
              before:
                'const logs=[{"release":"new","status":503},{"release":"new","status":500},{"release":"new","status":599},{"release":"old","status":503}];',
              want: "true",
              after: 'console.log(shouldRecover(logs,"new"));',
            },
            {
              before:
                'const logs=[{"release":"new","status":500},{"release":"new","status":200},{"release":"new","status":404},{"release":"old","status":503}];',
              want: "false",
              after: 'console.log(shouldRecover(logs,"new"));',
            },
            {
              before:
                'const logs=[{"release":"new","status":503},{"release":"new","status":500},{"release":"old","status":503}];',
              want: "false",
              after: 'console.log(shouldRecover(logs,"new"));',
            },
            {
              before:
                'const logs=[{"release":"new","status":503},{"release":"new","status":500},{"release":"new","status":401},{"release":"new","status":502},{"release":"old","status":503}];',
              want: "true",
              after: 'console.log(shouldRecover(logs,"new"));',
            },
            {
              before: 'const logs=[{"release":"old","status":503}];',
              want: "false",
              after: 'console.log(shouldRecover(logs,"new"));',
            },
          ],
        },
        needs: ["kube-rollout", "js-filter", "discount-edge"],
      },
    ],
  },
  {
    chapter: "Run the subscription dashboard",
    lessons: [
      {
        key: "build-plans",
        tool: "react",
        title: "Build a subscription dashboard",
        goal: "Upgrade one team, respect cancellation and recover a failed release.",
        idea: "A team dashboard combines several decisions. Membership tells you who can make changes, the billing record tells you which features are available today, and the release tells you which code is running. Keep those facts separate so restoring a working release preserves what each customer paid for and used.",
        why: "The current team is a view into a larger state object. A billing change must preserve other customers and usage. The screen derives today’s access on each render using the selected team and day. A deployment rollback is separate from the billing state.",
        parts: [
          [
            "function App(){\n const [day,advance]=React.useState(29);\n",
            "Clock",
            "Each click moves the controlled clock by a day.",
          ],
          [
            ' const team={plan:"Pro",cancelAtEnd:true,endDay:30};\n',
            "Account",
            "The paid customer has already scheduled cancellation.",
          ],
          [
            ' const ended=team.cancelAtEnd && day>=team.endDay;\n const access=ended?"Free":team.plan;\n',
            "Effective plan",
            "Compute access each time. The label changes only when the period ends.",
          ],
          [
            " return <div><button onClick={()=>advance(day+1)}>Next</button>\n   <output>{access}</output></div>;\n}",
            "Verify",
            "The example advances once from day 29 to day 30.",
          ],
        ],
        output: "Free",
        compare: [
          'function App(){\n const [day,advance]=React.useState(29);\n const team={plan:"Pro",cancelAtEnd:false,endDay:30};\n const ended=team.cancelAtEnd && day>=team.endDay;\n const access=ended?"Free":team.plan;\n return <div><button onClick={()=>advance(day+1)}>Next</button>\n   <output>{access}</output></div>;\n}',
          "Pro",
          "The team renewed. Crossing the day boundary does not remove its paid features.",
        ],
        tryIt:
          "Start two days before the end. Check the displayed plan after each click. Rehearse updating just one of two records with the team ID as a key.",
        tip: "Keep billing permissions and product data independent of a deployed revision. In a real service, confirm both roles and billing events on the server.",
        trap: "An immediate downgrade on cancellation would take away a paid day under this contract.",
        prediction: [
          "Pine cancels on day 29 with endDay 30. Lake has a renewing Pro plan. Advance to day 30.",
          "What access level does Pine have?",
          "Free",
        ],
        starter:
          'function App(){\n  const [id,pick]=React.useState("Pine");\n  const [role,asRole]=React.useState("admin");\n  const [day,setDay]=React.useState(29);\n  const [release,deploy]=React.useState("v3");\n  const [teams,setTeams]=React.useState({\n    Pine:{plan:"Free",used:4,limit:10,cancelAtEnd:false,endDay:30},\n    Lake:{plan:"Free",used:2,limit:8,cancelAtEnd:false,endDay:30}\n  });\n  const team=teams[id];\n  const access=team.plan;\n  function upgrade(){}\n  function cancel(){}\n  function restore(){}\n  return <div>\n    <label>Team <select id="team" value={id} onChange={e=>pick(e.target.value)}>\n      <option>Pine</option><option>Lake</option></select></label>\n    <label>Role <select id="role" value={role} onChange={e=>asRole(e.target.value)}>\n      <option>admin</option><option>member</option></select></label>\n    <label>{id} {team.used}/{team.limit}\n      <meter min="0" max={team.limit} value={team.used}/></label>\n    <button id="upgrade" onClick={upgrade}>Confirm test upgrade</button>\n    <button id="cancel" onClick={cancel}>Cancel renewal</button>\n    <button id="next" onClick={()=>setDay(day+1)}>Day {day} · Advance</button>\n    <output>{access} / {access==="Pro"?"Export":"Locked"}</output>\n    <p id="renew">{team.cancelAtEnd?"Ending":"Current"}</p>\n    <p id="log">{release==="v3"?"v3 · 503, 500, 503 · template missing":"v2 · 200 · report ready"}</p>\n    <button id="undo" onClick={restore}>Restore healthy release</button>\n  </div>;\n}',
        change:
          "Implement the dashboard rules. Only admin can confirm a Pro upgrade, schedule cancellation on a paid plan, or restore the healthy v2 release. Update only the selected team. A confirmed upgrade clears its cancellation. Keep Pro access until endDay, then lock exports for that canceled team. Preserve usage and customer records on rollback.",
        hint: "Copy both teams and the specific team when changing billing. Derive access from team.cancelAtEnd and the day. A rollback changes only the release. Keep the supplied controls.",
        lab: {
          kind: "react",
          cases: [
            {
              before: "",
              want: "Free / Locked / Current / 4",
              after:
                'await fill(one("#role"),"member");await click(one("#upgrade"));await click(one("#cancel"));return [text(one("output")),text(one("#renew")),one("meter").value].join(" / ")',
              label: "Ignore member billing edits",
            },
            {
              before: "",
              want: "v3 · 503, 500, 503 · template missing",
              after: 'await click(one("#undo"));return text(one("#log"))',
              label: "Only staff can restore",
            },
            {
              before: "",
              want: "Pro / Export / Current / 4",
              after:
                'await fill(one("#role"),"admin");await click(one("#upgrade"));return [text(one("output")),text(one("#renew")),one("meter").value].join(" / ")',
              label: "Upgrade Pine",
            },
            {
              before: "",
              want: "Free / Locked / Current / 2",
              after:
                'await fill(one("#team"),"Lake");return [text(one("output")),text(one("#renew")),one("meter").value].join(" / ")',
              label: "Lake still has the same usage and tier",
            },
            {
              before: "",
              want: "Pro / Export / Current / 2",
              after:
                'await click(one("#upgrade"));await fill(one("#role"),"member");await click(one("#cancel"));return [text(one("output")),text(one("#renew")),one("meter").value].join(" / ")',
              label: "Member cannot cancel a paid plan",
            },
            {
              before: "",
              want: "Pro / Export / Ending / 4",
              after:
                'await fill(one("#role"),"admin");await fill(one("#team"),"Pine");await click(one("#cancel"));return [text(one("output")),text(one("#renew")),one("meter").value].join(" / ")',
              label: "Pine retains paid access on day 29",
            },
            {
              before: "",
              want: "Free / Locked / Ending / 4",
              after:
                'await click(one("#next"));return [text(one("output")),text(one("#renew")),one("meter").value].join(" / ")',
              label: "Pine expires on day 30",
            },
            {
              before: "",
              want: "Pro / Export / Current / 2",
              after:
                'await fill(one("#team"),"Lake");return [text(one("output")),text(one("#renew")),one("meter").value].join(" / ")',
              label: "Lake still has access",
            },
            {
              before: "",
              want: "v2 · 200 · report ready",
              after: 'await click(one("#undo"));return text(one("#log"))',
              label: "Recover the service",
            },
            {
              before: "",
              want: "Pro / Export / Current / 4",
              after:
                'await fill(one("#team"),"Pine");await click(one("#upgrade"));return [text(one("output")),text(one("#renew")),one("meter").value].join(" / ")',
              label: "An upgrade reactivates only Pine",
            },
            {
              before: "",
              want: "Pro / Export / Current / 2",
              after:
                'await fill(one("#team"),"Lake");return [text(one("output")),text(one("#renew")),one("meter").value].join(" / ")',
              label: "Rollback did not reset other customers",
            },
          ],
          observe: 'await click(one("button"));return text(one("output"))',
        },
        needs: [
          "team-plan",
          "cycle-end",
          "plan-feature",
          "usage-chart",
          "cloud-recover",
          "release-alert",
          "team-role",
        ],
        context:
          "Pine and Lake start on Free. This training account can switch roles. A test event represents a verified purchase. The faulty v3 release has three server errors. v2 was the last working release.",
        project: true,
      },
    ],
  },
];
