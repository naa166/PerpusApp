const express = require('express');
const router = express.Router();
const { pool } = require('../db');

const currentYear = new Date().getFullYear();

/**
 * Validasi input buku.
 * Mengembalikan array pesan error (kosong jika valid).
 */
function validateBook(body, { partial = false } = {}) {
  const errors = [];
  const { judul, penulis, tahun_terbit, stok } = body;

  if (!partial || judul !== undefined) {
    if (!judul || typeof judul !== 'string' || judul.trim().length < 2) {
      errors.push('judul wajib diisi, minimal 2 karakter');
    }
  }
  if (!partial || penulis !== undefined) {
    if (!penulis || typeof penulis !== 'string' || penulis.trim().length < 2) {
      errors.push('penulis wajib diisi, minimal 2 karakter');
    }
  }
  if (!partial || tahun_terbit !== undefined) {
    const y = Number(tahun_terbit);
    if (!Number.isInteger(y) || y < 1450 || y > currentYear) {
      errors.push(`tahun_terbit harus berupa angka antara 1450 dan ${currentYear}`);
    }
  }
  if (!partial || stok !== undefined) {
    const s = Number(stok);
    if (!Number.isInteger(s) || s < 0) {
      errors.push('stok harus berupa angka bulat >= 0');
    }
  }
  return errors;
}

// GET /api/books - menampilkan semua data
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, judul, penulis, tahun_terbit, stok, created_at FROM books ORDER BY id DESC'
    );
    res.json({ data: rows });
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil data buku', detail: err.message });
  }
});

// GET /api/books/:id - detail satu buku
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM books WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Buku tidak ditemukan' });
    }
    res.json({ data: rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil data buku', detail: err.message });
  }
});

// POST /api/books - menambahkan data
router.post('/', async (req, res) => {
  const errors = validateBook(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validasi gagal', details: errors });
  }
  const { judul, penulis, tahun_terbit, stok } = req.body;
  try {
    const [result] = await pool.query(
      'INSERT INTO books (judul, penulis, tahun_terbit, stok) VALUES (?, ?, ?, ?)',
      [judul.trim(), penulis.trim(), Number(tahun_terbit), Number(stok)]
    );
    res.status(201).json({ data: { id: result.insertId, judul, penulis, tahun_terbit, stok } });
  } catch (err) {
    res.status(500).json({ error: 'Gagal menambahkan buku', detail: err.message });
  }
});

// PUT /api/books/:id - mengubah data
router.put('/:id', async (req, res) => {
  const errors = validateBook(req.body, { partial: true });
  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validasi gagal', details: errors });
  }
  try {
    const [existing] = await pool.query('SELECT * FROM books WHERE id = ?', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Buku tidak ditemukan' });
    }
    const current = existing[0];
    const updated = {
      judul: req.body.judul ?? current.judul,
      penulis: req.body.penulis ?? current.penulis,
      tahun_terbit: req.body.tahun_terbit ?? current.tahun_terbit,
      stok: req.body.stok ?? current.stok
    };
    await pool.query(
      'UPDATE books SET judul = ?, penulis = ?, tahun_terbit = ?, stok = ? WHERE id = ?',
      [updated.judul, updated.penulis, updated.tahun_terbit, updated.stok, req.params.id]
    );
    res.json({ data: { id: Number(req.params.id), ...updated } });
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengubah buku', detail: err.message });
  }
});

// DELETE /api/books/:id - menghapus data
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM books WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Buku tidak ditemukan' });
    }
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: 'Gagal menghapus buku', detail: err.message });
  }
});

module.exports = router;
module.exports.validateBook = validateBook;
