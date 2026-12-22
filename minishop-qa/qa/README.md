# Uji API MiniShop

1. Di root proyek (database uji, data lama akan terhapus): `php artisan migrate:fresh --seed`
2. `php artisan serve`
3. Postman: Import `minishop.postman_collection.json`, lalu Run collection (urut TC01 sampai TC15).
4. Buka `database/database.sqlite` (mis. DB Browser for SQLite) dan jalankan `verifikasi.sql`.

Jika muncul status 429, tunggu 1 menit (rate limit), lalu ulangi dari awal.

# BUG-001: Request checkout menghabiskan jatah login admin

Severity: Medium
Lingkungan: lokal (php artisan serve), Postman

## Langkah reproduksi
1. Tunggu 1 menit.
2. Kirim POST /api/checkout (keranjang kosong) 5 kali.
3. Kirim POST /api/admin/login.

## Hasil yang diharapkan
Login diproses (422 untuk password salah).

## Hasil aktual
429 Too Many Attempts.

## Dugaan penyebab
throttle:x,1 di routes/api.php memakai penghitung yang sama
per IP untuk pengunjung yang belum login.