# Admin Pembelian Toko (Node.js + Express + EJS + MySQL)

Project ini adalah sistem **admin sederhana** untuk mengelola pembelian di toko:

- Admin bisa input data pembelian.
- Stok produk otomatis berkurang saat pembelian.
- Admin bisa cancel pembelian → stok dikembalikan lagi.
- Ada halaman untuk melihat daftar produk dan stok.

Cocok untuk kebutuhan pretest / demo dasar **CRUD + transaksi** dengan Node.js dan MySQL.

---

## 🚀 Tech Stack

- Node.js
- Express.js
- EJS (template engine)
- MySQL (SQL)
- CSS biasa (tanpa framework)

---

## 📁 Struktur Folder

- `app.js` → entry point aplikasi Express.
- `config/db.js` → koneksi ke database MySQL (pakai `mysql2/promise`).
- `routes/produk.js` → route untuk halaman daftar produk & stok.
- `routes/pembelian.js` → route untuk list pembelian, input pembelian, dan cancel pembelian.
- `views/partials/header.ejs` → layout header + navbar sederhana.
- `views/partials/footer.ejs` → footer.
- `views/produk/index.ejs` → tampilan daftar produk + stok.
- `views/pembelian/index.ejs` → tampilan daftar pembelian.
- `views/pembelian/form.ejs` → form input pembelian.
- `public/css/style.css` → styling simple.
- `schema.sql` → script untuk membuat database, tabel, dan 10 data produk awal.
- `.env.example` → contoh konfigurasi environment (DB & port).

---

## 🗄️ Struktur Database

Database: `toko_app`

Tabel utama:

- `produk` → data produk (id, kode, nama, harga).
- `stok` → stok produk (produk_id, qty).
- `pembelian` → data pembelian (produk_id, qty, total, status, created_at).

Relasi:

- `stok.produk_id` → FK ke `produk.id`
- `pembelian.produk_id` → FK ke `produk.id`

Semua sudah disiapkan di file `schema.sql`.

---

## 🧪 Cara Setup & Menjalankan

### 1. Clone / download repo

```bash
git clone https://github.com/GilangRamadhann/toko-admin-pembelian
cd node-toko-admin-pembelian
