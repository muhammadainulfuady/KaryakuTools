# API Contract — KaryakuTools

## 1. Konvensi Umum

- **Base URL API**: `/api/v1`
- **Public Redirect Route**: `/:code` dan `/r/:code` (di luar prefix `/api/v1`)
- **Autentikasi**: **Tidak ada** (*Zero-Login*). Seluruh endpoint bersifat publik dan dilindungi oleh rate limiter.
- **Format Body**: `application/json; charset=utf-8` (kecuali endpoint streaming binary download).
- **Timezone**: Seluruh timestamp pada response menggunakan format **ISO-8601 UTC** (`YYYY-MM-DDTHH:mm:ss.sssZ`).

### Amplop Response Standar (Success)
```json
{
  "code": 200,
  "status": "success",
  "message": "Deskripsi singkat hasil",
  "data": {}
}
```

### Amplop Response Standar (Error)
```json
{
  "code": 422,
  "status": "error",
  "errorCode": "VALIDATION_ERROR",
  "message": "Pesan error yang ramah pengguna",
  "details": [
    { "field": "customAlias", "reason": "Hanya boleh huruf, angka, garis bawah (_), dan tanda hubung (-)" }
  ]
}
```

---

## 2. Endpoint Sistem

### 2.1 Health Check
- **Method & Path**: `GET /api/v1/health`
- **Tujuan**: Memeriksa status server, koneksi MongoDB, serta ketersediaan binary `yt-dlp` dan `ffmpeg`.
- **Response `200 OK`**:
```json
{
  "code": 200,
  "status": "success",
  "message": "Service healthy",
  "data": {
    "service": "karyakutools-api",
    "uptimeSeconds": 1420,
    "database": "connected",
    "engines": {
      "ytDlp": { "available": true, "version": "2026.12.01" },
      "ffmpeg": { "available": true, "version": "7.1" }
    }
  }
}
```
*(Jika database terputus, kembalikan `503 Service Unavailable` dengan `database: "disconnected"`).*

---

## 3. Modul Short URL (`/api/v1/short-urls`)

### 3.1 Buat Short URL
- **Method & Path**: `POST /api/v1/short-urls`
- **Rate Limit**: 30 request / menit / IP.
- **Request Body**:
```json
{
  "originalUrl": "https://drive.google.com/file/d/1abcXYZ/view?usp=sharing",
  "customAlias": "soal_praktikum"
}
```
  - `originalUrl` *(required, string)*: URL valid `http://` atau `https://`, maks `2048` karakter, bukan domain sendiri, bukan IP lokal/private.
  - `customAlias` *(optional, string)*: Jika diisi, `3–64` karakter (`^[a-zA-Z0-9_-]{3,64}$`), bukan reserved slug. Jika kosong/dihilangkan, backend menghasilkan kode 7 karakter CSPRNG (`a-z0-9`).
- **Response `201 Created`**:
```json
{
  "code": 201,
  "status": "success",
  "message": "Short URL berhasil dibuat",
  "data": {
    "code": "soal_praktikum",
    "normalizedCode": "soal_praktikum",
    "shortUrl": "https://krt.id/soal_praktikum",
    "originalUrl": "https://drive.google.com/file/d/1abcXYZ/view?usp=sharing",
    "isCustomAlias": true,
    "createdAt": "2026-12-28T05:30:00.000Z"
  }
}
```
- **Possible Errors**: `400 INVALID_JSON`, `409 ALIAS_ALREADY_TAKEN`, `422 INVALID_URL`, `422 INVALID_ALIAS`, `422 RESERVED_ALIAS`, `429 RATE_LIMIT_EXCEEDED`.

### 3.2 Cek Ketersediaan Custom Alias
- **Method & Path**: `GET /api/v1/short-urls/check/:code`
- **Rate Limit**: 60 request / menit / IP.
- **Response `200 OK`**:
```json
{
  "code": 200,
  "status": "success",
  "message": "Status alias berhasil diperiksa",
  "data": {
    "code": "soal_uas",
    "normalizedCode": "soal_uas",
    "available": true,
    "reason": null
  }
}
```
  - Jika tidak tersedia, `available: false` dengan `reason`: `"ALREADY_TAKEN" | "RESERVED_ALIAS" | "INVALID_FORMAT"`.

### 3.3 Redirect Short URL
- **Method & Path**: `GET /:code` *(dan alias `GET /r/:code`)*
- **Response `302 Found`**:
  - Header `Location: <originalUrl>`
  - Header `Cache-Control: no-store, no-cache, must-revalidate`
  - Header `Referrer-Policy: no-referrer`
- **Jika tidak ditemukan / tidak aktif / expired**:
  - Mengembalikan `404 Not Found` (JSON jika `Accept: application/json`, atau redirect ke halaman frontend `/tools/short-url?notFound=:code`).

---

## 4. Modul Media Downloader (`/api/v1/downloader`)

Melayani **Tool #2 (TikTok)**, **Tool #3 (YouTube)**, dan **Tool #4 (CapCut)**.

### 4.1 Inspeksi URL & Daftar Format Tersedia
- **Method & Path**: `POST /api/v1/downloader/inspect`
- **Rate Limit**: 15 request / menit / IP.
- **Request Body**:
```json
{
  "platform": "youtube",
  "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
}
```
  - `platform` *(required)*: `"tiktok" | "youtube" | "capcut"`
  - `url` *(required, string)*: Wajib cocok dengan allowlist hostname platform yang dipilih.
- **Response `200 OK`**:
```json
{
  "code": 200,
  "status": "success",
  "message": "Metadata media berhasil diambil",
  "data": {
    "platform": "youtube",
    "title": "Contoh Judul Video",
    "author": "Nama Channel",
    "durationSeconds": 212,
    "thumbnailUrl": "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
    "formats": [
      {
        "id": "yt_mp4_1080",
        "label": "1080p Full HD",
        "qualityBadge": "HD",
        "type": "video",
        "ext": "mp4",
        "hasWatermark": false,
        "resolution": "1920x1080",
        "filesizeApproxBytes": 42500120,
        "downloadToken": "eyJwbGF0Zm9ybSI6InlvdXR1YmUi...<hmac>"
      },
      {
        "id": "yt_mp4_360",
        "label": "360p SD",
        "qualityBadge": "SD",
        "type": "video",
        "ext": "mp4",
        "hasWatermark": false,
        "resolution": "640x360",
        "filesizeApproxBytes": 11200400,
        "downloadToken": "eyJwbGF0Zm9ybSI6InlvdXR1YmUi...<hmac>"
      },
      {
        "id": "yt_mp3_192",
        "label": "MP3 Audio (192 kbps)",
        "qualityBadge": "AUDIO",
        "type": "audio",
        "ext": "mp3",
        "hasWatermark": false,
        "resolution": null,
        "filesizeApproxBytes": 5120000,
        "downloadToken": "eyJwbGF0Zm9ybSI6InlvdXR1YmUi...<hmac>"
      }
    ]
  }
}
```
  - **Standar format per platform**:
    - **TikTok**: `HD Tanpa Watermark (MP4)`, `SD Tanpa Watermark (MP4)`, `Dengan Watermark (MP4)` *(bila tersedia dari sumber)*, `Audio MP3`.
    - **YouTube**: Seluruh resolusi MP4 yang tersedia (`144p`, `240p`, `360p`, `480p`, `720p`, `1080p`, `1440p`, `2160p/4K`) + `Audio MP3 (128 kbps Hemat, 192 kbps Seimbang, 320 kbps Kualitas Tertinggi)`.
    - **CapCut**: `HD Tanpa Watermark (MP4)`, `SD Tanpa Watermark (MP4)` *(bila tersedia)*, `Audio MP3`.
  - Setiap `downloadToken` adalah token HMAC-SHA256 berumur **10 menit** yang mengikat `{ platform, url, formatSelector, ext, filename, mode, exp }`.

- **Possible Errors**: `422 INVALID_PLATFORM_URL`, `422 UNSUPPORTED_MEDIA_TYPE` (mis. livestream aktif / durasi > 7200 detik), `404 MEDIA_NOT_FOUND`, `502 UPSTREAM_EXTRACTION_FAILED`, `503 DOWNLOADER_ENGINE_UNAVAILABLE`, `429 RATE_LIMIT_EXCEEDED`.

### 4.2 Stream Download Media
- **Method & Path**: `GET /api/v1/downloader/download?token=<downloadToken>`
- **Rate Limit**: 10 request / menit / IP (dengan concurrency limiter global agar CPU/bandwidth server tidak jenuh).
- **Response `200 OK` (Binary Stream)**:
  - `Content-Type`: `video/mp4` atau `audio/mpeg`
  - `Content-Disposition`: `attachment; filename="<sanitized-title>.<ext>"`
  - `X-Content-Type-Options: nosniff`
  - `Cache-Control: no-store`
  - Body: Binary stream langsung dari `yt-dlp` / `ffmpeg`.
- **Possible Errors**: `400 MISSING_DOWNLOAD_TOKEN`, `401 INVALID_OR_EXPIRED_TOKEN`, `429 RATE_LIMIT_EXCEEDED`, `502 UPSTREAM_STREAM_FAILED`, `503 SERVER_BUSY`.

---

## 5. Katalog Kode Error Domain Spesifik

| HTTP | `errorCode` | Makna & Aksi Frontend |
| :---: | :--- | :--- |
| `400` | `INVALID_JSON` / `MISSING_DOWNLOAD_TOKEN` | Payload tidak valid; tampilkan pesan koreksi input. |
| `401` | `INVALID_OR_EXPIRED_TOKEN` | Token unduh sudah lewat 10 menit; minta pengguna klik "Ambil Video" ulang. |
| `404` | `SHORT_URL_NOT_FOUND` | Short code tidak ada atau nonaktif; tampilkan halaman tidak ditemukan. |
| `404` | `MEDIA_NOT_FOUND` | Video privat, dihapus, atau tautan salah. |
| `409` | `ALIAS_ALREADY_TAKEN` | Custom alias sudah dipakai orang lain; sorot input alias & sarankan variasi lain. |
| `422` | `VALIDATION_ERROR` | Error validasi field umum (`details[]` terisi). |
| `422` | `INVALID_URL` | URL tidak valid, protokol terlarang, IP lokal, atau loop ke domain sendiri. |
| `422` | `INVALID_ALIAS` | Format custom alias tidak sesuai aturan `3–64` char `[a-zA-Z0-9_-]`. |
| `422` | `RESERVED_ALIAS` | Alias memakai kata sistem yang dilindungi. |
| `422` | `INVALID_PLATFORM_URL` | URL tidak sesuai dengan platform (mis. tempel link IG di YouTube downloader). |
| `422` | `UNSUPPORTED_MEDIA_TYPE` | Livestream aktif atau durasi melebihi batas aman server (maks 2 jam). |
| `429` | `RATE_LIMIT_EXCEEDED` | Terlalu banyak permintaan; tampilkan cooldown dari header `Retry-After`. |
| `502` | `UPSTREAM_EXTRACTION_FAILED` / `UPSTREAM_STREAM_FAILED` | Platform sumber sedang membatasi akses atau berubah struktur; tampilkan tombol coba lagi. |
| `503` | `DOWNLOADER_ENGINE_UNAVAILABLE` / `SERVER_BUSY` | `yt-dlp`/`ffmpeg` belum terpasang atau antrean download penuh sementara. |

---

## 6. Tools Tanpa Endpoint Backend (100% Client-Side)

Untuk menegaskan prinsip **Zero-Upload Privacy**, daftar berikut secara sengaja **TIDAK memiliki endpoint backend**:
- Tool #5: AI Remove Background
- Tool #6: Video to MP3 Converter
- Tool #7: AI Image Upscaler HD / 4K
- Tool #8: Realtime Text to QR Code
- Tool #9: Secure Password Generator
