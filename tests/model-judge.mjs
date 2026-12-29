import assert from "node:assert/strict";
import content from "../course/content.json" with { type: "json" };
import models from "../course/challenge-models.json" with { type: "json" };
import examples from "./challenge-models.json" with { type: "json" };
import { playground } from "../course/playground.ts";
import { modelJudge } from "../course/model-judge.ts";
const all = content
  .flatMap((s) => s.lessons)
  .filter((l) => l.teaching && !l.primer)
  .map(playground)
  .filter((p) => p.engine === "Simulator");
assert.equal(all.length, 30);
const titles = all.map((p) => p.title).sort();
assert.deepEqual(Object.keys(models).sort(), titles);
assert.deepEqual(Object.keys(examples).sort(), titles);
const judge = (title, code) => modelJudge(title, code, models[title].target);
for (const { title, code } of all) {
  const spec = models[title];
  assert.equal(spec.engine, "Simulator");
  assert.notEqual(spec.correct, spec.contrast);
  assert(spec.task && spec.input && spec.question);
  assert.notEqual(spec.input, examples[title]);
  assert.equal(judge(title, examples[title]), "PASS", title);
  for (const incorrect of [
    code,
    spec.starter ?? "",
    spec.target,
    "# " + spec.target,
  ]) {
    assert.notEqual(
      judge(title, incorrect),
      "PASS",
      title + " accepted " + incorrect,
    );
  }
}
const variants = {
  "Open a terminal and run a command":
    "mkdir handoffs\ncd /home/learner/handoffs\npwd",
  "Terminal navigation": "cd /opt/exports/archive\ncd ../daily",
  "Pipes & redirection": "cat visits.txt | wc -l > total.txt\ncat total.txt",
  "Linux permissions": "chmod 640 notes.txt",
  "VS Code workspace": "code my_app",
  "Git staging": 'git add report.py\ngit status\ngit commit -m "Review timing"',
  "Git branches": "git switch --create fix/clock",
  "GitHub pull requests": "gh pr create --draft --head docs/alerts",
  "Virtual environments": "python -m venv .lab\nsource .lab/bin/activate",
  "Package managers": "python3 -m pip install -r requirements.txt",
  "CPU instructions": 'int n=7; printf("%u", n << 2);',
  "C expressions": 'printf("%d", 34/6);',
  "Memory & pointers": 'int x=32;int *p = &x; *p = *p - 7; printf("%d", x);',
  "HTTP requests": "GET /stops/44 HTTP/1.1\r\nhost: transit.example\r\n",
  "MongoDB documents": 'db.fleet.find({ "info.seats": { "$gte": 19 } });',
  "Redis expiration": "set bay:8 waiting ex 90",
  "GraphQL selection": "query { line(id:27) { code, id } }",
  "Run a disposable container": 'docker run --rm busybox echo "online"',
  "Terraform plans": "terraform plan -out fleet.tfplan",
  "Pipeline dependencies": "store << clean << read",
  "Open-source contribution": "git add stops.csv\ngit diff --stat --staged",
};
for (const [title, code] of Object.entries(variants))
  assert.equal(judge(title, code), "PASS", title);
for (const [title, code] of Object.entries({
  "Git staging": 'git add README.md\ngit commit -m "Saved · report.py"',
  "Git branches": "git status\n# fix/clock",
  "Open-source contribution": "git add report.py\ngit diff --stat --cached",
  "Linux permissions": "chmod 640 launch.sh",
  "Pipeline dependencies": "read >> store >> clean",
  "Tested backups": "pg_dump -Fc dispatch > dispatch.dump",
  "MongoDB documents": 'db.fleet.find({"info.seats": {$gte: 18}})',
  "Agent permissions": "permissions:\n  contents: write",
  "C expressions": 'printf("%d", 34%6);',
  "Terraform plans": "terraform plan",
  "Pipes & redirection": "cat visits.txt | wc -l > another.txt",
}))
  assert.notEqual(judge(title, code), "PASS", title);
console.log(
  "30 simulator challenges match observed state, reject unchanged practice or invalid solutions and allow equivalent operations.",
);

assert.equal(
  judge("Pipes & redirection", "wc -l <visits.txt >total.txt"),
  "PASS",
);
assert.equal(
  judge("HTTP requests", "GET /stops/44 HTTP/1.1\nHost: TRANSIT.EXAMPLE"),
  "PASS",
);
assert.equal(
  judge("C expressions", 'int main() { printf("%d\\n", (34 / 6)); return 0; }'),
  "PASS",
);
