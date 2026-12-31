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

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_STUDIO_EMAIL` | Optional | Overrides the public contact email displayed in the UI |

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
4. **Headers & SPA Routing:**
   - `public/_headers` sets `Content-Security-Policy` (allowing Tally embeds), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy`, and asset caching headers.
   - `public/_redirects` configures SPA fallback (`/* /index.html 200`). Static files in `dist/` (such as `/favicon.svg` and `/images/work/*`) are served directly before the fallback.

## Managing Projects & Artwork

- Edit `CONFIG.projects` in `src/config/studioConfig.ts` to add, reorder, or remove projects—the Home page, Work carousel, filters, live/concept counts, and Case Studies all update dynamically.
- Both `'LIVE PRODUCT'` and `'CONCEPT STUDY'` entries support an optional `liveUrl` if you host a live demo website for a concept.
- Replace or add cover artwork inside `public/images/work/` and reference the path in each project's `coverImage` field.
- If customizing `VITE_STUDIO_EMAIL`, also update the JSON-LD `email` field in `index.html`.
