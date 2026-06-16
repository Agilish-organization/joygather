'use strict';

const { query } = require('./index');

// All SQL for the waitlist entity lives here. Every row is scoped to company_id
// so the platform's Row-Level Security can isolate tenants.

async function addSignup(companyId, email, source) {
  // ON CONFLICT keeps the waitlist idempotent — re-submitting an email is a no-op,
  // not an error, so the user always sees a friendly "you're on the list" result.
  const sql = `
    INSERT INTO waitlist_signups (company_id, email, source)
    VALUES ($1, $2, $3)
    ON CONFLICT (company_id, email) DO UPDATE SET source = EXCLUDED.source
    RETURNING id, email, created_at
  `;
  const { rows } = await query(sql, [companyId, email.toLowerCase(), source || 'landing']);
  return rows[0];
}

async function countSignups(companyId) {
  const { rows } = await query(
    'SELECT COUNT(*)::int AS count FROM waitlist_signups WHERE company_id = $1',
    [companyId]
  );
  return rows[0] ? rows[0].count : 0;
}

module.exports = { addSignup, countSignups };
