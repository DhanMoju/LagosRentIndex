CREATE TABLE IF NOT EXISTS submissions (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  area       TEXT    NOT NULL,
  place      TEXT    NOT NULL DEFAULT '',
  type       TEXT    NOT NULL,
  kind       TEXT    NOT NULL,
  rent       INTEGER NOT NULL,
  seen_on    TEXT    NOT NULL,
  status     TEXT    NOT NULL DEFAULT 'pending',   -- pending | approved | rejected
  ip_hash    TEXT,                                  -- salted hash, cleared after 30 days
  created_at INTEGER NOT NULL                       -- unix ms
);
CREATE INDEX IF NOT EXISTS idx_status_created ON submissions (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_iphash ON submissions (ip_hash, created_at);
