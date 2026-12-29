# KaryakuTools Backend API

API server ringan berbasis **Node.js 22 + Hono + TypeScript + MongoDB** untuk layanan **Short URL** dan **Video Downloader (YouTube, TikTok, CapCut)**. Seluruh 4 alat client-side (Hapus Background, Video ke MP3, QR Code, Kata Sandi) berjalan 100% di browser tanpa menyentuh server ini.

## Menjalankan Secara Lokal

```bash
npm install
cp .env.example .env
npm run dev
```

Server berjalan di `http://localhost:3000` (cek status di `GET /api/v1/health`).

## Perintah Verifikasi

```bash
npm run typecheck
npm test
npm run build
```

Lihat dokumentasi lengkap di [`../AGENTS.md`](../AGENTS.md) dan [`../agents/API_CONTRACT.md`](../agents/API_CONTRACT.md).
