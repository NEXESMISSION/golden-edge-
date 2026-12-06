# golden edge — site + admin

Static site (no build) with Vercel functions in `api/`.

- `index.html`, `pointili.html` — the public pages; words live in each page's `window.PAGE.T` and `assets/copy-pointili.js`.
- `assets/site.js` — languages, the request form, call/WhatsApp buttons, visit tracking (`/api/track`, `/api/lead`) and the ad pixels (ids come from `/api/config`).
- `admin.html` + `assets/admin.js` — the admin console at `/admin` (numbers, requests, visits, pixel settings).
- `api/` — server functions. They need these environment variables (set on Vercel, never committed):
  `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `ADMIN_EMAILS`.
- `db/schema.sql` — tables and the stats function (safe to re-run).
