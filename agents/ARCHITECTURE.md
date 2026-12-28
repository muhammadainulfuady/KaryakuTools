# System Architecture — KaryakuTools

## 1. Tech Stack & Alasan Pemilihan

KaryakuTools menggunakan **TypeScript Full-Stack + MongoDB** dengan arsitektur **Hybrid Privacy-First (Client-Side WASM/AI + Lightweight Node/Hono API)**:

| Layer                             | Teknologi                                                                                                                                                    | Alasan Pemilihan                                                                                                                                                                         |
| :-------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Frontend Framework**            | **React 19 + Vite + TypeScript**                                                                                                                             | Build ultra-cepat & ringan di laptop, ekosistem WASM/WebGPU terbaik, dukungan SPA routing mulus.                                                                                         |
| **Styling & UI**                  | **Tailwind CSS v4 + Boxicons**                                                                                                                               | Utility-first cepat, ukuran bundle kecil, konsistensi token desain mudah dijaga, dan Boxicons sudah menyediakan ikon UI maupun ikon brand (TikTok, YouTube, QR, dll.).                   |
| **Client-Side AI & WASM Engines** | `@imgly/background-removal` (ONNX Web), `@ffmpeg/ffmpeg` (FFmpeg.wasm), `upscaler` / ONNX Super-Resolution (ESRGAN tiled), `qr-code-styling`, Web Crypto API | Menjalankan 5 tools sensitif privasi **100% di browser user** — zero-upload, nol biaya GPU/RAM server, privasi mutlak.                                                                   |
| **Backend Runtime & Framework**   | **Node.js 22 LTS + Hono (`@hono/node-server`) + TypeScript**                                                                                                 | Sangat cepat untuk I/O & streaming, ringan di Windows/Linux, satu bahasa penuh dengan frontend, syntax bersih & modern.                                                                  |
| **Validasi Schema**               | **Zod**                                                                                                                                                      | Validasi input HTTP & environment variable yang type-safe sejak startup.                                                                                                                 |
| **Database**                      | **MongoDB + Mongoose**                                                                                                                                       | Cocok untuk ekosistem JavaScript/TypeScript penuh, Free Tier MongoDB Atlas (512 MB), lookup B-tree index cepat untuk Short URL (1 koleksi tunggal `short_urls`), dan TTL Index opsional. |
| **Media Extraction Engine**       | **`yt-dlp` + `ffmpeg`** (dipanggil via `child_process.spawn` di Adapter Layer)                                                                               | Standar open-source paling aktif & tangguh untuk TikTok, YouTube multi-resolusi (merge adaptive video+audio), dan CapCut.                                                                |
| **Testing**                       | **Vitest** (Backend & Frontend) + Playwright (E2E/Responsive audit)                                                                                          | Satu test runner super cepat untuk seluruh monorepo TypeScript.                                                                                                                          |

---

## 2. Diagram Arsitektur Tingkat Tinggi

```text
+-------------------------------------------------------------------------+
|                          BROWSER PENGGUNA                               |
|                                                                         |
|  [React + Vite SPA]                                                     |
|   ├── Client-Side Only Engines (ZERO UPLOAD — 0 byte ke server)         |
|   │    ├── Remove BG     : ONNX WebGPU / WASM (@imgly/background-removal)
|   │    ├── Video -> MP3  : FFmpeg.wasm (@ffmpeg/ffmpeg)                 |
|   │    ├── HD/4K Upscale : AI Super-Resolution (ESRGAN + Canvas Tiling) |
|   │    ├── QR Code       : Realtime Canvas/SVG (qr-code-styling)        |
|   │    └── Password Gen  : Web Crypto API (crypto.getRandomValues)      |
|   │                                                                     |
|   └── Server-Assisted UI                                                |
|        ├── Short URL UI  ───────────────────────┐                       |
|        └── TikTok / YouTube / CapCut UI ────────┤                       |
+-------------------------------------------------|-----------------------+
                                                  | HTTPS (JSON / Stream)
                                                  v
+-------------------------------------------------------------------------+
|                   BACKEND API (Node.js 22 + Hono TS)                    |
|                                                                         |
|  Middlewares: Security Headers -> CORS -> Proxy-Aware Rate Limiter      |
|                                                                         |
|  [Routes & Handlers] (Zod validation, HTTP envelope, status codes)      |
|         │                                           │                   |
|         v                                           v                   |
|  [ShortUrlService]                         [DownloaderService]          |
|   - URL safety & anti-loop                  - Domain allowlist guard    |
|   - Reserved slug guard                     - HMAC ephemeral token      |
|   - CSPRNG Base36 + retry                   - Concurrency semaphore     |
|         │                                           │                   |
|         v                                           v                   |
|  [ShortUrlRepository]                      [MediaExtractorAdapter]      |
|   (Mongoose Models)                         - YtDlpAdapter (spawn)      |
|         │                                   - CapCutAdapter (fallback)  |
|         │                                   - FfmpegMerger (temp+sweep) |
+---------|-------------------------------------------|-------------------+
          │                                           │
          v                                           v
   +--------------+                      +------------------------+
   |   MongoDB    |                      |  Upstream Platforms    |
   |  short_urls  |                      | TikTok/YouTube/CapCut  |
   +--------------+                      | (Stream-through only)  |
                                         +------------------------+
```

---

## 3. Struktur Direktori Monorepo

```text
KaryakuTools/
├── AGENTS.md                        # Visi, Domain Invariants & guardrails
├── CHANGELOG.md                     # Catatan rilis (Wave 4)
├── README.md                        # Dokumentasi publik & setup (Wave 4)
├── docker-compose.yml               # MongoDB lokal (+ opsional full stack)
├── agents/                          # Seluruh dokumen spesifikasi (Wave 1–3)
│   ├── PRD.md
│   ├── DATA_MODEL.md
│   ├── API_CONTRACT.md
│   ├── ARCHITECTURE.md
│   ├── DESIGN_SYSTEM.md
│   ├── COMPONENT_ARCHITECTURE.md
│   ├── ROADMAP_BACKEND.md
│   ├── ROADMAP_FRONTEND.md
│   ├── ROADMAP.md
│   └── DEPLOYMENT.md
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vitest.config.ts
│   ├── .env.example
│   ├── Dockerfile                   # Node 22 + Python3/yt-dlp + ffmpeg
│   └── src/
│       ├── index.ts                 # Entry point server & graceful shutdown
│       ├── app.ts                   # Komposisi Hono app + middlewares + routes
│       ├── config/
│       │   ├── env.ts               # Validasi env via Zod
│       │   └── database.ts          # Koneksi Mongoose & health ping
│       ├── middlewares/
│       │   ├── securityHeaders.ts   # CSP, HSTS, X-Frame-Options, nosniff
│       │   ├── rateLimiter.ts       # Proxy-aware rate limit per route group
│       │   └── errorHandler.ts      # Mapping AppError -> Amplop JSON standar
│       ├── errors/
│       │   └── appError.ts          # Typed domain error & errorCode enum
│       ├── modules/
│       │   ├── health/
│       │   │   └── health.route.ts
│       │   ├── shortUrl/
│       │   │   ├── shortUrl.model.ts
│       │   │   ├── shortUrl.repository.ts
│       │   │   ├── shortUrl.validator.ts
│       │   │   ├── shortUrl.service.ts
│       │   │   ├── shortUrl.handler.ts
│       │   │   └── shortUrl.service.test.ts
│       │   └── downloader/
│       │       ├── downloader.validator.ts
│       │       ├── downloader.token.ts        # HMAC-SHA256 ephemeral token
│       │       ├── downloader.types.ts
│       │       ├── adapters/
│       │       │   ├── ytdlp.adapter.ts       # spawn yt-dlp (TikTok/YT/CapCut)
│       │       │   ├── capcut.adapter.ts      # fallback khusus CapCut
│       │       │   └── tempSweeper.ts         # pembersih file temp >5 menit
│       │       ├── downloader.service.ts
│       │       ├── downloader.handler.ts
│       │       └── downloader.service.test.ts
│       └── scripts/
│           └── syncIndexes.ts       # Sinkronisasi index MongoDB produksi
└── frontend/
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── .env.example
    └── src/
        ├── main.tsx
        ├── App.tsx                  # Router seluruh halaman
        ├── styles/                  # Design tokens & global CSS
        ├── lib/                     # API client, formatters, clipboard
        ├── engines/                 # 5 Engine Client-Side (terisolasi dari UI)
        │   ├── removeBg.ts
        │   ├── videoToMp3.ts
        │   ├── upscaler.ts
        │   ├── qrCode.ts
        │   ├── passwordGen.ts
        │   └── passwordGen.test.ts
        ├── components/
        │   ├── ui/                  # Reusable UI Primitives (Button, Card, dll.)
        │   └── layout/              # Navbar, Sidebar/ToolNav, PrivacyBadge, Footer
        └── pages/                   # Halaman Home + 9 Tool Pages + Privacy Page
```

---

## 4. Batasan Antar Layer (Clean Boundaries)

### Backend (`Handler -> Service -> Repository / Adapter`)

1. **Routes & Handlers (`*.handler.ts`)**:
   - Hanya menangani parsing HTTP request, validasi schema Zod, pemanggilan service, dan penyusunan response amplop JSON / HTTP Stream.
   - Dilarang menulis query Mongoose atau menjalankan `spawn` langsung di handler.
2. **Services (`*.service.ts`)**:
   - Memegang seluruh **Domain Invariants** (validasi URL anti-SSRF, reserved slugs, retry collision CSPRNG, allowlist domain downloader, pembuatan/verifikasi HMAC token, concurrency guard).
   - Menerima `Repository` dan `Adapter` melalui _dependency injection_ (interface), sehingga **100% dapat di-unit-test tanpa database nyata maupun koneksi internet**.
3. **Repositories (`*.repository.ts`)**:
   - Satu-satunya layer yang berinteraksi dengan Mongoose/MongoDB.
4. **Adapters (`adapters/*.ts`)**:
   - Membungkus eksekusi binary eksternal (`yt-dlp`, `ffmpeg`). Jika TikTok/YouTube/CapCut mengubah mekanisme ekstraksi, perbaikan cukup terisolasi di layer adapter tanpa mengubah kontrak API maupun frontend.

### Frontend (`Page -> Domain Components -> UI Primitives` & `Engines`)

- Logika komputasi berat (ONNX, FFmpeg.wasm, Canvas Tiling, CSPRNG) dipisahkan ke `src/engines/` agar halaman React tetap bersih, mudah diuji, dan mendukung _lazy dynamic import_ (`import()`) sehingga bundle halaman awal tetap ringan (<150 KB gzipped) dan model AI/WASM hanya dimuat saat pengguna benar-benar membuka tool terkait.

---

## 5. Strategi Keamanan, Performa & Operasional

### 5.1 Keamanan Backend

- **Security Headers**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Strict-Transport-Security` (di produksi HTTPS), `Permissions-Policy`.
- **Anti Command Injection**: Seluruh pemanggilan `yt-dlp`/`ffmpeg` memakai `spawn(executable, [...args, '--', sanitizedUrl], { shell: false })`.
- **Anti-SSRF**: Short URL dan Downloader memblokir skema non-`http(s)`, hostname `localhost`, `*.local`, dan rentang IP privat (`127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, `::1`).
- **Ephemeral Download Token**: Menggunakan HMAC-SHA256 dengan `DOWNLOAD_TOKEN_SECRET` (minimal 32 karakter acak wajib di produksi) + expiry 10 menit.
- **Rate Limiting & Concurrency Cap**:
  - Rate limit proxy-aware (`X-Forwarded-For` hanya dipercaya jika `TRUST_PROXY=true`).
  - Batas konkurensi aktif untuk proses download/merge (default `MAX_CONCURRENT_DOWNLOADS=4`) agar CPU/RAM VPS tidak lumpuh saat lonjakan trafik.

### 5.2 Performa Client-Side (WASM & AI)

- **Code Splitting per Tool**: Setiap halaman tool dan engine-nya dimuat secara _lazy_ (`React.lazy` + dynamic `import()`). Pengunjung Short URL atau Password Generator tidak pernah mengunduh library FFmpeg.wasm maupun ONNX.
- **Caching Model AI**: Model Remove BG dan Upscaler disimpan oleh browser (Cache API / IndexedDB) sehingga penggunaan kedua dan seterusnya berjalan instan tanpa mengunduh ulang model.
- **Catatan Header COOP/COEP untuk FFmpeg.wasm**:
  - Mode default `@ffmpeg/ffmpeg` **single-threaded core** berjalan di semua browser tanpa mewajibkan header COOP/COEP (yang dapat memblokir thumbnail cross-origin YouTube/TikTok). Ini dipilih sebagai default yang paling stabil; optimasi `SharedArrayBuffer` multi-thread dapat diaktifkan secara selektif hanya pada route `/tools/video-to-mp3` jika diperlukan.

### 5.3 Background Housekeeping (Backend)

- **Temp File Sweeper**: Interval ringan setiap 60 detik di backend yang memeriksa direktori temporer khusus (`os.tmpdir()/karyakutools-dl`) dan menghapus paksa file sisa yang berumur >5 menit (antisipasi jika klien memutus koneksi di tengah merge `ffmpeg`).
- **Graceful Shutdown**: Menangkap `SIGINT`/`SIGTERM`, menutup HTTP server, menghentikan sweeper, memutus proses anak aktif, dan menutup koneksi MongoDB dengan bersih.
