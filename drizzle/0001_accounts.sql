-- The owner is the only identity that can occupy slot one.
CREATE TABLE settings (
 id INTEGER PRIMARY KEY CHECK(id=1),
 enrollment INTEGER NOT NULL DEFAULT 0 CHECK(enrollment IN(0,1)),
 generation INTEGER NOT NULL DEFAULT 0
);
INSERT INTO settings(id) VALUES(1);
CREATE TABLE accounts (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 uid TEXT NOT NULL UNIQUE,
 email TEXT COLLATE NOCASE UNIQUE NOT NULL,
 name TEXT NOT NULL,
 role TEXT NOT NULL CHECK(role IN('owner','student')),
 created INTEGER NOT NULL, verified INTEGER NOT NULL, last_login INTEGER NOT NULL,
 suspended INTEGER NOT NULL DEFAULT 0 CHECK(suspended IN(0,1)),
 github TEXT UNIQUE, github_name TEXT, pending_email TEXT COLLATE NOCASE,
 CHECK ((id=1 AND role='owner' AND suspended=0) OR (id>1 AND role='student'))
);
CREATE TRIGGER owner_lock BEFORE UPDATE OF id,uid,email,role,suspended ON accounts WHEN OLD.id=1
BEGIN SELECT RAISE(ABORT, 'Reserved owner'); END;
CREATE TRIGGER keep_owner BEFORE DELETE ON accounts WHEN OLD.id=1
BEGIN SELECT RAISE(ABORT, 'Reserved owner'); END;
CREATE TRIGGER no_role_changes BEFORE UPDATE OF role,id,uid ON accounts
BEGIN SELECT RAISE(ABORT,'Identity is immutable'); END;
CREATE TRIGGER registry_gate BEFORE INSERT ON accounts WHEN NEW.role='student' AND
 (NOT EXISTS(SELECT 1 FROM accounts WHERE id=1 AND role='owner') OR (SELECT enrollment FROM settings WHERE id=1)<>1)
BEGIN SELECT RAISE(ABORT, 'Registration closed'); END;
CREATE TRIGGER launch_gate BEFORE UPDATE OF enrollment ON settings WHEN NEW.enrollment=1 AND
 NOT EXISTS(SELECT 1 FROM accounts WHERE id=1 AND role='owner')
BEGIN SELECT RAISE(ABORT,'Owner activation required'); END;
CREATE TABLE invitations (
 email TEXT COLLATE NOCASE PRIMARY KEY, name TEXT NOT NULL, generation INTEGER NOT NULL, until INTEGER NOT NULL
);
CREATE TABLE sessions (
 digest TEXT PRIMARY KEY, account INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
 created INTEGER NOT NULL, expires INTEGER NOT NULL, checked INTEGER NOT NULL, proof TEXT NOT NULL, method TEXT NOT NULL
);
CREATE INDEX by_user ON sessions(account);
CREATE INDEX by_expiry ON sessions(expires);
CREATE TABLE limits (bucket TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL);
CREATE INDEX by_time ON limits(until);
CREATE TABLE audit (
 id INTEGER PRIMARY KEY, actor INTEGER, event TEXT NOT NULL, target INTEGER, at INTEGER NOT NULL
);
CREATE TABLE oauth (
 state TEXT PRIMARY KEY, account INTEGER REFERENCES accounts(id) ON DELETE CASCADE, expires INTEGER NOT NULL
);
