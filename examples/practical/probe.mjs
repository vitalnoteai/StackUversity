import { readFile } from "node:fs/promises";
const services = JSON.parse(await readFile("revisions.json", "utf8"));
const targets = { reports: "r3", web: "r2" };
for (const [service, key] of Object.entries(targets)) {
  const row = services[service].find(r => r.id === key);
  console.log(service, key, row?.healthy ? "200" : "503", "version", row?.version);
}
