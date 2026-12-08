# SuperBee — Sinkronisasi katalog Supabase

## Yang sudah diintegrasikan
- Login Admin menggunakan Supabase Auth dan memeriksa `profiles.role = 'admin'`.
- Katalog Menu F&B (`menu_items`) dan Produk (`products`) dibaca dari Supabase.
- Tambah, edit, hapus, aktif/nonaktif katalog disimpan ke database cloud.
- Foto katalog diunggah ke bucket publik `superbee-images`.
- Customer memuat katalog dari database; halaman yang sedang terbuka menerima pembaruan Realtime (jika publication aktif) dan memuat ulang saat tab kembali fokus.

## Setup wajib sebelum deploy
1. Pastikan bucket `superbee-images` berstatus **Public**.
2. Di Supabase SQL Editor, jalankan seluruh isi `SUPABASE-CATALOG-SETUP.sql`. Script menambahkan kolom `stock` ke `menu_items`, mengatur RLS katalog, Storage policy, dan Realtime publication. Jika perintah terakhir menyatakan tabel sudah menjadi anggota publication, abaikan pesan itu.
3. Pastikan akun `admin@gmail.com` sudah ada di Authentication dan profilnya `role = 'admin'`. Script SQL juga mengisi `full_name` bila masih kosong.
4. Buka `admin/login.html`, masuk dengan email dan password akun Supabase Admin (bukan lagi username/password demo lama).
5. Uji tambah satu menu, lalu buka Customer di browser/perangkat lain.

## Batas integrasi pada versi ini
Bagian yang sudah dipindahkan ke cloud adalah **katalog menu dan produk** beserta foto katalog. Data booking, pesanan, pembayaran, profil Customer, dan riwayat lainnya masih memakai LocalStorage lama dan belum tersinkron antarperangkat. Jangan menganggap semua data transaksi sudah online. Tahap berikutnya perlu migrasi tabel-tabel tersebut dengan kebijakan RLS yang sesuai.

## Keamanan
Publishable key memang digunakan di frontend. Jangan pernah memasukkan `service_role` atau secret key ke website. Akses tulis katalog dan upload gambar dibatasi melalui RLS untuk profil ber-role `admin`. Bucket `pet-photos` tetap privat dan belum disentuh oleh integrasi katalog ini.
