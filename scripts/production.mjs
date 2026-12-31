import { stripVTControlCharacters } from "node:util";
import { checkRoute } from "./hostname.mjs";
const isUUID = (s) => /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(s);

// Production owns exactly one Worker. The dashboard owns DNS, schedules,
// and the database lifecycle. Release jobs have no account-wide write role.
export function versionConfig(config, accountId, pin) {
  checkRoute(config);
  if (!/^[a-f0-9]{32}$/i.test(accountId))
    throw Error("Invalid production account");
  if (!isUUID(pin)) throw Error("A valid STACK_D1_ID is required");
  const db = config.d1_databases?.[0];
  if (
    config.d1_databases?.length !== 1 ||
    db?.binding !== "DB" ||
    db.database_name !== "stackuversity" ||
    db.migrations_dir !== "drizzle" ||
    (db.database_id && db.database_id !== pin)
  )
    throw Error("Unexpected D1 binding");
  if (
    config.main !== "worker/index.ts" ||
    config.assets?.directory !== "./dist" ||
    config.assets.binding !== "ASSETS"
  )
    throw Error("Unexpected Worker bundle");
  return {
    name: config.name,
    main: config.main,
    compatibility_date: config.compatibility_date,
    assets: config.assets,
    d1_databases: [{ ...db, database_id: pin }],
    keep_vars: true,
    workers_dev: false,
    preview_urls: false,
  };
}
export function uploadedVersion(log) {
  const ids = [
    ...stripVTControlCharacters(log).matchAll(
      /Worker Version ID:\s*([a-f0-9-]+)/gi,
    ),
  ];
  if (ids.length !== 1 || !isUUID(ids[0][1]))
    throw Error("Missing or ambiguous Worker version ID");
  return ids[0][1];
}
