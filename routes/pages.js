'use strict';

const express = require('express');
const { page } = require('../lib/layout');
const { landingBody, privacyBody } = require('../lib/views');
const waitlist = require('../db/waitlist');

const router = express.Router();

const COMPANY_ID = parseInt(process.env.COMPANY_ID || '18', 10);

// The landing page must render even if Postgres is briefly unreachable — the
// signup count is nice-to-have, not load-bearing. Degrade to 0, never 500.
async function safeCount() {
  try {
    return await waitlist.countSignups(COMPANY_ID);
  } catch (err) {
    console.error('waitlist count failed:', err.message);
    return 0;
  }
}

router.get('/', async (req, res) => {
  const count = await safeCount();
  const msg = typeof req.query.msg === 'string' ? req.query.msg : null;
  res.type('html').send(page({ title: 'Joygather — celebrate together', body: landingBody(count), msg }));
});

router.get('/privacy', (req, res) => {
  res.type('html').send(page({ title: 'Privacy & Cookie Notice — Joygather', body: privacyBody() }));
});

router.get('/healthz', (req, res) => res.json({ ok: true }));

module.exports = router;
