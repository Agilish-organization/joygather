# Joygather — Landing Page Stability Check

Automated end-to-end stability check for the Joygather landing page
(https://joygather.agilishai.com). Verifies the page loads, the signup form is
present, assets/fonts resolve, no internal links 404, and the waitlist API
behind the signup form is reachable.

## Run

```bash
npm test        # node --test — asserts page-health invariants (CI gate)
npm run check   # human-readable monitor of every probe, incl. upstream API
```

No dependencies — pure Node `>=18` (built-in `fetch` and `node:test`).

Override targets per environment:

```bash
JG_PAGE_URL=https://staging.example.com JG_API_BASE=https://api.example.com npm run check
```

## Layout

- `smoke/checks.js` — probe definitions, shared by the suite and the monitor.
- `smoke/landing.test.js` — `npm test` assertions over page-health invariants.
- `smoke/check.js` — `npm run check` CLI monitor; prints a report, exits non-zero
  only on a page-health failure.
- `STABILITY_REPORT.md` — findings from the most recent manual run (task #280).

## Conventions

- **Page-health vs. dependency.** Checks split into page-health (tenant-owned: the
  served document and its assets) and upstream dependencies (platform-owned: the
  waitlist API on `api.agilishai.com`). A downed dependency WARNS but does not fail
  `npm test` — it is tracked as a platform bug, not a tenant regression.
- **Skips carry a reason.** A `skip`-ped test names the blocking platform bug and is
  written as the live contract, so it enforces automatically once the block clears.
- Comments explain WHY, not what. No secrets, no `node_modules/` committed.

## Known issue (as of 2026-06-16)

The waitlist API (`api.agilishai.com/api/l/joygather/*`) is unprovisioned — `count`
returns `404 "Site not built yet"`, `POST` returns `405`. Signup is broken. Platform
infra, tracked by bugs #7/#8/#10/#11/#13/#14. See `STABILITY_REPORT.md`.
