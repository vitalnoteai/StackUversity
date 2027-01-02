import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/plus-jakarta-sans/index.css";
import "./globals.css";
import "./academy.css";
import "./access.css";
import "./arcade.css";
import { useEffect, useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  ArrowLeft,
  LockKeyhole,
  MailCheck,
  ChevronRight,
  UserRound,
  ShieldCheck,
  Smartphone,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  api,
  identify,
  installNote,
  type Session,
  type User,
  accountID,
} from "./client";
import { AccountPanel } from "./profile";
import { updates } from "./updates";
type Mode = "login" | "recover" | "register" | "activate" | "sent";
const messages = {
  login: "Welcome back",
  recover: "Reset your password",
  activate: "Activate your campus",
  register: "Create your account",
  sent: "Check your email",
};
const initialGithub = new URLSearchParams(location.search).get("github");
if (initialGithub) history.replaceState(null, "", "/");
function Mark() {
  return (
    <div className="wordmark">
      <img width={36} height={38} src="/favicon.svg" alt="" />
      <span>
        Stack<b>U</b>versity
      </span>
    </div>
  );
}
function Gate({ s, refresh }: { s: Session; refresh: (u?: User) => void }) {
  const [mode, set] = useState<Mode>("login"),
    [message, say] = useState(""),
    [error, warn] = useState(
      initialGithub === "failed"
        ? "GitHub sign-in failed. Connect GitHub from your account first."
        : "",
    ),
    [busy, wait] = useState(false),
    [visible, show] = useState(false),
    [email, edit] = useState("");
  const change = (m: Mode) => {
    set(m);
    warn("");
    show(false);
  };
  const enrolling = mode === "register" || mode === "activate";
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    wait(true);
    warn("");
    try {
      const result = await api("auth/" + mode, data);
      if (result.user) {
        refresh(result.user);
        return;
      }
      say(
        result.verify
          ? "Follow the verification link, then sign in again."
          : mode === "recover"
            ? "If that address is eligible, you’ll receive a password reset link. Choose a new passphrase and return here to sign in."
            : "If your address is eligible, use the password reset link to choose your first passphrase. Use at least 15 characters. Return here to sign in and finish verification within 24 hours.",
      );
      change("sent");
    } catch (err) {
      warn((err as Error).message);
    } finally {
      wait(false);
    }
  }
  return (
    <div className="portal">
      <header>
        <Mark />
        <span>
          <ShieldCheck size={16} />
          {s.registration ? "Enrollment open" : "Private access"}
        </span>
      </header>
      <main>
        <div className="campusArt" aria-hidden="true">
          <img src="/island.webp" alt="" />
        </div>
        <section className="authForm" aria-labelledby="gate-title">
          <div className="smallLabel">
            {mode === "sent" ? (
              <MailCheck size={18} />
            ) : (
              <LockKeyhole size={15} />
            )}{" "}
            {mode === "login"
              ? "Campus sign-in"
              : mode === "activate"
                ? "Owner verification"
                : "Account access"}
          </div>
          <h1 id="gate-title">{messages[mode]}</h1>
          {mode === "sent" ? (
            <p role="status">{message}</p>
          ) : (
            <>
              <p>
                {mode === "login"
                  ? "Sign in to your StackUversity account."
                  : mode === "activate"
                    ? "Use the reserved owner email. Only the verified recipient can claim the first account."
                    : mode === "recover"
                      ? "Enter your account email to receive a reset link."
                      : "We’ll send a secure link so you can set your password and verify your email."}
              </p>
              <form key={mode} onSubmit={submit}>
                {enrolling && (
                  <label>
                    Display name
                    <input
                      name="name"
                      maxLength={60}
                      autoComplete="name"
                      required
                    />
                  </label>
                )}
                <label>
                  Email address
                  <input
                    name="email"
                    autoComplete={mode === "login" ? "username" : "email"}
                    type="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="you@example.com"
                    required
                    value={email}
                    onChange={(e) => edit(e.target.value)}
                  />
                </label>
                {mode === "login" && (
                  <label>
                    Password
                    <div className="passwordField">
                      <input
                        name="password"
                        type={visible ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        required
                      />
                      <button
                        aria-label={visible ? "Hide password" : "Show password"}
                        type="button"
                        onClick={() => show(!visible)}
                      >
                        {visible ? <EyeOff size={19} /> : <Eye size={19} />}
                      </button>
                    </div>
                  </label>
                )}
                {mode === "login" && (
                  <button
                    className="textAction forgot"
                    type="button"
                    disabled={busy}
                    onClick={() => change("recover")}
                  >
                    Forgot password?
                  </button>
                )}
                {error && <p role="alert">{error}</p>}
                <button disabled={busy} className="action">
                  {busy
                    ? "Please wait…"
                    : mode === "login"
                      ? "Sign in"
                      : enrolling
                        ? "Send setup link"
                        : "Send reset link"}
                  <ArrowRight size={18} />
                </button>
              </form>
            </>
          )}
          {mode === "login" ? (
            <div className="gateActions">
              {s.github && (
                <button
                  className="secondary"
                  onClick={async () => {
                    try {
                      location.assign((await api("github/start", {})).url);
                    } catch (e) {
                      warn((e as Error).message);
                    }
                  }}
                >
                  Sign in with GitHub
                </button>
              )}
              {s.registration ? (
                <button
                  className="textAction"
                  onClick={() => change("register")}
                >
                  Create an account <ChevronRight size={16} />
                </button>
              ) : s.activation ? (
                <button
                  className="textAction"
                  onClick={() => change("activate")}
                >
                  Set up the owner account <ChevronRight size={16} />
                </button>
              ) : (
                <small>Registration is currently closed.</small>
              )}
            </div>
          ) : (
            <button
              className="textAction return"
              onClick={() => change("login")}
              disabled={busy}
            >
              <ArrowLeft size={16} />
              Back to sign in
            </button>
          )}
        </section>
      </main>
      <footer>
        <div>StackUversity</div>
        <details>
          <summary>
            <Smartphone size={16} />
            Install on iPhone
          </summary>
          <p>{installNote}</p>
        </details>
      </footer>
    </div>
  );
}
function Screen({ failure }: { failure?: string }) {
  return (
    <div className="splash">
      <Mark />
      <p role="status">{failure || "Opening campus…"}</p>
      {failure && (
        <button className="secondary" onClick={() => location.reload()}>
          Try again
        </button>
      )}
    </div>
  );
}
function StudyStatus() {
  useEffect(() => {
    const box = document.getElementById("study-sync");
    const script = document.createElement("script"),
      style = document.createElement("link");
    style.rel = "stylesheet";
    style.href = "/learn-30/sync.css";
    script.src = "/learn-30/sync.js";
    script.onerror = () => {
      if (box) box.textContent = "Open My research to check sync.";
    };
    document.head.appendChild(style);
    document.head.appendChild(script);
    return () => {
      box?.dispatchEvent(new Event("study-stop"));
      script.remove();
      style.remove();
    };
  }, []);
  return (
    <aside id="study-sync" aria-live="polite" aria-label="Research sync" />
  );
}
function Campus() {
  const [session, update] = useState<Session>(),
    [failure, warn] = useState(""),
    [panel, open] = useState<"profile" | "admin" | null>(null),
    [notice, notify] = useState(false);
  const refresh = (u?: User) => {
    identify(u?.uid || "");
    update((s) => s && { ...s, user: u || null, activation: false });
    open(null);
    if (!u) load();
  };
  async function load() {
    try {
      const s: Session = await api("session");
      if (!s.configured) {
        warn("Account setup is still in progress. Registration is closed.");
        return;
      }
      identify(s.user?.uid || "");
      update(s);
      warn("");
    } catch {
      warn("Unable to reach the campus. Check your connection.");
    }
  }
  useEffect(() => {
    load();
    const invalid = () => {
      if (accountID) {
        identify("");
        update(undefined);
        open(null);
        load();
      }
    };
    const onReturn = async () => {
      if (document.hidden) return;
      try {
        const data: Session = await api("session");
        if (data.user?.uid !== accountID && accountID) invalid();
        else if (!accountID && data.user) refresh(data.user);
        else if (!accountID) update(data);
      } catch {}
    };
    const stop = updates(() => notify(true));
    window.addEventListener("campus-expired", invalid);
    document.addEventListener("visibilitychange", onReturn);
    window.addEventListener("pageshow", onReturn);
    return () => {
      stop();
      window.removeEventListener("campus-expired", invalid);
      window.removeEventListener("pageshow", onReturn);
      document.removeEventListener("visibilitychange", onReturn);
    };
  }, []);
  useEffect(() => {
    if (
      session?.user?.owner &&
      new URLSearchParams(location.search).get("practice") === "1"
    )
      location.replace(new URLSearchParams(location.search).get("day") === "2"
        ? "/learn-30/index.html?day=2" : "/learn-30/index.html");
  }, [session?.user?.uid]);
  if (failure || !session) return <Screen failure={failure} />;
  const u = session.user;
  return (
    <>
      {notice && (
        <div role="status" className="updateNotice">
          An update is ready. Finish editing before reloading.
          <button
            onClick={() => window.dispatchEvent(new Event("stack-refresh"))}
          >
            Update now
          </button>
        </div>
      )}
      {u ? (
        <>
          <header className="mast">
            <div className="wrap topbar">
              <Mark />
              <button
                className="portrait"
                aria-label="Account settings"
                onClick={() => open("profile")}
              >
                <img src="/favicon.svg" width="29" height="29" alt="" />
              </button>
            </div>
          </header>
          <main className="wrap campus">
            <section className="campus-hero">
              <div className="herocopy">
                <div className="smallLabel">
                  <ShieldCheck size={16} />
                  {u.owner ? "Owner" : "Student"} · Account #{u.id}
                </div>
                <h1>Welcome, {u.name.split(" ")[0]}</h1>
                {u.owner && (
                  <div className="cta">
                    <button
                      className="primary"
                      onClick={() => location.assign("/learn-30/index.html")}
                    >
                      Continue Python →
                    </button>
                    <a href="/learn-30/research/mine.html">My research</a>
                  </div>
                )}
                {u.owner && <StudyStatus />}
                <div className="cta">
                  <button className="primary" onClick={() => open("profile")}>
                    <UserRound size={18} /> Manage account
                  </button>
                  {u.owner && (
                    <button className="secondary" onClick={() => open("admin")}>
                      <ShieldCheck size={18} /> Owner dashboard
                    </button>
                  )}
                </div>
              </div>
            </section>
          </main>
          {panel && (
            <AccountPanel
              initial={panel}
              github={session.github}
              u={u}
              close={() => open(null)}
              change={(v) => (v ? update({ ...session, user: v }) : refresh())}
            />
          )}
        </>
      ) : (
        <Gate s={session} refresh={refresh} />
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<Campus />);
