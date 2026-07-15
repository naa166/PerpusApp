const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'db',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'perpus_user',
  password: process.env.DB_PASSWORD || 'perpus_pass',
  database: process.env.DB_NAME || 'perpus_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

/**
 * Cek koneksi ke database.
 * Digunakan oleh endpoint /health untuk memastikan
 * service database benar-benar dapat diakses, bukan hanya
 * memeriksa apakah proses aplikasi hidup.
 */
async function checkConnection() {
  const conn = await pool.getConnection();
  try {
    await conn.query('SELECT 1');
    return true;
  } finally {
    conn.release();
  }
}

module.exports = { pool, checkConnection };
