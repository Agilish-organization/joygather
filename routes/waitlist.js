'use strict';

const express = require('express');
const waitlist = require('../db/waitlist');
const { isValidEmail } = require('../lib/validate');

const router = express.Router();

const COMPANY_ID = parseInt(process.env.COMPANY_ID || '18', 10);

function wantsJson(req) {
  return req.path.startsWith('/api/') || (req.headers.accept || '').includes('application/json');
}

// Shared signup logic. Returns { ok, status, message } so both the HTML (PRG)
// and JSON handlers render the same outcomes consistently.
async function doSignup(email) {
  if (!isValidEmail(email)) {
    return { ok: false, status: 400, message: 'Please enter a valid email address.' };
  }
  try {
    await waitlist.addSignup(COMPANY_ID, email, 'landing');
    return { ok: true, status: 200, message: "You're on the list! We'll email you at launch. 🎉" };
  } catch (err) {
    console.error('waitlist signup failed:', err.message);
    return { ok: false, status: 503, message: "Couldn't save your spot just now — please try again in a moment." };
  }
}

// User-facing form submit: Post/Redirect/Get back to a rendered page with a banner.
router.post('/waitlist', async (req, res) => {
  const email = (req.body && req.body.email ? String(req.body.email) : '').trim();
  const result = await doSignup(email);
  res.redirect(303, '/?msg=' + encodeURIComponent(result.message));
});

// Explicit JSON API.
router.post('/api/waitlist', async (req, res) => {
  const email = (req.body && req.body.email ? String(req.body.email) : '').trim();
  const result = await doSignup(email);
  res.status(result.status).json({ ok: result.ok, message: result.message });
});

router.get('/api/waitlist/count', async (req, res) => {
  try {
    const count = await waitlist.countSignups(COMPANY_ID);
    res.json({ count });
  } catch (err) {
    console.error('waitlist count failed:', err.message);
    res.status(503).json({ count: 0, error: 'unavailable' });
  }
});

module.exports = { router, doSignup, wantsJson };
