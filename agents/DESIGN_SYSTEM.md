# Design System — KaryakuTools

## 1. Arah Visual & Design Read

> **Design Read**: Aplikasi utilitas web multi-tool berfokus privasi untuk pelajar, kreator, dan pengguna umum Indonesia, dengan gaya **Clean Modern Minimal (Workshop Terang & Hangat + Dark Mode Penuh)**, dial **ENERGY 2 / RHYTHM 2 / MOTION 1**.

### Identitas & Alasan Setiap Keputusan Utama (Intentionality Log)
- **Mengapa palet Warm Paper (`#FAF9F6`) + Deep Forest Teal (`#0F6B5D`) + Burnt Amber (`#B45309`)?** Kertas hangat mencegah tampilan steril yang melelahkan mata saat penggunaan lama, hijau teal pekat memberi karakter teknis yang tenang serta identik dengan keamanan/privasi tanpa klise biru-ungu generik, dan aksen amber dipakai terbatas untuk penanda status/peringatan agar fokus tetap tertuju pada area kerja tool.
- **Mengapa tipografi `Plus Jakarta Sans` + `IBM Plex Mono`?** `Plus Jakarta Sans` tajam dan ramah untuk bahasa Indonesia di layar desktop maupun mobile; `IBM Plex Mono` dipilih khusus untuk data fungsional (short URL, password, resolusi, bitrate) karena membedakan `0`/`O` dan `1`/`l`/`I` secara tegas, dan tidak dipakai sebagai dekorasi heading.
- **Mengapa `Boxicons`?** Bobot garis seragam, ringan, dan menyediakan ikon utilitas sekaligus ikon brand resmi (`bxl-tiktok`, `bxl-youtube`) yang relevan langsung dengan 9 tools, tanpa ikon generik AI (sparkle, robot, orb) maupun emoji dekoratif.
- **Mengapa Dial `ENERGY 2 / RHYTHM 2 / MOTION 1`?** Aplikasi utilitas harus terasa cepat dan langsung bekerja (bukan situs pamer animasi), dengan variasi komposisi secukupnya antara halaman Hub dan halaman kerja masing-masing tool, serta animasi terbatas pada transisi state, hover, dan progress bar fungsional.
- **Mengapa 1 bingkai kerja utama (tanpa kotak bersarang)?** Menghindari kartu di dalam kartu agar ruang kerja (input URL, dropzone, preview) langsung terlihat luas *above the fold* baik di layar `375px` maupun `1280px`.

---

## 2. Palet Warna & Verifikasi Kontras (WCAG AA)

Seluruh pasangan teks dan latar belakang di bawah ini telah dihitung terhadap standar minimum **WCAG AA** (`>= 4.5:1` teks normal, `>= 3.0:1` teks besar 18px+ & batas komponen non-teks).

### 2.1 Light Mode (Default — `:root`)

| Token CSS | Hex | Peran | Rasio Kontras Terverifikasi |
| :--- | :---: | :--- | :--- |
| `--bg-canvas` | `#FAF9F6` | Latar halaman utama (warm paper) | Dasar kanvas |
| `--bg-surface` | `#FFFFFF` | Latar area kerja utama / sidebar | Dasar permukaan |
| `--bg-subtle` | `#F2F0EB` | Latar input / area dropzone / tab pasif | Permukaan sekunder |
| `--border-default` | `#D6D3CB` | Garis pemisah struktural halus | Pemisah layout |
| `--border-strong` | `#8A867C` | Batas kontrol input & tombol sekunder | `3.64:1` di atas `#FFFFFF` (PASS >= 3:1) |
| `--text-primary` | `#18181B` | Judul, label utama, isi teks | `16.8:1` di atas `#FAF9F6` (PASS) |
| `--text-secondary` | `#4F4E49` | Deskripsi tool, teks pendukung | `8.00:1` di atas `#FAF9F6` (PASS) |
| `--text-muted` | `#64625C` | Metadata, placeholder label, caption | `5.39:1` di atas `#F2F0EB` (PASS) |
| `--accent-primary` | `#0F6B5D` | Tombol aksi utama, item navigasi aktif, focus ring | `6.40:1` teks `#FFFFFF` di atasnya (PASS) |
| `--accent-hover` | `#0B5449` | Hover tombol utama & teks link di atas `--accent-soft` | `8.40:1` dengan `#FFFFFF` (PASS) |
| `--accent-soft` | `#E6F3F0` | Latar lencana aktif / privasi client-side | `7.40:1` dengan teks `#0B5449` (PASS) |
| `--signal-amber` | `#B45309` | Aksen sekunder terbatas (penanda cloud/server) | `5.03:1` dengan `#FFFFFF` (PASS) |
| `--status-success` | `#156E42` | Status sukses / tersedia (`bg: #EAF7F0`) | `6.25:1` di atas `#FFFFFF` (PASS) |
| `--status-error` | `#B91C1C` | Error validasi / gagal (`bg: #FEF2F2`) | `6.20:1` di atas `#FAF9F6` (PASS) |
| `--status-warning` | `#92400E` | Peringatan batas file / kontras QR (`bg: #FEF3C7`) | `6.39:1` di atas `#FEF3C7` (PASS) |

### 2.2 Dark Mode (`[data-theme="dark"]`)

Tema gelap bukan sekadar inversi otomatis, melainkan palet khusus yang terverifikasi kontrasnya di setiap komponen:

| Token CSS | Hex | Peran | Rasio Kontras Terverifikasi |
| :--- | :---: | :--- | :--- |
| `--bg-canvas` | `#111211` | Latar halaman utama (warm obsidian) | Dasar kanvas |
| `--bg-surface` | `#191B19` | Latar area kerja utama / sidebar | Dasar permukaan |
| `--bg-subtle` | `#232623` | Latar input / dropzone / tab pasif | Permukaan sekunder |
| `--border-default` | `#2E322E` | Garis pemisah struktural halus | Pemisah layout |
| `--border-strong` | `#6E736E` | Batas kontrol input & tombol sekunder | `3.57:1` di atas `#191B19` (PASS >= 3:1) |
| `--text-primary` | `#F4F3EE` | Judul, label utama, isi teks | `15.6:1` di atas `#191B19` (PASS) |
| `--text-secondary` | `#C2C0B8` | Deskripsi tool, teks pendukung | `9.45:1` di atas `#191B19` (PASS) |
| `--text-muted` | `#9B9990` | Metadata, caption | `5.32:1` di atas `#232623` (PASS) |
| `--accent-primary` | `#2DD4BF` | Tombol aksi utama (dengan teks `#0B1A17`), fokus | `9.56:1` teks `#0B1A17` di atasnya (PASS) |
| `--accent-hover` | `#5EEAD4` | Hover tombol utama | `11.8:1` dengan `#0B1A17` (PASS) |
| `--accent-soft` | `#12332F` | Latar lencana privasi client-side | `8.10:1` dengan teks `#5EEAD4` (PASS) |
| `--signal-amber` | `#F59E0B` | Aksen sekunder terbatas (dengan teks `#1A1205`) | `8.50:1` (PASS) |
| `--status-success` | `#4ADE80` | Status sukses (`bg: #112A1B`) | `10.3:1` di atas `#191B19` (PASS) |
| `--status-error` | `#F87171` | Error validasi (`bg: #2E1515`) | `6.02:1` di atas `#191B19` (PASS) |
| `--status-warning` | `#FBBF24` | Peringatan (`bg: #2B2210`) | `10.1:1` di atas `#191B19` (PASS) |

### Aturan Penggunaan Aksen
- Warna `--accent-primary` hanya dipakai untuk **1 aksi utama per layar** (Primary CTA), indikator navigasi aktif, progress bar aktif, dan focus ring.
- Dilarang menebar warna aksen atau gradien ke seluruh latar belakang, ikon, dan kartu secara bersamaan.
- Setiap status (sukses, peringatan, error) wajib menggabungkan **warna + ikon Boxicons + teks jelas**, tidak pernah warna saja.

---

## 3. Tipografi (Fluid Scale)

- **Font UI (`--font-sans`)**: `'Plus Jakarta Sans', system-ui, -apple-system, sans-serif`
- **Font Data (`--font-mono`)**: `'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace`

| Level | Ukuran (Fluid `clamp`) | Weight | Line-Height | Penggunaan |
| :--- | :--- | :---: | :---: | :--- |
| `h1` (Hero / Judul Halaman) | `clamp(1.625rem, 1.3rem + 1.4vw, 2.25rem)` | `700` | `1.2` | 1 kali per halaman (`<h1>`) |
| `h2` (Sub-bagian / Workspace Title) | `clamp(1.25rem, 1.1rem + 0.6vw, 1.5rem)` | `600` | `1.3` | Seksi utama / grup tools |
| `h3` (Judul Kartu / Panel) | `1.0625rem` (`17px`) | `600` | `1.35` | Nama tool, judul panel hasil |
| `body` | `0.9375rem` (`15px`) | `400` | `1.6` | Deskripsi, instruksi, teks form |
| `small / label` | `0.875rem` (`14px`) | `500` | `1.45` | `<label>` form, tombol, nav item |
| `caption / meta` | `0.8125rem` (`13px`) | `400` | `1.4` | Info resolusi, batas ukuran file |
| `mono-output` | `clamp(0.9375rem, 0.88rem + 0.25vw, 1.125rem)` | `500` | `1.5` | Hasil short URL, hasil password |

- Seluruh teks menggunakan unit `rem` agar tetap membesar dengan rapi saat pengguna melakukan zoom browser hingga `200%` tanpa terpotong (`overflow: hidden` dilarang pada wadah teks).

---

## 4. Skala Spasi, Radius & Elevasi

### 4.1 Spasi (4px Base Grid)
- **Komponen rapat**: `8px` (`--space-2`), `12px` (`--space-3`)
- **Padding kartu/panel**: `16px` pada mobile, `24px` pada desktop (`--space-4` / `--space-6`)
- **Jarak antar blok kerja**: `20px` pada mobile, `32px` pada desktop
- **Batas lebar konten utama**: `max-width: 1120px` (Hub), `max-width: 880px` (Workspace tool tunggal agar nyaman dibaca & diisi)

### 4.2 Hierarki Border Radius (Terukur, Bukan Serba Pill)
- `--radius-sm`: `6px` (input, select, badge status fungsional, tombol kecil)
- `--radius-md`: `10px` (tombol utama, item sidebar aktif, alert box)
- `--radius-lg`: `14px` (panel workspace utama, dropzone file, dialog)
- `--radius-full`: `9999px` (khusus elemen yang memang bundar: toggle switch thumb, radio, slider thumb)

### 4.3 Elevasi & Bayangan (Selektif)
- Mayoritas permukaan duduk datar (*flat*) dengan garis tepi `1px solid var(--border-default)`.
- Bayangan halus (`--shadow-sm`: `0 1px 2px rgb(0 0 0 / 0.05)`) hanya untuk panel workspace utama di Light Mode.
- Bayangan menengah (`--shadow-md`: `0 8px 24px rgb(0 0 0 / 0.10)`) **hanya** untuk elemen melayang sementara (dropdown, tooltip popover, mobile menu drawer).
- Dilarang menumpuk glassmorphism (`backdrop-filter`) atau efek glow pada kartu/tombol.

---

## 5. Aturan Kartu Minimalis & Progressive Disclosure

1. **Satu Lapisan Wadah (No Nested Boxes)**: Di dalam halaman tool, letakkan form dan hasil langsung di atas panel workspace dengan pemisah garis halus atau whitespace, bukan kotak berbingkai di dalam kotak berbingkai.
2. **Progressive Disclosure untuk Opsi Lanjutan**:
   - Pengaturan teknis (mis. level Error Correction QR `L/M/Q/H`, margin QR, detail bitrate, atau penjelasan cara kerja ONNX/FFmpeg.wasm) diletakkan di panel lipat **"Opsi Lanjutan"** atau tombol info **`(i)`** yang bisa diklik/di-tap (bukan hover-only).
3. **Lencana Privasi Fungsional**:
   - Hanya tampilkan 1 lencana fungsional di header tool dengan label jujur:
     - `Diproses di Browser` (ikon `bx-shield-quarter`) untuk Tools #5, #6, #7, #8, #9.
     - `Diproses di Server (Tanpa Simpan File)` (ikon `bx-server`) untuk Tools #2, #3, #4.
     - `Tersimpan Publik (Tanpa Login)` (ikon `bx-link`) untuk Tool #1.
4. **Copywriting Bersih**:
   - Tanpa tanda em dash (`—`) pada teks UI.
   - Tanpa kata klise pemasaran ("AI Powered", "Revolusioner", "Seamless").
   - CTA spesifik sesuai aksi nyata: `Perpendek URL`, `Ambil Video`, `Hapus Background`, `Konversi ke MP3`, `Tingkatkan ke HD`, `Unduh PNG`, `Buat Password Baru`.

---

## 6. Responsivitas 3-Tahap & Aksesibilitas Wajib

### 6.1 Breakpoint Berbasis Reflow Konten (3 State)
| State | Rentang Lebar | Perilaku Layout |
| :--- | :--- | :--- |
| **Mobile** | `< 640px` (uji di `375px`) | 1 kolom penuh; sidebar berubah menjadi tombol berlabel **"Menu"** di topbar yang membuka slide-over drawer (`Escape` menutup & mengembalikan fokus); padding rapat; kontrol aksi bertumpuk penuh lebar (`width: 100%`). |
| **Tablet / Laptop Kecil** | `640px – 1023px` (uji di `768px`) | Grid katalog 2 kolom; halaman tool 1 kolom lega dengan kontrol berdampingan bila ruang cukup; drawer navigasi tetap rapi tanpa memotong konten. |
| **Desktop** | `>= 1024px` (uji di `1280px+`) | Sidebar kiri (`248px`, bisa dilipat ke mode ikon dengan `aria-expanded`) + area kerja utama yang fokus; grid katalog Hub 3 kolom; panel input & preview pada QR/Image tools berdampingan 2 kolom. |

### 6.2 Aturan Aksesibilitas & Interaksi
- **Base Cursor Layer**: Semua elemen interaktif aktif (`a[href]`, `button`, `select`, `summary`, `label[for]`, `[role="tab"]`, `[role="switch"]`) wajib memakai `cursor: pointer`; elemen `:disabled` memakai `cursor: not-allowed`.
- **Target Sentuh**: Semua tombol, tab, link navigasi, dan kontrol slider wajib memiliki area klik/sentuh minimal **`44 × 44px`** dengan jarak antar target minimal `8px`.
- **Fokus Keyboard**: Dilarang memakai `outline: none` tanpa pengganti. Gunakan `:focus-visible` dengan `2px solid var(--accent-primary)` dan `outline-offset: 2px` di Light maupun Dark Mode.
- **Tiga State Data Wajib**: Setiap modul yang memuat data/memproses file wajib menampilkan **Empty State** (instruksi aksi pertama), **Loading/Processing State** (nama tahap + progress + tombol Batal), dan **Error State** (penyebab jelas + langkah perbaikan/tombol Coba Lagi).
- **Reduced Motion**: Semua transisi non-esensial dibungkus `@media (prefers-reduced-motion: no-preference)`. Tidak ada animasi loop terus-menerus kecuali indikator progres aktif saat proses benar-benar sedang berjalan.
- **Anti-Overflow**: Seluruh kontainer flex/grid memakai `min-width: 0`, gambar/video memiliki dimensi/rasio aspek eksplisit, dan `0px` horizontal overflow pada lebar `375px`.
