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

## Managing Projects & Artwork

- Edit `CONFIG.projects` in `src/config/studioConfig.ts` to add, reorder, or remove projects—the Home page, Work carousel, filters, live/concept counts, and Case Studies all update dynamically.
- Both `'LIVE PRODUCT'` and `'CONCEPT STUDY'` entries support an optional `liveUrl` if you host a live demo website for a concept.
- Replace or add cover artwork inside `public/images/work/` and reference the path in each project's `coverImage` field.
- If customizing `VITE_STUDIO_EMAIL`, also update the JSON-LD `email` field in `index.html`.
