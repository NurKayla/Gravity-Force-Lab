# Gravity Force Lab — Paket implementasi akun online

Paket ini mempertahankan desain website dan menambahkan antarmuka registrasi siswa serta integrasi menuju Supabase Edge Functions. **Sistem belum live sampai proyek Supabase dibuat, konfigurasi diisi, schema dijalankan, dan fungsi di-deploy.**

## Yang disiapkan
- Login username + password melalui Edge Function.
- Registrasi siswa mandiri dengan nama, username, password, dan kode kelas.
- Akun guru tidak dapat dibuat melalui formulir siswa.
- Pengumpulan siswa disinkronkan ke database ketika login online.
- Guru mengambil hasil hanya dari kelas yang dimilikinya.
- File `backend-config.js` hanya menyimpan Project URL dan anon/public key.

## Langkah konfigurasi
1. Buat proyek di https://supabase.com/ dan simpan Project URL, anon/public key, serta service role key secara privat.
2. Buka SQL Editor Supabase dan jalankan seluruh isi `supabase-schema.sql`.
3. Isi `backend-config.js` dengan Project URL dan anon/public key. **Jangan pernah menaruh service_role key di file publik.**
4. Pasang Supabase CLI dan login, lalu dari folder website jalankan `supabase link --project-ref PROJECT_REF`.
5. Atur secrets backend: `supabase secrets set SUPABASE_URL="https://PROJECT_REF.supabase.co" SUPABASE_ANON_KEY="ANON_KEY" SUPABASE_SERVICE_ROLE_KEY="SERVICE_ROLE_KEY"`.
6. Deploy fungsi: `supabase functions deploy register-student`, `supabase functions deploy login-username`, `supabase functions deploy submit-result`, dan `supabase functions deploy teacher-results`.
7. Buat akun guru pertama melalui proses admin yang aman (lihat bagian akun guru di bawah), kemudian buat kelasnya dan kode kelas.
8. Uji registrasi, login guru/siswa, pengumpulan hasil dari perangkat siswa, serta akses dashboard guru sebelum membagikan website.
9. Deploy folder website ke Netlify. File `backend-config.js` harus berada satu folder dengan `index.html`.

## Menyiapkan kelas dan kode pendaftaran
- Buat akun autentikasi guru dengan email internal berbentuk `username@accounts.gravityforcelab.invalid` melalui mekanisme admin yang aman, lalu buat baris `profiles` dengan role `teacher`.
- Buat baris `classes` dengan `teacher_id` mengarah ke id profil guru.
- Buat kode kelas acak yang sulit ditebak (misalnya minimal 10–12 karakter), lalu simpan hash SHA-256 huruf besar dari kode tersebut ke `class_codes.code_hash`, dengan `active=true` dan `class_id` yang sesuai.
- Kode kelas bersifat rahasia untuk kelas tersebut. Nonaktifkan/ganti kode jika bocor.

## Catatan penting sebelum dipakai
- Edge Function registrasi meng-hash kode kelas SHA-256 sebelum mencocokkan dengan `class_codes.code_hash`.
- Username dibuat lowercase dan hanya menerima huruf, angka, titik, garis bawah, dan tanda hubung.
- Login memakai alamat email internal yang dibentuk server dari username. Jangan ubah format itu hanya di satu tempat.
- Password hanya diproses oleh Supabase Auth; jangan simpan password dalam tabel profil atau localStorage.
- Tinjau dan uji semua kebijakan akses sebelum penggunaan dengan data siswa sungguhan. Untuk siswa di bawah umur, pastikan kebijakan privasi dan izin sekolah/orang tua yang berlaku dipenuhi.
- Sinkronisasi hasil dari website saat ini berjalan sebagai permintaan latar belakang. Jika jaringan gagal, hasil tetap berada di browser dan notifikasi akan muncul; pengguna perlu mengirim ulang setelah koneksi pulih.
- Dashboard online memuat hasil kelas milik guru. Ekspor CSV yang lama masih mengekspor data lokal browser; integrasi ekspor online dapat ditambahkan setelah backend live.

## Struktur penting
- `index.html` — website dengan desain yang dipertahankan dan formulir akun.
- `backend-config.js` — URL dan anon/public key Supabase.
- `supabase-schema.sql` — tabel dan pembatasan akses awal.
- `supabase/functions/` — fungsi registrasi, login, submit hasil, dan dashboard guru.

## Catatan konfigurasi proyek pengguna
- `backend-config.js` telah diisi dengan Project URL dan publishable key yang diberikan pengguna.
- Publishable key adalah kunci publik; jangan pernah menambahkan secret/service_role key ke file frontend.
- Proyek ini sudah memiliki tabel `profiles`, `classes`, `class_members`, dan `learning_results` dari skrip awal. **Jangan jalankan `supabase-schema.sql` bawaan paket apa adanya** karena skemanya memakai struktur berbeda (`class_codes` dan `submissions`) dan berpotensi tidak cocok dengan tabel yang sudah ada. Buat dan tinjau migrasi yang kompatibel terlebih dahulu.
- Backend Edge Functions belum dideploy dan belum aktif hanya dengan mengisi konfigurasi ini.
