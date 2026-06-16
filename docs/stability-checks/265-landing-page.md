# Joygather Landing Page — End-to-End Stability Check

**Task:** #265 (market_gap gate) · **Date:** 2026-06-16 · **URL:** https://joygather.agilishai.com · **Bug filed:** #10 (high)

## Verdict: ⚠️ PAGE HEALTHY, SIGNUP BROKEN

The page loads fast and looks production-grade, but its **only conversion path — the email waitlist — is non-functional.**

| Check | Result |
|---|---|
| Page loads | ✅ HTTP 200, 0.32s, 2.1MB, valid TLS (Cloudflare) |
| Security headers | ✅ CSP, X-Content-Type-Options, Referrer-Policy present |
| Sections render | ✅ nav · hero · 3 feature cards · 2 waitlist forms · footer |
| Visual design | ✅ On-brand dark theme; Instrument Serif + DM Sans + JetBrains Mono |
| Responsive | ✅ Works at 375px (minor: hero button text clips — cosmetic) |
| External links | ✅ Google Fonts CSS 200; mailto valid |
| **Email signup** | ❌ **POST /waitlist → 405. Every submission fails.** |
| View beacon | ❌ POST /view → 405 (page views not tracked) |
| Waitlist count | ❌ GET /waitlist/count → 404 "Site not built yet" |

## The critical bug

The page JS posts signups to `https://api.agilishai.com/api/l/joygather/waitlist`. That backend returns **405 Method Not Allowed** (`Allow: GET, HEAD`) for POST. Because the body is plain text, `r.json()` throws and the user sees **"Network error — try again."** No email is ever captured.

The companion `count` endpoint returns the literal string **"Site not built yet"** — strong evidence the joygather waitlist API service at `api.agilishai.com` was never provisioned, even though the static HTML is live on Cloudflare.

**Fix:** deploy/provision the joygather waitlist API (`POST /api/l/joygather/waitlist`, `POST /api/l/joygather/view`, `GET /api/l/joygather/waitlist/count`) so the slug routes correctly, then re-run this check.

## Secondary observations

- No analytics pixel (`px.js`), cookie-consent banner, or `/privacy` page on the served HTML — note for compliance since the page does fire a first-party view beacon.
- Mobile (375px): hero "Join the waitlist" button text clips slightly — cosmetic.

## Method

`curl` for status / headers / endpoints (3× consistent) + headless Chrome full-page screenshots (desktop 1280px, mobile 375px). Firecrawl browser tools were unavailable (account out of credits); substituted local headless Chrome.

## Evidence — endpoint responses (2026-06-16)

```
GET  https://joygather.agilishai.com                       → 200 (0.32s)
GET  https://fonts.googleapis.com/css2?family=...          → 200
POST https://api.agilishai.com/api/l/joygather/waitlist    → 405  Allow: GET, HEAD   body: "Method Not Allowed"
POST https://api.agilishai.com/api/l/joygather/view        → 405
GET  https://api.agilishai.com/api/l/joygather/waitlist/count → 404  body: "Site not built yet"
```

## Recommendation

Provision the `api.agilishai.com/api/l/joygather/*` backend, then re-run this check. Until then the landing page collects **zero** signups and the market_gap gate cannot be considered passing.
