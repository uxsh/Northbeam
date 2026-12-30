# Northbeam Studio

Independent digital design and engineering studio website built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS v4**, ready for static hosting on **Cloudflare Pages**.

## Local Setup

```bash
npm install
cp .env.example .env
npm run dev
```

The dev server starts on `http://localhost:3000`.

## Environment Variables

Configure these in `.env` / `.dev.vars` locally (never commit secrets) and in **Cloudflare Pages → Settings → Environment variables**:

### Client Variables (Text)

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_TURNSTILE_SITE_KEY` | Yes | Cloudflare Turnstile public site key |
| `VITE_CONTACT_PROXY_URL` | Optional | Contact proxy endpoint (defaults to `/api/contact`) |
| `VITE_STUDIO_EMAIL` | Optional | Overrides the public contact email displayed in the UI |

### Server Secrets (Cloudflare Pages Secrets)

Used exclusively by `functions/api/contact.ts` on the server:

| Secret | Required | Description |
| --- | --- | --- |
| `TURNSTILE_SECRET_KEY` | Yes | Cloudflare Turnstile secret key verified via `siteverify` |
| `WEB3FORMS_ACCESS_KEY` | Yes | Private Web3Forms access key attached server-side before forwarding |
| `ALLOWED_ORIGINS` | Optional | Comma-separated extra origins allowed by `/api/contact` (same-origin, `https://northbeam.devs.surf`, and `https://*.pages.dev` are allowed automatically) |

> **Security Note:** Submissions route through the Cloudflare Pages Function at `functions/api/contact.ts`, which enforces origin checks, validates Turnstile tokens server-side against `https://challenges.cloudflare.com/turnstile/v0/siteverify`, and keeps `TURNSTILE_SECRET_KEY` and `WEB3FORMS_ACCESS_KEY` off the client bundle.

## Scripts

- `npm run dev` — Start local Vite dev server on port `3000`
- `npm run build` — Build production static bundle into `dist/`
- `npm run typecheck` — Run TypeScript typechecking (`tsc --noEmit`)
- `npm run lint` — Alias for TypeScript check (`tsc --noEmit`)
- `npm run preview` — Preview production build locally

## Cloudflare Pages Deployment

1. **Framework preset:** Vite
2. **Build command:** `npm run build`
3. **Build output directory:** `dist`
4. **Client variables (Text):** Add `VITE_TURNSTILE_SITE_KEY` and `VITE_CONTACT_PROXY_URL=/api/contact` in Cloudflare Pages (Production & Preview) and trigger a rebuild.
5. **Server secrets (Encrypt):** Add `TURNSTILE_SECRET_KEY` and `WEB3FORMS_ACCESS_KEY` as Cloudflare Pages Secrets so `functions/api/contact.ts` can verify Turnstile tokens and forward submissions to Web3Forms.
6. **Turnstile pairing:** In Cloudflare Turnstile widget settings, add your production domain (`northbeam.devs.surf`) and `*.pages.dev` preview domains.
7. **Headers & SPA Routing:**
   - `public/_headers` sets `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy`, and asset caching headers.
   - `public/_redirects` configures SPA fallback (`/* /index.html 200`). Static files in `dist/` (such as `/favicon.svg` and `/images/work/*`) are served directly before the fallback.

## Managing Projects & Artwork

- Edit `CONFIG.projects` in `src/config/studioConfig.ts` to add, reorder, or remove projects—the Home page, Work carousel, filters, live/concept counts, and Case Studies all update dynamically.
- Both `'LIVE PRODUCT'` and `'CONCEPT STUDY'` entries support an optional `liveUrl` if you host a live demo website for a concept.
- Replace or add cover artwork inside `public/images/work/` and reference the path in each project's `coverImage` field.
- If customizing `VITE_STUDIO_EMAIL`, also update the JSON-LD `email` field in `index.html`.
