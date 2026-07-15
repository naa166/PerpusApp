const { validateBook } = require('../src/routes/books');

describe('validateBook - pengujian validasi input', () => {
  test('menolak data kosong', () => {
    const errors = validateBook({});
    expect(errors.length).toBeGreaterThan(0);
  });

  test('menolak tahun_terbit di masa depan', () => {
    const errors = validateBook({
      judul: 'Buku Uji',
      penulis: 'Penulis Uji',
      tahun_terbit: 3000,
      stok: 5
    });
    expect(errors.some(e => e.includes('tahun_terbit'))).toBe(true);
  });

  test('menolak stok negatif', () => {
    const errors = validateBook({
      judul: 'Buku Uji',
      penulis: 'Penulis Uji',
      tahun_terbit: 2020,
      stok: -3
    });
    expect(errors.some(e => e.includes('stok'))).toBe(true);
  });

  test('menerima data valid', () => {
    const errors = validateBook({
      judul: 'Buku Uji',
      penulis: 'Penulis Uji',
      tahun_terbit: 2020,
      stok: 5
    });
    expect(errors).toHaveLength(0);
  });

  test('mode partial hanya memvalidasi field yang dikirim', () => {
    const errors = validateBook({ stok: 10 }, { partial: true });
    expect(errors).toHaveLength(0);
  });
});
