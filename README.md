# 📚 Aplikasi Manajemen Buku Perpustakaan
UAS Cloud Computing — Implementasi Aplikasi Multi-Container dengan Docker, Orkestrasi, dan CI/CD

## Arsitektur

```
Pengguna → [app: Node.js/Express, port 3000] → [db: MySQL 8.0, port 3306]
                                              ↘ [adminer: UI DB, port 8080] (opsional)
```

- **app**: REST API + halaman web CRUD buku (Node.js, Express, mysql2)
- **db**: MySQL 8.0 dengan persistent volume `db_data`
- **adminer**: UI administrasi database berbasis browser (nilai tambah)

## Cara Menjalankan

```bash
# 1. Salin environment variable
cp .env.example .env
# lalu isi DB_PASSWORD dan DB_ROOT_PASSWORD dengan nilai Anda sendiri

# 2. Jalankan seluruh service
docker compose up -d --build

# 3. Cek status container
docker compose ps

# 4. Akses aplikasi
# Web:      http://localhost:3000
# API:      http://localhost:3000/api/books
# Health:   http://localhost:3000/health
# Adminer:  http://localhost:8080  (server: db, user/pass sesuai .env)
```

## Menguji Persistent Volume

```bash
docker compose down
docker compose up -d
# data buku tetap ada karena tersimpan di volume db_data
```

## Menjalankan Automated Testing Secara Lokal

```bash
cd app
npm install
npm test
```

## Endpoint API

| Method | Endpoint          | Keterangan             |
|--------|--------------------|-------------------------|
| GET    | /api/books         | Menampilkan semua buku |
| GET    | /api/books/:id      | Menampilkan detail buku |
| POST   | /api/books          | Menambahkan buku        |
| PUT    | /api/books/:id      | Mengubah buku            |
| DELETE | /api/books/:id      | Menghapus buku           |
| GET    | /health             | Health check aplikasi + DB |

## Simulasi Ketahanan Layanan (Health Check)

```bash
# Hentikan container database untuk mensimulasikan gangguan
docker stop perpus_db

# Cek health endpoint -> akan mengembalikan status 503 (db: disconnected)
curl http://localhost:3000/health

# Jalankan kembali database
docker start perpus_db
# tunggu beberapa detik, lalu cek lagi -> status kembali 200 (db: connected)
curl http://localhost:3000/health

# Restart policy container app: "unless-stopped" -> app otomatis tetap
# berjalan/di-restart oleh Docker jika crash, tanpa intervensi manual.
```

## Cara Mendemonstrasikan Pipeline Gagal lalu Berhasil (untuk video & laporan)

Pipeline pada `.github/workflows/ci-cd.yml` menjalankan: checkout → install
dependency → automated testing (dengan MySQL service container) → docker build.

**Langkah reproduksi kegagalan yang terkontrol:**

1. Buat branch baru, mis. `git checkout -b demo-pipeline-gagal`.
2. Rusak salah satu test secara sengaja, contoh — di
   `app/tests/validation.test.js` ubah:
   ```js
   expect(errors).toHaveLength(0);
   ```
   menjadi:
   ```js
   expect(errors).toHaveLength(99); // sengaja salah untuk demo pipeline gagal
   ```
3. Commit dan push branch tersebut, buka Pull Request → workflow akan
   **gagal** pada tahap "Run automated tests". Screenshot/link log ini untuk
   laporan dan luaran "link workflow yang gagal".
4. Perbaiki kembali baris tersebut menjadi `toHaveLength(0)`, commit, dan
   push lagi → workflow akan **berhasil**. Screenshot/link log ini untuk
   luaran "link workflow yang berhasil".
5. Merge PR ke `main` setelah pipeline hijau.

## Struktur Folder

```
.
├── app/
│   ├── src/
│   │   ├── app.js          # entry point Express + endpoint /health
│   │   ├── db.js           # koneksi pool MySQL
│   │   └── routes/books.js # CRUD + validasi
│   ├── public/index.html   # frontend CRUD
│   ├── tests/              # automated tests (Jest + Supertest)
│   ├── Dockerfile
│   └── package.json
├── db/init.sql             # skema + seed data
├── docker-compose.yml
├── .env.example
├── .github/workflows/ci-cd.yml
└── docs/                   # diagram arsitektur, laporan, presentasi
```

## Keamanan

- File `.env` **tidak** disertakan di repository (lihat `.gitignore`); hanya
  `.env.example` sebagai template tanpa kredensial asli.
- Container `app` dijalankan sebagai user non-root (`USER node` di Dockerfile).
- Kredensial database CI diisolasi hanya untuk lingkup job GitHub Actions dan
  bukan kredensial produksi.
