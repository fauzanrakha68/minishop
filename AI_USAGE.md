# Penggunaan AI Coding Tools

## Tools yang dipakai

- Claude (Anthropic) sebagai asisten coding untuk merancang struktur API, menulis kode backend Laravel dan frontend React, serta menulis tes.

Semua kode dijalankan dan diuji sendiri (manual lewat Postman dan browser, serta `php artisan test`) sebelum di-commit.

## Contoh prompt

### 1. Checkout dan pengurangan stok

> Buat logic checkout untuk Laravel: terima daftar item (product_id dan quantity) dan data pembeli, buat order beserta order_items, dan kurangi stok. Syaratnya: harga harus diambil dari database (bukan dari klien), stok tidak boleh minus, dan kalau salah satu item stoknya kurang maka seluruh checkout dibatalkan tanpa ada stok yang berkurang. Pastikan aman kalau dua pembeli checkout produk yang sama bersamaan.

Hasil: `App\Services\CheckoutService` yang memakai `DB::transaction`, `lockForUpdate` pada produk (diurutkan berdasarkan id untuk menghindari deadlock), validasi stok, dan snapshot nama serta harga produk di `order_items`. Saya memverifikasinya dengan tes di `tests/Feature/CheckoutTest.php`: stok berkurang, kuantitas di atas stok ditolak, harga dari klien diabaikan, dan checkout gagal tidak mengurangi stok.

### 2. Logic keranjang

> Buat cart state di React dengan Context dan reducer: tambah item, ubah quantity, hapus item, hitung total harga dan total jumlah. Quantity tidak boleh melebihi stok dan tidak boleh kurang dari 1. Simpan ke localStorage dan pulihkan saat halaman dimuat ulang, dengan penanganan jika localStorage rusak atau tidak tersedia.

Hasil: `CartContext.jsx` dengan reducer, pembatasan quantity terhadap stok, dan persist ke localStorage dalam `try/catch`.

## Yang saya periksa atau ubah sendiri

- Memastikan harga dihitung di server dan stok dicek ulang saat checkout, bukan hanya di keranjang.
- Menyesuaikan nama file, path import, dan tampilan agar sesuai dengan struktur project.
- Menguji alur lengkap: katalog, keranjang, checkout, stok berkurang, serta login admin, CRUD produk, dan daftar order.
- Meninjau hasil akhir project dan memperbaiki temuan review: menyamakan versi PHP di `composer.json`, lock file, dan README (8.4+); membuat seeder idempotent dengan `updateOrCreate`; mengoreksi README soal masa berlaku token (8 jam); menambah catatan CORS untuk deploy; serta menghapus file template Laravel yang tidak terpakai.
