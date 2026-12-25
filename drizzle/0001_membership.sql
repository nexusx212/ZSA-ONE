CREATE TABLE membership (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 account TEXT NOT NULL UNIQUE,
 email TEXT NOT NULL,
 state TEXT NOT NULL,
 details TEXT NOT NULL,
 fingerprint TEXT NOT NULL,
 revision INTEGER NOT NULL,
 updated INTEGER NOT NULL,
 note TEXT NOT NULL DEFAULT '',
 house INTEGER,
 generation INTEGER,
 reviewed_by TEXT,
 evidence TEXT
);
--> statement-breakpoint
CREATE INDEX membership_state ON membership(state,updated);
--> statement-breakpoint
CREATE INDEX membership_match ON membership(fingerprint);
--> statement-breakpoint
CREATE TABLE association_owner (slot INTEGER PRIMARY KEY, account TEXT NOT NULL UNIQUE);
