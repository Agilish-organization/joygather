# Joygather

The mobile app that helps families and friends organize parties, remember birthdays, and
celebrate together. This repo is the **marketing landing page + waitlist** that fronts it.

## What this app does

- Serves the public landing page at `/` — hero, feature highlights, and an email **waitlist** form.
- Captures waitlist signups (`POST /waitlist`) into Postgres and shows a confirmation banner (Post/Redirect/Get).
- Exposes a small JSON API: `POST /api/waitlist` and `GET /api/waitlist/count`.
- Serves a `/privacy` page disclosing the first-party analytics pixel (consent-gated).

## Run it

```bash
npm install
cp .env.example .env   # set DATABASE_URL (platform injects it in prod)
npm start              # http://localhost:3000
npm test               # node --test, no DB required (count degrades to 0)
```

The landing page renders even with no database — the signup count degrades to 0 rather than erroring.

## Layout (conventions)

- `server.js` (<=300 lines) — loads env, mounts routers, serves `public/`, listens. No business logic, no `new Pool()`.
- `routes/pages.js` — landing, `/privacy`, `/healthz`.
- `routes/waitlist.js` — form submit (PRG) + JSON API.
- `db/index.js` — the ONLY file that constructs `new Pool()`; exports `query`.
- `db/waitlist.js` — all SQL for the waitlist entity.
- `lib/layout.js` — shared HTML chrome (pixel, consent banner, footer). `lib/views.js` — page bodies. `lib/validate.js` — input checks.
- `migrations/<unix>_*.sql` — all DDL. Never inline DDL in runtime files.
- `public/styles.css` — one design-token block; every page links it.

## Multi-tenant isolation (required)

Every table has `company_id INTEGER NOT NULL`; the platform enables Postgres RLS on it.
Connect ONLY via the injected `DATABASE_URL`. `COMPANY_ID` scopes every read/write.

## Analytics & privacy

Every page carries the platform first-party analytics pixel and a consent banner that gates it
(`window.aicPmf.consent`), honoring Do-Not-Track / GPC. `/privacy` discloses this in plain language
and is marked a draft for the owner to review before launch.

## Conventions

- Inline comments explain WHY, not what.
- User-facing routes render HTML; only `/api/*` returns JSON.
- Run `npm test` before pushing; fix every failure.
