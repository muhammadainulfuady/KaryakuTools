# Changelog — KaryakuTools

Semua perubahan penting pada **KaryakuTools** dicatat pada dokumen ini mengikuti format [Keep a Changelog](https://keepachangelog.com/id/1.1.0/) dan [Semantic Versioning](https://semver.org/).

---

## [1.0.0] - 2026-12-29

Rilis publik pertama **KaryakuTools** (`https://tools.karyaku.art`) — platform utilitas web open-source, 100% gratis, tanpa login, dan privacy-first dengan **7 alat utama** (3 alat server ringan + 4 alat 100% client-side di browser).

### Added
- **7 Alat Utama**:
  1. **Short URL Custom** (`/short-url`): pembuatan custom alias tanpa batas & tanpa login, cek ketersediaan real-time (debounced), kode acak CSPRNG 7 karakter, proteksi reserved slugs & anti-SSRF/loop, redirect `HTTP 302 Found` zero-tracking (`Referrer-Policy: no-referrer`, `Cache-Control: no-store`), serta tombol langsung buat QR Code.
  2. **TikTok Video Downloader** (`/tiktok`): inspeksi metadata, pratinjau video inline (`Putar Pratinjau`), unduh langsung HD/SD tanpa watermark, versi watermark, dan audio MP3 melalui stream-through tanpa penyimpanan disk permanen.
  3. **CapCut Video Downloader** (`/capcut`): inspeksi template/video publik dengan ekstraksi tepat sasaran berbasis `templateId` (fallback adapter khusus CapCut + allowlist CDN global/US), pratinjau video inline, dan unduh langsung HD/SD tanpa watermark serta MP3.
  4. **Hapus Background Foto AI** (`/remove-bg`): 100% di browser via `@imgly/background-removal` (ONNX Web), pratinjau foto instan saat unggah & auto-proses, tampilan 2 foto berdampingan (*Foto Asli vs Hasil*), ganti warna latar realtime (transparan, putih, merah/biru pas foto, warna kustom), *edge color decontamination* (defringing) untuk menghilangkan garis sisa latar, progress bar monotonik, tombol batal, dan ekspor PNG/JPG.
  5. **Video ke MP3 Converter** (`/video-to-mp3`): 100% di browser via FFmpeg.wasm (`128`/`192`/`320 kbps`), pratinjau video lokal, progress bar monotonik, tombol batal, dan pemutar audio preview sebelum unduh.
  6. **Realtime Text to QR Code** (`/qr-code`): generate instan (<50ms), kustomisasi warna foreground/background dengan peringatan kontras WCAG otomatis, toggle emblem **KaryakuTools** inline SVG di tengah QR (auto-upgrade error correction ke `Q`), gaya dots/sudut, dan ekspor PNG 1024px & SVG vektor.
  7. **Generator Kata Sandi Aman** (`/password`): generator kriptografis CSPRNG (`window.crypto.getRandomValues`) bebas modulo bias dengan Fisher-Yates shuffle, panjang 8–128 karakter, opsi hindari karakter mirip, indikator kekuatan real-time, dan mode batch.
- **Antarmuka & Pengalaman Pengguna**:
  - Sistem desain *Soft Tactile Matte* (`@base-ui/react` + Tailwind CSS v4 + Boxicons) dengan standar kontras WCAG AA, navigasi keyboard, dan responsif penuh (`375px` – `1440px+`).
  - Dukungan dwibahasa penuh **Indonesia (`ID`)** & **English (`EN`)**, halaman `/about`, `/privacy`, kategori `/downloader` & `/converter`, serta playground komponen `/design-system`.
  - Unduhan langsung lintas browser dengan streaming progress, tombol batal, pesan error ramah, dan auto-refresh token kedaluwarsa (`401 INVALID_OR_EXPIRED_TOKEN`).
- **Keamanan & Performa Produksi**:
  - Backend Node.js 22 + Hono + TypeScript + MongoDB dalam image Docker non-root (`backend/Dockerfile`) lengkap dengan `yt-dlp[default,curl-cffi]` dan `ffmpeg`.
  - Token unduh HMAC-SHA256 ephemeral (maks 10 menit), allowlist domain ketat, `child_process.spawn(..., { shell: false })` dengan `--`, temp file sweeper (maks 5 menit), rate limiter berlapis, cache health probe 60 detik, concurrency semaphore + *in-flight coalescing*, dan HTTP anti-Slowloris timeouts.
  - Rewrite Short URL gratis di Vercel (`frontend/vercel.json`) agar tautan pendek langsung memakai `https://tools.karyaku.art/r/<alias>` tanpa biaya custom domain backend.
- **Dokumentasi**:
  - `README.md`, `CHANGELOG.md`, `DEPLOYMENT.md` (Railway + Vercel + MongoDB Atlas), `AGENTS.md`, dan dokumen spesifikasi lengkap di `agents/`.
