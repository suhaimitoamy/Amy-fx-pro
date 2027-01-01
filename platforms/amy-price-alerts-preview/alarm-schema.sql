-- Separate, opt-in alarm service. Pilot and legacy tables are untouched.
CREATE TABLE IF NOT EXISTS pa_invites(
 hash TEXT PRIMARY KEY, expires_at INTEGER NOT NULL, consumed_by TEXT
);
CREATE TABLE IF NOT EXISTS pa_installations(
 id TEXT PRIMARY KEY, auth_hash TEXT NOT NULL, token_box TEXT, token_fp TEXT UNIQUE,
 pending_box TEXT, pending_fp TEXT UNIQUE, nonce_hash TEXT, nonce_expires INTEGER NOT NULL DEFAULT 0,
 updated_at INTEGER NOT NULL, last_challenge_at INTEGER NOT NULL DEFAULT 0, verified_at INTEGER NOT NULL DEFAULT 0,
 revision INTEGER NOT NULL DEFAULT 0, snapshot_hash TEXT, sync_stamp TEXT,
 notify_allowed INTEGER NOT NULL DEFAULT 0 CHECK(notify_allowed IN(0,1))
);
CREATE TABLE IF NOT EXISTS pa_alarms(
 install_id TEXT NOT NULL REFERENCES pa_installations(id) ON DELETE CASCADE,
 alert_id TEXT NOT NULL, created_at INTEGER NOT NULL,
 target_price REAL NOT NULL CHECK(target_price>0), direction TEXT NOT NULL CHECK(direction IN ('CROSS_ABOVE','CROSS_BELOW')),
 status TEXT NOT NULL CHECK(status IN ('ACTIVE','TRIGGERED','CANCELLED')),
 client_done INTEGER NOT NULL DEFAULT 0 CHECK(client_done IN(0,1)),
 seen_stamp TEXT NOT NULL, sample_at INTEGER NOT NULL, baseline_pending INTEGER NOT NULL DEFAULT 1,
 last_price REAL, hit_sample INTEGER, hit_from INTEGER, hit_high REAL, hit_low REAL, hit_price REAL, hit_id TEXT,
 PRIMARY KEY(install_id,alert_id,created_at)
);
CREATE INDEX IF NOT EXISTS pa_active ON pa_alarms(status,client_done,install_id,sample_at);
CREATE TABLE IF NOT EXISTS pa_outbox(
 install_id TEXT NOT NULL,alert_id TEXT NOT NULL,created_at INTEGER NOT NULL,event_id TEXT NOT NULL UNIQUE,
 sample_at INTEGER NOT NULL,window_from INTEGER NOT NULL,target_price REAL NOT NULL,direction TEXT NOT NULL,
 high REAL NOT NULL,low REAL NOT NULL,price REAL NOT NULL,expires_at INTEGER NOT NULL,
 status TEXT NOT NULL DEFAULT 'PENDING' CHECK(status IN ('PENDING','SENDING','SENT','FAILED','UNKNOWN','CANCELLED')),
 claim_id TEXT,claimed_at INTEGER,
 PRIMARY KEY(install_id,alert_id,created_at),
 FOREIGN KEY(install_id,alert_id,created_at) REFERENCES pa_alarms(install_id,alert_id,created_at) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS pa_pending ON pa_outbox(status,expires_at);
CREATE TRIGGER IF NOT EXISTS pa_outbox_on_cross AFTER UPDATE OF status ON pa_alarms
WHEN OLD.status='ACTIVE' AND NEW.status='TRIGGERED' AND NEW.client_done=0 AND NEW.hit_id IS NOT NULL
BEGIN
 INSERT OR IGNORE INTO pa_outbox(install_id,alert_id,created_at,event_id,sample_at,window_from,target_price,direction,high,low,price,expires_at)
 VALUES(NEW.install_id,NEW.alert_id,NEW.created_at,NEW.hit_id,NEW.hit_sample,NEW.hit_from,NEW.target_price,NEW.direction,NEW.hit_high,NEW.hit_low,NEW.hit_price,NEW.hit_sample+120000);
END;

CREATE TABLE IF NOT EXISTS pa_shadow(
 install_id TEXT NOT NULL,alert_id TEXT NOT NULL,created_at INTEGER NOT NULL,
 sample_at INTEGER NOT NULL,last_price REAL,baseline_pending INTEGER NOT NULL,
 last_hit_sample INTEGER,hits INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(install_id,alert_id,created_at),
 FOREIGN KEY(install_id,alert_id,created_at) REFERENCES pa_alarms(install_id,alert_id,created_at) ON DELETE CASCADE
);
