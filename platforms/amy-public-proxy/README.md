# Amy FX Pro — Public Proxy Worker (Android + iOS PWA)

Worker Cloudflare terpisah dari `amy-live-broker` agar **iOS PWA** dan **Android** mendapat fitur yang sama selama Vercel (`amy-fx.vercel.app`) terkena HTTP 402 (hingga 27 Januari 2027).

## Endpoint
- `GET /api/health` — Cek status worker.
- `GET /api/news?limit=30` — SM News + terjemahan otomatis EN→ID (cache edge 60 detik).
- `GET /api/macro-snapshot` — Data makro live (`DXY`, `US10Y`, `VIX`, `GC=F`, `SI=F`) dari Yahoo Finance (cache edge 60 detik).
- `GET /api/candles?manifest=1` — Katalog 93 arsip Backtest dari GitHub Releases (cache edge 300 detik).
- `GET /api/candles?file=XAUUSD_YYYY_MM_...zip&source=legacy|pro` — Stream proxy ZIP arsip Backtest dengan allowlist nama file (cache edge 3600 detik).

## Cara Deploy (1 Menit)
### Opsi A — Cloudflare Dashboard (tanpa terminal)
1. Buka **Cloudflare Dashboard → Workers & Pages → Create Worker**.
2. Beri nama **`amy-public-proxy`**.
3. Tempel isi `worker.mjs` ke editor, lalu klik **Deploy**.
4. Catat URL aktifnya (misal `https://amy-public-proxy.<subdomain>.workers.dev`).

### Opsi B — Wrangler CLI
```bash
cd platforms/amy-public-proxy
npx wrangler login
npx wrangler deploy
```

Setelah URL Worker aktif, arahkan `market-intel/app.js` (`/api/news`, `/api/macro-snapshot`) dan `data-provider.js` (`/api/candles`) ke URL Worker tersebut.
