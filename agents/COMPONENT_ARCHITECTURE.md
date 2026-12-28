# Component Architecture — KaryakuTools

## 1. Prinsip Pemisahan Arsitektur Frontend

Frontend KaryakuTools dibangun dengan **React 19 + Vite + TypeScript + Tailwind CSS v4 + Boxicons** mengikuti 4 lapisan tegas:

```text
Pages (Route & Layout Composition)
  └── Domain Components (Fitur spesifik per tool)
        ├── UI Primitives (Komponen generik tanpa logika bisnis)
        └── Client Engines / API Client (Logika komputasi WASM/AI & HTTP)
```

**Aturan Keras**:
1. Komponen di `src/components/ui/` **dilarang** mengimpor `apiClient`, engine WASM/AI, atau state domain spesifik.
2. Seluruh engine berat (`@imgly/background-removal`, `@ffmpeg/ffmpeg`, `upscaler`) **wajib dimuat secara lazy (`dynamic import()`)** agar halaman awal dan tool ringan (Short URL, Password, QR) tidak pernah mengunduh ratusan KB/MB kode AI/WASM.
3. Setiap halaman tool di-lazy-load menggunakan `React.lazy()` + `Suspense` dengan fallback skeleton yang serasi.

---

## 2. Peta Routing Halaman

| Path | Halaman | Mode Proses | Deskripsi Singkat |
| :--- | :--- | :--- | :--- |
| `/` | `HomePage` | Hub | Katalog 9 tools dengan pencarian instan & filter kategori (`Semua`, `Diproses di Browser`, `Server`) |
| `/tools/short-url` | `ShortUrlPage` | Server + MongoDB | Buat short URL custom alias / random + salin + tombol langsung buat QR Code |
| `/tools/tiktok` | `TikTokDownloaderPage` | Server (`yt-dlp`) | Download video TikTok HD/SD tanpa watermark, watermark, MP3 |
| `/tools/youtube` | `YouTubeDownloaderPage` | Server (`yt-dlp`+`ffmpeg`) | Download video YouTube multi-resolusi (144p s/d tertinggi) & MP3 |
| `/tools/capcut` | `CapCutDownloaderPage` | Server (`yt-dlp`/adapter) | Download video/template CapCut HD/SD tanpa watermark & MP3 |
| `/tools/remove-bg` | `RemoveBgPage` | 100% Browser (ONNX) | Hapus background foto + ganti warna latar solid + Before/After |
| `/tools/video-to-mp3` | `VideoToMp3Page` | 100% Browser (FFmpeg.wasm) | Ekstrak MP3 dari file video lokal (128/192/320 kbps) + audio preview |
| `/tools/upscale` | `UpscalerPage` | 100% Browser (ESRGAN) | Perbesar & jernihkan gambar 2x/4x hingga 4K (tiled) + Before/After |
| `/tools/qr-code` | `QrCodePage` | 100% Browser (Canvas/SVG) | Realtime Text/URL ke QR Code + kustom warna + cek kontras + PNG/SVG |
| `/tools/password` | `PasswordGenPage` | 100% Browser (Web Crypto) | Generator password CSPRNG + entropi bit + batch mode |
| `/privacy` | `PrivacyPage` | Statis | Penjelasan transparan cara kerja Zero-Upload & Zero-Tracking |
| `*` | `NotFoundPage` | Statis | Halaman 404 dengan tautan kembali ke Hub |

*(Catatan: Route redirect short URL `/:code` dan `/r/:code` ditangani oleh Backend API, bukan oleh React SPA.)*

---

## 3. UI Primitives (`src/components/ui/`)

Seluruh halaman wajib menyusun antarmuka dari komponen dasar berikut:

| Komponen | Prop Kunci | Catatan Aksesibilitas |
| :--- | :--- | :--- |
| `Button` | `variant` (`primary`, `secondary`, `ghost`, `danger`), `size` (`sm`, `md`, `lg`), `loading`, `leftIcon` | Native `<button>`, min height `44px`, `aria-busy` saat loading |
| `Input` | `label`, `id`, `error`, `hint`, `prefix`, `suffix` | Wajib punya `<label htmlFor>` terlihat & `aria-describedby` untuk error |
| `Textarea` | `label`, `id`, `maxLength`, `showCount`, `error` | Penghitung karakter live & label jelas |
| `Select` | `label`, `options`, `value`, `onChange` | Native `<select>` agar optimal di mobile & keyboard |
| `Switch` | `label`, `checked`, `onChange`, `description` | `role="switch"`, `aria-checked`, area klik >= `44px` |
| `Slider` | `label`, `min`, `max`, `step`, `value`, `valueDisplay` | Native `<input type="range">` dengan nilai terbaca jelas |
| `Tabs` | `items`, `activeId`, `onChange` | `role="tablist"`, `role="tab"`, navigasi panah kiri/kanan |
| `Alert` | `variant` (`info`, `success`, `warning`, `error`), `title`, `children`, `action` | `role="alert"` untuk error, ikon Boxicons + teks (tidak warna saja) |
| `Badge` | `variant` (`browser`, `server`, `neutral`, `success`, `warning`), `icon` | Khusus label status fungsional |
| `ProgressBar` | `value` (`0–100` atau `indeterminate`), `stageLabel`, `onCancel` | `role="progressbar"`, `aria-valuenow`, tombol Batal terintegrasi |
| `FileDropzone` | `accept`, `maxSizeBytes`, `onFileSelect`, `error`, `disabled` | Drag-and-drop + tombol pilih file keyboard-accessible |
| `BeforeAfterSlider` | `beforeSrc`, `afterSrc`, `beforeLabel`, `afterLabel`, `checkerboard` | Mendukung drag mouse, touch swipe, dan tombol panah keyboard |
| `CopyButton` | `text`, `label`, `copiedLabel` | Feedback visual & `aria-live="polite"` saat tersalin |
| `Disclosure` | `title`, `defaultOpen`, `children` | Native `<details>/<summary>` untuk opsi lanjutan / info `(i)` |
| `EmptyState` | `icon`, `title`, `description`, `action` | Menyatakan kondisi dan langkah pertama |
| `Skeleton` | `className` | Placeholder dimensi tetap (anti CLS) |

---

## 4. Layout Components (`src/components/layout/`)

1. **`AppShell`**: Kerangka utama aplikasi dengan skip-to-content link (`<a href="#main-content">`), `TopNavbar`, `ToolSidebar` (desktop), `<main id="main-content">`, dan `Footer` ringkas.
2. **`TopNavbar`**:
   - Kiri: tombol buka menu berlabel **"Menu"** (mobile/tablet) + identitas teks **KaryakuTools** (`<a href="/">`).
   - Kanan: tautan langsung ke `/privacy` + `ThemeToggle` (Light/Dark).
   - Tanpa link mati atau tautan ke halaman yang tidak ada.
3. **`ToolSidebar`**:
   - Dikelompokkan menjadi 2 grup fungsional yang jelas:
     - **Diproses di Browser** (5 tools: Remove BG, Video ke MP3, Upscale HD/4K, QR Code, Password)
     - **Server & Utilitas Web** (4 tools: Short URL, TikTok, YouTube, CapCut)
   - Penanda halaman aktif menggunakan bentuk latar + teks tegas + ikon (tetap jelas saat sidebar dilipat di desktop).
   - Tombol lipat sidebar memiliki `aria-expanded`; di mobile tampil sebagai slide-over sheet dengan backdrop, tombol tutup, `Escape` untuk menutup, dan fokus kembali ke tombol pemicu.
4. **`ToolHeader`**: Header konsisten di atas setiap halaman tool: `<h1>` judul tool, deskripsi 1 kalimat spesifik, dan 1 `PrivacyBadge` fungsional.
5. **`ThemeToggle`**: Toggle 2 arah (Light / Dark) yang menyimpan preferensi ke `localStorage`, mengikuti `prefers-color-scheme` pada kunjungan pertama, dan menulis atribut `data-theme` sebelum render (anti flash theme).

---

## 5. Domain Components & Client-Side Engines

### 5.1 Struktur Domain Components (`src/components/tools/`)
- `downloader/DownloaderWorkspace.tsx`: Komponen bersama yang dapat dipakai ulang oleh **TikTok**, **YouTube**, dan **CapCut** (menerima konfigurasi `platform`, placeholder URL, daftar contoh domain valid, serta pengelompokan tab Video vs Audio MP3) agar tidak ada duplikasi kode antara 3 halaman downloader.
- `shortUrl/ShortUrlResultCard.tsx`: Menampilkan link pendek, `CopyButton`, dan tombol **"Buat QR Code"** yang meneruskan URL via query `/tools/qr-code?text=<encodedShortUrl>`.
- `removeBg/BackgroundColorPicker.tsx`: Preset warna latar pas foto (Transparan, Putih, Merah `#DC2626`, Biru `#2563EB`, Custom) yang me-render gabungan ke `<canvas>` untuk pratinjau & ekspor JPG/PNG.
- `upscaler/UpscaleResultView.tsx`: Info resolusi awal vs akhir (`480×360 → 1920×1440`), `BeforeAfterSlider`, dan pilihan format unduh (`PNG` / `JPG 95%`).
- `qrCode/ContrastWarning.tsx`: Menghitung rasio kontras warna foreground vs background QR secara real-time dan memunculkan `Alert` peringatan bila `< 3.0:1`.
- `password/StrengthMeter.tsx`: Menampilkan bar kekuatan 4 tingkat + nilai entropi (bit) + label teks jelas (`Lemah`, `Cukup`, `Kuat`, `Sangat Kuat`).

### 5.2 Isolated Client-Side Engines (`src/engines/`)

| File Engine | Library / API | Tanggung Jawab & Kontrak |
| :--- | :--- | :--- |
| `passwordGen.ts` | Web Crypto (`crypto.getRandomValues`) | Generate password bebas modulo bias (rejection sampling), Fisher-Yates shuffle, kalkulasi entropi bit. Murni fungsi deterministik/testable. |
| `qrCode.ts` | `qr-code-styling` | Konfigurasi & render QR ke container DOM, update real-time, ekspor Blob PNG & SVG, utilitas cek kontras WCAG. |
| `videoToMp3.ts` | `@ffmpeg/ffmpeg` + `@ffmpeg/util` | Lazy-load single-threaded WASM core, validasi maks 200 MB, jalankan konversi `-vn -c:a libmp3lame -b:a <bitrate>k`, callback progress 0–100%, dukungan `AbortSignal` / terminate. |
| `removeBg.ts` | `@imgly/background-removal` | Lazy-load model ONNX (cache otomatis browser), validasi maks 15 MB & auto-downscale internal >4096px, callback progress tahap download model vs inferensi, dukungan pembatalan, helper komposisi background solid di Canvas. |
| `upscaler.ts` | `upscaler` + `@upscalerjs/esrgan-medium` (atau `esrgan-slim`) | Lazy-load model TF.js/WebGL, validasi input maks `2048×2048px` & output maks `4096×4096px`, *patch/tiled processing* (`patchSize: 64`, `padding: 4`) dengan progress per-tile dan dukungan `AbortSignal`. |

---

## 6. Hooks, State & API Client

- **State Management**: Tidak memerlukan Redux/Zustand berat karena setiap tool berdiri mandiri (*zero-login, no cross-page mutable store*). Cukup React state lokal + `ThemeContext` (ringan, hanya tema) + URL query params (mis. `/tools/qr-code?text=...` untuk handoff dari Short URL).
- **Custom Hooks (`src/hooks/`)**:
  - `useTheme()`: baca/ubah tema Light/Dark + sinkronisasi `localStorage` & `<html data-theme>`.
  - `useDebounce<T>(value, delayMs)`: untuk cek ketersediaan custom alias Short URL (delay 350ms).
  - `useAbortableTask()`: membungkus `AbortController`, status (`idle | loading | processing | success | error | cancelled`), progress percentage, stage message, dan fungsi `cancel()`.
- **API Client (`src/lib/apiClient.ts`)**:
  - Wrapper tipis di atas `fetch` dengan `VITE_API_BASE_URL`, timeout default, dan parsing amplop error standar (`AppApiError` membawa `code`, `errorCode`, `message`, `details`).
  - Menyediakan fungsi terketik ketat:
    - `checkHealth()`
    - `createShortUrl(payload)`
    - `checkAliasAvailability(code, signal)`
    - `inspectMediaUrl(platform, url, signal)`
    - `buildDownloadUrl(token)` (mengembalikan URL absolut `GET /api/v1/downloader/download?token=...` untuk memicu native browser download).
