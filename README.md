# MovieKu

MovieKu is a movie and series discovery web app built with React, Vite, TypeScript and React Router. The home screen is a streaming-style catalog, not a provider directory.

## Features
- Popular movie and series catalogs
- Search for titles
- Movie and series detail pages
- Local watchlist
- Responsive layout and PWA shell
- Authorized playback gateway with automatic fallback across configured sources

## Catalog data
Movie metadata is loaded from the public Cinemeta catalog API. No TMDB API key is required.

## Playback gateway
The Cloudflare Worker (`worker.js`) serves the app and `/api/stream/:type/:id` gateway from the same `workers.dev` deployment. It returns only explicitly configured HTTPS media URLs from exact allowlisted hostnames. Add `STREAM_CATALOG` and `STREAM_ALLOWED_HOSTS` as Worker variables/secrets in the Cloudflare dashboard. The browser player tries the next configured source after a playback error.

Only add video URLs you own or are licensed to distribute. The gateway does not scrape third-party streaming sites, bypass anti-bot controls, or proxy protected streams. See [STREAMING-GATEWAY.md](./STREAMING-GATEWAY.md) for configuration and an example.

## Run and build
```bash
npm install
npm run dev
npm run build
```

Cloudflare Workers deployment: `npm run deploy`  
Worker static asset directory: `dist`  
See [STREAMING-GATEWAY.md](./STREAMING-GATEWAY.md) for deployment and gateway configuration.
