const db = require('./index');

const listForEvent = (companyId, eventId) =>
  db.query('SELECT * FROM rsvps WHERE company_id=$1 AND event_id=$2 ORDER BY created_at ASC', [companyId, eventId]);

const upsert = (companyId, eventId, { name, email, status }) =>
  db.query(
    `INSERT INTO rsvps(company_id,event_id,name,email,status)
     VALUES($1,$2,$3,$4,$5)
     ON CONFLICT(company_id,event_id,email) DO UPDATE SET status=EXCLUDED.status, name=EXCLUDED.name
     RETURNING *`,
    [companyId, eventId, name, email, status]
  );

module.exports = { listForEvent, upsert };
