# Joygather

Organize parties, remember birthdays, celebrate together. A small Express + Postgres web app.

## Run

```bash
npm install
cp .env.example .env   # set DATABASE_URL
# apply migrations in migrations/ (ascending filename order) to your database
npm start              # serves on :3000
npm test               # node --test (pure unit tests, no DB needed)
```

## Layout

- `server.js` — loads env, mounts routers, serves `public/`, renders the home + `/privacy` pages. No SQL here.
- `routes/<name>.js` — one `express.Router()` per group: `events`, `rsvp`, `people`.
- `db/index.js` — the ONLY place that constructs `new Pool()`; exports `query(text, params)`.
- `db/<entity>.js` — all SQL for that entity (`events`, `rsvp`, `people`).
- `lib/dates.js` — birthday math (next occurrence, days-until, turning-age). Pure, unit-tested.
- `migrations/<unix>_<name>.sql` — all DDL. Never put DDL in runtime files.
- `public/styles.css` — single design-token block; every page links it.

## Features

- **Events** (`/events`) — create celebrations, share an RSVP page, view the guest list with going/maybe/no tallies.
- **RSVP** (`/rsvp/:eventId`) — upsert a guest's response (one per email per event).
- **Birthdays** (`/people`) — save people + birthdays; dashboard sorts by who's celebrating next with a proximity bar and the age they're turning.

## Conventions

- Every table has `company_id INTEGER NOT NULL` — the platform enforces Postgres RLS on it for tenant isolation. The running tenant id comes from `COMPANY_ID` (default 18).
- User-facing mutations use Post/Redirect/Get: mutate, then `res.redirect(303, '/...?msg=...')` to a rendered page. JSON is only for `/api/` routes.
- Every HTML page includes the analytics pixel, a consent banner (gates the pixel via `window.aicPmf.consent`), and a footer link to `/privacy`.
- Inline comments explain WHY, not what.

## Environment

See `.env.example`. `DATABASE_URL` (Postgres) and `PORT` are all the app reads; `COMPANY_ID` scopes rows when set.
