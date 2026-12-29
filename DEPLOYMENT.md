# Panduan Deployment Produksi — KaryakuTools (Railway + Vercel)

Panduan langkah demi langkah untuk men-deploy **KaryakuTools** ke produksi:
- **Database**: MongoDB Atlas *(M0 Free Tier)*
- **Backend API** (`backend/`): **Railway** *(Docker + `yt-dlp` + `ffmpeg`)*
- **Frontend SPA** (`frontend/`): **Vercel** *(Vite Static + Global CDN)*

---

## Ringkasan Arsitektur Produksi

```text
Browser Pengguna
  ├── 4 Alat Client-Side (100% di Browser, 0 upload ke server)
  │    ├── Hapus Background Foto (ONNX Web + Edge Defringing)
  │    ├── Video ke MP3 (FFmpeg.wasm)
  │    ├── QR Code + Emblem KaryakuTools
  │    └── Generator Kata Sandi (CSPRNG)
  │
  ├── Frontend SPA ──────────▶ Vercel (https://<domain-vercel-anda>)
  └── API & Short URL ───────▶ Railway Docker (https://<domain-railway-anda>)
                                  ├── yt-dlp + ffmpeg (TikTok, CapCut)
                                  └── MongoDB Atlas (koleksi short_urls)
```

> **Kenapa Backend di Railway (bukan Vercel)?**
> Downloader TikTok/CapCut memerlukan binary Linux native **`yt-dlp`** & **`ffmpeg`** serta HTTP binary streaming panjang. [`backend/Dockerfile`](backend/Dockerfile) dan [`backend/railway.json`](backend/railway.json) sudah disiapkan agar Railway otomatis mem-build image `node:22-bookworm-slim` lengkap dengan `yt-dlp[default,curl-cffi]`, `ffmpeg`, user non-root `karyaku`, dan healthcheck `/api/v1/health`.

---

## Tahap 1 — Siapkan MongoDB Atlas

1. Buka [MongoDB Atlas](https://www.mongodb.com/atlas) → buat/pilih Cluster (paket gratis **M0** sudah cukup).
2. Menu **Database Access** → buat user baru dengan hak **`Read and write to any database`** (atau khusus database `karyakutools`). Catat username & password.
3. Menu **Network Access** → klik **Add IP Address** → pilih **Allow Access from Anywhere (`0.0.0.0/0`)** *(wajib untuk Railway karena IP keluar Railway bersifat dinamis; koneksi tetap terenkripsi TLS + autentikasi password kuat)*.
4. Menu **Database** → klik **Connect** → **Drivers (Node.js)** → salin connection string `MONGODB_URI`, misalnya:
   ```text
   mongodb+srv://<user>:<password>@<cluster>.mongodb.net/karyakutools?retryWrites=true&w=majority
   ```

---

## Tahap 2 — Deploy Backend ke Railway

File [`backend/railway.json`](backend/railway.json) sudah mengatur:
- Builder: `DOCKERFILE` (`backend/Dockerfile`)
- Healthcheck: `GET /api/v1/health` (timeout 60 detik)
- Auto-restart on failure (maks 5 kali)

### Langkah-langkah di Railway

1. Buka [Railway](https://railway.com) → **New Project** → **Deploy from GitHub Repo** → pilih repositori **`KaryakuTools`**.
2. Masuk ke service yang baru dibuat → tab **Settings**:
   - **Root Directory**: isi **`backend`**
   - Railway otomatis mendeteksi `Dockerfile` dan `railway.json` di folder `backend/`.
3. Masuk ke tab **Settings** → bagian **Networking** → klik **Generate Domain** untuk mendapatkan URL publik backend (contoh: `https://karyakutools-api-production.up.railway.app`).
4. Buat secret acak 64 karakter untuk `DOWNLOAD_TOKEN_SECRET` (jalankan sekali di terminal lokal):
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
5. Masuk ke tab **Variables** → tambahkan variabel berikut *(jangan isi `PORT`, biarkan Railway menyuntikkan `PORT` otomatis)*:

   | Key | Nilai | Catatan |
   | :--- | :--- | :--- |
   | `NODE_ENV` | `production` | Wajib agar HSTS & proteksi secret aktif |
   | `HOST` | `0.0.0.0` | Wajib di container Docker |
   | `TRUST_PROXY` | `true` | Wajib agar rate limiter membaca IP asli pengguna di balik proxy Railway |
   | `MONGODB_URI` | `mongodb+srv://...` | Connection string dari Tahap 1 |
   | `SHORT_BASE_URL` | `https://<domain-vercel-anda>/r` | Tanpa `/` di akhir; memanfaatkan rewrite gratis `/r/:code` di `frontend/vercel.json` agar tautan pendek langsung memakai domain frontend Anda (contoh: `https://tools.karyaku.art/r`) |
   | `FRONTEND_URL` | `https://<domain-vercel-anda>` | Isi sementara lalu perbarui persis setelah Tahap 3 selesai |
   | `CORS_ORIGINS` | `https://<domain-vercel-anda>` | **Harus persis sama** dengan origin Vercel (tanpa `/` di akhir; pisahkan koma jika lebih dari 1 domain) |
   | `DOWNLOAD_TOKEN_SECRET` | `<hasil-randomBytes-64-hex>` | Wajib minimal 32 karakter acak |
   | `MAX_CONCURRENT_DOWNLOADS` | `4` | Batas proses unduh paralel agar CPU/RAM aman dari lonjakan trafik |
   | `YTDLP_BIN` | `/usr/local/bin/yt-dlp` | Lokasi binary di `backend/Dockerfile` |
   | `FFMPEG_BIN` | `/usr/bin/ffmpeg` | Lokasi binary di `backend/Dockerfile` |

6. Klik **Deploy** dan tunggu proses build Docker selesai (~2–3 menit).
7. **Verifikasi Backend**: buka `https://<domain-railway-anda>/api/v1/health` di browser dan pastikan responsnya:
   ```json
   {
     "code": 200,
     "status": "success",
     "message": "Service healthy",
     "data": {
       "service": "karyakutools-api",
       "database": "connected",
       "engines": {
         "ytDlp": { "available": true, "version": "..." },
         "ffmpeg": { "available": true, "version": "..." }
       }
     }
   }
   ```

8. *(Opsional — direkomendasikan sekali saat produksi)* Sinkronisasi index MongoDB unik (`normalizedCode` & TTL `expiresAt`) lewat Railway CLI atau lokal dengan env produksi:
   ```bash
   cd backend
   npm run db:sync-indexes
   ```

---

## Tahap 3 — Deploy Frontend ke Vercel

File [`frontend/vercel.json`](frontend/vercel.json) sudah mengatur rewrite Short URL gratis (`/r/:code` -> Railway `/r/:code`) serta rewrite SPA (`/(.*) -> /index.html`) agar refresh di halaman `/tiktok`, `/short-url`, `/remove-bg`, dll. tidak pernah 404, serta memasang security headers.

### Langkah-langkah di Vercel

1. Buka [Vercel Dashboard](https://vercel.com) → **Add New…** → **Project** → import repositori **`KaryakuTools`**.
2. Pada bagian **Configure Project**:
   - **Root Directory**: klik **Edit** → pilih **`frontend`**
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Pada bagian **Environment Variables**, tambahkan:

   | Key | Nilai | Catatan |
   | :--- | :--- | :--- |
   | `VITE_API_BASE_URL` | `https://<domain-railway-anda>` | **Tanpa `/` di akhir** |
   | `VITE_SHORT_DOMAIN_DISPLAY` | *(opsional — biarkan kosong)* | Jika kosong, UI otomatis menampilkan `<domain-vercel-anda>/r` (misal `tools.karyaku.art/r`). Isi hanya jika Anda menggunakan subdomain pendek khusus seperti `s.karyaku.art`. |

4. Klik **Deploy** (~30–60 detik).
5. Salin URL produksi Vercel Anda (contoh: `https://karyakutools.vercel.app`).

---

## Tahap 4 — Sinkronkan CORS Railway ↔ Vercel (Wajib!)

Setelah mendapat URL final Vercel dari Tahap 3:
1. Kembali ke **Railway** → service backend → tab **Variables**.
2. Perbarui kedua variabel berikut agar persis cocok dengan URL Vercel Anda (**tanpa garis miring `/` di akhir**):
   - `FRONTEND_URL=https://karyakutools.vercel.app`
   - `CORS_ORIGINS=https://karyakutools.vercel.app`
   *(Jika Anda memasang custom domain di Vercel, misalnya `https://karyakutools.com`, daftarkan keduanya dengan koma: `https://karyakutools.vercel.app,https://karyakutools.com`)*
3. Railway akan otomatis redeploy (~15 detik).

---

## Tahap 5 — Checklist Verifikasi Pasca-Deploy (Smoke Test)

Centang seluruh poin berikut setelah keduanya live:

- [ ] `GET https://<domain-railway>/api/v1/health` mengembalikan `200 OK` dengan `database: "connected"`, `ytDlp.available: true`, `ffmpeg.available: true`.
- [ ] Halaman utama Vercel menampilkan seluruh **7 alat** dengan switch bahasa `EN | ID`, `/about`, dan `/privacy` (0 error di DevTools Console).
- [ ] Refresh langsung di `/short-url`, `/tiktok`, `/remove-bg`, `/qr-code` tidak memunculkan 404.
- [ ] **Short URL**: buat custom alias baru → klik tautan pendek (`https://<domain-vercel>/r/<alias>`) → redirect `302 Found` ke tujuan dengan `Referrer-Policy: no-referrer` dan `Cache-Control: no-store`.
- [ ] **TikTok / CapCut**: tempel tautan publik → klik **Ambil Info Video** → coba **Putar Pratinjau** → klik **Unduh MP4** & **Unduh MP3** → file langsung terunduh.
- [ ] **4 Alat Client-Side** (*Hapus Background*, *Video ke MP3*, *QR Code*, *Kata Sandi*): buka DevTools → tab **Network**, pastikan **0 byte** file pribadi dikirim ke server backend.
- [ ] **Security Headers**: cek header respons backend memiliki `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Content-Security-Policy`, `Cross-Origin-Opener-Policy`, dan `RateLimit-Limit`.

---

## Troubleshooting Umum

| Gejala | Penyebab & Solusi |
| :--- | :--- |
| Frontend gagal memanggil API (`CORS error` di Console) | Pastikan `CORS_ORIGINS` di Railway **persis sama** dengan domain Vercel (termasuk `https://`, tanpa `/` di akhir), lalu redeploy Railway. |
| Download 1080p/MP3 error `503` di Railway | Cek `/api/v1/health` untuk melihat status `ytDlp` & `ffmpeg`. Pastikan **Root Directory** di Railway adalah `backend` dan builder memakai `Dockerfile`. |
| Short URL mengarah ke `http://localhost:3000/...` | Pastikan variabel `SHORT_BASE_URL` di Railway sudah diisi `https://<domain-vercel-anda>/r`. |
| Ekstraksi TikTok / CapCut gagal setelah beberapa bulan | Platform sumber kadang mengubah struktur halaman. Klik **Redeploy** di Railway agar `Dockerfile` menarik versi `yt-dlp` terbaru otomatis. |
