# Joygather Landing Page — Stability Check (Task #280)

**Target:** https://joygather.agilishai.com
**Date:** 2026-06-16
**Method:** Live HTTP probes of the page document, its referenced assets, and the
waitlist API endpoints the page's inline JS calls. Reproducible via `npm run check`.

## Verdict

The landing page **renders correctly and all page-level paths are healthy**, but the
**waitlist signup is non-functional** because its backend API is not provisioned.
Signup is the page's only conversion action, so this is a high-impact outage.

## Results

| Check | Status | Detail |
|---|---|---|
| Page loads (200 + HTML + title) | PASS | HTTP 200, ~0.4s |
| Waitlist signup form present | PASS | 2 forms, 2 email inputs |
| Content-Security-Policy declared | PASS | via response header + `<meta>` |
| Web fonts reachable | PASS | Google Fonts CSS 200 |
| No broken internal links | PASS | 0 internal links (only `mailto:` + anchors) |
| Page weight | WARN | **2.1 MB** — two inline base64 PNG logos (~1 MB each) |
| Waitlist API — count endpoint | FAIL | `GET /api/l/joygather/waitlist/count` -> **404 "Site not built yet"** |
| Waitlist API — submit signup | FAIL | `POST /api/l/joygather/waitlist` -> **405** (server `allow: GET, HEAD`) |

## Root cause of the outage

The page's inline script posts signups to `https://api.agilishai.com/api/l/joygather/*`.
Those endpoints are **platform-owned infrastructure**, and that backend is unprovisioned:

- `waitlist/count` returns `404 Site not built yet`
- `view` and `waitlist` reject `POST` with `405 Method Not Allowed` (`allow: GET, HEAD`)

So a visitor who enters their email and clicks "Join the waitlist" gets
*"Something went wrong — try again."* Every signup is lost.

This is **not a tenant-repo code defect** — the served HTML is already the output of a
prior publish and is correct. The fix is provisioning the waitlist API on
`api.agilishai.com`. It is already tracked by open platform bugs **#7, #8, #10, #11, #13,
#14**; no new bug was filed to avoid duplicates.

## Secondary finding — page weight

The page is **2.1 MB**, dominated by two inline base64 PNG logos. Recommendation: serve
the logo as a hosted/optimized asset (or a `<48px` WebP) and drop the redundant hero copy
to bring the document under ~150 KB. The CSS "sky" gradient already carries the visual
weight, so the large hero image is optional. Captured as a follow-up task proposal.

## What shipped in this PR

A reusable end-to-end stability check so this class of regression is caught automatically:

- `smoke/checks.js` — the probe definitions (page health + upstream dependency).
- `smoke/landing.test.js` — `npm test` asserts the page-health invariants (6 pass). The
  two waitlist-API assertions are present but `skip`-ped with a reason referencing the
  platform bugs; they enforce automatically the moment the API is provisioned.
- `smoke/check.js` — `npm run check`, a human-readable monitor that reports every probe
  and exits non-zero only on a page-health failure (a downed upstream dependency warns).

Run against any environment with `JG_PAGE_URL` / `JG_API_BASE` env overrides.
