# Joygather — Landing Page Stability Check

A dependency-free, end-to-end smoke test for the Joygather landing page
(https://joygather.agilishai.com). It verifies the page loads, external assets
resolve, and the **email signup form actually submits** — the things a visitor
needs to work before they can join the waitlist.

## Run it

```bash
npm test          # unit tests over the evaluators (deterministic, offline)
npm run check     # live probe against production; exits non-zero on failure
```

Environment overrides for `npm run check`:

| Var | Default | Purpose |
|---|---|---|
| `BASE_URL` | `https://joygather.agilishai.com` | target landing page |
| `PROBE_SIGNUP` | `1` | set `0` to skip the synthetic signup POST |
| `PROBE_EMAIL` | `stability-check+task287@joygather.agilishai.com` | filterable synthetic address used for the signup probe |
| `TIMEOUT_MS` | `20000` | per-request timeout |

## What it checks

1. **page-load** *(critical)* — 200 `text/html`.
2. **signup-form-present** *(critical)* — waitlist form, email input, submit button.
3. **assets-reachable** — every external linked asset returns 200 (inline `data:` images skipped).
4. **waitlist-count-endpoint** — social-proof count endpoint returns JSON.
5. **signup-submits** *(critical)* — POSTs to the waitlist endpoint and confirms a JSON `{ok:true}`, mirroring the page's own success path.

Critical failures set the process exit code to `1`, so `npm run check` works as a
CI gate or an uptime probe.

## Layout

```
check.js            # live CLI probe
lib/checks.js       # pure, network-free evaluators
test/checks.test.js # node:test unit tests (fixtures)
REPORT.md           # findings from the Task #287 run
```

See **REPORT.md** for the current status of production.
