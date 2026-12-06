# Dental Sintara

Sistem informasi klinik gigi: booking online, antrean, rekam pemeriksaan, resep, penjualan obat, dan laporan.
Dibangun dengan Next.js 15 (App Router), Tailwind CSS 4, dan PostgreSQL.

## Cara menjalankan

1. Install dependensi (bcryptjs, pg, react-icons, tailwind sudah tercantum di `package.json`, cukup):

   ```bash
   npm install
   ```

2. Buat database kosong bernama `dental_sintara`, lalu jalankan dua file ini berurutan lewat pgAdmin (Query Tool) atau psql:

   1. `database/schema.sql` (tabel, constraint, trigger)
   2. `database/seed.sql` (data contoh)

3. Salin `.env.example` menjadi `.env.local`, lalu isi `DATABASE_URL` dan `SESSION_SECRET`.

4. Logo klinik ada di `public/images/logo.jpeg`. Kalau file diganti/hilang, aplikasi menampilkan ikon gigi sebagai pengganti.

5. Jalankan:

   ```bash
   npm install
   npm run dev
   ```

   Buka http://localhost:3000

## Akun demo

Semua akun memakai password `sintara123`.

| Nama | Email | Role |
| --- | --- | --- |
| Admin Dental Sintara | admin@dentalsintara.id | Admin |
| Talista Aminarti | resepsionis@dentalsintara.id | Resepsionis |
| drg. Hanni Pham | drg.hanni@dentalsintara.id | Dokter (Gigi Umum) |
| drg. Rasyida Ummul, Sp.KG | drg.rasyida@dentalsintara.id | Dokter (Konservasi Gigi) |
| drg. Teguh Paniro, Sp.Ort | drg.teguh@dentalsintara.id | Dokter (Ortodonti) |
| drg. Aura Resky | drg.aura@dentalsintara.id | Dokter (Estetika Gigi) |
| drg. Aliyah Husna, Sp.BM | drg.aliyah@dentalsintara.id | Dokter (Bedah Mulut) |
| Salwa Lahamuddin | salwalahamuddin@gmail.com | Pasien (alergi Amoxicillin) |
| Nita Anindya | nitaanindya@gmail.com | Pasien |

Seed memakai tanggal relatif terhadap hari ini, jadi antrean "hari ini" selalu terisi.

## Struktur folder

```
database/            schema.sql, seed.sql
public/images/       logo.jpeg
src/
  middleware.js      proteksi halaman per role
  app/
    page.jsx         beranda (membuka HomeView.jsx)
    jadwal-dokter/, obat/, keranjang/   halaman publik (dibungkus components/PublicShell.jsx)
    login/
    portal/          halaman pasien
    dashboard/       admin, resepsionis, dokter
    action/          server action (form)
    api/             api route (fetch dari tombol/komponen)
  components/        tampilan yang dipakai ulang (.jsx)
  data/              menu sidebar, info klinik
  lib/
    db.js            koneksi postgresql
    sesi.js          login, cookie, cek role
    token.js         tanda tangan cookie
    validasi.js      aturan input (server dan form)
    query.js         semua query baca data
    proses/          logika simpan data: akun, master, kunjungan, transaksi
    browser/         fungsi khusus browser: notifikasi, form, keranjang, panggilan api
    format.js        format rupiah, tanggal, jam
    filter.js        baca filter dan urutan dari url
    konstanta.js     daftar status, kategori, spesialisasi
```

Aturan pembagian file:

- `page.js` mengambil data dan menyiapkan isinya (query, cek sesi, filter).
- `*View.jsx` dan isi `components/` hanya menampilkan. Tidak ada query atau logika bisnis di file `.jsx`.
- Logika simpan data ada di `lib/proses`. Server action dan api route sama-sama memanggil fungsi yang sama, jadi aturannya tidak dobel.

## Server action dan API route

| Dipakai untuk | Server action (`app/action`) | API route (`app/api`) |
| --- | --- | --- |
| Login, daftar, keluar | ya | ya |
| Profil pasien | ya | |
| Pengguna, ubah akun, reset password, status akun | ya | |
| Dokter | ya | ya |
| Jadwal, layanan, obat | ya | ya |
| Walk-in | ya | |
| Booking, batal, ubah status kunjungan | | ya |
| Simpan pemeriksaan | ya | ya |
| Checkout dan status pesanan obat | | ya |
| Laporan ringkasan, cari pasien | | ya |

## Aturan bisnis yang dijaga

- Email dokter, resepsionis, dan admin wajib `@dentalsintara.id`. Pasien memakai email umum.
- Password disimpan dengan bcrypt.
- Booking ganda pada sesi yang sama ditolak, kuota sesi dicek, dan nomor antrean urut per dokter per tanggal.
- Jadwal dokter tidak boleh bentrok.
- Pemeriksaan hanya bisa diisi saat status kunjungan "Diperiksa".
- Resep obat yang cocok dengan riwayat alergi pasien diberi peringatan.
- Stok obat tidak boleh negatif dan berkurang saat pesanan selesai.
- Admin tidak bisa menonaktifkan akunnya sendiri.
- Pengguna atau dokter yang masih punya kunjungan, pemeriksaan, atau pesanan obat yang belum selesai tidak bisa dinonaktifkan.
- Data yang sudah dipakai (jadwal, layanan, obat) tidak bisa dihapus. Tombol hapus tampil abu-abu, dan alasannya muncul saat kursor diarahkan ke tombol.
