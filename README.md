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

Dashboard membaca data dari tabel `announcements`, `village_news`, `umkm_products`, dan `poskamling_shifts`. Untuk menyiapkan hak akses, fitur pengumuman, berita, serta katalog dan pengelolaan UMKM pada proyek yang sudah berjalan, jalankan ulang `supabase/schema.sql` di SQL Editor. Akun `dartosuprobo@gmail.com` akan menjadi superadmin setelah alamat emailnya terverifikasi. Akun baru tidak memiliki role sampai superadmin menetapkan peran melalui menu **Pengguna**.

Untuk memberi role admin kepada akun lain, jalankan perintah berikut di SQL Editor setelah akun tersebut terdaftar dan emailnya terverifikasi, lalu ganti alamat emailnya:

```sql
insert into public.user_roles (user_id, role)
select id, 'admin'
from auth.users
where lower(email) = lower('email-admin@contoh.id')
  and email_confirmed_at is not null
on conflict (user_id) do update set role = 'admin';
```

Hanya akun dengan role `admin` atau `superadmin` yang dapat mengelola pengumuman, berita, dan produk UMKM. Pengunjung dapat membaca artikel, melihat gambar berita, dan menjelajahi katalog produk. Pembatasan tulis dan bucket Storage diberlakukan oleh Row Level Security di Supabase, bukan hanya oleh antarmuka. Gambar JPG, PNG, atau WebP serta lampiran PDF pengumuman maksimal 5 MB dapat diunggah; berkas dapat dibaca publik.

Fitur berita mencakup daftar dan detail artikel, ringkasan, kategori, tanggal terbit, estimasi waktu baca, serta unggah gambar JPG/PNG/WebP hingga 5 MB.

Fitur UMKM mencakup katalog produk dan detail nama usaha, kategori, harga, deskripsi, foto, nomor WhatsApp, dan alamat usaha. Pengunjung dapat membuka chat WhatsApp penjual langsung dari detail produk. Admin dan superadmin dapat menambah, mengubah, dan menghapus produk. Foto JPG/PNG/WebP dibatasi maksimal 5 MB dan dikelola di bucket Storage `umkm-product-images`.

Superadmin dapat menambahkan pengguna baru langsung melalui menu **Pengguna** dan memilih role akun. Akun dibuat oleh Supabase Edge Function `admin-invite-user` dengan kata sandi awal, email dikonfirmasi otomatis, dan role ditetapkan di server. Service-role key hanya digunakan di lingkungan Edge Function, tidak pernah di aplikasi browser. Deploy ulang fungsi setelah perubahan ini dengan `supabase functions deploy admin-invite-user`. Origin lokal dan `https://kinerjadesa.vercel.app` diizinkan secara default; untuk domain lain, atur secret `APP_ALLOWED_ORIGINS` sebagai daftar origin dipisahkan koma.

Menu **Pengguna** juga menyediakan ekspor daftar akun ke CSV, template impor, dan impor CSV untuk membuat akun baru. Kolom wajib template: `full_name`, `email`, dan `role`; kolom wilayah, dusun, anggota BPD, dan aparatur diisi sesuai role. Role dapat memakai kode seperti `kepala_desa` atau label yang tampil di aplikasi. Password awal bersama dimasukkan saat impor dan tidak disimpan di file. Baris tidak valid dilewati dan hasil impor menampilkan rincian kegagalan.

Daftar **Penugasan** ditampilkan sebagai tabel yang memuat status, tugas, penerima, pemberi tugas beserta role dan desanya, jadwal, serta tindak lanjut. Jalankan ulang `supabase/schema.sql` untuk menyediakan RPC `get_assignments` yang mengambil identitas pemberi tugas dengan aman.

Input Absensi tersedia untuk role Kepala Desa, Sekretaris Desa, Kaur Keuangan, Kaur Perencanaan, Kaur Tata Usaha dan Umum, Kasi Pemerintahan, Kasi Kesejahteraan, Kasi Pelayanan, dan Kepala Dusun. Check-in/check-out hanya mencatat waktu tanpa meminta atau menyimpan data lokasi; setiap aparatur hanya dapat membaca riwayatnya sendiri, sedangkan admin/superadmin dapat melihat riwayat waktu seluruh aparatur. Jalankan ulang `supabase/schema.sql` untuk menerapkan role, membatalkan penetapan role Pengguna/Aparatur lama tanpa menghapus akun, dan menghapus kolom koordinat absensi lama.

Navigasi bawah pada tampilan mobile mengarahkan Layanan ke Absensi, Informasi ke Pengumuman, dan Profil ke akun pengguna. Halaman Profil menampilkan nama/email akun yang login serta menyediakan form ganti kata sandi.

Fitur Aparatur menyediakan direktori perangkat desa Kecamatan Senori dengan pencarian nama/jabatan, filter desa dan jabatan, serta paginasi. Data kurasi di `src/aparaturData.ts` hanya memuat nama, kecamatan, desa, jabatan, dan pendidikan; nomor identitas, rekening, jaminan sosial, dan kontak dari sumber tidak disalin. Untuk memperbarui direktori, perbarui data kurasi tersebut.

Fitur BPD menyediakan direktori anggota BPD Kecamatan Senori dengan pencarian nama/jabatan, filter desa dan jabatan, serta paginasi. Data kurasi di `src/bpdData.ts` hanya memuat nama, desa, jabatan, pendidikan, masa bakti, dan status; nomor identitas, rekening, jaminan sosial, serta kontak dari sumber tidak disalin.

Superadmin dapat menambahkan akun dengan peran **Anggota BPD** dan menautkannya ke satu anggota pada direktori. Anggota BPD dapat mengirim nama kegiatan, tanggal, uraian, dan dokumentasi PDF/JPG/PNG/WebP maksimal 5 MB. Laporan dan dokumentasi privat hanya dapat dibaca admin/superadmin. Fitur ini memerlukan menjalankan ulang `supabase/schema.sql` dan deploy ulang Edge Function `admin-invite-user`.

Superadmin dapat menambahkan akun dengan salah satu role perangkat desa dan menautkannya ke satu aparatur pada direktori. Akun dengan role perangkat desa dapat mengirim kegiatan kinerja dengan tanggal, uraian, dan dokumentasi PDF/JPG/PNG/WebP maksimal 5 MB. Laporan dan dokumentasi aparatur hanya dapat dibaca admin/superadmin. Deploy ulang Edge Functions setelah perubahan role dengan `supabase functions deploy admin-invite-user` dan `supabase functions deploy admin-manage-user`.

Fitur Poskamling menyediakan jadwal piket ronda malam yang dapat dibaca publik. Admin dan superadmin dapat menambah, mengubah, dan menghapus jadwal berdasarkan tanggal, jam, wilayah, serta nama petugas. Jalankan ulang `supabase/schema.sql` agar hak tulis jadwal tersedia.

Setiap jadwal Poskamling menyimpan Kecamatan, Desa, Dusun, RT/RW, koordinat latitude/longitude, serta nama petugas. Admin dapat memilih lokasi dengan klik pada peta Leaflet; lokasi tersimpan ditampilkan sebagai marker pada daftar jadwal.

Peta Poskamling dibuka dengan posisi awal Kantor Kecamatan Senori, Kabupaten Tuban.

## Build produksi

```bash
npm run build
```
