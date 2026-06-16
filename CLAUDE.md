# Joygather — Landing Page Stability Check

## What this is
A small, dependency-free Node project that smoke-tests the live Joygather
landing page (https://joygather.agilishai.com): page load, external assets, and
the email signup form's submit path. Built for Task #287.

## Run
- `npm test` — unit tests over the pure evaluators (offline, deterministic).
- `npm run check` — live probe against production; exit code `1` on critical failure.

## Conventions
- Node ≥18, ESM (`"type": "module"`). No runtime dependencies — uses global `fetch`.
- `lib/checks.js` holds ONLY pure, network-free functions so they stay unit-testable.
- `check.js` does all I/O (fetch, console, exit). Keep network code out of `lib/`.
- `test/checks.test.js` uses `node:test` + fixtures; never hits the network.
- Inline comments explain WHY (e.g. why a body is treated as an outage), not what.

## Adding a check
Add a `lib/checks.js` evaluator + its unit test, then wire it into `check.js`
via `add(name, ok, critical, detail)`. Mark a check `critical` only if its
failure means the landing page is not usable end-to-end.
