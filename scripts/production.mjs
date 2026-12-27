import { hostname, checkRoute } from "./hostname.mjs";

const databaseName = "stackuversity";
const zoneName = "vitalnote-ai.com";
const isUUID = (id) => /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id);
const isAccount = (id) => /^[a-f0-9]{32}$/i.test(id);

// This client only reads the zone and Worker assignments. All writes go
// through the repository's pinned Wrangler release. Never log response bodies.
export function cloudflareReader(token, request = fetch) {
  if (!token) throw Error("Cloudflare deployment authorization unavailable.");
  return async (path) => {
    const response = await request(
      "https://api.cloudflare.com/client/v4/" + path,
      {
        headers: { Authorization: "Bearer " + token },
        signal: AbortSignal.timeout(15000),
        redirect: "error",
      },
    );
    if (!response.ok)
      throw Error("Cloudflare preflight returned HTTP " + response.status);
    const data = await response.json();
    if (!data.success || !Array.isArray(data.result))
      throw Error("Unable to verify the Cloudflare target.");
    return data.result;
  };
}

export async function checkAccount(id, read) {
  if (!id) {
    const zones = await read("zones?name=" + zoneName + "&status=active");
    if (
      zones.length !== 1 ||
      zones[0].name !== zoneName ||
      zones[0].status !== "active"
    )
      throw Error("Cannot identify a unique active Vitalnote zone.");
    id = zones[0].account?.id;
  }
  if (!isAccount(id)) throw Error("Invalid deployment account.");
  const domains = "accounts/" + id + "/workers/domains?";
  const [byName, byWorker] = await Promise.all([
    read(domains + "hostname=" + hostname),
    read(domains + "service=stackuversity"),
  ]);
  if (
    [...byName, ...byWorker].some(
      (item) => item.service !== "stackuversity" || item.hostname !== hostname,
    ) ||
    byName.length > 1 ||
    byWorker.length !== byName.length
  )
    throw Error(
      "A different hostname or service is already assigned. No changes made.",
    );
  return { id, assigned: byName.length === 1 };
}

export async function prepareDeployment({
  config,
  pin,
  dns,
  read,
  accountId,
  list,
  create,
  previouslyVerified = false,
}) {
  checkRoute(config);
  const binding = config.d1_databases?.[0];
  if (
    config.d1_databases?.length !== 1 ||
    binding.binding !== "DB" ||
    binding.database_name !== databaseName ||
    binding.migrations_dir !== "drizzle"
  )
    throw Error("Unexpected D1 configuration.");
  const expected = pin || binding.database_id;
  if (expected && !isUUID(expected)) throw Error("Invalid STACK_D1_ID.");
  if (expected && binding.database_id && expected !== binding.database_id)
    throw Error("The pinned D1 IDs disagree.");
  if (dns.delegation !== "Cloudflare")
    throw Error("Cloudflare zone delegation not confirmed.");
  const account = read ? await checkAccount(accountId, read) : undefined;
  // Wrangler can replace conflicting records in noninteractive mode. Stop
  // before D1 creation or migrations if the name could belong to another app.
  const existing = account ? account.assigned : previouslyVerified;
  if (!existing && dns.address !== "NXDOMAIN")
    throw Error(
      "Hostname already exists without a verified StackUversity assignment.",
    );
  const getDb = async () => {
    const all = await list(account?.id);
    if (!Array.isArray(all))
      throw Error("Cannot verify the list of databases.");
    const results = all.filter((db) => db.name === databaseName);
    if (results.length > 1)
      throw Error("Cannot choose between matching databases.");
    return results[0];
  };
  let db = await getDb();
  if (!db) {
    if (expected || existing)
      throw Error(
        "Existing StackUversity database not found. Refusing to replace it.",
      );
    await create(account?.id);
    db = await getDb();
  }
  if (!db || !isUUID(db.uuid) || (expected && db.uuid !== expected))
    throw Error("Could not verify the dedicated StackUversity database.");
  binding.database_id = db.uuid;
  return account?.id;
}
