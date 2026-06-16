-- Joygather initial schema

CREATE TABLE IF NOT EXISTS events (
  id          SERIAL PRIMARY KEY,
  company_id  INTEGER NOT NULL,
  title       TEXT NOT NULL,
  event_date  DATE NOT NULL,
  description TEXT,
  location    TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rsvps (
  id          SERIAL PRIMARY KEY,
  company_id  INTEGER NOT NULL,
  event_id    INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'yes' CHECK (status IN ('yes','maybe','no')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(company_id, event_id, email)
);

CREATE INDEX IF NOT EXISTS events_company_id_idx ON events(company_id);
CREATE INDEX IF NOT EXISTS rsvps_company_event_idx ON rsvps(company_id, event_id);
