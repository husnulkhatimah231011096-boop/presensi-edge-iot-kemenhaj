# RULES.md
- Gunakan bahasa Indonesia untuk komentar kode penting dan teks antarmuka (UI).
- Backend wajib menggunakan Node.js + Express.js + mysql2 (tanpa ORM berat).
- Frontend wajib menggunakan React + Vite + Tailwind CSS.
- Semua kredensial database dan konfigurasi port wajib dibaca dari `.env`. Jangan pernah melakukan hardcode password.
- Endpoint `POST /api/attendance/sync` wajib idempoten berdasarkan `event_id`.
- Wajib menyertakan konfigurasi Docker sesuai SOP VPS Prodi ITH: `Dockerfile`, `docker-compose.dev.yml`, `docker-compose.prod.yml`, `.dockerignore`, dan `.env.example`.