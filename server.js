require('dotenv').config();
const express = require('express');
const path = require('path');

const eventsRouter = require('./routes/events');
const rsvpRouter = require('./routes/rsvp');
const peopleRouter = require('./routes/people');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/events', eventsRouter);
app.use('/rsvp', rsvpRouter);
app.use('/people', peopleRouter);

app.get('/', (req, res) => {
  const msg = req.query.msg || '';
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Joygather – Celebrate Together</title>
  <link rel="stylesheet" href="/styles.css">
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet">
  <script async src="https://api.agilishai.com/api/px.js" data-pixel="pk_ca9ebe37ffa7952a6d47d688"></script>
</head>
<body>
<header class="topbar">
  <span class="brand" style="color:var(--accent)">Joygather</span>
  <nav style="margin-left:auto;display:flex;gap:16px">
    <a href="/people" class="btn secondary" style="padding:8px 14px;font-size:14px">Birthdays</a>
    <a href="/events" class="btn secondary" style="padding:8px 14px;font-size:14px">View Events</a>
    <a href="/events/new" class="btn" style="padding:8px 14px;font-size:14px">Create Event</a>
  </nav>
</header>
<div class="container">
  ${msg ? `<div class="banner">${msg}</div>` : ''}
  <section style="text-align:center;padding:64px 0 48px">
    <h1 style="font-family:'Instrument Serif',serif;font-size:clamp(2.2rem,6vw,4rem);font-weight:400;color:var(--ink);margin:0 0 16px">
      Celebrate every moment,<br><em>together.</em>
    </h1>
    <p style="font-size:1.15rem;color:var(--muted);max-width:500px;margin:0 auto 32px">
      Joygather helps families and friends organize parties, remember birthdays, and celebrate life's big and small moments.
    </p>
    <a href="/events/new" class="btn" style="font-size:1rem;padding:14px 28px">Plan a Celebration →</a>
  </section>

  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px;margin:32px 0">
    <a href="/people" class="card" style="text-align:center;padding:32px 20px;text-decoration:none;color:inherit;display:block">
      <div style="font-size:2rem;margin-bottom:12px">🎂</div>
      <h3 style="font-family:'Instrument Serif',serif;font-weight:400;margin:0 0 8px">Birthday Reminders</h3>
      <p style="color:var(--muted);font-size:0.9rem;margin:0">Never miss a birthday again. See who's celebrating next.</p>
    </a>
    <div class="card" style="text-align:center;padding:32px 20px">
      <div style="font-size:2rem;margin-bottom:12px">🎉</div>
      <h3 style="font-family:'Instrument Serif',serif;font-weight:400;margin:0 0 8px">Party Planning</h3>
      <p style="color:var(--muted);font-size:0.9rem;margin:0">Create events, invite guests, track RSVPs in one place.</p>
    </div>
    <div class="card" style="text-align:center;padding:32px 20px">
      <div style="font-size:2rem;margin-bottom:12px">📸</div>
      <h3 style="font-family:'Instrument Serif',serif;font-weight:400;margin:0 0 8px">Memory Sharing</h3>
      <p style="color:var(--muted);font-size:0.9rem;margin:0">Keep photos and notes from every celebration.</p>
    </div>
  </div>
</div>

<footer style="text-align:center;padding:32px 20px;color:var(--muted);font-size:0.85rem;border-top:1px solid var(--line);margin-top:64px">
  <p>© 2026 Joygather · <a href="/privacy">Privacy Policy</a></p>
</footer>

<div id="consent-banner" style="display:none;position:fixed;bottom:0;left:0;right:0;background:var(--card);border-top:1px solid var(--line);padding:14px 20px;display:flex;align-items:center;gap:12px;justify-content:center;font-size:0.9rem;z-index:999">
  <span>We use a first-party analytics pixel to improve this product.</span>
  <button class="btn" style="padding:8px 14px;font-size:13px" onclick="handleConsent(true)">Accept</button>
  <button class="btn secondary" style="padding:8px 14px;font-size:13px" onclick="handleConsent(false)">Decline</button>
</div>
<script>
(function(){
  var c=localStorage.getItem('aic_consent');
  if(!c) document.getElementById('consent-banner').style.display='flex';
})();
function handleConsent(v){
  localStorage.setItem('aic_consent',v?'yes':'no');
  document.getElementById('consent-banner').style.display='none';
  if(window.aicPmf) window.aicPmf.consent(v);
}
</script>
</body></html>`);
});

app.get('/privacy', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Privacy Policy – Joygather</title>
  <link rel="stylesheet" href="/styles.css">
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet">
  <script async src="https://api.agilishai.com/api/px.js" data-pixel="pk_ca9ebe37ffa7952a6d47d688"></script>
</head>
<body>
<header class="topbar">
  <a href="/" style="text-decoration:none"><span class="brand" style="color:var(--accent)">Joygather</span></a>
</header>
<div class="container" style="max-width:700px">
  <div class="card">
    <p style="color:var(--muted);font-size:0.85rem;margin:0 0 16px">
      <strong>Draft — owner to review before launch.</strong> This is a template, not legal advice.
    </p>
    <h1 style="font-family:'Instrument Serif',serif;font-weight:400">Privacy Policy</h1>
    <p style="color:var(--muted)">Last updated: June 2026</p>

    <h2>Analytics Pixel</h2>
    <p>Joygather uses a first-party analytics pixel hosted at <code>api.agilishai.com</code>. It records page views and sign-up events along with an anonymous visitor identifier. <strong>This pixel is consent-gated:</strong> it does not beacon data until you click Accept on the cookie banner. It also honors your browser's Do-Not-Track (DNT) and Global Privacy Control (GPC) signals — if either is set, the beacon stays suppressed regardless of your consent choice.</p>

    <h2>Cookie Notice</h2>
    <p>A consent banner is shown on your first visit. Your choice (Accept or Decline) is stored in your browser's <code>localStorage</code> under the key <code>aic_consent</code> and will not be asked again on future visits. No third-party cookies are set by this pixel.</p>

    <h2>Data We Collect</h2>
    <ul>
      <li><strong>Account details</strong> (name, email) when you create an account.</li>
      <li><strong>Event data</strong> you enter (event names, dates, guest lists).</li>
      <li><strong>Anonymous analytics</strong> via the first-party pixel (page views, sign-up events) — only with consent.</li>
    </ul>

    <h2>Payment Data</h2>
    <p>Payments are processed by Stripe. We do not store card numbers. Stripe's privacy policy applies to payment data.</p>

    <h2>Data Retention</h2>
    <p>We retain your data as long as your account is active. You can request deletion by emailing <a href="mailto:joygather@agilishai.com">joygather@agilishai.com</a> — we will delete your data within 30 days.</p>

    <h2>Opt-Out</h2>
    <p>To opt out of analytics: click Decline on the cookie banner, or set your browser's Do-Not-Track signal, or clear the <code>aic_consent</code> key from <code>localStorage</code>. To delete your account data, email us at the address above.</p>
  </div>
</div>
<footer style="text-align:center;padding:24px;color:var(--muted);font-size:0.85rem">
  © 2026 Joygather · <a href="/privacy">Privacy Policy</a>
</footer>
</body></html>`);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Joygather running on :${PORT}`));

module.exports = app;
