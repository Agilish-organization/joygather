'use strict';

// Shared HTML chrome for every page: <head> with the platform analytics pixel,
// the brand topbar, a consent-gated cookie banner, and a footer linking /privacy.
// Keeping it in one place guarantees every route ships the required tags.

const PIXEL = '<script async src="https://api.agilishai.com/api/px.js" data-pixel="pk_ca9ebe37ffa7952a6d47d688"></script>';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const CONSENT_BANNER = `
  <div class="consent" id="consent-banner" hidden>
    <span>We use a first-party analytics pixel to improve this product.</span>
    <span class="consent-actions">
      <button class="btn" type="button" id="consent-accept">Accept</button>
      <button class="btn secondary" type="button" id="consent-decline">Decline</button>
    </span>
  </div>
  <script>
    (function () {
      var KEY = 'aic_consent';
      var banner = document.getElementById('consent-banner');
      function decided() { try { return localStorage.getItem(KEY) !== null; } catch (e) { return false; } }
      function set(v) {
        try { localStorage.setItem(KEY, v ? 'accepted' : 'declined'); } catch (e) {}
        if (window.aicPmf && typeof window.aicPmf.consent === 'function') window.aicPmf.consent(v);
        if (banner) banner.hidden = true;
      }
      if (banner && !decided()) banner.hidden = false;
      var a = document.getElementById('consent-accept');
      var d = document.getElementById('consent-decline');
      if (a) a.addEventListener('click', function () { set(true); });
      if (d) d.addEventListener('click', function () { set(false); });
    })();
  </script>`;

function page({ title, body, msg }) {
  const banner = msg
    ? `<div class="banner" role="status">${escapeHtml(msg)}</div>`
    : '';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/styles.css" />
  ${PIXEL}
</head>
<body>
  <header class="topbar">
    <span class="brand" style="color:var(--accent)">Joygather</span>
    <nav class="topnav"><a href="/">Home</a><a href="/privacy">Privacy</a></nav>
  </header>
  <main>
    ${banner}
    ${body}
  </main>
  <footer class="site-footer">
    <span>&copy; Joygather</span>
    <a href="/privacy">Privacy &amp; Cookie Notice</a>
  </footer>
  ${CONSENT_BANNER}
</body>
</html>`;
}

module.exports = { page, escapeHtml };
