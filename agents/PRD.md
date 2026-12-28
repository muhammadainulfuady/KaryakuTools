# Product Requirements Document (PRD) — KaryakuTools

## 1. Latar Belakang & Tujuan Produk

Pengguna internet sehari-hari—pelajar, mahasiswa, kreator konten, pekerja kantoran, hingga developer—sering membutuhkan alat-alat kecil seperti memperpendek link dengan nama kustom, mengunduh video media sosial untuk referensi, menghapus background foto, mengubah video menjadi MP3, menjernihkan gambar buram, membuat QR Code, dan membuat password aman.

Namun, layanan yang ada saat ini umumnya memiliki 3 masalah utama:
1. **Batasan Paywall & Wajib Login**: Layanan short URL (seperti Bitly) membatasi jumlah custom alias gratis dan mewajibkan pembuatan akun.
2. **Risiko Privasi Data Pribadi**: Situs remove background atau image upscaler gratis mengharuskan pengguna mengunggah foto pribadi ke server pihak ketiga tanpa jaminan data dihapus.
3. **Pengalaman Lambat & Penuh Gangguan**: Banyak situs downloader atau converter penuh iklan pop-up, redirect palsu, dan memaksa pengguna berpindah-pindah banyak website.

**Tujuan KaryakuTools**:
Menyediakan **satu aplikasi web open-source, gratis, tanpa login, cepat, dan privacy-first** yang memproses file pribadi pengguna **100% langsung di browser (Zero-Upload)** dan menyediakan backend ringan yang aman khusus untuk Short URL dan Video Downloader.

---

## 2. Target Pengguna (Personas)

| Persona | Kebutuhan Utama |
| :--- | :--- |
| **Mahasiswa & Pelajar** | Membuat custom short URL bebas (`soal_praktikum`, `soal_uas`, `materi_minggu3`), menghapus background pas foto, membuat QR Code untuk presentasi/poster. |
| **Kreator Konten & UMKM** | Mengunduh video referensi TikTok/YouTube/CapCut tanpa watermark atau mengambil audionya (MP3), menjernihkan gambar produk ke HD/4K, menghapus background foto produk. |
| **Pengguna Umum & Developer** | Membuat password kuat secara instan, mengonversi video dari perangkat sendiri ke MP3 langsung di browser (tanpa mengunggah file ke server), serta dapat melakukan *self-hosting* karena proyek bersifat open-source. |

---

## 3. Daftar Fitur Utama, User Stories & Acceptance Criteria (MVP v1.0)

### Tool 1: Short URL (Server-Assisted + MongoDB)
- **User Story**: Sebagai pengguna tanpa akun, saya ingin memperpendek URL panjang menggunakan custom alias sesuka hati (seperti `soal_praktikum`, `soal_uas`) tanpa batas jumlah pemakaian, atau membiarkan sistem membuatkan kode acak.
- **Acceptance Criteria**:
  - [ ] Pengguna dapat memasukkan URL asli (`http://` atau `https://`) dan opsional custom alias (`3–64` karakter: huruf, angka, `_`, `-`).
  - [ ] Cek ketersediaan custom alias berjalan secara real-time (debounced) sebelum submit.
  - [ ] Custom alias tidak dapat menimpa alias yang sudah ada (mengembalikan error `409 ALIAS_ALREADY_TAKEN`) dan menolak reserved slugs (`422 RESERVED_ALIAS`).
  - [ ] URL berbahaya (`javascript:`, `data:`) dan URL domain KaryakuTools sendiri ditolak (`422 INVALID_URL`).
  - [ ] Setelah dibuat, pengguna mendapat link pendek siap salin (1 klik copy) + tombol langsung buat QR Code untuk link tersebut.
  - [ ] Mengakses `/:code` (atau `/r/:code`) langsung mengalihkan pengguna dengan **HTTP `302 Found`** tanpa pelacakan klik.

### Tool 2: TikTok Video Downloader (Server-Assisted)
- **User Story**: Sebagai pengguna, saya ingin menempelkan link video TikTok lalu memilih unduh video **HD tanpa watermark**, **SD tanpa watermark**, **dengan watermark**, atau **audio MP3**.
- **Acceptance Criteria**:
  - [ ] Menerima tautan valid dari `tiktok.com`, `vm.tiktok.com`, dan `vt.tiktok.com`.
  - [ ] Menampilkan pratinjau metadata video (thumbnail, judul/caption, kreator, durasi) sebelum unduh.
  - [ ] Menyediakan pilihan unduh yang tersedia dari sumber: HD No Watermark, SD No Watermark, Watermark (jika tersedia), dan MP3 Audio.
  - [ ] Proses unduh mengalir langsung ke browser via native download (tanpa menyimpan permanen di server).
  - [ ] Menampilkan pesan error informatif jika video privat, dihapus, atau dibatasi platform.

### Tool 3: YouTube Video Downloader (Server-Assisted)
- **User Story**: Sebagai pengguna, saya ingin mengunduh video YouTube dalam format **MP4 dengan pilihan kualitas lengkap (144p hingga kualitas tertinggi 1080p/1440p/4K)** atau **audio MP3**.
- **Acceptance Criteria**:
  - [ ] Menerima tautan valid dari `youtube.com` (watch, shorts), `youtu.be`, `m.youtube.com`, dan `music.youtube.com`.
  - [ ] Menampilkan thumbnail, judul, nama channel, dan durasi video.
  - [ ] Menampilkan daftar resolusi video MP4 yang benar-benar tersedia pada video tersebut (mulai `144p`, `240p`, `360p`, `480p`, `720p`, `1080p`, hingga `1440p`/`2160p`) beserta estimasi ukuran file (jika tersedia).
  - [ ] Untuk resolusi adaptive (>720p yang memisahkan stream video & audio di YouTube), backend secara otomatis menggabungkan video+audio menggunakan `ffmpeg` dan menghapus file temporer seketika setelah streaming selesai.
  - [ ] Menyediakan opsi unduh khusus **MP3 Audio** dengan pilihan bitrate (`128 kbps` Hemat, `192 kbps` Seimbang/default, `320 kbps` Kualitas Tertinggi).
  - [ ] Video berdurasi sangat panjang (misal >2 jam atau livestream aktif) ditolak secara sopan dengan batasan jelas agar tidak membebani server.

### Tool 4: CapCut Video Downloader (Server-Assisted)
- **User Story**: Sebagai pengguna, saya ingin mengunduh video/template dari tautan CapCut dalam kualitas HD/SD tanpa watermark atau audio MP3 seperti pada TikTok Downloader.
- **Acceptance Criteria**:
  - [ ] Menerima tautan valid dari `capcut.com` dan `capcut.net`.
  - [ ] Menampilkan metadata video/template (thumbnail, judul, durasi) dan opsi unduh yang tersedia (HD/SD tanpa watermark, MP3).
  - [ ] Menangani error secara ramah jika tautan adalah proyek privat atau format template yang tidak menyediakan video pratinjau publik.

### Tool 5: AI Remove Background (100% Client-Side)
- **User Story**: Sebagai pengguna yang menjaga privasi, saya ingin menghapus latar belakang foto warna apa pun (hitam, biru, putih, kuning, merah, atau latar kompleks) menjadi transparan tanpa foto saya pernah diunggah ke server.
- **Acceptance Criteria**:
  - [ ] Mendukung upload lokal (drag & drop / file picker) format `JPG`, `PNG`, `WebP` (maks 15 MB).
  - [ ] Pemrosesan berjalan 100% di browser menggunakan model Machine Learning ONNX (`@imgly/background-removal`).
  - [ ] Menampilkan indikator progress unduhan model AI (pertama kali saja, selanjutnya ter-cache di browser) dan progress pemrosesan.
  - [ ] Menyediakan tampilan perbandingan **Before / After** dengan latar papan catur transparan + opsi pratinjau warna latar pengganti solid (transparan, putih, merah, biru, custom color — sangat berguna untuk pas foto).
  - [ ] Pengguna dapat mengunduh hasil sebagai **PNG transparan** (atau JPG jika memilih warna latar solid).
  - [ ] Verifikasi jaringan (Network Tab): **0 request** yang mengirim data file gambar ke backend.

### Tool 6: Video to MP3 Converter (100% Client-Side)
- **User Story**: Sebagai pengguna, saya ingin mengonversi file video (HD maupun SD) dari perangkat saya menjadi file audio MP3 yang jelas langsung di browser.
- **Acceptance Criteria**:
  - [ ] Mendukung file lokal `MP4`, `WebM`, `MOV`, `MKV` (maks 200 MB).
  - [ ] Pengguna dapat memilih bitrate output MP3: `128 kbps` (Hemat/ukuran kecil), `192 kbps` (Seimbang/default), atau `320 kbps` (Kualitas Tertinggi/ukuran lebih besar).
  - [ ] Konversi berjalan 100% di browser menggunakan **FFmpeg.wasm** dengan progress bar real-time dan tombol batal.
  - [ ] Menyediakan pemutar audio mini (preview hasil MP3) sebelum pengguna klik tombol unduh `.mp3`.
  - [ ] Verifikasi jaringan: **0 request** yang mengunggah file video ke backend.

### Tool 7: AI Image Upscaler HD / 4K (100% Client-Side)
- **User Story**: Sebagai pengguna, saya ingin menjernihkan dan memperbesar resolusi gambar yang buram/kecil menjadi HD atau hingga 4K langsung di browser demi privasi.
- **Acceptance Criteria**:
  - [ ] Mendukung file lokal `JPG`, `PNG`, `WebP` (maks 10 MB, maks input `2048×2048px`).
  - [ ] Pilihan faktor pembesaran **2x (HD)** dan **4x (Ultra HD / hingga 4K)** dengan batas aman output maksimal `4096×4096px`.
  - [ ] Menggunakan model AI Super-Resolution (ESRGAN) dengan metode *tiled processing* di browser agar tidak crash memori, lengkap dengan progress per-tile dan tombol batal.
  - [ ] Menyediakan slider perbandingan **Before / After** (zoomable) serta info resolusi awal vs akhir (mis. `480×360 → 1920×1440`).
  - [ ] Hasil dapat diunduh dalam format `PNG` atau `JPG` kualitas tinggi.
  - [ ] Verifikasi jaringan: **0 request** yang mengunggah gambar ke backend.

### Tool 8: Realtime Text to QR Code (100% Client-Side)
- **User Story**: Sebagai pengguna, saya ingin mengetik teks atau URL dan melihat QR Code terbentuk secara real-time dengan warna yang bisa dikustomisasi.
- **Acceptance Criteria**:
  - [ ] QR Code diperbarui secara real-time (<50ms) setiap karakter diketik (mendukung teks bebas, URL, Wi-Fi, dll., maks 2000 karakter).
  - [ ] Pengguna dapat mengkustomisasi **warna foreground (QR)**, **warna background** (atau transparan), **gaya dots/sudut**, **ukuran margin**, dan **level error correction (`L`, `M`, `Q`, `H`)**.
  - [ ] Menampilkan peringatan kontras otomatis jika pengguna memilih warna foreground & background yang terlalu mirip (rawan gagal dipindai kamera).
  - [ ] Mendukung ekspor instan ke **PNG** (resolusi tinggi 512px/1024px) dan **SVG** (vektor tajam).

### Tool 9: Secure Password Generator (100% Client-Side)
- **User Story**: Sebagai pengguna, saya ingin membuat password aman secara instan dan akurat tanpa perlu memikirkan kombinasi karakter sendiri.
- **Acceptance Criteria**:
  - [ ] Panjang password dapat diatur dari **8 hingga 128 karakter** (default **16 karakter**).
  - [ ] Toggle pilihan set karakter: Huruf Besar (`A-Z`), Huruf Kecil (`a-z`), Angka (`0-9`), Simbol (`!@#$%^&*...`), serta opsi **Hindari karakter mirip** (`0/O`, `1/l/I`).
  - [ ] Menjamin minimal 1 karakter dari setiap set yang diaktifkan selalu muncul (diacak secara kriptografis menggunakan Fisher-Yates dengan CSPRNG).
  - [ ] Menampilkan skor kekuatan password & nilai **entropi (bit)** secara real-time.
  - [ ] Mendukung mode **Generate Sekali Klik**, **Copy 1 Klik** (dengan feedback visual), dan opsi **Batch Generate** (misal 5 password sekaligus).

---

## 4. Alur Pengguna End-to-End

1. **Landing / Hub (`/`)**: Pengguna membuka KaryakuTools → langsung melihat katalog 9 tools yang dikelompokkan rapi dengan pencarian cepat dan label transparansi (`Browser Only` vs `Cloud Assisted`) → klik 1 tool langsung masuk ke halaman kerja.
2. **Alur Tool Client-Side (#5–#9)**: Buka halaman tool → drop file atau ketik input → (khusus #5 & #7 pertama kali: download model AI dengan progress bar) → proses lokal di browser → preview hasil (before/after atau audio player) → klik Download/Copy.
3. **Alur Short URL (#1)**: Buka `/tools/short-url` → tempel URL panjang → **opsional** ketik custom alias (mis. `soal_praktikum`, cek ketersediaan real-time) **atau biarkan kosong** agar sistem otomatis membuat kode acak 7 karakter → klik `Perpendek` → salin short URL atau langsung klik `Buat QR Code`.
4. **Alur Downloader (#2–#4)**: Buka halaman tool platform → tempel URL → klik `Ambil Video` (`/inspect`) → pilih kualitas (mis. `1080p MP4` atau `MP3`) → klik `Download` → browser memulai native download.

---

## 5. Ruang Lingkup MVP (v1.0) vs Non-Goals

### Masuk Scope MVP (v1.0)
- Seluruh 9 tools di atas dengan standar keamanan, privasi Zero-Upload, dan UI responsif.
- Halaman `/privacy` yang menjelaskan secara transparan cara kerja client-side vs server-side.
- Dokumentasi lengkap + dukungan Docker / self-hosting open-source.

### Explicit Non-Goals (Sengaja Ditunda dari v1.0)
- Sistem akun/login, autentikasi OAuth, dashboard manajemen link personal (berlawanan dengan visi *zero-login* v1.0).
- Statistik klik / analitik short URL (ditunda dari v1.0 agar sistem tetap super simpel, cepat, dan zero-tracking).
- Playlist/channel bulk downloader (mengunduh puluhan video YouTube sekaligus dalam ZIP).
- Video editor (trim/crop/subtitle) atau batch image processing 50 foto sekaligus.
- Custom domain per user (BYOD) untuk short URL.
- Monetisasi, sistem berbayar, atau integrasi iklan.
