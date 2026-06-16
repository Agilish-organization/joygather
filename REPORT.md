# Landing-Page Stability Check — Report (Task #287)

**Target:** https://joygather.agilishai.com
**Run date:** 2026-06-16
**Verdict:** ❌ **FAIL** — the page loads, but the **email signup form is broken end-to-end.**

## Live check output

```
Joygather landing-page stability check — https://joygather.agilishai.com

PASS  page-load — Page returned 200 text/html
PASS  page-title — title="Joygather"
PASS  signup-form-present — form=true email-input=true submit=true honeypot=true
PASS  assets-reachable — 1 external asset(s) OK
WARN  waitlist-count-endpoint — https://api.agilishai.com/api/l/joygather/waitlist/count — Backend not provisioned ("Site not built yet", HTTP 404)
FAIL  signup-submits — POST https://api.agilishai.com/api/l/joygather/waitlist — Method Not Allowed (HTTP 405) — route does not accept this method | visitor sees: "Network error — try again."

OVERALL: FAIL — 4/6 checks passed; critical failures: signup-submits
```

Reproduce: `npm run check` (or `node check.js`).

## What works

| Check | Result | Detail |
|---|---|---|
| Page load | ✅ 200 | `text/html`, 2.1 MB, served via Cloudflare |
| Markup | ✅ | `<title>Joygather</title>`, waitlist form, email input, submit button, honeypot all present |
| Assets | ✅ | Only external dependency is the Google Fonts stylesheet (200). All imagery is inline `data:` URIs — nothing to break |

## What's broken — the signup form does not submit

The page's own JS posts the email to `https://api.agilishai.com/api/l/joygather/waitlist`, but **that backend is not provisioned**:

| Endpoint | Method | Response |
|---|---|---|
| `/api/l/joygather/waitlist` | POST | `405 Method Not Allowed` (edge), `404 Site not built yet` on GET |
| `/api/l/joygather/waitlist/count` | GET | `404 Site not built yet` |
| `/api/l/joygather/view` (view beacon) | POST/GET | `404 Site not built yet` |

**User-facing impact:** the submit handler runs `fetch(WL_URL).then(r => r.json())`. The backend returns the non-JSON string `Method Not Allowed`/`Site not built yet`, so `r.json()` throws, the `.catch` branch fires, and the visitor sees:

> **"Network error — try again."**

Every waitlist signup is silently lost. The "🔥 Join N others on the waitlist" social-proof counter also never populates because the count endpoint 404s.

## Root cause & fix owner

The static landing page is published, but its dynamic API host (`api.agilishai.com/api/l/joygather/*`) returns **"Site not built yet"** — a platform-side provisioning gap, not a code defect in this repo. Filed as a platform bug (high severity) for the fix pipeline; re-run `npm run check` after deploy to confirm green.

## What this PR ships

A reusable, dependency-free stability checker so this regression is caught automatically next time:

- `check.js` — live end-to-end probe (page load → assets → count → signup POST), exits non-zero on critical failure (CI-gate ready).
- `lib/checks.js` — pure evaluators (network-free).
- `test/checks.test.js` — 10 unit tests over the evaluators (`npm test`, all green).
