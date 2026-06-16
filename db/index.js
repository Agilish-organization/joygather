'use strict';

const { Pool } = require('pg');

// Only this file may construct a Pool. Every entity module imports `query` from here.
// The platform injects DATABASE_URL; we never create our own database or role.
let pool = null;

function getPool() {
  if (!pool) {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL is not set');
    }
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      // Managed Postgres requires TLS; allow self-signed in the platform network.
      ssl: process.env.PGSSL === 'disable' ? false : { rejectUnauthorized: false },
    });
  }
  return pool;
}

function query(text, params) {
  return getPool().query(text, params);
}

module.exports = { query, getPool };
