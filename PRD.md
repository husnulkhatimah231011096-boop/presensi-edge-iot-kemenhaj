# PRODUCT REQUIREMENT DOCUMENT (PRD)
## Sistem Presensi Pendukung Berbasis Edge-IoT (Kemenhaj Parepare)

| Atribut | Detail |
| --- | --- |
| **Nama Produk** | Sistem Presensi Pendukung Berbasis Edge-IoT |
| **Instansi** | Kantor Kementerian Haji dan Umrah Kota Parepare |
| **Dokumen Versi** | 1.0.0 |
| **Status** | Approved for Development |
| **Stack Utama** | React, Node.js, Express.js, MySQL, Docker, ESP32 (HTTP REST API) |

---

## 1. OVERVIEW

### 1.1 Executive Summary
Sistem Presensi Pendukung Berbasis Edge-IoT adalah platform terintegrasi (perangkat keras ESP32 + backend REST API + dashboard web React) untuk mencatat kehadiran fisik pegawai ASN dan non-ASN di Kantor Kementerian Haji dan Umrah Kota Parepare. Perangkat ujung bekerja dengan pola *offline-first* (menyimpan transaksi di LittleFS saat jaringan terputus) dan melakukan sinkronisasi data idempoten ke server backend ketika koneksi pulih.

### 1.2 Problem Statement & Goals
* **Masalah:** Kantor belum memiliki terminal presensi fisik terpadu. Pegawai ASN menggunakan aplikasi seluler yang masih bisa diakses dari luar area kantor, sedangkan pegawai non-ASN melapor manual lewat WhatsApp. Selain itu, koneksi internet kantor sering tidak stabil.
* **Tujuan / KPI Teknis:**
  * `Synchronization Rate (SR)` mencapai **100%** pasca-pemulihan jaringan.
  * `Data Integrity (DI)` mencapai **100%** (tidak ada data hilang, berubah, atau duplikat antara LittleFS dan MySQL).
  * Seluruh 10 skenario uji (`SU-01` s.d. `SU-10`) lulus.

### 1.3 Scope & Out-of-Scope
* **In-Scope:** API penerima transaksi presensi (`POST`) yang idempoten dari ESP32, manajemen data pegawai terdaftar (ASN & non-ASN), pencatatan log audit `ADMIN_OVERRIDE`, dashboard monitoring rekap kehadiran & status sinkronisasi, serta konfigurasi Docker sesuai SOP VPS Prodi ITH.
* **Out-of-Scope:** Integrasi ke sistem presensi resmi ASN pemerintah pusat, penggajian, cuti, manajemen SDM kompleks, penilaian otomatis kedisiplinan, dan pembuktian keberadaan pegawai sepanjang jam kerja.

---

## 2. REQUIREMENTS

### 2.1 Functional Requirements
1. **Modul API Sinkronisasi IoT (`POST /api/attendance/sync`):** Menerima payload JSON dari ESP32, memvalidasi format data, memeriksa keunikan `event_id` (idempotensi), menyimpan ke MySQL, dan mengembalikan respons konfirmasi `ACK` valid.
2. **Modul Manajemen Pegawai:** Menampilkan, menambah, mengubah status aktif/non-aktif pegawai (ASN & non-ASN), dan memetakan `template_id` (dari sensor AS608) ke `employee_id`.
3. **Modul Rekap & Riwayat Presensi:** Menampilkan daftar transaksi presensi `MASUK` dan `PULANG` dengan filter tanggal, nama/ID pegawai, status kepegawaian, dan metode autentikasi (`FINGERPRINT` / `ADMIN_OVERRIDE`).
4. **Modul Log Audit:** Mencatat dan menampilkan riwayat penggunaan `ADMIN_OVERRIDE` beserta ID pegawai, alasan, waktu, dan keterangan petugas.
5. **Modul Monitoring Perangkat:** Menampilkan ringkasan status sinkronisasi transaksi dan waktu komunikasi terakhir dari terminal ESP32.

### 2.2 Non-Functional Requirements
* **Reliability & Idempotency:** Permintaan ulang (`retry`) dengan `event_id` yang sama **tidak boleh** menghasilkan baris duplikat atau error 500; server wajib mengembalikan status `200 OK` dengan `ACK` valid.
* **Security & Privacy:** Tidak menyimpan citra mentah sidik jari. Kredensial database dan kunci rahasia disimpan di file `.env` (tidak di-commit ke Git).
* **Deployment (SOP Kampus):** Wajib memiliki `Dockerfile`, `docker-compose.dev.yml`, `docker-compose.prod.yml`, `.dockerignore`, dan `.env.example`.

---

## 3. CORE FEATURES & ACCEPTANCE CRITERIA

| Fitur | Prioritas (MoSCoW) | Acceptance Criteria (Given-When-Then) |
| --- | --- | --- |
| **Sinkronisasi Idempoten** | Must Have | **Given** `event_id` sudah tercatat di `attendance_logs`, **When** ESP32 mengirim ulang `POST` dengan `event_id` identik, **Then** server tidak menambah baris baru dan tetap mengembalikan `200 OK` dengan `{ status: "ACK", duplicate: true }`. |
| **Pencatatan Presensi Baru** | Must Have | **Given** payload JSON valid dan `event_id` belum ada, **When** `POST /api/attendance/sync` dipanggil, **Then** data tersimpan di MySQL dan server mengembalikan `201 Created` dengan `{ status: "ACK", event_id: "..." }`. |
| **Log Audit Override** | Must Have | **Given** transaksi menggunakan metode `ADMIN_OVERRIDE`, **When** data disinkronkan ke server, **Then** transaksi tercatat di `attendance_logs` sekaligus menambahkan entri detail alasan pada `audit_logs`. |
| **Dashboard Rekap Kehadiran** | Must Have | **Given** admin membuka halaman Dashboard, **When** API berhasil merespons, **Then** tabel menampilkan data pegawai, tipe (`MASUK`/`PULANG`), `device_timestamp`, dan badge metode autentikasi. |
| **Filter & Pencarian** | Should Have | **Given** admin memilih filter tanggal atau status kepegawaian (ASN/Non-ASN), **When** filter diterapkan, **Then** tabel hanya menampilkan baris yang sesuai. |

---

## 4. USER FLOW (Happy Path & Edge Cases)
1. **Sinkronisasi Normal (Online):** ESP32 kirim `POST` JSON → Backend validasi → Simpan ke MySQL → Kirim respons `ACK` → ESP32 ubah status LittleFS menjadi `SYNCED`.
2. **Edge Case — ACK Hilang / Retry:** ESP32 kirim `POST` → Backend sudah simpan ke MySQL, tetapi ACK gagal sampai ke ESP32 → ESP32 kirim ulang `event_id` yang sama → Backend mendeteksi `event_id` sudah ada → Tetap balas `200 OK` (`ACK`) tanpa membuat duplikat.
3. **Edge Case — Payload Tidak Valid:** ESP32 atau klien mengirim field kosong/salah format → Backend balas `400 Bad Request` beserta pesan kesalahan terstruktur.

---

## 5. ARCHITECTURE
Sistem menggunakan arsitektur terpisah dalam satu repository (monorepo sederhana):
* **`frontend/`**: Aplikasi React (Vite + Tailwind CSS) untuk dashboard monitoring.
* **`backend/`**: REST API Node.js + Express.js yang terhubung ke MySQL.
* **Kontainerisasi**: Docker Compose memisahkan environment pengembangan (`docker-compose.dev.yml`) dan produksi (`docker-compose.prod.yml`).

---

## 6. SEQUENCE DIAGRAM (Sinkronisasi Idempoten ESP32)

```mermaid
sequenceDiagram
    participant E as ESP32 (LittleFS)
    participant B as Backend (Express API)
    participant D as MySQL Database

    E->>B: POST /api/attendance/sync (event_id, payload)
    B->>D: Cek event_id di attendance_logs
    alt event_id belum ada
        B->>D: INSERT INTO attendance_logs
        D-->>B: Berhasil
        B-->>E: 201 Created { status: "ACK", event_id, duplicate: false }
    else event_id sudah ada (retry)
        B-->>E: 200 OK { status: "ACK", event_id, duplicate: true }
    end
    E->>E: Ubah status lokal PENDING -> SYNCED