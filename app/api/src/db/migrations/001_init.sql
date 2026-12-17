-- Initial schema for Pulse
CREATE TABLE IF NOT EXISTS users (
  id            BIGSERIAL PRIMARY KEY,
  email         TEXT        NOT NULL UNIQUE,
  password_hash TEXT        NOT NULL,
  role          TEXT        NOT NULL DEFAULT 'editor' CHECK (role IN ('admin', 'editor', 'viewer')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS monitors (
  id               BIGSERIAL PRIMARY KEY,
  user_id          BIGINT      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name             TEXT        NOT NULL,
  url              TEXT        NOT NULL,
  interval_seconds INT         NOT NULL DEFAULT 60 CHECK (interval_seconds BETWEEN 30 AND 3600),
  is_active        BOOLEAN     NOT NULL DEFAULT true,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_monitors_user_id ON monitors (user_id);

CREATE TABLE IF NOT EXISTS checks (
  id          BIGSERIAL PRIMARY KEY,
  monitor_id  BIGINT      NOT NULL REFERENCES monitors(id) ON DELETE CASCADE,
  status      TEXT        NOT NULL CHECK (status IN ('up', 'down')),
  status_code INT,
  latency_ms  INT,
  error       TEXT,
  checked_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- NOTE: the (monitor_id, checked_at DESC) index is intentionally NOT here.
-- Day 4 exercise: load ~100k rows, run EXPLAIN ANALYZE, then add it in 002_checks_index.sql.
