# Master Roadmap & Documentation Index — KaryakuTools

Dokumen indeks utama untuk memantau progres keseluruhan **KaryakuTools** dari perencanaan spesifikasi hingga rilis produksi `v1.0.0`.

---

## 1. Status Progres Proyek

| Tahap | Cakupan | Status | Dokumen Acuan |
| :--- | :--- | :---: | :--- |
| **Wave 1** | Foundation & Contracts (`AGENTS`, `PRD`, `DATA_MODEL`, `API_CONTRACT`, `ARCHITECTURE`) | `[x]` Selesai | [AGENTS.md](../AGENTS.md) |
| **Wave 2** | UI System & Execution Roadmaps (`DESIGN_SYSTEM`, `COMPONENT_ARCHITECTURE`, `ROADMAP_*`) | `[x]` Selesai | [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) |
| **Backend** | Phase `B01` – `B07` (Hono + TypeScript + MongoDB + `yt-dlp`/`ffmpeg`) | `[ ]` Belum Mulai | [ROADMAP_BACKEND.md](./ROADMAP_BACKEND.md) |
| **Frontend** | Phase `F01` – `F10` (React 19 + Vite + Tailwind v4 + Boxicons + 5 Client Engines) | `[ ]` Belum Mulai | [ROADMAP_FRONTEND.md](./ROADMAP_FRONTEND.md) |
| **Wave 3** | Production Deployment & Live Verification (`DEPLOYMENT.md`) | `[ ]` Belum Mulai | *(disusun setelah B07 & F10)* |
| **Wave 4** | Release & Public Showcase (`CHANGELOG.md`, `README.md`, Tag `v1.0.0`) | `[ ]` Belum Mulai | *(disusun saat rilis v1.0.0)* |

---

## 2. Peta Urutan 12 Dokumen Proyek

| No | Wave | File | Status |
| :---: | :---: | :--- | :---: |
| 1 | Wave 1 | [AGENTS.md](../AGENTS.md) | `[x]` |
| 2 | Wave 1 | [agents/PRD.md](./PRD.md) | `[x]` |
| 3 | Wave 1 | [agents/DATA_MODEL.md](./DATA_MODEL.md) | `[x]` |
| 4 | Wave 1 | [agents/API_CONTRACT.md](./API_CONTRACT.md) | `[x]` |
| 5 | Wave 1 | [agents/ARCHITECTURE.md](./ARCHITECTURE.md) | `[x]` |
| 6 | Wave 2 | [agents/DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) | `[x]` |
| 7 | Wave 2 | [agents/COMPONENT_ARCHITECTURE.md](./COMPONENT_ARCHITECTURE.md) | `[x]` |
| 8 | Wave 2 | [agents/ROADMAP_BACKEND.md](./ROADMAP_BACKEND.md) | `[x]` |
| 9 | Wave 2 | [agents/ROADMAP_FRONTEND.md](./ROADMAP_FRONTEND.md) | `[x]` |
| *(opt)* | Wave 2 | [agents/ROADMAP.md](./ROADMAP.md) | `[x]` |
| 10 | Wave 3 | `agents/DEPLOYMENT.md` | `[ ]` |
| 11 | Wave 4 | `CHANGELOG.md` | `[ ]` |
| 12 | Wave 4 | `README.md` | `[ ]` |

---

## 3. Backlog Versi Selanjutnya (Pasca v1.0.0)

Ide pengembangan yang sengaja ditunda dari v1.0.0 agar rilis awal tetap fokus dan solid:
- **`v1.1.0`**:
  - Opsi masa berlaku (*expiration date*: 1 hari, 7 hari, 30 hari, permanen) pada UI pembuatan Short URL (kolom `expiresAt` & TTL Index sudah disiapkan sejak v1.0).
  - Image Compressor & Format Converter (PNG/JPG/WebP/AVIF 100% di browser).
  - Dukungan PWA (*Progressive Web App*) sehingga 5 tools client-side tetap bisa dipakai bahkan saat offline.
- **`v1.2.0`**:
  - PDF Merge / Split / Compress 100% di browser.
  - QR Code dengan opsi sisipan logo di tengah.
  - Opsi statistik klik Short URL privat berbasis secret token (zero-login).
