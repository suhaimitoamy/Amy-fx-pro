-- Reserved schema for isolated alarms. Preview routes never persist real installations.
CREATE TABLE IF NOT EXISTS devices (
  install_id TEXT PRIMARY KEY, secret_hash TEXT NOT NULL, fcm_token TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 0 CHECK(revision>=0), updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS alarms (
  install_id TEXT NOT NULL REFERENCES devices(install_id) ON DELETE CASCADE,
  alert_id TEXT NOT NULL, created_at INTEGER NOT NULL, target_price REAL NOT NULL CHECK(target_price>0),
  direction TEXT NOT NULL CHECK(direction IN ('CROSS_ABOVE','CROSS_BELOW')),
  status TEXT NOT NULL CHECK(status IN ('ACTIVE','TRIGGERED','CANCELLED')), sample_at INTEGER NOT NULL,
  baseline_pending INTEGER NOT NULL CHECK(baseline_pending IN (0,1)), last_price REAL,
  PRIMARY KEY(install_id,alert_id,created_at)
);
CREATE INDEX IF NOT EXISTS alarms_active ON alarms(status, sample_at);
CREATE TABLE IF NOT EXISTS market_state (
  symbol TEXT PRIMARY KEY CHECK(symbol='XAUUSD'), last_closed_open_ms INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS outbox (
  install_id TEXT NOT NULL, alert_id TEXT NOT NULL, created_at INTEGER NOT NULL,
  sample_ms INTEGER NOT NULL, status TEXT NOT NULL CHECK(status IN ('PENDING','SENDING','SENT','FAILED')),
  PRIMARY KEY(install_id,alert_id,created_at),
  FOREIGN KEY(install_id,alert_id,created_at) REFERENCES alarms(install_id,alert_id,created_at) ON DELETE CASCADE
);
