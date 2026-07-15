require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const booksRouter = require('./routes/books');
const { checkConnection } = require('./db');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api/books', booksRouter);

// Health check endpoint - dipakai Docker HEALTHCHECK dan monitoring
app.get('/health', async (req, res) => {
  try {
    await checkConnection();
    res.status(200).json({ status: 'ok', db: 'connected', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({ status: 'error', db: 'disconnected', detail: err.message });
  }
});

app.get('/api', (req, res) => {
  res.json({ message: 'Perpustakaan API aktif', endpoints: ['/api/books', '/health'] });
});

// Hanya jalankan server jika file dieksekusi langsung (bukan saat di-require oleh test)
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server berjalan di port ${PORT}`);
  });
}

module.exports = app;
