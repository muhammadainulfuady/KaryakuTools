# Data Model Specification — KaryakuTools (MongoDB)

## 1. Filosofi Penyimpanan Data

Sesuai prinsip **Zero-Login**, **Zero-Upload Privacy**, dan **Zero-Tracking Redirect** pada `AGENTS.md`:
- **Tidak ada** koleksi `users`, `sessions`, `uploaded_files`, `download_history`, maupun `short_url_clicks`.
- Database MongoDB hanya memiliki **1 koleksi tunggal (`short_urls`)** untuk memetakan kode pendek ke URL tujuan.
- Seluruh timestamp wajib disimpan dalam tipe native **`Date` (UTC)**.

---

## 2. Diagram Entitas (MongoDB Collection)

```text
+------------------------------------------+
|            short_urls                    |
+------------------------------------------+
| _id             : ObjectId (PK)          |
| code            : String (display)       |
| normalizedCode  : String (UNIQUE)        |
| originalUrl     : String                 |
| isCustomAlias   : Boolean                |
| isActive        : Boolean                |
| expiresAt       : Date | null (UTC)      |
| createdAt       : Date (UTC)             |
| updatedAt       : Date (UTC)             |
+------------------------------------------+
```

---

## 3. Definisi Koleksi & Skema Mongoose

### 3.1 Koleksi: `short_urls`

Menyimpan setiap tautan pendek yang dibuat pengguna.

| Field | Tipe BSON / TS | Wajib | Default | Aturan & Validasi |
| :--- | :--- | :---: | :---: | :--- |
| `_id` | `ObjectId` | Ya | Auto | Primary key bawaan MongoDB. |
| `code` | `String` | Ya | - | Representasi asli kode/alias untuk tampilan (`3–64` char, regex `/^[a-zA-Z0-9_-]{3,64}$/`). |
| `normalizedCode` | `String` | Ya | - | Bentuk lowercase dari `code` (`code.toLowerCase()`). Digunakan untuk lookup & jaminan unik. |
| `originalUrl` | `String` | Ya | - | URL valid `http://` atau `https://`, panjang maksimal `2048` karakter. |
| `isCustomAlias` | `Boolean` | Ya | `false` | `true` jika alias dipilih pengguna; `false` jika di-generate sistem (CSPRNG). |
| `isActive` | `Boolean` | Ya | `true` | `false` jika dinonaktifkan karena abuse/pelanggaran. |
| `expiresAt` | `Date \| null` | Tidak | `null` | Opsional tanggal kedaluwarsa (UTC). `null` berarti permanen. |
| `createdAt` | `Date` | Ya | Auto | Timestamp pembuatan (UTC) via Mongoose `timestamps: true`. |
| `updatedAt` | `Date` | Ya | Auto | Timestamp pembaruan terakhir (UTC). |

#### Indexes pada `short_urls`
1. **`uniq_normalized_code`**: `{ normalizedCode: 1 }` — **`unique: true`**
   - Menjamin 0 duplikasi (race-condition safe) dan membuat lookup redirect $O(\log N)$ super cepat.
2. **`idx_created_at`**: `{ createdAt: -1 }`
   - Untuk operasional/maintenance jika perlu inspeksi entri terbaru.
3. **`ttl_expires_at`**: `{ expiresAt: 1 }` — **`expireAfterSeconds: 0`**, `partialFilterExpression: { expiresAt: { $type: "date" } }`
   - Secara otomatis membersihkan dokumen yang memiliki `expiresAt` tanpa pernah menyentuh link permanen (`expiresAt: null`).

---

## 4. Aturan Integritas & Strategi Konkurensi

1. **Anti-Race Condition saat Membuat Custom Alias**:
   - Jangan hanya mengandalkan pengecekan `findOne` sebelum `insert`.
   - Selalu lakukan `create` langsung dan tangkap MongoDB duplicate key error **`code === 11000`** pada `normalizedCode`:
     - Jika `isCustomAlias === true` → kembalikan HTTP `409 Conflict` (`ALIAS_ALREADY_TAKEN`).
     - Jika `isCustomAlias === false` (auto-generated) → retry generate kode CSPRNG baru maksimal **5 kali** sebelum mengembalikan `500`.
2. **Pure Read-Only Redirect (Latensi Ultra-Rendah)**:
   - Saat redirect `GET /:code`, lookup dokumen menggunakan `.lean()` dengan proyeksi minimal (`{ _id: 0, originalUrl: 1, isActive: 1, expiresAt: 1 }`) tanpa operasi write apa pun ke database, sehingga latensi redirect sangat rendah dan ramah batas operasi MongoDB Atlas Free Tier.
3. **Inisialisasi Index Terkendali**:
   - Di environment produksi, set `autoIndex: false` pada koneksi Mongoose runtime dan jalankan skrip sinkronisasi index terdedikasi (`npm run db:sync-indexes`) saat deployment agar startup server tetap cepat dan deterministik.
