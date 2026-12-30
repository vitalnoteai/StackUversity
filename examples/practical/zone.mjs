// A local model of two training names. These are reserved example hosts.
const names = {
  "www.example.test": "site.apps.test",
  "staging.example.test": "old.apps.test",
};
const apps = {
  "site.apps.test": "Public reference",
  "ui.apps.test": "Billing preview",
};
for (const [name, target] of Object.entries(names)) {
  console.log(name, "CNAME", target, apps[target] ?? "No matching application");
}
