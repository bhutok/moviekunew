# MovieKu — Cloudflare Workers

MovieKu dapat di-deploy sebagai **Cloudflare Worker with Static Assets** (alamat `*.workers.dev`). `worker.js` melayani app Vite-built dari `dist/` dan menyediakan endpoint `/api/proxy` untuk bypass CORS ke providers. Tidak diperlukan server terpisah.

## Deploy ke workers.dev

1. Install Node.js dan jalankan `npm install` di folder ini.
2. Build dan deploy dengan `npm run deploy` (atau `npm run build` lalu `npx wrangler deploy`).
3. Autentikasi Wrangler bila diminta.
4. Buka `https://movieku.<your-subdomain>.workers.dev`.

**Tidak ada variabel environment yang diperlukan.** Providers aktif diambil otomatis dari `public/providers/manifest.json`.

## Cara kerja providers

1. Player membuka halaman tontonan, lalu memanggil `getPlaybackSources()` di `src/services/stream.ts`.
2. Service mencoba **webstreamr** (mendukung semua IMDB ID) melalui `/api/proxy`.
3. Jika tidak berhasil, service mencoba provider lain yang aktif di manifest (autoEmbed, showbox, dll.).
4. Stream link yang ditemukan langsung diputar di `<video>` browser.

## Menambah/menonaktifkan provider

Edit `public/providers/manifest.json` — set `"disabled": true` untuk menonaktifkan, atau tambah entri baru dengan modul JS di `public/providers/dist/<value>/stream.js`.

## Menambah domain ke proxy

Jika provider baru memerlukan domain yang belum ada di daftar `ALLOWED_PROXY_HOSTS` di `worker.js`, tambahkan hostname-nya ke array tersebut lalu deploy ulang.

## Pengembangan lokal

```bash
npm install
npm run dev
```

Vite dev server melayani langsung dari filesystem. Endpoint `/api/proxy` tidak tersedia saat dev lokal — gunakan `npx wrangler dev` untuk menguji proxy.
