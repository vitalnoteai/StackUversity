// Only Workers talks to the managed identity service. Passwords are never stored in D1.
export type Env = {
  DB: D1Database;
  ASSETS: Fetcher;
  OWNER_EMAIL: string;
  FIREBASE_WEB_KEY: string;
  GH_CLIENT_ID?: string;
  GH_CLIENT_SECRET?: string;
};
export class Failure extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
export const reject = (status: number, msg: string): never => {
  throw new Failure(status, msg);
};
export const expired = () => reject(401, "Sign in again to continue.");
export const unavailable = () =>
  reject(
    503,
    "The account service is temporarily unavailable. Try again shortly.",
  );
export const normalize = (s: string) => s.trim().toLowerCase();
export const secret = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
export const bytes = (s: string) => new TextEncoder().encode(s);
export async function hash(s: string) {
  return Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes(s))),
    (b) => b.toString(16).padStart(2, "0"),
  ).join("");
}
export const ownerEmail = (env: Env) => normalize(env.OWNER_EMAIL || "");
export const validMail = (s: string) =>
  s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
export const validName = (n: string) =>
  n.trim().length > 0 && n.trim().length <= 60 && !/[\x00-\x1f\x7f<>]/.test(n);
export function checkPassword(s: string) {
  if (Array.from(s).length < 15 || s.length > 256 || !s.trim())
    reject(400, "Choose a passphrase of 15 to 256 characters.");
}
type Identity = {
  localId: string;
  email: string;
  emailVerified?: boolean;
  disabled?: boolean;
  validSince?: string;
};
type Result = {
  idToken: string;
  refreshToken: string;
  id_token: string;
  refresh_token: string;
  users: Identity[];
  localId: string;
  email: string;
  error?: { message: string };
};
export async function provider(
  env: Env,
  method: string,
  params: Record<string, string | boolean>,
  ignore: string[] = [],
) {
  if (!env.FIREBASE_WEB_KEY) return unavailable();
  const refresh = method === "refresh";
  const url = refresh
    ? "https://securetoken.googleapis.com/v1/token"
    : "https://identitytoolkit.googleapis.com/v1/accounts:" + method;
  const r = await fetch(
    url + "?key=" + encodeURIComponent(env.FIREBASE_WEB_KEY),
    {
      method: "POST",
      redirect: "manual",
      headers: {
        "Content-Type": refresh
          ? "application/x-www-form-urlencoded"
          : "application/json",
      },
      body: refresh
        ? new URLSearchParams(params as Record<string, string>).toString()
        : JSON.stringify(params),
      signal: AbortSignal.timeout(8500),
    },
  );
  const d = await r.json<Result>();
  if (!r.ok) {
    const key = d.error?.message?.split(/[: ]/)[0] || "";
    if (ignore.includes(key)) return d;
    if (r.status === 429 || key === "TOO_MANY_ATTEMPTS_TRY_LATER")
      return reject(429, "Please wait before trying again.");
    if (
      [
        "INVALID_LOGIN_CREDENTIALS",
        "INVALID_PASSWORD",
        "EMAIL_NOT_FOUND",
        "USER_DISABLED",
        "USER_NOT_FOUND",
        "TOKEN_EXPIRED",
        "INVALID_REFRESH_TOKEN",
        "INVALID_GRANT",
        "INVALID_ID_TOKEN",
        "INVALID_CREDENTIAL",
      ].includes(key)
    )
      return reject(
        401,
        "Check your sign-in details or request a password reset.",
      );
    if (["WEAK_PASSWORD", "PASSWORD_DOES_NOT_MEET_REQUIREMENTS"].includes(key))
      return reject(400, "Choose a stronger passphrase.");
    return unavailable();
  }
  return d;
}
export async function inspect(env: Env, idToken: string) {
  const user = (await provider(env, "lookup", { idToken })).users?.[0];
  if (!user?.localId || !user.email || user.disabled) return expired();
  return user;
}
export async function passwordLogin(env: Env, email: string, password: string) {
  const d = await provider(env, "signInWithPassword", {
    email,
    password,
    returnSecureToken: true,
  });
  if (!d.idToken || !d.refreshToken) return unavailable();
  const user = await inspect(env, d.idToken);
  if (normalize(user.email) !== email || d.localId !== user.localId)
    return expired();
  return { user, token: d.idToken, refresh: d.refreshToken };
}
// A reset link lets the recipient choose the first password. An outsider initiating
// registration never knows a candidate password, including for the owner.
export async function invite(env: Env, email: string) {
  await provider(
    env,
    "signUp",
    { email, password: secret() + "!Aa7", returnSecureToken: true },
    ["EMAIL_EXISTS"],
  );
  return recover(env, email);
}
export async function recover(env: Env, email: string) {
  await provider(env, "sendOobCode", { requestType: "PASSWORD_RESET", email }, [
    "EMAIL_NOT_FOUND",
    "USER_DISABLED",
  ]);
}
