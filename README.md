# Artist Explorer

A modern, responsive music discovery web app built with React, Vite and the
[Deezer public API](https://developers.deezer.com/api). Browse charting
artists, search the catalog, explore full discographies, listen to 30-second
track previews, and save favorite artists locally.

## Tech stack

- **React 18** + **Vite 6** (JavaScript, no TypeScript)
- **Tailwind CSS v4**
- **React Router**
- **Lucide React** icons
- **LocalStorage** for favorites and recently explored artists
- **Vercel** deployment (SPA + one serverless function)

## Why there is a proxy

The Deezer public API (`api.deezer.com`) is keyless but does **not** send CORS
headers to browsers, so the frontend cannot call it directly. All Deezer calls
go through `/api/deezer?path=...`:

- **Local development** — a small Vite dev middleware (see
  `vite.config.js`) serves `/api/deezer` and forwards the requested path to
  `https://api.deezer.com` server-side (no CORS involved).
- **Production (Vercel)** — the serverless function in `api/deezer.js`
  receives `/api/deezer?path=...`, fetches the requested Deezer path
  server-side, validates it, caches successful responses for 10 minutes, and
  returns the JSON.

No API key, client ID or secret is needed anywhere.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:5173.

Production build:

```bash
npm run build
npm run preview
```

### Environment variables

None are required. Optionally set `DEEZER_API_BASE` (defaults to
`https://api.deezer.com`) — see `.env.example`.

## Deploying to Vercel

1. Push the repo to GitHub/GitLab.
2. In Vercel: **New Project → Import** the repo. Vercel auto-detects Vite
   (framework: Vite, build: `npm run build`, output: `dist`) and the
   serverless function in `api/`.
3. Deploy. SPA routing and the API proxy are configured via `vercel.json`.

Or with the CLI:

```bash
npm i -g vercel
vercel
```

## Features

- **Home** — hero search, quick navigation, featured/popular artists, global
  trending tracks and albums, recommended (related) artists, recently
  explored artists.
- **Search** — artists / albums / tracks tabs, debounced suggestions and
  query, load-more pagination using Deezer's `next` URLs.
- **Artist page** — image, fan count, Deezer link, top tracks, full
  discography with newest/oldest sorting, related artists.
- **Album page** — artwork, artist, release date, tracklist with durations and
  explicit badges, Deezer link.
- **Track page** — artwork, duration, 30s preview player, Deezer link.
- **Favorites** — add/remove artists, persisted in LocalStorage.
- Loading skeletons, error and empty states, image fallbacks, accessible
  controls, SEO page titles, response validation, caching and request
  deduplication in the API layer.

## Deezer API notes & limitations

- Deezer API endpoints used: `/search/artist`, `/search/album`,
  `/search/track`, `/artist/{id}`, `/artist/{id}/albums`,
  `/artist/{id}/top`, `/artist/{id}/related`, `/album/{id}`,
  `/album/{id}/tracks`, `/track/{id}`, `/chart/0/{artists,albums,tracks}`.
- The artist albums endpoint (`/artist/{id}/albums`) does not support
  `limit`/`index` pagination, so the discography is returned in full and
  sorted client-side instead of paginated.
- Track previews are 30-second MP3 clips supplied by Deezer; some tracks
  have none, which is surfaced as a "No preview available" state.

## Project structure

```
api/            # Vercel serverless proxy (api/deezer.js)
public/         # static assets
src/
  components/   # Navbar, Sidebar, ArtistCard, AlbumCard, TrackCard,
                # SearchBar, LoadingSkeleton, ImageWithFallback, ...
  pages/        # Home, Search, ArtistDetail, AlbumDetail, TrackDetail,
                # Favorites
  services/     # deezer.js (validation, caching, dedup)
  hooks/        # useFavorites, useDebounce, useFetch, usePreviewPlayer
  utils/        # formatters.js
  App.jsx
  main.jsx
```
