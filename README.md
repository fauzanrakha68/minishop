# MiniShop

![Tests](https://github.com/fauzanrakha68/minishop/actions/workflows/tests.yml/badge.svg)

Aplikasi toko online sederhana: katalog produk, keranjang, checkout, dan panel admin untuk mengelola produk serta melihat order. Dibuat sebagai Study Case Technical Test Developer.

## Fitur

- Katalog produk dengan pencarian nama, filter kategori, pagination, dan modal detail
- Keranjang (tambah, ubah jumlah, hapus, total otomatis, jumlah dibatasi stok) yang tersimpan di localStorage
- Checkout yang membuat order dan mengurangi stok, lalu halaman "Order berhasil"
- Panel admin (`/admin`): login, CRUD produk, daftar dan detail order

## Tech Stack

| Layer | Teknologi | Alasan |
| --- | --- | --- |
| Backend | Laravel (REST API) | Sesuai ketentuan soal; validasi, ORM, dan migrasi sudah tersedia |
| Auth admin | Laravel Sanctum | Token sederhana untuk SPA, cukup untuk satu peran admin |
| Database | SQLite | Tanpa instalasi tambahan, mudah dijalankan reviewer; migrasi dan seeder disertakan |
| Frontend | React + Vite | Cepat dijalankan dan dikembangkan |
| Styling | Tailwind CSS | Responsif tanpa menulis banyak CSS |
| State keranjang | React Context + localStorage | Soal membolehkan state di sisi klien |

## Menjalankan Secara Lokal

Prasyarat: PHP 8.4+, Composer, Node.js 20+.

Clone Repository:

```bash
git clone https://github.com/fauzanrakha68/minishop
cd minishop
```

Backend:

```bash
composer install
php -r "file_exists('.env') || copy('.env.example', '.env');"
php artisan key:generate
php -r "file_exists('database/database.sqlite') || touch('database/database.sqlite');"
php artisan migrate --seed
php artisan serve
```

API berjalan di `http://127.0.0.1:8000`. Seeder membuat 10 produk dummy dalam 4 kategori (satu produk berstok 0 untuk demo) dan satu akun admin.

Frontend (terminal lain):

```bash
cd frontend
npm install
npm run dev
```

Buka `http://localhost:5173`. Vite meneruskan `/api` ke `http://127.0.0.1:8000` lewat proxy, jadi tidak perlu mengatur CORS saat lokal. Untuk API di alamat lain, isi `VITE_API_URL` (lihat `frontend/.env.example`).

Akun admin (dari seeder):

- Email: `admin@minishop.test`
- Password: `password123`

Halaman admin: `http://localhost:5173/admin/login`

Menjalankan tes backend:

```bash
php artisan test
```

## Pengujian API (Postman & SQL)

Selain tes PHPUnit, API diuji dengan 15 test case Postman (25 assertion) dan query SQL. File ada di folder [`qa/`](qa/), dan cara menjalankannya di [`qa/README.md`](qa/README.md).

Temuan: [BUG-001](qa/BUG-001.md), request checkout menghabiskan jatah login admin karena penghitung rate limit dipakai bersama. Sudah diperbaiki dan diuji ulang (25/25 lulus).

## Endpoint API

Semua endpoint berawalan `/api`. Respons berbentuk JSON. Error validasi memakai status 422 dengan format `{ "message": "...", "errors": { "field": ["..."] } }`.

### Publik

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| GET | `/products` | Daftar produk (paginasi). Query: `search`, `category` (slug), `per_page` (1-50, default 12), `page` |
| GET | `/products/{id}` | Detail produk |
| GET | `/categories` | Daftar kategori |
| POST | `/checkout` | Buat order dan kurangi stok. Status 201 |
| GET | `/orders/{order_number}` | Detail order berdasarkan nomor order |

Contoh `POST /checkout`:

```json
{
  "customer_name": "Budi",
  "customer_phone": "081234567890",
  "customer_address": "Jl. Merdeka No. 1, Bandung",
  "items": [
    { "product_id": 2, "quantity": 3 }
  ]
}
```

Contoh respons (201):

```json
{
  "data": {
    "id": 1,
    "order_number": "MS-20261209-AB12CD",
    "customer_name": "Budi",
    "total": 555000,
    "status": "paid",
    "items": [
      { "product_id": 2, "product_name": "Power Bank 10000 mAh", "price": 185000, "quantity": 3, "subtotal": 555000 }
    ]
  }
}
```

Jika stok kurang, respons 422: `{"message": "Stok Power Bank 10000 mAh tidak cukup (tersisa 1).", "errors": {"items": ["..."]}}`.

### Admin (header `Authorization: Bearer <token>`)

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| POST | `/admin/login` | Body `email` dan `password`; mengembalikan `token`. Dibatasi 5 request per menit |
| POST | `/admin/logout` | Mencabut token |
| GET | `/admin/products` | Daftar produk (paginasi, query `search`, `page`) |
| GET | `/admin/products/{id}` | Detail produk |
| POST | `/admin/products` | Tambah produk. Body: `category_id`, `name`, `price`, `stock`, `description`, `image_url` |
| PUT | `/admin/products/{id}` | Ubah produk |
| DELETE | `/admin/products/{id}` | Hapus produk (soft delete) |
| GET | `/admin/orders` | Daftar order (paginasi) |
| GET | `/admin/orders/{id}` | Detail order beserta item |

Tanpa token, endpoint admin mengembalikan 401. Pengguna non-admin mendapat 403.

## Keputusan Desain

- Harga selalu dihitung ulang di server saat checkout; harga dari klien diabaikan.
- Checkout berjalan dalam satu transaksi database dengan `lockForUpdate`, sehingga dua pembeli tidak bisa membeli stok terakhir secara bersamaan. Jika satu item gagal, tidak ada stok yang berkurang.
- Order menyimpan salinan nama dan harga produk, jadi riwayat order tetap benar walau produk diubah atau dihapus.
- Produk memakai soft delete.

## Known Limitations

- Gambar produk hanya lewat URL; belum ada upload file.
- Stok di keranjang adalah stok saat produk ditambahkan dan bisa kedaluwarsa. Pengamannya ada di server, yang mengecek ulang stok saat checkout.
- Belum ada payment gateway; status order otomatis `paid`.
- Admin belum bisa mengubah status order.
- Hanya satu peran admin; belum ada manajemen pengguna.
- Token admin kedaluwarsa setelah 8 jam dan disimpan di localStorage browser. Belum ada refresh token.
- Belum di-deploy. Untuk deploy dengan domain frontend dan backend berbeda, atur `VITE_API_URL` dan publikasikan konfigurasi CORS (`php artisan config:publish cors`) dengan `allowed_origins` berisi domain frontend. Saat lokal tidak perlu karena Vite memakai proxy.
- Tes frontend otomatis belum ada; tes backend mencakup checkout dan admin.
- Detail order dapat dibuka siapa pun yang mengetahui nomor ordernya (tanpa login), dan menampilkan data pembeli. Nomor order bersifat acak dan endpoint dibatasi throttle.