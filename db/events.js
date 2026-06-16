const db = require('./index');

const list = (companyId) =>
  db.query('SELECT * FROM events WHERE company_id=$1 ORDER BY event_date ASC', [companyId]);

const create = (companyId, { title, event_date, description, location }) =>
  db.query(
    'INSERT INTO events(company_id,title,event_date,description,location) VALUES($1,$2,$3,$4,$5) RETURNING *',
    [companyId, title, event_date, description, location]
  );

const get = (companyId, id) =>
  db.query('SELECT * FROM events WHERE company_id=$1 AND id=$2', [companyId, id]);

module.exports = { list, create, get };
