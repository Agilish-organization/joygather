const { Router } = require('express');
const eventsDb = require('../db/events');

const router = Router();
const COMPANY_ID = parseInt(process.env.COMPANY_ID || '18', 10);

const page = (title, body) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} – Joygather</title>
  <link rel="stylesheet" href="/styles.css">
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet">
  <script async src="https://api.agilishai.com/api/px.js" data-pixel="pk_ca9ebe37ffa7952a6d47d688"></script>
</head>
<body>
<header class="topbar">
  <a href="/" style="text-decoration:none"><span class="brand" style="color:var(--accent)">Joygather</span></a>
  <nav style="margin-left:auto"><a href="/events/new" class="btn" style="padding:8px 14px;font-size:14px">+ New Event</a></nav>
</header>
${body}
<footer style="text-align:center;padding:24px;color:var(--muted);font-size:0.85rem;border-top:1px solid var(--line);margin-top:48px">
  © 2026 Joygather · <a href="/privacy">Privacy Policy</a>
</footer>
<div id="consent-banner" style="display:none;position:fixed;bottom:0;left:0;right:0;background:var(--card);border-top:1px solid var(--line);padding:14px 20px;display:flex;align-items:center;gap:12px;justify-content:center;font-size:0.9rem;z-index:999">
  <span>We use a first-party analytics pixel to improve this product.</span>
  <button class="btn" style="padding:8px 14px;font-size:13px" onclick="handleConsent(true)">Accept</button>
  <button class="btn secondary" style="padding:8px 14px;font-size:13px" onclick="handleConsent(false)">Decline</button>
</div>
<script>
(function(){var c=localStorage.getItem('aic_consent');if(!c)document.getElementById('consent-banner').style.display='flex';})();
function handleConsent(v){localStorage.setItem('aic_consent',v?'yes':'no');document.getElementById('consent-banner').style.display='none';if(window.aicPmf)window.aicPmf.consent(v);}
</script>
</body></html>`;

router.get('/', async (req, res) => {
  try {
    const { rows } = await eventsDb.list(COMPANY_ID);
    const msg = req.query.msg || '';
    const cards = rows.length ? rows.map(e => `
      <a href="/events/${e.id}" style="text-decoration:none;color:inherit">
        <div class="card" style="cursor:pointer">
          <div style="display:flex;justify-content:space-between;align-items:start">
            <h3 style="margin:0 0 6px;font-family:'Instrument Serif',serif;font-weight:400">${e.title}</h3>
            <span style="font-size:0.8rem;color:var(--muted);white-space:nowrap;margin-left:12px">${new Date(e.event_date).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</span>
          </div>
          ${e.location ? `<p style="color:var(--muted);margin:0 0 4px;font-size:0.9rem">📍 ${e.location}</p>` : ''}
          ${e.description ? `<p style="color:var(--muted);margin:4px 0 0;font-size:0.9rem">${e.description}</p>` : ''}
        </div>
      </a>`).join('') : '<div class="card" style="text-align:center;color:var(--muted);padding:40px">No celebrations yet. <a href="/events/new">Create your first one →</a></div>';

    res.send(page('Events', `<div class="container">
      ${msg ? `<div class="banner">${msg}</div>` : ''}
      <h1 style="font-family:'Instrument Serif',serif;font-weight:400">Your Celebrations</h1>
      ${cards}
    </div>`));
  } catch (e) {
    res.status(500).send(page('Error', `<div class="container"><div class="card">${e.message}</div></div>`));
  }
});

router.get('/new', (req, res) => {
  res.send(page('New Event', `<div class="container" style="max-width:560px">
    <h1 style="font-family:'Instrument Serif',serif;font-weight:400">Plan a Celebration</h1>
    <div class="card">
      <form method="POST" action="/events">
        <label>Event Name *</label>
        <input type="text" name="title" required placeholder="Birthday party, reunion, ...">
        <label>Date *</label>
        <input type="date" name="event_date" required>
        <label>Location</label>
        <input type="text" name="location" placeholder="Address or venue name">
        <label>Description</label>
        <textarea name="description" rows="3" placeholder="What to expect..."></textarea>
        <div style="margin-top:20px">
          <button type="submit" class="btn">Create Event 🎉</button>
        </div>
      </form>
    </div>
  </div>`));
});

router.post('/', async (req, res) => {
  const { title, event_date, description, location } = req.body;
  if (!title || !event_date) return res.redirect('/events/new');
  try {
    const { rows } = await eventsDb.create(COMPANY_ID, { title, event_date, description, location });
    res.redirect(303, `/events/${rows[0].id}?msg=${encodeURIComponent('Event created!')}`);
  } catch (e) {
    res.status(500).send(page('Error', `<div class="container"><div class="card">${e.message}</div></div>`));
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { rows } = await eventsDb.get(COMPANY_ID, req.params.id);
    if (!rows.length) return res.redirect('/events');
    const e = rows[0];
    const msg = req.query.msg || '';
    const dateStr = new Date(e.event_date).toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric', year:'numeric' });
    res.send(page(e.title, `<div class="container" style="max-width:640px">
      ${msg ? `<div class="banner">${msg}</div>` : ''}
      <div style="margin-bottom:8px"><a href="/events" style="color:var(--muted);font-size:0.9rem">← All Events</a></div>
      <h1 style="font-family:'Instrument Serif',serif;font-weight:400;margin:8px 0">${e.title}</h1>
      <p style="color:var(--muted)">📅 ${dateStr}${e.location ? ` · 📍 ${e.location}` : ''}</p>
      ${e.description ? `<p>${e.description}</p>` : ''}
      <div class="card">
        <h2 style="font-family:'Instrument Serif',serif;font-weight:400;margin:0 0 16px">RSVP</h2>
        <form method="POST" action="/rsvp/${e.id}">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div><label>Your Name *</label><input type="text" name="name" required></div>
            <div><label>Email *</label><input type="email" name="email" required></div>
          </div>
          <label>Status</label>
          <select name="status">
            <option value="yes">Yes, I'll be there! 🎉</option>
            <option value="maybe">Maybe</option>
            <option value="no">Can't make it</option>
          </select>
          <div style="margin-top:16px"><button type="submit" class="btn">Send RSVP</button></div>
        </form>
      </div>
      <p style="text-align:right"><a href="/rsvp/${e.id}/list" style="font-size:0.9rem;color:var(--muted)">View all RSVPs →</a></p>
    </div>`));
  } catch (err) {
    res.status(500).send(page('Error', `<div class="container"><div class="card">${err.message}</div></div>`));
  }
});

module.exports = router;
