const { Router } = require('express');
const peopleDb = require('../db/people');
const { nextBirthday } = require('../lib/dates');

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
  <nav style="margin-left:auto;display:flex;gap:12px">
    <a href="/events" class="btn secondary" style="padding:8px 14px;font-size:14px">Events</a>
    <a href="/people/new" class="btn" style="padding:8px 14px;font-size:14px">+ Add Person</a>
  </nav>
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

const countdownLabel = (days) =>
  days === 0 ? 'Today! 🎉' : days === 1 ? 'Tomorrow 🎂' : `in ${days} days`;

router.get('/', async (req, res) => {
  try {
    const { rows } = await peopleDb.list(COMPANY_ID);
    const msg = req.query.msg || '';

    // Sort by who's celebrating soonest so the dashboard answers "who's next?".
    const people = rows
      .map((p) => ({ ...p, ...nextBirthday(p.birthday) }))
      .sort((a, b) => a.daysUntil - b.daysUntil);

    const cards = people.length
      ? people.map((p) => {
          // Proximity bar: closer birthday => fuller. Encodes nearness over the year, labeled below.
          const pct = Math.max(2, Math.round(((365 - p.daysUntil) / 365) * 100));
          const dateStr = p.date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
          return `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px">
          <h3 style="margin:0;font-family:'Instrument Serif',serif;font-weight:400">${p.name}</h3>
          <span style="font-weight:600;color:var(--accent);white-space:nowrap">🎂 ${countdownLabel(p.daysUntil)}</span>
        </div>
        <p style="color:var(--muted);margin:4px 0 10px;font-size:0.9rem">
          ${dateStr} · turning ${p.turningAge}${p.relationship ? ` · ${p.relationship}` : ''}
        </p>
        <div style="background:var(--line);border-radius:999px;height:8px;overflow:hidden" title="How soon their birthday is">
          <div style="width:${pct}%;height:100%;background:var(--accent)"></div>
        </div>
        ${p.notes ? `<p style="color:var(--muted);margin:10px 0 0;font-size:0.9rem">${p.notes}</p>` : ''}
      </div>`;
        }).join('')
      : '<div class="card" style="text-align:center;color:var(--muted);padding:40px">No birthdays saved yet. <a href="/people/new">Add someone you love →</a></div>';

    res.send(page('Birthdays', `<div class="container">
      ${msg ? `<div class="banner">${msg}</div>` : ''}
      <h1 style="font-family:'Instrument Serif',serif;font-weight:400">Upcoming Birthdays</h1>
      <p style="color:var(--muted);margin-top:-8px">The bar fills as a birthday gets closer.</p>
      ${cards}
    </div>`));
  } catch (e) {
    res.status(500).send(page('Error', `<div class="container"><div class="card">${e.message}</div></div>`));
  }
});

router.get('/new', (req, res) => {
  res.send(page('Add Person', `<div class="container" style="max-width:560px">
    <h1 style="font-family:'Instrument Serif',serif;font-weight:400">Remember a Birthday</h1>
    <div class="card">
      <form method="POST" action="/people">
        <label>Name *</label>
        <input type="text" name="name" required placeholder="Grandma Rose">
        <label>Birthday *</label>
        <input type="date" name="birthday" required>
        <label>Relationship</label>
        <input type="text" name="relationship" placeholder="Mom, best friend, coworker...">
        <label>Notes</label>
        <textarea name="notes" rows="3" placeholder="Loves tulips, allergic to nuts..."></textarea>
        <div style="margin-top:20px"><button type="submit" class="btn">Save Birthday 🎂</button></div>
      </form>
    </div>
  </div>`));
});

router.post('/', async (req, res) => {
  const { name, birthday, relationship, notes } = req.body;
  if (!name || !birthday) return res.redirect('/people/new');
  try {
    await peopleDb.create(COMPANY_ID, { name, birthday, relationship, notes });
    res.redirect(303, `/people?msg=${encodeURIComponent(`${name}'s birthday saved!`)}`);
  } catch (e) {
    res.status(500).send(page('Error', `<div class="container"><div class="card">${e.message}</div></div>`));
  }
});

module.exports = router;
