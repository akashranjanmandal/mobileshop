# mobileshop

Showcase site + admin panel for a mobile phone store. Visitors browse brand-new and **Certified Renewed** phones with prices and specs; buying happens in store (WhatsApp reserve / call / directions).

**Stack:** Next.js 16 (App Router, Cache Components, Server Actions) · Tailwind v4 · GSAP + ScrollTrigger · Lenis · Turso (libSQL) · sharp

## Run it

```bash
npm install
cp .env.example .env.local        # fill in TURSO_DATABASE_URL and TURSO_AUTH_TOKEN
npm run dev                       # open http://localhost:3000 once — this creates the tables
npm run create-admin -- you@shop.com "a long password"
npm run seed                      # optional: 8 demo phones (only if the shelf is empty)
```

Admin panel: `/admin`. Phones, photos, enquiries and every piece of store text (name, hero headline, phone, WhatsApp, address, hours, map link, warranty…) are editable there and go live immediately.
Without env vars the app uses a local `local.db` SQLite file.

## Deploy

Works on Vercel or any Node host (`npm run build && npm start`). Set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` in the host's environment. Serve over HTTPS (the session cookie is `__Host-` + `Secure` in production).

## Security notes

- Passwords: scrypt + salt; sessions: random 256-bit token, only its SHA-256 stored, `HttpOnly`, `SameSite=Strict`, 7-day expiry. Changing password signs out other devices.
- Every admin page and Server Action calls `requireAdmin()`. Server Actions are POST-only with Next's Origin check (CSRF).
- Login (8 / 15 min) and enquiry (5 / hour) rate limits are stored in Turso, so they hold across serverless instances. They key on `x-real-ip` / `x-forwarded-for`, which is only trustworthy behind a proxy that sets it (Vercel, Cloudflare, nginx).
- Uploads are re-encoded with sharp to WebP: non-images are rejected, EXIF/GPS is stripped, max 8 MB in / 1800 px out.
- Strict headers: CSP, HSTS, nosniff, frame-ancestors none; `/admin` is `noindex` + `no-store`.

## Notes

- Product photos are stored as BLOBs in Turso, which suits a few hundred phones. Move to R2/S3 if the catalog grows into the thousands.
- Running `npm run seed` while `next dev` is up: restart dev to see the phones (the public page is cached until an admin edit).
