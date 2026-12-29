# KaryakuTools

**Platform utilitas web open-source, 100% gratis, tanpa login, dan privacy-first** yang menyatukan **7 alat harian penting** dalam satu antarmuka cepat dan bersih.

🌐 **Live Demo**: [https://tools.karyaku.art](https://tools.karyaku.art)  
📦 **Versi**: `v1.0.0` · **Bahasa UI**: Indonesia (`ID`) & English (`EN`)

---

## Daftar 7 Alat

| # | Alat | Mode Proses | Fitur Utama |
| :-: | :--- | :---: | :--- |
| 1 | **Short URL Custom** (`/short-url`) | Server + MongoDB | Alias kustom tanpa batas & tanpa akun, cek ketersediaan real-time, kode acak CSPRNG 7 karakter, redirect `HTTP 302` zero-tracking, tombol langsung ke QR Code |
| 2 | **TikTok Video Downloader** (`/tiktok`) | Server (`yt-dlp`) | HD/SD tanpa watermark, versi watermark, audio MP3, pratinjau video inline, stream-through tanpa simpan file di disk |
| 3 | **CapCut Video Downloader** (`/capcut`) | Server (`yt-dlp` + adapter) | HD/SD tanpa watermark & audio MP3 dari tautan template/video CapCut publik, pratinjau inline, ekstraksi presisi anti salah template |
| 4 | **Hapus Background Foto AI** (`/remove-bg`) | **100% di Browser** | Auto-proses ONNX Web (`isnet_quint8`), *edge defringing* anti garis sisa, pratinjau 2 foto berdampingan (*Asli vs Hasil*), ganti warna latar realtime (transparan, putih, merah/biru pas foto, kustom), ekspor PNG/JPG |
| 5 | **Video ke MP3 Converter** (`/video-to-mp3`) | **100% di Browser** | Konversi MP4/WebM/MOV/MKV (maks 200 MB) ke MP3 (`128`/`192`/`320 kbps`) via FFmpeg.wasm, pratinjau video & pemutar audio hasil, tombol batal |
| 6 | **Realtime Text to QR Code** (`/qr-code`) | **100% di Browser** | Generate instan (<50ms), kustom warna + pengecekan kontras otomatis, emblem **KaryakuTools** di tengah (toggle on/off), gaya dots/sudut, ekspor PNG 1024px & SVG vektor |
| 7 | **Generator Kata Sandi Aman** (`/password`) | **100% di Browser** | CSPRNG (`crypto.getRandomValues`) bebas modulo bias + Fisher-Yates shuffle, panjang 8–128 karakter, opsi hindari karakter mirip, indikator kekuatan & mode batch |

---

## Jaminan Privasi & Keamanan

1. **Zero-Login & Gratis Selamanya**: Tidak ada akun, pendaftaran, paywall, maupun pelacak iklan.
2. **Zero-Upload untuk 4 Alat Client-Side**: Foto (*Hapus Background*), video lokal (*Video ke MP3*), teks QR, dan kata sandi **tidak pernah dikirim ke server** (0 byte upload di Network Tab).
3. **Zero-Disk-Retention untuk Downloader**: Stream video mengalir langsung (*stream-through*) ke browser. File temporer (jika ada proses `ffmpeg`) memakai nama acak kriptografis, langsung dihapus di blok `finally`, dan diawasi *temp sweeper* otomatis (maks 5 menit).
4. **Short URL Aman & Zero-Tracking**: Redirect memakai **`302 Found`** dengan `Referrer-Policy: no-referrer` & `Cache-Control: no-store`, tanpa mencatat IP/User-Agent/log klik, menolak protokol berbahaya (`javascript:`, `data:`, `file:`), IP privat/loopback, dan redirect loop.
5. **Perlindungan Backend Berlapis**:
   - Allowlist hostname ketat per platform downloader (anti SSRF & spoofing).
   - Eksekusi `yt-dlp` / `ffmpeg` murni via `child_process.spawn(..., { shell: false })` dengan pemisah `--` (anti command injection).
   - Token unduh **HMAC-SHA256 ephemeral** (kedaluwarsa 10 menit, auto-refresh di frontend) agar endpoint tidak bisa disalahgunakan sebagai open proxy.
   - Rate limiter global & per endpoint, cache health probe 60 detik, concurrency semaphore + *in-flight request coalescing*, dan HTTP anti-Slowloris timeouts.

---

## Arsitektur & Tech Stack

```text
Browser Pengguna (https://tools.karyaku.art)
  ├── 4 Alat Client-Side (100% Lokal — 0 upload)
  │    └── ONNX Web + FFmpeg.wasm + qr-code-styling + Web Crypto API
  ├── Frontend SPA ───────▶ Vercel (React 19 + Vite + TypeScript + Tailwind CSS v4 + Base UI)
  └── API & Short URL ────▶ Railway Docker (Node.js 22 + Hono + TypeScript + yt-dlp + ffmpeg)
                               └── MongoDB Atlas (koleksi tunggal short_urls)
```

- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS v4, `@base-ui/react`, Boxicons, Vitest + Testing Library
- **Backend**: Node.js 22 LTS, Hono, TypeScript, Zod, Mongoose, `yt-dlp[default,curl-cffi]`, `ffmpeg`, Vitest
- **Database**: MongoDB (Atlas Free Tier M0 / lokal)

---

## Menjalankan Secara Lokal

### Prasyarat
- **Node.js 22+** dan **npm**
- **MongoDB** (lokal atau MongoDB Atlas)
- **`yt-dlp`** & **`ffmpeg`** (untuk menguji fitur TikTok & CapCut Downloader secara lokal)

### 1. Backend API (`http://localhost:3000`)

```bash
cd backend
npm install
cp .env.example .env
# Isi MONGODB_URI di backend/.env
npm run dev
```

Cek status server & binary di `http://localhost:3000/api/v1/health`.

### 2. Frontend SPA (`http://localhost:5173`)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

---

## Verifikasi & Pengujian

```bash
# Backend
cd backend
npm run typecheck
npm test
npm run build

# Frontend
cd frontend
npm run typecheck
npm run lint
npm test
npm run build
```

---

## Dokumentasi & Deployment

- **Panduan Deployment Produksi (Railway + Vercel + MongoDB Atlas)**: [`DEPLOYMENT.md`](DEPLOYMENT.md)
- **Catatan Rilis**: [`CHANGELOG.md`](CHANGELOG.md)
- **Spesifikasi & Arsitektur**: [`AGENTS.md`](AGENTS.md), [`agents/PRD.md`](agents/PRD.md), [`agents/API_CONTRACT.md`](agents/API_CONTRACT.md), [`agents/ARCHITECTURE.md`](agents/ARCHITECTURE.md), [`agents/DESIGN_SYSTEM.md`](agents/DESIGN_SYSTEM.md)
- **Design System Playground**: buka `/design-system` pada aplikasi berjalan

---

## Lisensi

Proyek ini dirilis sebagai perangkat lunak open-source di bawah lisensi MIT.
