CREATE TABLE IF NOT EXISTS books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  judul VARCHAR(255) NOT NULL,
  penulis VARCHAR(150) NOT NULL,
  tahun_terbit INT NOT NULL,
  stok INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO books (judul, penulis, tahun_terbit, stok) VALUES
('Laskar Pelangi', 'Andrea Hirata', 2005, 12),
('Bumi Manusia', 'Pramoedya Ananta Toer', 1980, 7),
('Filosofi Teras', 'Henry Manampiring', 2018, 15);
