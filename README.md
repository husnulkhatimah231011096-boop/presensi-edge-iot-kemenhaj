# Sistem Presensi Pendukung Berbasis Edge-IoT

Rancang bangun sistem presensi pendukung berbasis Edge-IoT menggunakan autentikasi sidik jari (AS608) dan mikrokontroler ESP32 dengan penyimpanan lokal (LittleFS) serta sinkronisasi data *offline-first* secara idempoten pada Kantor Kementerian Haji dan Umrah Kota Parepare.

## Teknologi yang Digunakan

- **Frontend Dashboard:** React 19, Vite, Tailwind CSS v4
- **Backend REST API:** Node.js, Express.js, `mysql2`
- **Database:** MySQL 8
- **Perangkat IoT:** ESP32 DevKit V1, AS608, RTC DS3231, LittleFS
- **Deployment:** Docker, Docker Compose, Nginx

## Struktur Proyek

```text
presensi-edge-iot-kemenhaj/
├── backend/                 # REST API Node.js + Express + mysql2
│   ├── scripts/             # init-db.js, seed.js
│   ├── src/                 # app.js, server.js, db.js, routes, utils
│   ├── schema.sql           # Skema database
│   └── Dockerfile
├── frontend/                # Dashboard React + Vite + Tailwind CSS
│   ├── src/                 # pages, components, api client
│   ├── nginx.conf           # Konfigurasi Nginx produksi
│   └── Dockerfile
├── docker-compose.dev.yml   # Pengembangan lokal
├── docker-compose.prod.yml  # Produksi VPS
├── .env.example             # Contoh konfigurasi environment
├── .dockerignore
├── PRD.md
├── RULES.md
├── SCHEMA.md
└── ARCHITECTURE.md
```

## Fitur Utama

- `POST /api/attendance/sync` — menerima transaksi presensi dari ESP32 secara idempoten berdasarkan `event_id` (baru → `201`, duplikat → `200`).
- `GET /api/attendance` — riwayat presensi dengan filter tanggal, status kepegawaian, metode autentikasi, tipe presensi, dan pencarian.
- `GET /api/employees`, `POST /api/employees`, `PATCH /api/employees/:employee_id` — manajemen pegawai ASN/Non-ASN dan pemetaan `template_id` AS608.
- `GET /api/audit-logs` — riwayat `ADMIN_OVERRIDE` beserta alasannya.
- `GET /api/health` — pemeriksaan kesehatan layanan backend.
- Dashboard web: ringkasan kehadiran, riwayat presensi, manajemen pegawai, dan log audit.

Semua endpoint daftar mengembalikan format `{ data, total, limit, offset }`.

## Konfigurasi `.env`

Salin file contoh ke root repositori, lalu sesuaikan nilainya:

```bash
cp .env.example .env
```

| Variabel | Keterangan |
| --- | --- |
| `PORT` | Port internal backend (default `3000`) |
| `DB_HOST` | Host MySQL untuk pemakaian lokal tanpa Docker (di Compose ditimpa menjadi `mysql`) |
| `DB_PORT` | Port MySQL (`3306`) |
| `DB_USER` | User database aplikasi (di Compose dibuat otomatis pada kontainer MySQL) |
| `DB_PASSWORD` | Password user database aplikasi |
| `DB_NAME` | Nama database |
| `DB_CONNECTION_LIMIT` | Batas koneksi pool `mysql2` |
| `MYSQL_ROOT_PASSWORD` | Password root MySQL pada kontainer Docker |
| `BACKEND_PORT` | Port host untuk backend pada Compose dev |
| `MYSQL_PORT` | Port host untuk MySQL pada Compose dev |
| `DEV_FRONTEND_PORT` | Port host frontend Vite pada Compose dev |
| `PROD_FRONTEND_PORT` | Port host Nginx frontend pada Compose produksi |
| `VITE_API_BASE_URL` | Base URL API frontend (default `/api`) |
| `VITE_API_PROXY_TARGET` | Target proxy Vite saat pengembangan lokal tanpa Docker |
| `VITE_DEV_PORT` | Port dev server Vite |

> Jangan pernah melakukan commit terhadap file `.env` asli. Untuk MySQL lokal tanpa Docker, pastikan user `DB_USER`/`DB_PASSWORD` sudah ada dan memiliki akses ke `DB_NAME` (atau gunakan user `root` pada `.env` lokal).

## Menjalankan Tanpa Docker (Pengembangan Lokal)

### Backend

```bash
cd backend
npm install
npm run db:init    # membuat database (jika belum ada) dan menerapkan schema.sql
npm run db:seed    # mengisi 10 data dummy pegawai ASN & Non-ASN (idempoten)
npm run dev        # server berjalan di http://localhost:3000
```

### Frontend

```bash
cd frontend
npm install
npm run dev        # Vite berjalan di http://localhost:5173
```

Vite meneruskan permintaan `/api` ke `VITE_API_PROXY_TARGET` (default `http://localhost:3000`).

## Menjalankan dengan Docker — Pengembangan Lokal

Pastikan Docker dan Docker Compose plugin sudah terpasang, serta file `.env` sudah dibuat.

```bash
# Build image dan jalankan MySQL, backend, frontend
docker compose -f docker-compose.dev.yml up -d --build

# Inisialisasi skema dan data dummy (cukup sekali)
docker compose -f docker-compose.dev.yml exec backend npm run db:init
docker compose -f docker-compose.dev.yml exec backend npm run db:seed
```

Akses layanan:

- Frontend: `http://localhost:5173` (atau sesuai `DEV_FRONTEND_PORT`)
- Backend: `http://localhost:3000/api/health` (atau sesuai `BACKEND_PORT`)
- MySQL: `localhost:3306` (atau sesuai `MYSQL_PORT`; ubah bila bentrok dengan MySQL lokal)

Perintah berguna:

```bash
docker compose -f docker-compose.dev.yml logs -f
docker compose -f docker-compose.dev.yml down
docker compose -f docker-compose.dev.yml down -v   # hapus volume database dev
```

Source `backend/src`, `backend/scripts`, dan `frontend/src` di-mount ke dalam kontainer sehingga perubahan kode langsung terlihat.

## Menjalankan di VPS Produksi

1. Siapkan VPS dengan Docker dan Docker Compose plugin.
2. Clone repositori dan buat file `.env`:

   ```bash
   cp .env.example .env
   nano .env
   ```

   Ganti `DB_PASSWORD`, `DB_USER`, `DB_NAME`, dan `MYSQL_ROOT_PASSWORD` dengan nilai kuat. `DB_HOST` tidak perlu diubah karena Compose produksi menimpanya menjadi `mysql`. Atur `PROD_FRONTEND_PORT` (default `80`) bila ingin memakai port lain.

3. Build dan jalankan seluruh layanan:

   ```bash
   docker compose -f docker-compose.prod.yml up -d --build
   ```

4. Inisialisasi skema dan (opsional) data dummy:

   ```bash
   docker compose -f docker-compose.prod.yml exec backend npm run db:init
   docker compose -f docker-compose.prod.yml exec backend npm run db:seed
   ```

5. Periksa status dan akses aplikasi:

   ```bash
   docker compose -f docker-compose.prod.yml ps
   curl http://localhost/api/health
   ```

   Buka `http://IP_VPS` (atau `http://IP_VPS:PROD_FRONTEND_PORT`). Pada Compose produksi, hanya port frontend/Nginx yang dipublikasikan ke host; MySQL dan backend hanya dapat diakses dari jaringan internal Docker. Nginx meneruskan `/api/*` ke service `backend:3000` dan melayani fallback SPA React.

6. Untuk HTTPS, letakkan reverse proxy (Nginx/Caddy) di depan port frontend atau arahkan domain ke port tersebut.

Pembaruan aplikasi:

```bash
git pull
docker compose -f docker-compose.prod.yml up -d --build
```

Perintah operasional lain:

```bash
docker compose -f docker-compose.prod.yml logs -f
docker compose -f docker-compose.prod.yml restart
docker compose -f docker-compose.prod.yml down
```

Data produksi tersimpan di volume `mysql_prod_data`; menghapus volume (`down -v`) akan menghapus seluruh data database.

## Status Proyek

🚧 *Dalam tahap pengembangan (Skripsi / Tugas Akhir - 2026/2027)*
