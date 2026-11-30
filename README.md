# mobileshop

Showcase site + admin panel for a mobile phone store. Visitors browse brand-new and **Certified Renewed** phones with prices and specs; buying happens in store (WhatsApp reserve / call / directions).

**Stack:** Next.js 16 (App Router, Server Actions) on Cloudflare Workers via OpenNext · Tailwind v4 · GSAP + ScrollTrigger · Lenis · Turso (libSQL over HTTP)

## Run it

```bash
npm install
cp .env.example .env.local        # fill in TURSO_DATABASE_URL and TURSO_AUTH_TOKEN
npm run dev                       # open http://localhost:3000 once — this creates the tables
npm run create-admin -- you@shop.com "a long password"
npm run seed                      # optional: 8 demo phones (only if the shelf is empty)
```

Admin panel: `/admin`. Phones, photos, enquiries and every piece of store text (name, hero headline, phone, WhatsApp, address, hours, map link, warranty…) are editable there and go live immediately.

## Deploy (Cloudflare Workers)

1. In the Cloudflare dashboard → Workers → **mobileshop** → Settings → Variables and Secrets, add `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` (as secrets).
2. Build command: `npm run build`. Deploy command: `npm run deploy` (or `npx wrangler deploy`, which detects OpenNext and does the same).
3. Local Workers preview: put the same two variables in `.dev.vars`, then `npm run preview`.

`wrangler.jsonc`, `open-next.config.ts` and `public/_headers` are committed so the build never auto-generates config.

## Security notes

- Passwords: scrypt + salt; sessions: random 256-bit token, only its SHA-256 stored, `HttpOnly`, `SameSite=Strict`, 7-day expiry. Changing password signs out other devices.
- Every admin page and Server Action calls `requireAdmin()`. Server Actions are POST-only with Next's Origin check (CSRF).
- Login (8 / 15 min) and enquiry (5 / hour) rate limits are stored in Turso, so they hold across serverless instances. They key on `x-real-ip` / `x-forwarded-for`, which is only trustworthy behind a proxy that sets it (Vercel, Cloudflare, nginx).
- Photos are resized to WebP (max 1800 px) in the admin's browser, which also strips EXIF/GPS. The server re-checks the file's magic bytes (JPG/PNG/WebP only, max 3 MB) before storing it.
- Strict headers: CSP, HSTS, nosniff, frame-ancestors none; `/admin` is `noindex` + `no-store`.

## Notes

- Product photos are stored as BLOBs in Turso, which suits a few hundred phones. Move to R2/S3 if the catalog grows into the thousands.
- Running `npm run seed` while `next dev` is up: restart dev to see the phones (the public page is cached until an admin edit).
