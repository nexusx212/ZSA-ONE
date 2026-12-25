CREATE TABLE rooms (code TEXT PRIMARY KEY NOT NULL, created INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE messages (id INTEGER PRIMARY KEY AUTOINCREMENT, country TEXT NOT NULL, sender TEXT NOT NULL, label TEXT NOT NULL, content TEXT NOT NULL, sent INTEGER NOT NULL, nonce TEXT NOT NULL, reply INTEGER, UNIQUE(sender,nonce));
--> statement-breakpoint
CREATE INDEX messages_room ON messages(country,id);
--> statement-breakpoint
CREATE INDEX messages_rate ON messages(sender,sent);
