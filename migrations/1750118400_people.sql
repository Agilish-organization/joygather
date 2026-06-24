-- People we want to remember birthdays for. company_id is REQUIRED for RLS tenant isolation.

CREATE TABLE IF NOT EXISTS people (
  id           SERIAL PRIMARY KEY,
  company_id   INTEGER NOT NULL,
  name         TEXT NOT NULL,
  birthday     DATE NOT NULL,
  relationship TEXT,
  notes        TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS people_company_id_idx ON people(company_id);
