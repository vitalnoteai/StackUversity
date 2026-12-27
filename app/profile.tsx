import { useEffect, useState, useRef, type FormEvent } from "react";
import {
  ShieldCheck,
  LockKeyhole,
  MonitorSmartphone,
  UserRound,
  X,
  LogOut,
  Search,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Smartphone,
} from "lucide-react";
import { type User, api, dateText, installNote } from "./client";
import { saving } from "./updates";
type Props = {
  u: User;
  github: boolean;
  initial: "profile" | "admin";
  change: (u?: User) => void;
  close: () => void;
};
type Member = {
  id: number;
  name: string;
  email: string;
  verified: number;
  role: string;
  last_login: number;
  suspended: number;
  passed: number;
};
type Admin = {
  registration: boolean;
  stats: { total: number; paused: number; pending: number };
  users: Member[];
  more: boolean;
  events: { actor: number; at: number; event: string; target: number | null }[];
};
type Dialog = {
  url: string;
  title: string;
  note: string;
  data?: Record<string, unknown>;
  sensitive?: boolean;
};
const currentPassword = (
  <label>
    Current password
    <input
      type="password"
      name="password"
      autoComplete="current-password"
      required
    />
  </label>
);
export function AccountPanel({ u, initial, github, change, close }: Props) {
  const [tab, tabTo] = useState<"profile" | "admin" | "access">(initial),
    [busy, wait] = useState(false),
    [error, warn] = useState(""),
    [info, say] = useState("");
  const [edit, set] = useState<Dialog | null>(null),
    [sessions, sessionList] = useState<
      { created: number; current: boolean; method: string; expires: number }[]
    >([]),
    [admin, show] = useState<Admin>(),
    [q, filter] = useState(""),
    [start, offset] = useState(0),
    [serial, reload] = useState(0);
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = box.current!;
    d.showModal();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      d.close();
      document.body.style.overflow = prev;
    };
  }, []);
  useEffect(() => {
    let closed = false;
    if (tab === "admin" && u.owner) {
      show(undefined);
      api("admin/list?q=" + encodeURIComponent(q) + "&start=" + start)
        .then((result) => {
          if (!closed) show(result);
        })
        .catch((e) => warn(e.message));
    }
    if (tab === "access")
      api("account/sessions")
        .then((d) => {
          if (!closed) sessionList(d.sessions);
        })
        .catch((e) => warn(e.message));
    return () => {
      closed = true;
    };
  }, [tab, q, start, serial]);
  const clear = () => {
    warn("");
    say("");
  };
  const choose = (action: Dialog | null) => {
    clear();
    set(action);
    box.current?.scrollTo(0, 0);
  };
  function next(t: typeof tab) {
    choose(null);
    tabTo(t);
  }
  async function run(url: string, data: Record<string, unknown> = {}) {
    wait(true);
    clear();
    try {
      if (
        saving.pending &&
        [
          "account/logout",
          "account/logout-all",
          "account/password",
          "github/link",
        ].includes(url)
      )
        throw Error(
          "Your progress is still syncing. Check your connection and try again.",
        );
      const result = await api(url, data);
      if (result.url) {
        location.assign(result.url);
        return;
      }
      if (result.user) change(result.user);
      if (url.startsWith("admin/")) {
        reload((x) => x + 1);
        say("Owner settings updated.");
      } else if (result.user) say("Your account has been updated.");
      else if (result.sent)
        say(
          "Verify the new address from your inbox. Then sign in with it to complete the change.",
        );
      else {
        if (url === "account/delete" || !saving.pending)
          try {
            localStorage.removeItem("peak-v1-" + u.uid);
          } catch {}
        change();
        return;
      }
      set(null);
    } catch (e) {
      warn((e as Error).message);
    } finally {
      wait(false);
    }
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (data.next && data.next !== data.repeat)
      return warn("The new passphrases do not match.");
    delete data.repeat;
    run(edit?.url || "account/profile", { ...edit?.data, ...data });
  }
  const studentAction = (m: Member, op: string, title: string) =>
    choose({
      url: "admin/" + op,
      title,
      note:
        "Account #" +
        m.id +
        " · " +
        m.email +
        ". This ends any active sessions for this student.",
      data: { id: m.id },
    });
  return (
    <dialog
      ref={box}
      className="accountBox"
      aria-label="Account settings"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) edit ? choose(null) : close();
      }}
    >
      <header>
        <div>
          <div className="smallLabel">
            <ShieldCheck size={16} /> {u.owner ? "Owner" : "Student"} · Account
            #{u.id}
          </div>
          <h2>
            {edit
              ? edit.title
              : tab === "admin"
                ? "Owner dashboard"
                : tab === "access"
                  ? "Sign-in & security"
                  : "My account"}
          </h2>
        </div>
        <button aria-label="Close settings" onClick={close} disabled={busy}>
          <X />
        </button>
      </header>
      {!edit && (
        <div className="accountTabs">
          {(
            [
              ["profile", "Profile", UserRound],
              ["access", "Security", LockKeyhole],
              ["admin", "Owner", ShieldCheck],
            ] as const
          )
            .filter(([key]) => u.owner || key !== "admin")
            .map(([key, label, Icon]) => (
              <button
                key={key}
                aria-pressed={tab === key}
                onClick={() => next(key)}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
        </div>
      )}
      {info && <p role="status">{info}</p>}
      {edit ? (
        <form key={edit.url} onSubmit={submit}>
          <p>{edit.note}</p>
          {edit.url === "account/email" && (
            <label>
              New email
              <input name="email" type="email" required autoComplete="email" />
            </label>
          )}
          {currentPassword}
          {edit.url === "account/password" && (
            <>
              <label>
                New passphrase
                <input
                  name="next"
                  type="password"
                  minLength={15}
                  maxLength={256}
                  required
                  autoComplete="new-password"
                />
              </label>
              <label>
                Repeat passphrase
                <input
                  name="repeat"
                  type="password"
                  minLength={15}
                  maxLength={256}
                  required
                  autoComplete="new-password"
                />
              </label>
            </>
          )}
          {edit.url === "account/delete" && (
            <label>
              Type DELETE to confirm
              <input name="confirm" required autoComplete="off" />
            </label>
          )}
          {error && <p role="alert">{error}</p>}
          <div className="accessButtons">
            <button
              className="secondary"
              type="button"
              onClick={() => choose(null)}
              disabled={busy}
            >
              Cancel
            </button>
            <button
              className={edit.sensitive ? "danger" : "action"}
              disabled={busy}
            >
              {busy ? "Please wait…" : edit.title}
            </button>
          </div>
        </form>
      ) : (
        <>
          {error && <p role="alert">{error}</p>}
          {tab === "profile" && (
            <>
              <div className="infoBlock">
                <strong>{u.email}</strong>
                <small>
                  <BadgeCheck size={16} /> Verified on {dateText(u.verified)}
                </small>
              </div>
              <form onSubmit={submit}>
                <label>
                  Display name
                  <input
                    name="name"
                    autoComplete="name"
                    defaultValue={u.name}
                    required
                    maxLength={60}
                  />
                </label>
                <button disabled={busy} className="action">
                  Save changes
                </button>
              </form>
              <div className="infoBlock">
                <h3>
                  <Smartphone size={18} /> Home Screen app
                </h3>
                <p>{installNote}</p>
                <small>
                  Updates are checked automatically. An internet connection is
                  required.
                </small>
              </div>
              <button
                disabled={busy}
                className="secondary"
                onClick={() => run("account/logout")}
              >
                <LogOut size={18} />
                Sign out
              </button>
            </>
          )}
          {tab === "access" && (
            <>
              <h3>Account access</h3>
              <div className="accessList">
                <button
                  className="secondary"
                  onClick={() =>
                    choose({
                      url: "account/password",
                      title: "Change password",
                      note: "Use at least 15 characters. All sessions will end, including this one.",
                    })
                  }
                >
                  Change password
                </button>
                {!u.owner && (
                  <button
                    className="secondary"
                    onClick={() =>
                      choose({
                        url: "account/email",
                        title: "Change email",
                        note: "Verify the new inbox to keep your progress on the same account.",
                      })
                    }
                  >
                    Change email
                  </button>
                )}
                {github && (
                  <button
                    className="secondary"
                    onClick={() =>
                      choose(
                        u.github
                          ? {
                              url: "account/unlink",
                              title: "Disconnect GitHub",
                              note:
                                "End GitHub sessions for @" + u.github + ".",
                            }
                          : {
                              url: "github/link",
                              title: "Connect GitHub",
                              note: "Link your GitHub identity as a second way to sign in.",
                            },
                      )
                    }
                  >
                    {u.github ? "Disconnect @" + u.github : "Connect GitHub"}
                  </button>
                )}
              </div>
              <h3>
                <MonitorSmartphone size={19} /> Active sessions
              </h3>
              {sessions.map((s, i) => (
                <div key={i} className="sessionRow">
                  <strong>
                    {s.current ? "This device" : "Other session"} · {s.method}
                  </strong>
                  <small>
                    Started {dateText(s.created)} · Expires{" "}
                    {dateText(s.expires)}
                  </small>
                </div>
              ))}
              <button
                className="secondary"
                disabled={busy}
                onClick={() => run("account/logout-all")}
              >
                Sign out everywhere
              </button>
              {!u.owner && (
                <button
                  className="textAction destructive"
                  onClick={() =>
                    choose({
                      url: "account/delete",
                      title: "Delete my account",
                      note: "Your login, saved work, progress and projects will be deleted permanently. Export your progress first.",
                      sensitive: true,
                    })
                  }
                >
                  Delete my account
                </button>
              )}
            </>
          )}
          {tab === "admin" &&
            u.owner &&
            (!admin ? (
              !error && <p role="status">Loading accounts…</p>
            ) : (
              <>
                <div className="infoBlock">
                  <div className="smallLabel">
                    <ShieldCheck size={15} />
                    Enrollment
                  </div>
                  <h3>
                    Registration is {admin.registration ? "open" : "closed"}
                  </h3>
                  <p>
                    {admin.registration
                      ? "Anyone can request a verified student account."
                      : "New students cannot register. Existing verified users can sign in."}
                  </p>
                  <button
                    className="secondary"
                    onClick={() =>
                      choose({
                        url: "admin/registration",
                        title: admin.registration
                          ? "Close registration"
                          : "Open registration",
                        note: admin.registration
                          ? "New requests and pending invitations will stop immediately. Existing accounts keep their access."
                          : "Anyone will be able to join after verifying their email. Confirm your password to launch public registration.",
                        data: { open: !admin.registration },
                        sensitive: !admin.registration,
                      })
                    }
                  >
                    {admin.registration
                      ? "Close registration"
                      : "Open registration"}
                  </button>
                </div>
                <div className="adminGrid">
                  {[
                    [admin.stats.total, "Verified"],
                    [admin.stats.pending, "Pending"],
                    [admin.stats.paused, "Suspended"],
                  ].map(([n, k]) => (
                    <div key={k}>
                      <strong>{n}</strong>
                      <small>{k}</small>
                    </div>
                  ))}
                </div>
                <h3>Accounts</h3>
                <form
                  role="search"
                  className="memberSearch"
                  onSubmit={(e) => {
                    e.preventDefault();
                    filter(
                      String(new FormData(e.currentTarget).get("q") || ""),
                    );
                    offset(0);
                    reload((v) => v + 1);
                  }}
                >
                  <input
                    name="q"
                    defaultValue={q}
                    placeholder="Find a name or email"
                    aria-label="Find a name or email"
                  />
                  <button aria-label="Find accounts" className="secondary">
                    <Search size={19} />
                  </button>
                </form>
                {admin.users.map((m) => (
                  <article className="member" key={m.id}>
                    <strong>
                      #{m.id} · {m.name}
                    </strong>
                    <small>{m.email}</small>
                    <small>
                      {m.role === "owner"
                        ? "Permanent owner"
                        : m.suspended
                          ? "Suspended"
                          : "Verified student"}{" "}
                      · {m.passed} saved checkpoints
                    </small>
                    <small>
                      Joined {dateText(m.verified)} · Last sign-in{" "}
                      {dateText(m.last_login)}
                    </small>
                    {m.id !== 1 && (
                      <div className="accessButtons">
                        <button
                          className="secondary"
                          onClick={() =>
                            studentAction(
                              m,
                              m.suspended ? "resume" : "suspend",
                              m.suspended ? "Restore access" : "Suspend access",
                            )
                          }
                        >
                          {m.suspended ? "Restore access" : "Suspend access"}
                        </button>
                        <button
                          className="secondary"
                          onClick={() =>
                            studentAction(m, "revoke", "Revoke sessions")
                          }
                        >
                          Revoke sessions
                        </button>
                      </div>
                    )}
                  </article>
                ))}
                {!admin.users.length && <p>No matching accounts.</p>}
                {(!!start || admin.more) && (
                  <div className="accessButtons">
                    <button
                      className="secondary"
                      disabled={!start}
                      onClick={() => offset(start - 25)}
                    >
                      <ArrowLeft size={16} />
                      Previous
                    </button>
                    <button
                      disabled={!admin.more}
                      className="secondary"
                      onClick={() => offset(start + 25)}
                    >
                      Next
                      <ArrowRight size={16} />
                    </button>
                  </div>
                )}
                <details className="infoBlock">
                  <summary>Recent account activity</summary>
                  {admin.events.map((e, i) => (
                    <div className="sessionRow" key={i}>
                      <strong>
                        {e.event.replaceAll(".", " ")} · #{e.actor}
                        {e.target ? " → #" + e.target : ""}
                      </strong>
                      <small>{dateText(e.at)}</small>
                    </div>
                  ))}
                </details>
              </>
            ))}
        </>
      )}
    </dialog>
  );
}
