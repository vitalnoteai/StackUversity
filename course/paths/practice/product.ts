import {
  lab,
  must,
  num,
  one,
  series,
  round,
  sum,
  order,
  same,
  type Subject,
  type Model,
  type State,
  type Action,
} from "./machine.ts";

export function canvas(o: Subject, i: number) {
  return lab(
    i,
    "Design system · component canvas",
    "components.ui",
    {
      main: "mint",
      buttons: ["mint", "mint", "mint"],
      links: ["inherit", i === 1 ? "detached" : "inherit", "inherit"],
      width: 96,
    },
    "A linked button inherits main. override replaces only the local fill. detach freezes its current style. reset restores inheritance. Set width in pixels.",
    {
      "main gold": (s, a) => {
        s.main = one(a, "mint gold blue");
        s.buttons = s.buttons.map((v: string, k: number) =>
          s.links[k] === "inherit" ? a : v,
        );
      },
      "override 2 blue": (s, a, b) => {
        const k = num(a, 1, 3) - 1;
        must(
          Number.isInteger(k) && s.links[k] !== "detached",
          "Reset the detached button first.",
        );
        s.links = s.links.with(k, "override");
        s.buttons = s.buttons.with(k, one(b, "mint gold blue"));
      },
      "detach 3": (s, a) => {
        must(Number.isInteger(num(a, 1, 3)), "Use a whole button number.");
        s.links = s.links.with(Number(a) - 1, "detached");
      },
      "reset 2": (s, a) => {
        const k = num(a, 1, 3) - 1;
        must(Number.isInteger(k), "Use a whole button number.");
        s.links = s.links.with(k, "inherit");
        s.buttons = s.buttons.with(k, s.main);
      },
      "width 80": (s, a) => {
        s.width = num(a, 32, 144);
      },
    },
    [
      [
        "Change the main fill to gold and let all three buttons inherit.",
        "main gold",
        (s) =>
          s.main === "gold" &&
          s.buttons.every((x: string) => x === "gold") &&
          s.links.every((x: string) => x === "inherit"),
      ],
      [
        "Button 2 should override blue while the other two follow gold. Restore its link before editing.",
        "reset 2|override 2 blue|main gold",
        (s) =>
          same(s.buttons, ["gold", "blue", "gold"]) &&
          same(s.links, ["inherit", "override", "inherit"]),
        "detach 2|main gold|override 2 blue",
      ],
      [
        "Fit three buttons into exactly 240 px. Keep 3 detached mint, 2 overridden gold and 1 following a blue master.",
        "width 80|detach 3|override 2 gold|main blue",
        (s) =>
          s.width === 80 &&
          same(s.buttons, ["blue", "gold", "mint"]) &&
          same(s.links, ["inherit", "override", "detached"]),
      ],
    ],
  );
}
export function web(o: Subject, i: number) {
  const j = order(o);
  if (o.id.startsWith("t10") && [2, 4, 7, 8].includes(j)) {
    const root = j === 2 ? "app" : j === 7 ? "src/routes" : "pages",
      leaf =
        j === 2
          ? "page.tsx"
          : j === 4
            ? "index.vue"
            : j === 7
              ? "+page.svelte"
              : "index.astro";
    const p = root + "/orders/[id]/" + leaf,
      q = root + "/teams/[slug]/" + leaf;
    return lab(
      i,
      "Build a file router",
      "routes.plan",
      { root, leaf, routes: [], responses: [] },
      "Create a page with one dynamic directory in brackets. A request resolves only a matching path. Preserve text IDs.",
      {
        ["page " + p]: (s, a) => {
          const parts = a.split("/");
          must(
            a.startsWith(root + "/") &&
              parts.at(-1) === leaf &&
              a.slice(root.length + 1).split("/").length === 3 &&
              /^\[\w+\]$/.test(parts.at(-2)!),
            "Use the root, segment, [parameter] and correct page filename.",
          );
          s.routes = [...s.routes, [parts.at(-3), parts.at(-2)!.slice(1, -1)]];
        },
        "get /orders/02": (s, a) => {
          const [prefix, entity, value, ...rest] = a.split("/"),
            r = s.routes.find((x: string[]) => x[0] === entity);
          s.responses = [
            ...s.responses,
            r && !prefix && value && !rest.length ? { [r[1]]: value } : 404,
          ];
        },
      },
      [
        [
          "Serve /orders/02 using parameter id.",
          "page " + p + "|get /orders/02",
          (s) => same(s.responses, [{ id: "02" }]),
        ],
        [
          "Fix the wrong parameter name. Serve /teams/red using slug.",
          "page " + q + "|get /teams/red",
          (s) => same(s.responses, [{ slug: "red" }]),
          "page " + q.replace("slug", "id") + "|get /teams/red",
        ],
        [
          "Serve /orders/09 and /teams/green, then show /help/1 returns 404.",
          "page " +
            p +
            "|page " +
            q +
            "|get /orders/09|get /teams/green|get /help/1",
          (s) => same(s.responses, [{ id: "09" }, { slug: "green" }, 404]),
        ],
      ],
    );
  }
  const mobile = o.id.startsWith("t13");
  return lab(
    i,
    mobile ? "Survive a device rotation" : "Build an accessible request view",
    "view.ui",
    {
      route: "home",
      pending: "",
      result: "",
      status: "idle",
      announced: false,
      persist: false,
      ignored: 0,
    },
    "Open a route before loading. Only the latest request may update the view. Announce the final state to assistive technology. A rotation discards volatile state.",
    {
      "open orders": (s, a) => {
        s.route = one(a, "orders help");
        s.requests = [];
        s.late = false;
        s.survived = false;
        s.failed = false;
        s.pending = "";
        s.status = "idle";
        s.result = "";
      },
      "fetch A": (s, a) => {
        must(s.route !== "home", "Open a route first.");
        s.pending = one(a, "A B");
        s.requests = [...(s.requests || []), a];
        s.status = "loading";
        s.announced = false;
      },
      "reply A empty": (s, a, b) => {
        one(a, "A B");
        one(b, "empty error ready");
        if (a !== s.pending) {
          s.ignored++;
          if (
            a === "A" &&
            s.result === "B" &&
            s.status === "ready" &&
            same(s.requests, ["A", "B"])
          )
            s.late = true;
          return;
        }
        s.status = b;
        s.result = a;
        s.pending = "";
        s.announced = false;
        if (b === "error") s.failed = true;
      },
      announce: (s) => {
        s.announced = s.status;
      },
      persist: (s) => {
        s.persist = true;
      },
      rotate: (s) => {
        s.rotations = (s.rotations || 0) + 1;
        if (!s.persist) {
          s.route = "home";
          s.result = "";
          s.status = "idle";
          s.pending = "";
        } else if (s.status === "ready") s.survived = true;
      },
    },
    [
      [
        "Open orders, fetch A, display empty and announce it.",
        "open orders|fetch A|reply A empty|announce",
        (s) =>
          s.route === "orders" &&
          s.result === "A" &&
          s.announced === "empty" &&
          s.status === "empty",
      ],
      [
        "Keep the failed request in the trace. Retry with B and announce success.",
        "open orders|fetch A|reply A error|fetch B|reply B ready|announce",
        (s) =>
          s.failed &&
          s.result === "B" &&
          s.status === "ready" &&
          s.announced === "ready",
        "open orders|fetch A|reply A error|reply B ready|announce",
      ],
      [
        "On help, start A then B. Serve B successfully, discard late A, preserve the view across rotation and announce the final state.",
        "open help|fetch A|fetch B|reply B ready|reply A error|persist|rotate|announce",
        (s) =>
          s.route === "help" &&
          s.ignored === 1 &&
          s.late &&
          s.status === "ready" &&
          s.result === "B" &&
          s.survived &&
          s.announced === "ready",
      ],
    ],
  );
}
export function service(o: Subject, i: number) {
  const api = order(o);
  const method =
    o.name === "GraphQL" ? "mutate" : o.name === "gRPC" ? "call" : "POST";
  const root = api === 25 ? "/api/jobs" : "/jobs";
  const send = (id: string, n: number) =>
    method + " " + root + " " + id + " " + n;
  return lab(
    i,
    "Request console · protected writes",
    "requests.http",
    { endpoint: root, role: "viewer", rows: [], responses: [], middleware: [] },
    "Set a role and send a path, text key and quantity. 403 denies, 201 creates, 200 replays, 409 conflicts and 400 rejects an invalid quantity. GET reads the count.",
    {
      "role editor": (s, a) => {
        s.role = one(a, "editor viewer");
      },
      [send("01", 3)]: (s, a, b, c) => {
        const qty = num(c),
          prior = s.rows.find((r: any) => r.id === b);
        const status =
          a !== root
            ? 404
            : s.role !== "editor"
              ? 403
              : !Number.isInteger(qty) || qty < 1
                ? 400
                : prior
                  ? prior.qty === qty
                    ? 200
                    : 409
                  : 201;
        if (status === 201) {
          s.rows = [...s.rows, { id: b, qty }];
          s.count = null;
          s.total = null;
        }
        s.middleware = [
          "route",
          ...(status !== 404 ? ["role"] : []),
          ...(status !== 403 && status !== 404 ? ["validation"] : []),
          ...([200, 201, 409].includes(status) ? ["storage"] : []),
        ];
        s.responses = [...s.responses, status];
      },
      ["GET " + root]: (s, a) => {
        must(a === root, "Check the API path.");
        s.count = s.rows.length;
        s.total = sum(s.rows.map((r: any) => r.qty));
      },
      timeout: (s) => {
        must(
          s.responses.at(-1) === 201,
          "Create the row before losing its acknowledgement.",
        );
        s.lost = true;
      },
    },
    [
      [
        "Create 01 for three units as editor. Read back the count.",
        "role editor|" + send("01", 3) + "|GET " + root,
        (s) => s.count === 1 && s.rows[0]?.id === "01" && s.total === 3,
      ],
      [
        "Deny the viewer. Create as editor, simulate a lost acknowledgement, retry the same write and verify only one row.",
        send("01", 3) +
          "|role editor|" +
          send("01", 3) +
          "|timeout|" +
          send("01", 3) +
          "|GET " +
          root,
        (s) => s.lost && s.count === 1 && same(s.responses, [403, 201, 200]),
        send("01", 3) +
          "|role editor|" +
          send("01", 3) +
          "|timeout|" +
          send("1", 3) +
          "|GET " +
          root,
      ],
      [
        "Reject zero. Create 01 × 3, conflict on a changed retry, then create 1 × 4. Read back two rows totaling seven.",
        "role editor|" +
          send("01", 0) +
          "|" +
          send("01", 3) +
          "|" +
          send("01", 8) +
          "|" +
          send("1", 4) +
          "|GET " +
          root,
        (s) =>
          same(s.responses, [400, 201, 409, 201]) &&
          s.count === 2 &&
          s.total === 7 &&
          s.rows[0]?.id === "01" &&
          s.rows[1]?.id === "1",
      ],
    ],
    {
      checkTrace(states) {
        if (i === 1)
          must(
            states.some(
              (s, k) =>
                s.responses.length === 3 &&
                states[k - 1]?.responses.length === 3 &&
                s.count === 1,
            ),
            "Read back the count after retrying the lost write.",
          );
      },
    },
  );
}
export function builder(o: Subject, i: number) {
  const visual = ["Framer", "Webflow", "v0"].includes(o.name);
  if (visual) return web(o, i);
  return lab(
    i,
    "Build and test a two-role form",
    "queue.app",
    {
      controls: [],
      writes: [],
      policy: "open",
      role: "viewer",
      audit: [],
      snapshot: null,
    },
    "Add form controls for name and units. The submit action uses the current role. A checkpoint stores configuration only. Rollback leaves persisted data untouched.",
    {
      "add name": (s, a) => {
        one(a, "name units");
        must(!s.controls.includes(a), "Each field should appear once.");
        s.controls = [...s.controls, a];
      },
      "policy editor": (s, a) => {
        s.policy = one(a, "open editor");
      },
      "as editor": (s, a) => {
        s.role = one(a, "editor viewer");
      },
      "submit Ada 3": (s, a, b) => {
        must(s.controls.length === 2, "Add name and units to the form.");
        const status =
          s.policy === "editor" && s.role !== "editor"
            ? "denied"
            : num(b) <= 0
              ? "invalid"
              : s.writes.some((x: any) => x.name === a)
                ? "duplicate"
                : "saved";
        if (status === "saved")
          s.writes = [...s.writes, { name: a, units: num(b) }];
        s.audit = [...s.audit, status];
      },
      checkpoint: (s) => {
        s.snapshot = { controls: s.controls, policy: s.policy };
      },
      rollback: (s) => {
        must(s.snapshot, "Create a checkpoint before editing.");
        s.reverted = s.policy !== s.snapshot.policy;
        s.policy = s.snapshot.policy;
        s.controls = s.snapshot.controls;
      },
    },
    [
      [
        "Build a form with both fields. As editor submit Ada with 3 units.",
        "add name|add units|as editor|submit Ada 3",
        (s) =>
          s.role === "editor" &&
          s.writes[0]?.name === "Ada" &&
          s.writes[0]?.units === 3,
      ],
      [
        "Deny the viewer at the policy layer. Accept the editor once and suppress the duplicate.",
        "add name|add units|policy editor|submit Ada 3|as editor|submit Ada 3|submit Ada 3",
        (s) =>
          same(s.audit, ["denied", "saved", "duplicate"]) &&
          s.writes.length === 1,
        "add name|add units|submit Ada 3|as editor|submit Ada 3|submit Ada 3",
      ],
      [
        "Checkpoint an editor-only form. Save one row as editor. Change policy to open, roll back and demonstrate denied viewer access while the saved row remains.",
        "add units|add name|policy editor|checkpoint|as editor|submit Ada 4|policy open|rollback|as viewer|submit Bob 3",
        (s) =>
          s.reverted &&
          s.policy === "editor" &&
          same(s.audit, ["saved", "denied"]) &&
          s.writes.length === 1,
      ],
    ],
    {
      checkTrace(states) {
        const saved = states.findIndex((s) => s.writes.length === 1);
        const write = states[saved];
        must(
          write?.role === "editor",
          "Switch to the editor before submitting the saved row.",
        );
        if (i === 2) {
          must(
            write.policy === "editor" &&
              write.snapshot?.policy === "editor" &&
              write.snapshot.controls.length === 2,
            "Checkpoint the completed form. Keep the policy restricted until after the editor saves.",
          );
          const open = states.findIndex(
            (s, n) => n > saved && s.policy === "open",
          );
          const restored = states.findIndex(
            (s, n) =>
              n > open &&
              s.reverted &&
              s.policy === "editor" &&
              s.audit.length === 1,
          );
          must(
            open > saved && restored > open,
            "After the write, open the policy and roll it back before testing viewer access.",
          );
        }
      },
    },
  );
}
export function flow(o: Subject, i: number) {
  return lab(
    i,
    "Event flow · trace deliveries",
    "workflow.plan",
    {
      events: [
        { key: "02", enabled: false },
        { key: "01", enabled: true },
        { key: "01", enabled: true },
        { key: "1", enabled: true },
      ],
      delivered: [],
      effects: [],
      ack: [],
    },
    "Configure the filter and key before running. Without persistent deduplication, a retry repeats the side effect. ACK records a completed delivery. Use text for identifiers.",
    {
      "filter enabled": (s, a) => {
        s.filter = one(a, "enabled all");
      },
      "key text": (s, a) => {
        s.key = one(a, "text numeric");
      },
      deduplicate: (s) => {
        s.unique = true;
      },
      "deliver 2": (s, a) => {
        const row = s.events[num(a, 1, 4) - 1];
        must(row, "Select an event position from 1 through 4.");
        const id = s.key === "numeric" ? String(+row.key) : row.key;
        s.delivered = [...s.delivered, +a];
        if (s.filter === "enabled" && !row.enabled) {
          s.filtered = true;
          return;
        }
        if (!s.unique || !s.effects.includes(id))
          s.effects = [...s.effects, id];
        s.latest = id;
      },
      ack: (s) => {
        must(s.latest, "Deliver an enabled event first.");
        if (!s.ack.length) s.firstAck = s.delivered.length;
        s.ack = [...s.ack, s.latest];
        s.latest = "";
      },
    },
    [
      [
        "Filter disabled rows and deliver events 1 and 2. Only 01 should reach the sink.",
        "filter enabled|deliver 1|deliver 2",
        (s) => s.filtered && same(s.effects, ["01"]),
      ],
      [
        "Suppress retries without collapsing 01 and 1. Deliver 2, 3 and 4.",
        "key text|deduplicate|deliver 2|deliver 3|deliver 4",
        (s) => same(s.delivered, [2, 3, 4]) && same(s.effects, ["01", "1"]),
        "key numeric|deliver 2|deliver 3|deliver 4",
      ],
      [
        "Process all four events in order. Accept only enabled events. Delay the first acknowledgement until after the retry. Acknowledge both distinct writes.",
        "filter enabled|key text|deduplicate|deliver 1|deliver 2|deliver 3|ack|deliver 4|ack",
        (s) =>
          same(s.delivered, [1, 2, 3, 4]) &&
          same(s.effects, ["01", "1"]) &&
          s.firstAck === 3 &&
          same(s.ack, ["01", "1"]) &&
          s.filtered,
      ],
    ],
  );
}
