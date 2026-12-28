# Backend Execution Roadmap — KaryakuTools

Setiap fase wajib diselesaikan berurutan, lulus seluruh gerbang verifikasi (`npm run typecheck`, `npm test`, `npm run build`), dan ditandai `[x]` sebelum berlanjut ke fase berikutnya.

---

## Phase B01 — Monorepo & Backend Bootstrap (Hono + TypeScript)

- [ ] Inisialisasi struktur `backend/` (`package.json`, `tsconfig.json`, `tsconfig.build.json`, `vitest.config.ts`, `.env.example`, `.gitignore`).
- [ ] Pasang dependensi inti (`hono`, `@hono/node-server`, `zod`, `dotenv`) dan dev dependencies (`typescript`, `tsx`, `vitest`, `@types/node`).
- [ ] Implementasi `src/config/env.ts` dengan validasi schema Zod (termasuk panjang minimal `DOWNLOAD_TOKEN_SECRET` di produksi).
- [ ] Implementasi `src/errors/appError.ts`, helper response amplop JSON standar, dan `src/middlewares/errorHandler.ts`.
- [ ] Implementasi `src/app.ts`, `src/index.ts`, `src/modules/health/health.service.ts`, `src/modules/health/health.route.ts` (`GET /api/v1/health`) serta unit test `env.test.ts` & `app.test.ts`.
- [ ] Verifikasi lokal: `npm run typecheck`, `npm test`, `npm run build`, dan uji live `GET /api/v1/health`.

### Panduan Manual Step-by-Step Phase B01 (Dari Folder Kosong)

Jalankan perintah berikut secara berurutan di **Windows PowerShell** dari root proyek `D:\PROJECT\KaryakuTools`:

#### Langkah 1 — Cek Prasyarat Node.js & npm

```powershell
node -v
npm -v
```

_(Pastikan Node.js minimal versi `v20.x` atau `v22.x` LTS.)_

#### Langkah 2 — Inisialisasi Proyek Backend dengan CLI Resmi Hono

Mengikuti dokumentasi resmi Hono (`https://hono.dev/docs/getting-started/nodejs`):

```powershell
cd D:\PROJECT\KaryakuTools
npm create hono@latest backend
```

Saat wizard interaktif muncul di terminal, pilih opsi berikut:

- **Which template do you want to use?** → **`nodejs`**
- **Do you want to install project dependencies?** → **`Yes`**
- **Which package manager do you want to use?** → **`npm`**

Wizard resmi Hono ini otomatis membuat folder `backend/`, `package.json`, `tsconfig.json`, `src/index.ts`, dan memasang `hono`, `@hono/node-server`, `typescript`, `tsx`, serta `@types/node`.

#### Langkah 3 — Tambah Paket Pelengkap (`zod`, `dotenv`, `vitest`)

Masuk ke folder `backend/` lalu pasang 3 paket tambahan yang belum disertakan starter bawaan Hono:

```powershell
cd D:\PROJECT\KaryakuTools\backend

# Dependensi produksi (validasi schema & baca file .env)
npm install zod dotenv

# Dependensi development (test runner unit test)
npm install -D vitest
```

**Ringkasan fungsi setiap paket di `backend/package.json`:**

- `hono`: web framework HTTP ultra-ringan berbasis standar Web `Request`/`Response`.
- `@hono/node-server`: adapter resmi agar aplikasi Hono berjalan sebagai HTTP server di Node.js.
- `zod`: validasi schema runtime (dipakai untuk `.env` dan input JSON) sekaligus menghasilkan tipe TypeScript otomatis.
- `dotenv`: membaca file `.env` lokal ke `process.env`.
- `typescript`: compiler `tsc` untuk mengecek tipe dan meng-compile `.ts` ke `.js`.
- `tsx`: menjalankan file `.ts` langsung dengan auto-reload saat development (`tsx watch`).
- `vitest`: test runner unit test modern yang langsung mendukung TypeScript & ESM.
- `@types/node`: definisi tipe TypeScript untuk API bawaan Node.js (`node:child_process`, `node:crypto`, `process`).

#### Langkah 4 — Rapikan `scripts` di `backend/package.json`

Pastikan `"type": "module"` sudah ada di `backend/package.json`, lalu sesuaikan bagian `"scripts"` agar memiliki perintah `dev`, `build`, `start`, `typecheck`, dan `test`:

```json
"type": "module",
"scripts": {
  "dev": "tsx watch src/index.ts",
  "build": "tsc -p tsconfig.build.json",
  "start": "node dist/index.js",
  "typecheck": "tsc -p tsconfig.json --noEmit",
  "test": "vitest run",
  "test:watch": "vitest"
}
```

#### Langkah 5 — Buat Struktur Folder `src/` & Lengkapi Konfigurasi TypeScript/Vitest

```powershell
# Buat seluruh subfolder src/ sesuai ARCHITECTURE.md
mkdir src\config, src\errors, src\middlewares, src\modules, src\modules\health
```

Lalu sesuaikan 3 file konfigurasi berikut:

1. `backend/tsconfig.json` — pastikan `target: "ES2022"`, `module: "NodeNext"`, `moduleResolution: "NodeNext"`, `strict: true`, `noUncheckedIndexedAccess: true`, `rootDir: "src"`, `outDir: "dist"`, `include: ["src"]`.
2. `backend/tsconfig.build.json` — extends `./tsconfig.json` dan `exclude: ["src/**/*.test.ts"]` agar file test tidak ikut masuk folder hasil build `dist/`.
3. `backend/vitest.config.ts` — atur `environment: 'node'` dan `include: ['src/**/*.test.ts']`.

_(Catatan ESM `NodeNext`: karena kita memakai `"type": "module"` + `moduleResolution: "NodeNext"`, setiap import file lokal di TypeScript ditulis dengan akhiran `.js`, contoh `import { parseEnv } from './config/env.js'`. Ini standar resmi Node.js ESM.)_

#### Langkah 6 — Siapkan Template `.env.example` & File `.env`

Buat `backend/.env.example` (tanpa rahasia asli), lalu salin menjadi `.env`:

```powershell
Copy-Item .env.example .env
```

Pastikan `.gitignore` di root `D:\PROJECT\KaryakuTools\.gitignore` sudah mencantumkan `.env`, `node_modules/`, dan `dist/`.

#### Langkah 7 — Tulis Kode Inti Phase B01 Secara Berurutan

Urutan menulis kode dari lapisan paling bawah ke atas:

1. `src/config/env.ts` — validasi `.env` dengan Zod.
2. `src/errors/appError.ts` — class `AppError`, enum `ErrorCode`, dan helper `sendSuccess` / `sendError`.
3. `src/middlewares/errorHandler.ts` — penangkap error global & `notFoundHandler`.
4. `src/modules/health/health.service.ts` & `health.route.ts` — endpoint `GET /api/v1/health`.
5. `src/app.ts` — merakit instance `Hono` (terpisah dari `index.ts` agar mudah di-unit-test).
6. `src/index.ts` — menyalakan server di `PORT` + _graceful shutdown_ (`SIGINT`/`SIGTERM`).
7. `src/config/env.test.ts` & `src/app.test.ts` — unit test verifikasi env, healthcheck, dan error handler.

#### Langkah 8 — Jalankan Gerbang Verifikasi & Uji Live

```powershell
npm run typecheck
npm test
npm run build
```

Jika ketiganya lulus tanpa error, nyalakan server dev dan uji endpoint health:

```powershell
# Terminal 1
npm run dev

# Terminal 2
Invoke-RestMethod http://localhost:3000/api/v1/health | ConvertTo-Json -Depth 5
```

Tekan `Ctrl+C` di Terminal 1 untuk memastikan _graceful shutdown_ berjalan bersih.

## Phase B02 — MongoDB + Mongoose Setup & Repository Layer

- [ ] Buat `docker-compose.yml` di root untuk menjalankan MongoDB lokal secara instan (+ panduan konfigurasi MongoDB Atlas Free Tier di `.env.example`).
- [ ] Pasang `mongoose` dan buat `src/config/database.ts` (koneksi dengan retry/timeout aman, `autoIndex: false` di produksi, health ping, graceful disconnect).
- [ ] Implementasi model `src/modules/shortUrl/shortUrl.model.ts` sesuai `DATA_MODEL.md` (koleksi `short_urls`, unique index `normalizedCode`, partial TTL index `expiresAt`).
- [ ] Implementasi `src/scripts/syncIndexes.ts` (`npm run db:sync-indexes`) untuk sinkronisasi index deterministik.
- [ ] Implementasi `src/modules/shortUrl/shortUrl.repository.ts` dengan interface `IShortUrlRepository` agar mudah di-mock saat unit test.
- [ ] Verifikasi: koneksi berhasil ke MongoDB (lokal/Atlas), `npm run db:sync-indexes` sukses, `npm run typecheck` & `npm run build` lulus.

## Phase B03 — Modul Short URL (Service, Security Guards, Routes & Tests)

- [ ] Implementasi `src/modules/shortUrl/shortUrl.validator.ts`:
  - Validasi URL ketat (`http://`/`https://` saja, tolak `javascript:`/`data:`/`file:`, tolak IP private/loopback, tolak self-host loop).
  - Validasi custom alias (`3–64` char `[a-zA-Z0-9_-]`) dan daftar lengkap `RESERVED_SLUGS`.
- [ ] Implementasi `src/modules/shortUrl/shortUrl.service.ts`:
  - Auto-generate 7 karakter CSPRNG (`a-z0-9`) via `crypto.randomBytes` + retry hingga 5x saat duplicate key (`11000`).
  - Penanganan custom alias immutable (`409 ALIAS_ALREADY_TAKEN` pada error `11000`).
  - Lookup redirect pure read-only (cek `isActive` & `expiresAt`).
- [ ] Implementasi `src/modules/shortUrl/shortUrl.handler.ts` dan daftarkan routes:
  - `POST /api/v1/short-urls`
  - `GET /api/v1/short-urls/check/:code`
  - `GET /:code` dan `GET /r/:code` (`302 Found`, `Cache-Control: no-store`, `Referrer-Policy: no-referrer`).
- [ ] Tulis unit test menyeluruh di `shortUrl.service.test.ts` & `shortUrl.validator.test.ts` (semua Domain Invariants: case-insensitive collision, reserved slugs, anti-XSS URL, anti-loop, CSPRNG retry, 302 redirect & expired link).
- [ ] Verifikasi: `npm run typecheck`, `npm test`, `npm run build`, uji end-to-end buat custom alias & redirect `302`.

## Phase B04 — Downloader Core Security, HMAC Token & Temp Sweeper

- [ ] Implementasi `src/modules/downloader/downloader.validator.ts`: allowlist ketat hostname untuk `tiktok`, `youtube`, dan `capcut` + sanitasi argumen.
- [ ] Implementasi `src/modules/downloader/downloader.token.ts`: pembuatan & verifikasi token HMAC-SHA256 berdurasi 10 menit menggunakan `crypto.timingSafeEqual`.
- [ ] Implementasi concurrency semaphore (`MAX_CONCURRENT_DOWNLOADS`) agar proses download/merge tidak membuat server kehabisan RAM/CPU.
- [ ] Implementasi `src/modules/downloader/adapters/tempSweeper.ts`: direktori temp terisolasi dengan nama acak `crypto.randomBytes` dan pembersih otomatis file berumur >5 menit.
- [ ] Tulis unit test untuk domain allowlist (tolak URL asing/command injection), token HMAC valid/expired/tampered, semaphore limit, dan sweeper.
- [ ] Verifikasi: `npm run typecheck`, `npm test`, `npm run build`.

## Phase B05 — Media Extractor Adapters (`yt-dlp` & `ffmpeg`) & Downloader Routes

- [ ] Implementasi `src/modules/downloader/adapters/ytdlp.adapter.ts`:
  - Eksekusi `spawn(ytDlpBin, [...args, '--', url], { shell: false })`.
  - Normalisasi metadata & pemetaan daftar format untuk:
    - **TikTok**: HD No Watermark, SD No Watermark, Watermark (jika ada), MP3.
    - **YouTube**: seluruh resolusi MP4 tersedia (`144p` hingga tertinggi) + MP3 (`128/192/320 kbps`), tolak livestream & durasi >2 jam.
    - **CapCut**: HD/SD tanpa watermark & MP3.
  - Streaming download langsung (`stdout` pipe untuk progressive/audio; temp merge `ffmpeg` + hapus di `finally` untuk YouTube adaptive HD/4K).
- [ ] Implementasi `src/modules/downloader/adapters/capcut.adapter.ts` sebagai fallback ekstraksi jika `yt-dlp` gagal pada variasi tautan template CapCut.
- [ ] Implementasi `src/modules/downloader/downloader.service.ts` dan `downloader.handler.ts`:
  - `POST /api/v1/downloader/inspect`
  - `GET /api/v1/downloader/download?token=...` (sanitasi header `Content-Disposition`, abort child process jika klien memutus koneksi).
- [ ] Tulis unit test service & mapper format (`downloader.service.test.ts`) memakai mock adapter.
- [ ] Verifikasi: `npm run typecheck`, `npm test`, `npm run build`, dan uji live inspect + stream download lokal.

## Phase B06 — Security Hardening, Rate Limiting & Containerization

- [ ] Implementasi `src/middlewares/securityHeaders.ts` (`nosniff`, `DENY`, `no-referrer`, `Permissions-Policy`, `HSTS` produksi).
- [ ] Konfigurasi CORS terketik dari `CORS_ORIGINS` env.
- [ ] Implementasi `src/middlewares/rateLimiter.ts` (proxy-aware via `TRUST_PROXY`, batas berbeda per grup endpoint sesuai `API_CONTRACT.md`).
- [ ] Pastikan graceful shutdown (`SIGINT`/`SIGTERM`) menghentikan HTTP server, sweeper, child processes aktif, dan koneksi MongoDB.
- [ ] Buat `backend/Dockerfile` multi-stage (Node 22 + `yt-dlp` + `ffmpeg`, non-root user).
- [ ] Verifikasi: unit test rate limiter & security headers lulus; build image Docker atau verifikasi konfigurasi.

## Phase B07 — API Docs & Backend Release Gate

- [ ] Buat koleksi API siap uji (`backend/docs/openapi.json` atau koleksi Bruno/HTTP) tanpa rahasia atau token produksi.
- [ ] Jalankan audit keamanan penuh: `git status`, cek zero hardcoded secrets, `npm run typecheck`, `npm test`, `npm run build`.
- [ ] Tandai seluruh fase backend selesai di `ROADMAP.md`.
