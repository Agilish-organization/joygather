const db = require('./index');

const list = (companyId) =>
  db.query('SELECT * FROM people WHERE company_id=$1 ORDER BY name ASC', [companyId]);

const create = (companyId, { name, birthday, relationship, notes }) =>
  db.query(
    'INSERT INTO people(company_id,name,birthday,relationship,notes) VALUES($1,$2,$3,$4,$5) RETURNING *',
    [companyId, name, birthday, relationship || null, notes || null]
  );

const get = (companyId, id) =>
  db.query('SELECT * FROM people WHERE company_id=$1 AND id=$2', [companyId, id]);

module.exports = { list, create, get };
