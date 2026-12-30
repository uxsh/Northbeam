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

Configure these in `.env` locally (never commit `.env`) and in **Cloudflare Pages → Settings → Environment variables**:

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_WEB3FORMS_ACCESS_KEY` | Yes (for direct submissions) | Public Web3Forms access key from `web3forms.com` |
| `VITE_TURNSTILE_SITE_KEY` | Recommended | Cloudflare Turnstile public site key |
| `VITE_CONTACT_PROXY_URL` | Optional | Relative proxy path (e.g. `/api/contact`) or `https://` endpoint to keep form keys off the client bundle |
| `VITE_STUDIO_EMAIL` | Optional | Overrides the public contact email displayed in the UI |

> **Security Note (Static Client Bundles):** All `VITE_*` variables are compiled into client-side JavaScript and are visible to anyone inspecting network requests or static assets. Web3Forms access keys are designed as public form identifiers, not private secrets. If you need strict key isolation, origin/referrer enforcement, or custom server-side rate limiting, set `VITE_CONTACT_PROXY_URL=/api/contact` and handle submissions in a **Cloudflare Pages Function** or **Worker** that stores `WEB3FORMS_ACCESS_KEY` and `TURNSTILE_SECRET_KEY` as server-side secrets and verifies Turnstile tokens against `https://challenges.cloudflare.com/turnstile/v0/siteverify`.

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
4. **Environment variables:** Add `VITE_WEB3FORMS_ACCESS_KEY` and `VITE_TURNSTILE_SITE_KEY` in the Cloudflare Pages dashboard (Production & Preview) and trigger a rebuild.
5. **Turnstile pairing:** In Cloudflare Turnstile widget settings, add your production domain and `*.pages.dev` preview domains, and configure your Turnstile Secret Key in Web3Forms (or your `/api/contact` Function).
6. **Headers & SPA Routing:**
   - `public/_headers` sets `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy`, and asset caching headers.
   - `public/_redirects` configures SPA fallback (`/* /index.html 200`). Static files in `dist/` (such as `/favicon.svg` and `/images/work/*`) are served directly before the fallback.

## Managing Projects & Artwork

- Edit `CONFIG.projects` in `src/config/studioConfig.ts` to add, reorder, or remove projects—the Home page, Work carousel, filters, live/concept counts, and Case Studies all update dynamically.
- Both `'LIVE PRODUCT'` and `'CONCEPT STUDY'` entries support an optional `liveUrl` if you host a live demo website for a concept.
- Replace or add cover artwork inside `public/images/work/` and reference the path in each project's `coverImage` field.
- If customizing `VITE_STUDIO_EMAIL`, also update the JSON-LD `email` field in `index.html`.
