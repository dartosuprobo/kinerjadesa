# RuangDesa — Kinerja Kabupaten Tuban

Portal layanan Kabupaten Tuban berbasis React, TypeScript, Vite, dan Supabase.

## Menjalankan aplikasi

```bash
npm install
npm run dev
```

Dashboard hanya membaca data dari Supabase. Kredensial Supabase harus tersedia di `.env.local`; tidak ada data contoh.

## Menghubungkan Supabase

1. Buat proyek Supabase.
2. Jalankan isi `supabase/schema.sql` melalui SQL Editor proyek.
3. Salin `.env.example` menjadi `.env.local`, lalu isi URL proyek dan publishable key dari pengaturan API Supabase.
4. Jalankan ulang `npm run dev`.

Jalankan `supabase/schema.sql`, lalu `supabase/seed_tuban.sql` di SQL Editor. Seed idempoten tersebut memuat 20 kecamatan dan 328 desa/kelurahan berdasarkan data wilayah.id yang diperbarui 2025-07-04.

Dashboard membaca data dari tabel `announcements`, `village_news`, `umkm_products`, dan `poskamling_shifts`. Untuk menyiapkan hak akses dan fitur pengumuman pada proyek yang sudah berjalan, jalankan ulang `supabase/schema.sql` di SQL Editor. Akun `dartosuprobo@gmail.com` akan menjadi superadmin setelah alamat emailnya terverifikasi. Akun baru mendapat role `user`.

Untuk memberi role admin kepada akun lain, jalankan perintah berikut di SQL Editor setelah akun tersebut terdaftar dan emailnya terverifikasi, lalu ganti alamat emailnya:

```sql
insert into public.user_roles (user_id, role)
select id, 'admin'
from auth.users
where lower(email) = lower('email-admin@contoh.id')
  and email_confirmed_at is not null
on conflict (user_id) do update set role = 'admin';
```

Hanya akun dengan role `admin` atau `superadmin` yang dapat mengelola pengumuman. Pembatasan tulis dan bucket Storage diberlakukan oleh Row Level Security di Supabase, bukan hanya oleh antarmuka. Gambar JPG, PNG, atau WebP serta lampiran PDF maksimal 5 MB dapat diunggah; berkas dapat dibaca publik.

Fitur Absensi menggunakan faktor MFA WebAuthn/passkey Supabase. Pengguna masuk terlebih dahulu, lalu mendaftarkan passkey dan memverifikasi setiap check-in/check-out. Pencatatan di database dibatasi ke sesi MFA (`aal2`); biometrik tetap diproses di perangkat dan tidak dikirim ke aplikasi. WebAuthn memerlukan HTTPS (localhost dapat digunakan untuk pengujian). Jalankan ulang `supabase/schema.sql` untuk membuat tabel, kebijakan, dan fungsi Absensi.

WebAuthn MFA juga harus diaktifkan pada konfigurasi Auth proyek Supabase (enrollment dan verification), terpisah dari skema SQL. Atur relying party (`rp_display_name`, `rp_id`, dan `rp_origins`) agar cocok dengan domain dan origin aplikasi. Di Supabase Cloud, periksa pengaturan Authentication untuk MFA/WebAuthn dan Passkeys; untuk proyek yang dikelola dengan Supabase CLI, pengaturan berada di `[auth.mfa.web_authn]` dan `[auth.webauthn]` pada `supabase/config.toml`.

## Build produksi

```bash
npm run build
```
