-- Waitlist signups for the Joygather landing page.
-- company_id is REQUIRED on every table: the platform enables Postgres RLS keyed on it.
CREATE TABLE IF NOT EXISTS waitlist_signups (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  company_id  INTEGER NOT NULL,
  email       TEXT NOT NULL,
  source      TEXT NOT NULL DEFAULT 'landing',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- One signup per email per tenant; powers the idempotent ON CONFLICT upsert.
CREATE UNIQUE INDEX IF NOT EXISTS waitlist_signups_company_email_idx
  ON waitlist_signups (company_id, email);
