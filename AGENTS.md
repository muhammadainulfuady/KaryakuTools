# AGENTS.md — KaryakuTools

Dokumen ini adalah **Single Source of Truth** tingkat tertinggi yang wajib dibaca dan dipatuhi oleh setiap developer maupun AI agent pada setiap iterasi pengerjaan **KaryakuTools**.

---

## 1. Visi Produk

**KaryakuTools** adalah platform utilitas web **open-source, 100% gratis, tanpa login/registrasi, dan privacy-first** yang menyatukan 9 alat harian penting dalam satu antarmuka cepat:
1. **Short URL** (custom alias tanpa batas & tanpa akun)
2. **TikTok Video Downloader** (HD/SD tanpa watermark, dengan watermark, MP3)
3. **YouTube Video Downloader** (MP4 multi-resolusi 144p hingga tertinggi & MP3)
4. **CapCut Video Downloader** (HD/SD tanpa watermark & MP3)
5. **AI Remove Background** (100% client-side di browser)
6. **Video to MP3 Converter** (100% client-side di browser)
7. **AI Image Upscaler HD/4K** (100% client-side di browser)
8. **Realtime Text to QR Code** (kustomisasi warna, 100% client-side)
9. **Secure Password Generator** (CSPRNG kriptografis, 100% client-side)

Masalah utama yang diselesaikan adalah tingginya biaya/batasan kuota layanan pihak ketiga (seperti batas custom alias short URL), risiko privasi saat mengunggah foto/video pribadi ke server asing, serta pengalaman iklan/login yang mengganggu pada situs utilitas gratis.

---

## 2. Aturan Bisnis Wajib (Domain Invariants)

Aturan berikut bersifat **mutlak (non-negotiable)** dan tidak boleh dilanggar dalam kondisi apa pun:

1. **Zero-Login & Gratis Selamanya**: Seluruh 9 tools wajib dapat diakses langsung tanpa autentikasi, registrasi, paywall, atau pembatasan kuota pembuatan per akun.
2. **Zero-Upload Privacy untuk Media & Data Lokal**: Tools **#5 (Remove Background)**, **#6 (Video to MP3)**, **#7 (Image Upscaler)**, **#8 (QR Code)**, dan **#9 (Password Generator)** wajib dijalankan **100% di sisi browser pengguna (Client-Side WASM/WebGPU/Web Crypto)**. Dilarang membuat endpoint backend yang menerima, menyimpan, atau mencatat file foto, video, teks QR, maupun password dari 5 tools tersebut.
3. **Zero-Disk-Retention untuk Video Downloader**: Backend downloader (**#2 TikTok**, **#3 YouTube**, **#4 CapCut**) wajib mengalirkan file secara *stream-through* ke HTTP response. Jika proses merge `ffmpeg` (misal YouTube 1080p/4K) membutuhkan file temporer, file tersebut wajib dibuat dengan nama acak `crypto.randomBytes`, langsung dihapus di blok `finally` begitu stream selesai/terputus, dan dilindungi sweeper otomatis (maksimal umur file temporer 5 menit).
4. **Short URL Immutability & Case-Insensitive Uniqueness**:
   - Custom alias tidak dibatasi jumlahnya per pengguna, tetapi bersifat **first-come, first-served** dan **immutable** setelah tersimpan (tidak ada endpoint overwrite/delete publik tanpa kepemilikan akun, mencegah pembajakan link orang lain).
   - Uniqueness dicek pada kolom `normalizedCode` (lowercase) dengan MongoDB `UNIQUE` index agar `Soal_UAS` dan `soal_uas` tidak pernah bentrok.
   - Format custom alias: hanya `a-z`, `A-Z`, `0-9`, `_`, `-` dengan panjang **3–64 karakter**.
   - Auto-generated code: 7 karakter acak (`a-z`, `0-9`) menggunakan CSPRNG (`crypto.randomBytes`), dengan retry otomatis jika terjadi collision.
5. **Reserved Slugs Protection**: Custom alias dilarang memakai nama route sistem/aplikasi: `api`, `r`, `tools`, `short-url`, `tiktok`, `youtube`, `capcut`, `remove-bg`, `video-to-mp3`, `upscale`, `qr-code`, `password`, `about`, `privacy`, `health`, `assets`, `static`, `favicon.ico`, `robots.txt`, `sitemap.xml`, `admin`, `login`, `dashboard`.
6. **Short URL Redirect Wajib HTTP 302**: Pengalihan short URL wajib memakai **`302 Found`** (bukan `301`) agar browser tidak melakukan cache permanen sehingga link berbahaya atau kedaluwarsa masih dapat dinonaktifkan sewaktu-waktu.
7. **URL Safety, Anti-XSS & Anti-Command-Injection**:
   - Short URL hanya menerima protokol `http://` dan `https://`, menolak `javascript:`, `data:`, `file:`, menolak alamat IP private/loopback, dan menolak URL yang mengarah ke domain/host KaryakuTools sendiri (anti infinite redirect loop).
   - Downloader wajib memvalidasi domain target terhadap **allowlist resmi** (`tiktok.com`, `vm.tiktok.com`, `vt.tiktok.com`, `youtube.com`, `youtu.be`, `m.youtube.com`, `music.youtube.com`, `capcut.com`, `capcut.net`) sebelum diteruskan ke engine extractor.
   - Pemanggilan eksternal `yt-dlp` dan `ffmpeg` **WAJIB** menggunakan `child_process.spawn(bin, argsArray)` dengan pemisah argumen `--` (dilarang keras menggunakan `exec` atau shell string interpolation).
   - Endpoint download (`GET /api/v1/downloader/download`) wajib memverifikasi **HMAC-signed ephemeral token** (berlaku maks 10 menit) yang diterbitkan oleh `/inspect`, agar tidak bisa disalahgunakan sebagai open proxy.
8. **Zero-Tracking Redirect (Tanpa Log Klik di v1.0)**: Pengalihan short URL tidak boleh menyimpan alamat IP, User-Agent, referrer, maupun log klik pengunjung ke database. Redirect berjalan sebagai operasi *read-only* murni demi privasi dan kecepatan maksimal.
9. **CSPRNG Tanpa Modulo Bias untuk Password Generator**: Wajib menggunakan `window.crypto.getRandomValues()` dengan teknik *rejection sampling* (dilarang memakai `Math.random()`).
10. **Client-Side Memory & Stability Guard**: Tools WASM/AI wajib menegakkan batas aman agar browser tidak crash (OOM):
    - Remove Background: maks ukuran file **15 MB**, auto-downscale internal jika dimensi melebihi **4096 px** sisi terpanjang.
    - Video to MP3: maks ukuran file **200 MB** di browser.
    - Image Upscaler: menggunakan *tiled processing* dengan batas dimensi output maksimal **4096 × 4096 px (4K)** dan dimensi input maksimal **2048 × 2048 px**.

---

## 3. Pedoman UI/UX

- **Instant Utility First**: Begitu pengguna membuka sebuah tool, area kerja utama (input URL / dropzone file / generator) langsung berada *above the fold* tanpa modal onboarding, banner login, atau pop-up pengganggu.
- **Transparansi Privasi Visual**: Setiap tool client-side menampilkan lencana ringkas (`100% Diproses di Browser`) sehingga pengguna yakin file pribadinya tidak pernah diunggah ke server.
- **Minimalis & Anti-Clutter**: Gunakan *progressive disclosure* (tooltip `(i)` atau panel lanjutan terlipat) untuk penjelasan teknis/opsi lanjutan agar tampilan tetap bersih.
- **Feedback Jelas untuk Proses Berat**: Operasi AI (download model pertama kali, inferensi) dan konversi video wajib menampilkan status tahapan, progress bar nyata, estimasi/indikator aktif, serta tombol **Batal (Cancel)**.
- **Responsif & Aksesibel**: Wajib nyaman di mobile (`375px`), tablet (`768px`), dan desktop (`1280px+`); target sentuh minimal `44×44px`, rasio kontras teks minimal **WCAG AA (4.5:1)**, serta navigasi keyboard (`focus-visible`, `Escape`).

---

## 4. Batasan Kerja Agent

1. **Spec-Driven Discipline**: Jangan menulis kode fitur sebelum dokumen spesifikasi terkait diselaraskan. Jika ada perubahan aturan bisnis, kontrak API, atau skema DB di tengah pengerjaan, perbarui file `.md` di `agents/` agar tidak terjadi drift.
2. **Jangan Mengubah Scope Tanpa Konfirmasi**: Dilarang menambahkan fitur login/akun, database tambahan, iklan, atau layanan pihak ketiga berbayar tanpa persetujuan eksplisit user.
3. **Verifikasi Wajib per Fase**:
   - Backend: wajib lulus `npm run typecheck`, `npm test` (unit test untuk seluruh service, validator, domain invariants, dan security guard), serta `npm run build`.
   - Frontend: wajib lulus `npm run typecheck`, `npm run lint`, `npm test`, dan `npm run build`.
4. **Kebersihan Rahasia & Repo**: Dilarang keras menyimpan `MONGODB_URI` produksi, `DOWNLOAD_TOKEN_SECRET`, cookie pribadi, atau file media hasil uji coba di dalam repositori git maupun dokumentasi `.md`.
