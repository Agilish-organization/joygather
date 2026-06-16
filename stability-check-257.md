# Landing Page Stability Check — Task #257
**Date:** 2026-06-16  
**URL:** https://joygather.agilishai.com  
**Status:** PAGE LOADS / FORM BROKEN

---

## TL;DR

The landing page renders correctly. The email signup form is broken — all three backend API endpoints return errors. Growth traffic should NOT resume until the waitlist API is fixed.

---

## What's Working

| Check | Status | Detail |
|-------|--------|--------|
| Page loads | ✓ | HTTP 200 OK, 619ms, 2.1MB |
| HTTPS + CDN | ✓ | Cloudflare, TLS valid |
| Hero section | ✓ | Heading: "Effortless Party Planning" |
| Feature cards | ✓ | 3 cards: party planning, birthdays, group coordination |
| CTA section | ✓ | "Never Forget a Birthday Again" with secondary CTA |
| Footer | ✓ | Copyright 2026 Joygather |
| Email input | ✓ | Present, required, correct type |
| Honeypot spam guard | ✓ | Hidden `hp` field in form |
| Form JS | ✓ | Fetch-based, disables button on submit, shows success/error |
| Google Fonts | ✓ | Instrument Serif, DM Sans, JetBrains Mono loading |
| Dark theme CSS | ✓ | Cohesive palette with accent #6366f1 |
| Logo/branding | ✓ | Base64-embedded logo, "Joygather" wordmark |
| Content Security Policy | ✓ | CSP header present |
| /privacy page | ✓ | Returns 200 OK |

---

## Issues Found

### CRITICAL — Email Signup Form Non-Functional

All three API endpoints the form depends on return errors:

| Endpoint | Method | Expected | Actual |
|----------|--------|----------|--------|
| `/api/l/joygather/waitlist` | POST | 200 + `{"ok":true}` | **405 Method Not Allowed** |
| `/api/l/joygather/waitlist/count` | GET | 200 + `{"count":N}` | **404 "Site not built yet"** |
| `/api/l/joygather/view` | POST | 200/204 | **405 Method Not Allowed** |

The `allow: GET, HEAD` header on the 405s means the Cloudflare Worker route exists but only handles read methods — the POST handler for the `joygather` slug is missing from the platform's landing page API.

**User impact:** Anyone who fills in their email and clicks "Join Waitlist" gets `"Something went wrong — try again."` The entire acquisition funnel is dead.

**Reproduction:**
```bash
curl -X POST "https://api.agilishai.com/api/l/joygather/waitlist" \
  -H "Content-Type: application/json" \
  -H "Origin: https://joygather.agilishai.com" \
  -d '{"email":"test@example.com","hp":""}'
# → 405 Method Not Allowed
```

---

### HIGH — Analytics Pixel Missing

The platform analytics pixel (`pk_ca9ebe37ffa7952a6d47d688` via `px.js`) is absent from the landing page `<head>`. The journey dashboard cannot track real traffic or signup events until this is added.

**Required tag:**
```html
<script async src="https://api.agilishai.com/api/px.js" data-pixel="pk_ca9ebe37ffa7952a6d47d688"></script>
```

Also: the landing page CSP (`script-src 'self' 'unsafe-inline'`) would block this external script. The CSP must add `api.agilishai.com` to `script-src`.

---

### HIGH — Cookie Consent Banner Missing

No `window.aicPmf.consent()` banner exists on the page. This is required by platform policy (and GDPR/CCPA best practice) since the page does beacon analytics.

---

### MEDIUM — Footer Missing Privacy Link

The footer renders only `© 2026 Joygather` with no link to `/privacy`. A `/privacy` page exists and returns 200, but visitors can't find it.

---

### LOW — Privacy Page Branding Error

`/privacy` page `<title>` reads **"Privacy Policy — AI Company"** instead of "Joygather". The page was generated from a platform template that wasn't customized.

---

## Recommended Fix Order

1. **Platform team:** Enable POST handler on `/api/l/joygather/waitlist` and `/api/l/joygather/view` routes (critical blocker).
2. **Platform team:** Fix `/api/l/joygather/waitlist/count` 404 (waitlist is empty — platform needs to register the slug).
3. **Landing page:** Add analytics pixel + update CSP to allow `api.agilishai.com` in `script-src`.
4. **Landing page:** Add cookie consent banner.
5. **Landing page:** Add `/privacy` link to footer.
6. **Privacy page:** Replace "AI Company" with "Joygather" in title and branding.

---

## Conclusion

Do not resume growth traffic until item #1 is resolved. Every email entered today is silently dropped.
