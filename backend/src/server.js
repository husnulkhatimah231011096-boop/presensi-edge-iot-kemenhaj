const app = require('./app');
const pool = require('./db');

const PORT = Number(process.env.PORT || 3000);

async function mulai() {
  try {
    // Pastikan koneksi database tersedia sebelum server menerima permintaan
    const connection = await pool.getConnection();
    connection.release();

    app.listen(PORT, () => {
      console.log(`Server berjalan di port ${PORT}`);
    });
  } catch (err) {
    console.error('Gagal terhubung ke database:', err.message);
    process.exit(1);
  }
}

mulai();
