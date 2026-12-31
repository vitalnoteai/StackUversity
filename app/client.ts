export type User = {
  id: number;
  uid: string;
  name: string;
  email: string;
  owner: boolean;
  github: string | null;
  created: number;
  verified: number;
};
export type Session = {
  user: User | null;
  registration: boolean;
  activation: boolean;
  configured: boolean;
  github: boolean;
};
export let accountID = "";
export const identify = (uid: string) => {
  accountID = uid;
};
export const expire = () => window.dispatchEvent(new Event("campus-expired"));
export async function accountRequest(
  path: string,
  opts: RequestInit = {},
  account = accountID,
) {
  const headers = new Headers(opts.headers);
  if (account) headers.set("X-Stack-Account", account);
  const r = await fetch(path, {
    ...opts,
    headers,
    cache: "no-store",
    signal: opts.signal || AbortSignal.timeout(20_000),
  });
  if (r.status === 401 && account && account === accountID) expire();
  return r;
}
export async function api(path: string, data?: Record<string, unknown>) {
  const r = await accountRequest(
    "/api/" + path,
    data === undefined
      ? {}
      : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        },
  );
  const body = await r.json<any>();
  if (!r.ok)
    throw new Error(body.error || "Request failed. Check your connection.");
  return body;
}
export const installNote =
  "On iPhone, open this page in Safari, tap Share, choose Add to Home Screen and enable Open as Web App. Sign in from the new icon.";
export const dateText = (n: number) =>
  new Date(n).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
