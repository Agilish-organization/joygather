'use strict';

const { escapeHtml } = require('./layout');

function landingBody(count) {
  const safeCount = Number.isFinite(count) ? count : 0;
  const countLabel = safeCount === 1 ? '1 family' : `${safeCount.toLocaleString('en-US')} families`;
  return `
  <section class="hero container">
    <p class="eyebrow">For families &amp; friends who love to celebrate</p>
    <h1>Never miss a birthday.<br /><span class="accenttext">Never plan a party alone.</span></h1>
    <p class="lede">Joygather keeps everyone you love in one place — shared birthday reminders,
      group party planning, and gift lists that actually get coordinated. Celebrate together,
      not in a dozen scattered group chats.</p>

    <form class="waitlist" method="POST" action="/waitlist" novalidate>
      <label for="email" class="sr-only">Email address</label>
      <div class="waitlist-row">
        <input id="email" name="email" type="email" inputmode="email" autocomplete="email"
               placeholder="you@email.com" required aria-label="Email address" />
        <button class="btn" type="submit">Join the waitlist</button>
      </div>
      <p class="microcopy">${escapeHtml(countLabel)} already gathering. No spam — just launch news.</p>
    </form>
  </section>

  <section class="features container">
    <div class="card feature">
      <div class="feature-ic" aria-hidden="true">🎂</div>
      <h2>Birthday radar</h2>
      <p>Every birthday in your circles, surfaced before it sneaks up on you. One nudge, never a missed one.</p>
    </div>
    <div class="card feature">
      <div class="feature-ic" aria-hidden="true">🎉</div>
      <h2>Plan as a group</h2>
      <p>Pick a date, split the to-dos, track who's bringing what — without the 200-message thread.</p>
    </div>
    <div class="card feature">
      <div class="feature-ic" aria-hidden="true">🎁</div>
      <h2>Gift lists that sync</h2>
      <p>Shared wishlists and claimed gifts, so nobody doubles up and the surprise stays a surprise.</p>
    </div>
  </section>

  <section class="container closer">
    <div class="card cta-card">
      <h2>Be first in when we launch</h2>
      <p>We're rolling out invites to early families soon. Drop your email and skip the line.</p>
      <form class="waitlist" method="POST" action="/waitlist" novalidate>
        <div class="waitlist-row">
          <input name="email" type="email" inputmode="email" autocomplete="email"
                 placeholder="you@email.com" required aria-label="Email address" />
          <button class="btn" type="submit">Join the waitlist</button>
        </div>
      </form>
    </div>
  </section>`;
}

function privacyBody() {
  return `
  <section class="container prose">
    <h1>Privacy &amp; Cookie Notice</h1>
    <p class="draft-note"><strong>Draft — owner to review before launch.</strong> This is a template, not legal advice.</p>

    <h2>First-party analytics pixel</h2>
    <p>Every page on this site loads a first-party analytics pixel. It records anonymous
      <strong>page-view and signup events</strong> and an <strong>anonymous visitor id</strong> so we can
      understand how the product is used and improve it. It is <strong>consent-gated</strong>: it stays
      suppressed until you press <em>Accept</em> on the cookie banner, and it always honors your browser's
      <strong>Do-Not-Track</strong> and <strong>Global Privacy Control</strong> signals, which override Accept.</p>

    <h2>Cookies &amp; the consent banner</h2>
    <p>On your first visit we show a short banner asking whether you accept analytics. Your choice is stored
      locally in your browser (under <code>aic_consent</code>) so we don't ask again. Choosing <em>Decline</em>
      keeps the pixel suppressed.</p>

    <h2>What else we collect</h2>
    <p>If you join the waitlist, we store the <strong>email address</strong> you submit (and which page it came
      from) so we can notify you at launch. We do not currently process payments; if a checkout is added later,
      payment details are handled by Stripe and never stored on our servers.</p>

    <h2>Retention</h2>
    <p>Waitlist emails are kept until launch and for a reasonable period afterward to send you onboarding
      information, then deleted if you don't become an active user.</p>

    <h2>Deletion &amp; opt-out</h2>
    <p>To be removed from the waitlist or to ask us to delete your data, email
      <a href="mailto:joygather@agilishai.com">joygather@agilishai.com</a> and we'll remove you. You can also
      decline analytics at any time by pressing <em>Decline</em> on the banner or enabling Do-Not-Track / GPC
      in your browser.</p>

    <p><a class="btn secondary" href="/">&larr; Back to home</a></p>
  </section>`;
}

module.exports = { landingBody, privacyBody };
