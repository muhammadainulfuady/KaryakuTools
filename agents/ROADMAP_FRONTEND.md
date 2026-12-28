# Frontend Execution Roadmap — KaryakuTools

Setiap fase wajib diselesaikan berurutan, lulus gerbang verifikasi (`npm run typecheck`, `npm run lint`, `npm test`, `npm run build`), dan mengikuti `DESIGN_SYSTEM.md`, `COMPONENT_ARCHITECTURE.md`, serta standar **antislop (Mode DURING)**.

> **Mode Learning-by-Doing (Co-Build)**: Setiap fase yang memerlukan inisialisasi proyek atau pemasangan paket baru (`F01`, `F05`, `F07`, `F08`, `F09`, dst.) wajib menyertakan **Panduan Manual Step-by-Step (Install, Setup & Verifikasi)** sehingga Anda bisa ikut menjalankan setup sendiri dan memahami fungsi setiap library sebelum/saat menulis kode.

---

## Phase F01 — Frontend Bootstrap, Design Tokens & Base Accessibility Layer
- [ ] Inisialisasi `frontend/` (Vite + React 19 + TypeScript + Tailwind CSS v4 + React Router + Boxicons + Vitest + Testing Library).
- [ ] Muat font `Plus Jakarta Sans` & `IBM Plex Mono` tanpa render-blocking, serta atur `<html lang="id">` dan `<title>` unik per halaman.
- [ ] Implementasi `src/styles/tokens.css` & `src/styles/global.css`:
  - Seluruh CSS Custom Properties Light Mode (`:root`) & Dark Mode (`[data-theme="dark"]`) sesuai rasio WCAG AA di `DESIGN_SYSTEM.md`.
  - Base layer `cursor: pointer` untuk elemen interaktif aktif & `cursor: not-allowed` untuk `:disabled`.
  - Aturan `:focus-visible` kontras tinggi dan dukungan `@media (prefers-reduced-motion: reduce)`.
- [ ] Implementasi script anti-flash tema di `index.html` + `ThemeContext` & `useTheme`.
- [ ] Verifikasi: `npm run typecheck`, `npm run lint`, `npm run build`.

## Phase F02 — Reusable UI Primitives & Responsive App Shell
- [ ] Bangun seluruh komponen dasar di `src/components/ui/`: `Button`, `Input`, `Textarea`, `Select`, `Switch`, `Slider`, `Tabs`, `Alert`, `Badge`, `ProgressBar`, `FileDropzone`, `BeforeAfterSlider`, `CopyButton`, `Disclosure`, `EmptyState`, `Skeleton`.
- [ ] Bangun komponen layout di `src/components/layout/`: `AppShell` (dengan skip-link), `TopNavbar`, `ToolSidebar` (grup Browser vs Server, collapsible desktop dengan `aria-expanded`, mobile drawer berlabel "Menu" dengan `Escape` & focus restore), `ToolHeader`, `PrivacyBadge`, `ThemeToggle`, `Footer`.
- [ ] Verifikasi visual & keyboard di kedua tema (Light & Dark) serta 3 lebar layar (`375px`, `768px`, `1280px`).
- [ ] Verifikasi: `npm run typecheck`, `npm run lint`, `npm run build`.

## Phase F03 — Landing Hub, Privacy Page & API Client
- [ ] Implementasi `src/lib/apiClient.ts` terketik ketat sesuai `API_CONTRACT.md` beserta pemetaan error domain ke pesan bahasa Indonesia yang ramah.
- [ ] Implementasi `src/data/toolsCatalog.ts` (sumber kebenaran tunggal daftar 9 tools, rute, ikon Boxicons, kategori privasi).
- [ ] Bangun `HomePage` (`/`): header ringkas, pencarian real-time yang benar-benar memfilter katalog + filter kategori (`Semua`, `Diproses di Browser`, `Server`), katalog 9 tools responsif 1/2/3 kolom dengan navigasi 1 klik.
- [ ] Bangun `PrivacyPage` (`/privacy`) dan `NotFoundPage` (`*`).
- [ ] Verifikasi: pencarian & filter berfungsi nyata, 0 dead links, `typecheck` + `lint` + `build` lulus.

## Phase F04 — Tool #1: Short URL (`/tools/short-url`)
- [ ] Bangun `ShortUrlPage` dengan input URL tujuan dan input opsional custom alias (`prefix` domain short URL).
- [ ] Integrasikan cek ketersediaan alias real-time (`useDebounce` 350ms + `AbortController` ke `GET /api/v1/short-urls/check/:code`) dengan status ikon + teks (`Tersedia`, `Sudah dipakai`, `Kata sistem`, `Format tidak valid`).
- [ ] Integrasikan submit ke `POST /api/v1/short-urls` (mendukung custom alias maupun kosong untuk kode acak 7 karakter).
- [ ] Tampilkan `ShortUrlResultCard`: link pendek dalam `IBM Plex Mono`, `CopyButton`, tombol buka di tab baru, dan tombol **"Buat QR Code"** menuju `/tools/qr-code?text=...`.
- [ ] Verifikasi: semua error state (`409`, `422`, `429`, offline) tampil jelas; `typecheck` + `lint` + `build` lulus.

## Phase F05 — Tool #9 (Password Generator) & Tool #8 (Realtime QR Code)
- [ ] Implementasi `src/engines/passwordGen.ts` (CSPRNG `crypto.getRandomValues` + rejection sampling bebas modulo bias + Fisher-Yates + kalkulasi entropi) dan tulis unit test lengkap (`passwordGen.test.ts`).
- [ ] Bangun `PasswordGenPage` (`/tools/password`): output mono besar, tombol Salin & Buat Ulang, slider panjang `8–128`, switch set karakter + hindari karakter mirip, `StrengthMeter`, dan mode batch 5 password.
- [ ] Implementasi `src/engines/qrCode.ts` (`qr-code-styling` + kalkulator rasio kontras WCAG).
- [ ] Bangun `QrCodePage` (`/tools/qr-code`): baca opsional query `?text=`, preview QR real-time (<50ms), pemilih warna foreground/background + preset, peringatan kontras otomatis (`< 3:1`), panel lipat Opsi Lanjutan (gaya dots, margin, error correction `L/M/Q/H`), dan unduh PNG / SVG.
- [ ] Verifikasi: unit test lulus, QR & Password bekerja 100% offline (0 network request), `typecheck` + `lint` + `build` lulus.

## Phase F06 — Tools #2, #3 & #4: TikTok, YouTube & CapCut Downloader
- [ ] Bangun komponen bersama `src/components/tools/downloader/DownloaderWorkspace.tsx`: input URL + validasi domain awal di klien, state loading inspeksi, preview metadata (thumbnail berskala tetap/anti-CLS, judul, durasi, kreator), pengelompokan daftar format (Video MP4 vs Audio MP3), dan tombol unduh native (`GET /api/v1/downloader/download?token=...`).
- [ ] Bangun `TikTokDownloaderPage` (`/tools/tiktok`), `YouTubeDownloaderPage` (`/tools/youtube`), dan `CapCutDownloaderPage` (`/tools/capcut`) menggunakan konfigurasi platform masing-masing.
- [ ] Tangani state error token kedaluwarsa (`401`), video privat (`404`), batas durasi (`422`), dan rate limit (`429`) dengan tombol aksi ulang yang jelas.
- [ ] Verifikasi: terhubung penuh dengan Backend API, `typecheck` + `lint` + `build` lulus.

## Phase F07 — Tool #6: Video to MP3 Converter (`/tools/video-to-mp3`)
- [ ] Implementasi lazy engine `src/engines/videoToMp3.ts` berbasis `@ffmpeg/ffmpeg` (single-threaded WASM core agar aman di semua browser), guard batas `200 MB`, pilihan bitrate `128 / 192 / 320 kbps`, progress callback, dan pembatalan (`terminate`).
- [ ] Bangun `VideoToMp3Page`: `FileDropzone` (`MP4/WebM/MOV/MKV`), pemilih bitrate berlabel ramah (`Hemat` / `Seimbang` / `Kualitas Tertinggi`), `ProgressBar` + tombol Batal, pemutar `<audio controls>` pratinjau hasil, dan tombol unduh `.mp3` (dengan pembersihan `URL.revokeObjectURL`).
- [ ] Verifikasi: konversi nyata video lokal berhasil, 0 upload ke server di Network Tab, `typecheck` + `lint` + `build` lulus.

## Phase F08 — Tool #5: AI Remove Background (`/tools/remove-bg`)
- [ ] Implementasi lazy engine `src/engines/removeBg.ts` berbasis `@imgly/background-removal` (ONNX Web), guard maks `15 MB` & auto-downscale internal >`4096px`, progress terpisah (unduh model AI vs pemrosesan gambar), pembatalan, serta helper Canvas pengganti warna latar belakang solid.
- [ ] Bangun `RemoveBgPage`: `FileDropzone` (`JPG/PNG/WebP`), `ProgressBar` + tombol Batal, `BeforeAfterSlider` dengan latar papan catur transparan, `BackgroundColorPicker` (Transparan, Putih, Merah, Biru, Custom), dan unduh `PNG` transparan atau `JPG` latar solid.
- [ ] Verifikasi: uji foto dengan background warna solid & kompleks, 0 upload ke server di Network Tab, `typecheck` + `lint` + `build` lulus.

## Phase F09 — Tool #7: AI Image Upscaler HD / 4K (`/tools/upscale`)
- [ ] Implementasi lazy engine `src/engines/upscaler.ts` berbasis `upscaler` (ESRGAN Super-Resolution) dengan *tiled processing* (`patchSize: 64`, `padding: 4`), guard input maks `2048×2048px` & batas aman output `4096×4096px`, progress per-tile, dan `AbortSignal`.
- [ ] Bangun `UpscalerPage`: `FileDropzone`, pilihan faktor pembesaran `2x (HD)` / `4x (Ultra HD / 4K)` dengan kalkulasi otomatis dimensi target sebelum mulai, `ProgressBar` + tombol Batal, `BeforeAfterSlider` zoomable, info dimensi awal vs akhir, dan ekspor `PNG` / `JPG`.
- [ ] Verifikasi: uji pembesaran gambar buram tanpa crash tab, 0 upload ke server di Network Tab, `typecheck` + `lint` + `build` lulus.

## Phase F10 — Responsive, Accessibility, Dual-Theme & Antislop Delivery Gate
- [ ] Jalankan verifikasi penuh `npm run typecheck`, `npm run lint`, `npm test`, dan `npm run build` (cek ukuran bundle awal — engine AI/WASM harus terpisah di chunk lazy).
- [ ] Uji click-through setiap halaman, tombol, form, pencarian, filter, drawer mobile, dan toggle Light/Dark Mode di `375px`, `768px`, dan `1280px` (0 error console, 0 horizontal overflow).
- [ ] Verifikasi keyboard-only navigation (`Tab`, `Enter`, `Space`, `Escape`) dan kontras WCAG AA di Light & Dark Mode.
- [ ] Verifikasi Network Tab untuk Tools #5–#9 (0 byte file pengguna dikirim ke backend).
- [ ] Tandai seluruh fase frontend selesai di `ROADMAP.md`.
