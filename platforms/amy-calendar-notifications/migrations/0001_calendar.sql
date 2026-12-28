-- Separate notification-only DB. No account, journal, quote, or position data.
CREATE TABLE IF NOT EXISTS invites (
  invite_hash TEXT PRIMARY KEY, installation TEXT NOT NULL, platform TEXT NOT NULL CHECK(platform IN ('android','web')),
  target_hash TEXT NOT NULL, expires_at INTEGER NOT NULL, used INTEGER NOT NULL DEFAULT 0 CHECK(used IN (0,1))
);
CREATE INDEX IF NOT EXISTS invites_expiry ON invites(expires_at);
CREATE TABLE IF NOT EXISTS installations (
  id TEXT PRIMARY KEY, owner_hash TEXT NOT NULL, platform TEXT NOT NULL CHECK(platform IN ('android','web')),
  target_hash TEXT NOT NULL UNIQUE, target TEXT NOT NULL, p256dh TEXT, auth TEXT,
  expires_at INTEGER, consent INTEGER NOT NULL CHECK(consent IN (0,1)), consent_until INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS installation_expiry ON installations(consent,consent_until);
CREATE TABLE IF NOT EXISTS calendar_events (
  id TEXT PRIMARY KEY, revision INTEGER NOT NULL, title TEXT NOT NULL, currency TEXT NOT NULL CHECK(currency='USD'),
  at INTEGER NOT NULL, state TEXT NOT NULL CHECK(state IN ('scheduled','cancelled')), source TEXT NOT NULL,
  verified_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS event_at ON calendar_events(at,state);
CREATE TABLE IF NOT EXISTS jobs (
  id TEXT PRIMARY KEY, installation TEXT NOT NULL REFERENCES installations(id), event_id TEXT NOT NULL REFERENCES calendar_events(id),
  revision INTEGER NOT NULL, lead INTEGER NOT NULL CHECK(lead IN (5,15)), due_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL, state TEXT NOT NULL CHECK(state IN ('pending','claimed','sent','failed','cancelled','expired')),
  changed_at INTEGER NOT NULL, UNIQUE(installation,event_id,lead)
);
CREATE INDEX IF NOT EXISTS due_jobs ON jobs(state,due_at,expires_at);
CREATE INDEX IF NOT EXISTS owner_jobs ON jobs(installation,state);
CREATE INDEX IF NOT EXISTS jobs_retention ON jobs(changed_at,state);

CREATE INDEX IF NOT EXISTS event_jobs ON jobs(event_id,state);
CREATE INDEX IF NOT EXISTS inactive_installations ON installations(consent,updated_at);
