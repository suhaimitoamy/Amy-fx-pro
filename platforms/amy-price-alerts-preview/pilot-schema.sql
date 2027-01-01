-- Additive, one-slot private pilot. Never populate invitations or tokens in source.
CREATE TABLE IF NOT EXISTS fcm_pilot (
  slot INTEGER PRIMARY KEY CHECK(slot = 1),
  invite_hash TEXT,
  invite_expires_at INTEGER NOT NULL DEFAULT 0,
  install_id TEXT UNIQUE,
  auth_hash TEXT,
  token_box TEXT,
  revision INTEGER NOT NULL DEFAULT 0 CHECK(revision >= 0),
  snapshot TEXT NOT NULL DEFAULT '[]',
  test_state TEXT NOT NULL DEFAULT 'READY' CHECK(test_state IN ('READY','CLAIMED','SENT','FAILED','UNKNOWN')),
  event_id TEXT,
  updated_at INTEGER NOT NULL DEFAULT 0
);
