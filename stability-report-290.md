# Joygather Landing Page — Stability Report
**Task #290 | Date: 2026-06-16 | URL: https://joygather.agilishai.com**

---

## Overall Status: ⚠️ DEGRADED — 2 critical regressions blocking signups

---

## What's Working

| Check | Result |
|---|---|
| Page load (HTTP 200) | ✅ 200 OK, 581ms |
| Hero section | ✅ Renders correctly |
| Feature cards (01, 02, 03) | ✅ All three present |
| Navigation + footer | ✅ Present |
| Google Fonts (Instrument Serif, DM Sans) | ✅ Loading |
| Privacy page (`/privacy`) | ✅ 200 OK, contains analytics/consent/retention/deletion disclosures, "Draft" disclaimer present |
| Mailto link | ✅ `joygather@agilishai.com` resolves |
| No broken internal navigation links | ✅ |

---

## Regressions Found

### 🔴 CRITICAL — Email signup form returns 405 Method Not Allowed

**Endpoint:** `POST https://api.agilishai.com/api/l/joygather/waitlist`  
**Response:** `405 Method Not Allowed`  
**Impact:** Every visitor who attempts to join the waitlist gets a silent network error. Zero signups are being captured. This is the page's primary CTA.

```
curl -X POST https://api.agilishai.com/api/l/joygather/waitlist \
  -H "content-type: application/json" \
  -d '{"email":"test@example.com","hp":""}'
→ HTTP 405 Method Not Allowed
```

### 🔴 CRITICAL — Page size bloated to 2.1 MB (duplicate 1 MB hero image)

**Root cause:** The same ~1,069,574-byte base64 PNG (the logo) is embedded inline **twice** in the HTML.  
**Impact:** Initial page load transfers 2.1 MB of HTML. On a 4G connection (~10 Mbps) that's ~1.7 seconds of payload alone. The image should be served as an external asset (`/logo.png`), not base64-encoded, and definitely not duplicated.

---

## High Severity

### 🟠 View tracking beacon returns 404

**Endpoint:** `GET/POST https://api.agilishai.com/api/l/joygather/view` (via `navigator.sendBeacon`)  
**Response:** 404  
**Impact:** View events are not reaching the platform. Founder dashboard traffic metrics are inaccurate.

### 🟠 Waitlist count endpoint returns plain text, not JSON

**Endpoint:** `GET https://api.agilishai.com/api/l/joygather/waitlist/count`  
**Response:** `Site not built yet` (plain text, not JSON)  
**Impact:** The "Join N others on the waitlist" social proof copy never renders. `JSON.parse()` of this response throws, the `.catch()` silently swallows the error.

---

## Medium Severity (Compliance)

### 🟡 Standard analytics pixel missing

The required pixel `<script async src="https://api.agilishai.com/api/px.js" data-pixel="pk_ca9ebe37ffa7952a6d47d688">` is absent from `<head>`.  

Additionally, the current CSP (`script-src 'self' 'unsafe-inline'`) would block this external script. The CSP needs `https://api.agilishai.com` added to `script-src` before the pixel can load.

### 🟡 Cookie consent banner missing

No `aicPmf.consent()` call or consent UI is present. The page fires `navigator.sendBeacon` to the view endpoint unconditionally (no consent gate). This violates the required consent-before-beacon pattern.

---

## Recommended Fixes (Priority Order)

1. **Fix the waitlist API endpoint** — the `POST /api/l/joygather/waitlist` handler is missing or misconfigured server-side. This is blocking all signups.
2. **Fix `/api/l/joygather/view` and `/waitlist/count`** — likely the same root cause (platform backend not provisioned for this tenant slug).
3. **Deduplicate the hero image** — serve it as `/logo.png` via static files; reference it with `<img src="/logo.png">` rather than two base64 embeds.
4. **Add analytics pixel + update CSP** — add `https://api.agilishai.com` to `script-src`, then insert the standard `px.js` tag.
5. **Add consent banner** — wire `aicPmf.consent(true/false)` to an Accept/Decline UI, gate the beacon behind it.
