// Endpoint-endpoint diuji dengan database yang di-mock agar pengujian
// deterministik dan cepat, terlepas dari ketersediaan MySQL saat ini.
// Koneksi database sungguhan diuji secara terpisah lewat /health
// pada pipeline CI/CD (menggunakan MySQL service container).

jest.mock('../src/db', () => ({
  pool: { query: jest.fn() },
  checkConnection: jest.fn()
}));

const request = require('supertest');
const { pool } = require('../src/db');
const app = require('../src/app');

describe('GET /api/books', () => {
  test('mengembalikan daftar buku', async () => {
    pool.query.mockResolvedValueOnce([[
      { id: 1, judul: 'Laskar Pelangi', penulis: 'Andrea Hirata', tahun_terbit: 2005, stok: 12 }
    ]]);
    const res = await request(app).get('/api/books');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].judul).toBe('Laskar Pelangi');
  });
});

describe('POST /api/books', () => {
  test('menolak input tidak valid (400)', async () => {
    const res = await request(app).post('/api/books').send({ judul: '' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validasi gagal');
  });

  test('menambahkan buku baru dengan data valid (201)', async () => {
    pool.query.mockResolvedValueOnce([{ insertId: 10 }]);
    const res = await request(app).post('/api/books').send({
      judul: 'Buku Baru',
      penulis: 'Penulis Baru',
      tahun_terbit: 2023,
      stok: 3
    });
    expect(res.status).toBe(201);
    expect(res.body.data.id).toBe(10);
  });
});

describe('DELETE /api/books/:id', () => {
  test('mengembalikan 404 jika buku tidak ditemukan', async () => {
    pool.query.mockResolvedValueOnce([{ affectedRows: 0 }]);
    const res = await request(app).delete('/api/books/999');
    expect(res.status).toBe(404);
  });

  test('berhasil menghapus buku yang ada (204)', async () => {
    pool.query.mockResolvedValueOnce([{ affectedRows: 1 }]);
    const res = await request(app).delete('/api/books/1');
    expect(res.status).toBe(204);
  });
});
