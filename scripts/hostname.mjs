import { Resolver } from "node:dns/promises";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";
import { verify } from "./smoke.mjs";

export const hostname = "stackuversity.vitalnote-ai.com";
export const target = "https://" + hostname;
const zone = "vitalnote-ai.com";
const sha = /^[0-9a-f]{40}$/;
export function checkRoute(config) {
  if (
    config.name !== "stackuversity" ||
    config.routes?.length !== 1 ||
    config.routes[0].pattern !== hostname ||
    config.routes[0].custom_domain !== true ||
    config.workers_dev !== false ||
    config.preview_urls !== false
  )
    throw Error("Unexpected production target. Check wrangler.json.");
}
export async function dnsStatus(
  dns = new Resolver({ timeout: 4000, tries: 2 }),
) {
  const query = async (name, type) => {
    try {
      return await dns.resolve(name, type);
    } catch (error) {
      if (error.code === "ENODATA") return [];
      if (error.code === "ENOTFOUND") return null;
      throw Error("DNS " + type + " lookup failed (" + error.code + ")");
    }
  };
  const [ns, ipv4, ipv6] = await Promise.all([
    query(zone, "NS"),
    query(hostname, "A"),
    query(hostname, "AAAA"),
  ]);
  const delegation = ns?.some((r) => r.endsWith(".ns.cloudflare.com"))
    ? "Cloudflare"
    : ns?.length
      ? "other"
      : "unresolved";
  const address =
    ipv4?.length || ipv6?.length
      ? "published"
      : ipv4 === null && ipv6 === null
        ? "NXDOMAIN"
        : "no address";
  return { delegation, address };
}

export async function nativeBuild(
  repository,
  revision,
  token,
  request = fetch,
) {
  if (!token || !/^[\w.-]+\/[\w.-]+$/.test(repository) || !sha.test(revision))
    return "unknown";
  try {
    const res = await request(
      "https://api.github.com/repos/" +
        repository +
        "/commits/" +
        revision +
        "/check-runs?per_page=100",
      {
        headers: {
          authorization: "Bearer " + token,
          accept: "application/vnd.github+json",
        },
        redirect: "error",
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!res.ok) return "unknown";
    const checks = (await res.json()).check_runs.filter(
      (c) =>
        /cloudflare/i.test(c.app?.slug || "") ||
        /cloudflare pages|workers builds/i.test(c.name),
    );
    if (!checks.length) return "none reported";
    if (checks.some((c) => c.status !== "completed")) return "running";
    return checks.every((c) => c.conclusion === "success")
      ? "passed"
      : "incomplete or failed";
  } catch {
    return "unknown";
  }
}

export async function inspectRelease(revision, request = fetch) {
  if (!sha.test(revision)) throw Error("Expected a full production commit.");
  const res = await request(target + "/version.json", {
    redirect: "manual",
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (res.status !== 200) throw Error("Release endpoint HTTP " + res.status);
  const version = await res.json().catch(() => null);
  if (!version || !/^[0-9a-f]{18}$/.test(version.id))
    throw Error("The hostname did not serve a StackUversity release.");
  if (version.commit !== revision)
    throw Error("The domain serves a different commit.");
  return version.id;
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  checkRoute(JSON.parse(readFileSync("wrangler.json", "utf8")));
  const { GITHUB_REPOSITORY, GITHUB_SHA, GH_TOKEN, GITHUB_OUTPUT } =
    process.env;
  if (process.argv.includes("--provider")) {
    const result = await nativeBuild(GITHUB_REPOSITORY, GITHUB_SHA, GH_TOKEN);
    console.log("Cloudflare check on this commit:", result);
    if (GITHUB_OUTPUT) {
      const { appendFileSync } = await import("node:fs");
      appendFileSync(GITHUB_OUTPUT, "native=" + result + "\n");
    }
  } else {
    const max = process.env.NATIVE_BUILD === "running" ? 36 : 4;
    for (let n = 1; n <= max; n++) {
      try {
        const { delegation, address } = await dnsStatus();
        if (n === 1 || n === max)
          console.log(
            "Production DNS for " + hostname + ":",
            delegation,
            address,
          );
        if (address !== "published") throw Error("Production DNS: " + address);
        const id = await inspectRelease(GITHUB_SHA);
        await verify(target, id);
        console.log(
          "Verified production HTTPS, commit",
          GITHUB_SHA,
          "and release",
          id,
        );
        break;
      } catch (error) {
        if (n === max) {
          const reason = error.cause?.code || error.message;
          console.error("Production verification failed:", reason);
          process.exitCode = 1;
        } else await sleep(10000);
      }
    }
  }
}
