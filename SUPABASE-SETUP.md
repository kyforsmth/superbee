# SuperBee — Fondasi koneksi Supabase

File `js/supabase-client.js` menyiapkan Supabase JS client pada `window.sbSupabase`.
Project URL dan Publishable Key sudah diisi dari konfigurasi project SuperBee.
Publishable key boleh berada di frontend; jangan pernah memasukkan `service_role` atau secret key.

## Status integrasi

Ini adalah fondasi koneksi saja, BUKAN migrasi penuh aplikasi ke cloud. Modul lama `js/store.js`, `js/admin.js`, dan `customer/home.html` masih memakai LocalStorage dan data demo. Jangan deploy dengan anggapan bahwa katalog/transaksi sudah tersinkron antarperangkat.

## Cara menguji koneksi

Buka halaman website setelah `js/supabase-client.js` dimuat, lalu jalankan di DevTools Console:

```js
window.sbSupabase
```

Jika hasilnya object client, SDK berhasil dimuat. Uji baca tabel yang memang mengizinkan akses publik:

```js
window.sbSupabase.from('menu_items').select('id').limit(1)
```

Jika muncul error permission/RLS, itu berarti policy tabel perlu diperiksa; jangan mengatasi dengan menonaktifkan RLS.

## Tahap integrasi berikutnya

1. Migrasikan login customer ke Supabase Auth.
2. Ganti login Admin hardcoded dengan Supabase Auth + verifikasi `profiles.role = 'admin'`.
3. Pindahkan katalog menu/produk ke tabel `menu_items` dan `products`.
4. Upload gambar ke Storage menggunakan bucket `superbee-images`.
5. Pindahkan booking, orders, dan order_items ke tabel masing-masing.
6. Terapkan policy RLS dan Storage policy yang membatasi data per pengguna/role.
7. Hapus data demo dan LocalStorage setelah migrasi serta pengujian selesai.

## Catatan keamanan penting

- Bucket `superbee-images` boleh publik untuk gambar katalog.
- Bucket `pet-photos` harus tetap privat; gunakan signed URL dan policy berdasarkan pemilik.
- Jangan membuat policy yang mengizinkan siapa pun mengubah role menjadi admin.
- Admin pertama harus dipromosikan secara manual melalui SQL Editor setelah akun Auth dibuat dan UUID-nya diketahui.
