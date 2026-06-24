const { Router } = require('express');
const rsvpDb = require('../db/rsvp');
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
  <nav style="margin-left:auto"><a href="/events" class="btn secondary" style="padding:8px 14px;font-size:14px">All Events</a></nav>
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

const statusLabel = { yes: '✅ Going', maybe: '🤔 Maybe', no: '❌ Can\'t make it' };

router.post('/:eventId', async (req, res) => {
  const { eventId } = req.params;
  const { name, email, status } = req.body;
  if (!name || !email) return res.redirect(`/events/${eventId}`);
  try {
    await rsvpDb.upsert(COMPANY_ID, eventId, { name, email, status: status || 'yes' });
    res.redirect(303, `/events/${eventId}?msg=${encodeURIComponent('RSVP received! See you there 🎉')}`);
  } catch (err) {
    res.status(500).send(page('Error', `<div class="container"><div class="card">${err.message}</div></div>`));
  }
});

router.get('/:eventId/list', async (req, res) => {
  try {
    const evRes = await eventsDb.get(COMPANY_ID, req.params.eventId);
    if (!evRes.rows.length) return res.redirect('/events');
    const event = evRes.rows[0];
    const { rows } = await rsvpDb.listForEvent(COMPANY_ID, req.params.eventId);

    const counts = { yes: 0, maybe: 0, no: 0 };
    rows.forEach(r => { counts[r.status] = (counts[r.status] || 0) + 1; });
    const total = rows.length;

    const tableRows = total ? rows.map(r => `
      <tr>
        <td>${r.name}</td>
        <td style="color:var(--muted)">${r.email}</td>
        <td>${statusLabel[r.status] || r.status}</td>
        <td style="color:var(--muted);font-size:0.85rem">${new Date(r.created_at).toLocaleDateString()}</td>
      </tr>`).join('') : '<tr><td colspan="4" style="text-align:center;color:var(--muted);padding:32px">No RSVPs yet</td></tr>';

    res.send(page(`RSVPs – ${event.title}`, `<div class="container" style="max-width:700px">
      <div style="margin-bottom:8px"><a href="/events/${event.id}" style="color:var(--muted);font-size:0.9rem">← ${event.title}</a></div>
      <h1 style="font-family:'Instrument Serif',serif;font-weight:400">Guest List</h1>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:16px 0 24px">
        <div class="card" style="text-align:center;padding:20px">
          <div style="font-size:2rem;font-weight:700;color:var(--accent)">${counts.yes || 0}</div>
          <div style="color:var(--muted);font-size:0.9rem">Going</div>
        </div>
        <div class="card" style="text-align:center;padding:20px">
          <div style="font-size:2rem;font-weight:700;color:#f59e0b">${counts.maybe || 0}</div>
          <div style="color:var(--muted);font-size:0.9rem">Maybe</div>
        </div>
        <div class="card" style="text-align:center;padding:20px">
          <div style="font-size:2rem;font-weight:700;color:#ef4444">${counts.no || 0}</div>
          <div style="color:var(--muted);font-size:0.9rem">Can't make it</div>
        </div>
      </div>
      <div class="card" style="padding:0;overflow:hidden">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>${tableRows}</tbody>
        </table>
      </div>
    </div>`));
  } catch (err) {
    res.status(500).send(page('Error', `<div class="container"><div class="card">${err.message}</div></div>`));
  }
});

module.exports = router;
