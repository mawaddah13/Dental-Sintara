<div align="center">
  <img src="public/images/logo.png" alt="Logo Dental Sintara" width="220" />

  <h1>DENTAL SINTARA</h1>

  <strong>Senyum Sehat, Jadwal Tepat</strong>

  <em>Sistem informasi klinik gigi: booking, antrean, rekam medis, dan apotek klinik.</em>

  <p>
    <img src="https://img.shields.io/badge/Next.js-App_Router-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js App Router" />
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
    <img src="https://img.shields.io/badge/Status-Completed-1448B8?style=for-the-badge" alt="Status Completed" />
  </p>
</div>

---

## 🧭 Navigasi

- [Tentang Dental Sintara](#-tentang-dental-sintara)
- [Fitur Utama Sistem](#-fitur-utama-sistem)
- [Alur Kunjungan & Penebusan Obat](#-alur-kunjungan--penebusan-obat)
- [Tingkat Pengguna](#-tingkat-pengguna)
- [Teknologi](#️-teknologi-yang-digunakan)
- [Struktur Basis Data](#️-struktur-basis-data)
- [Struktur Direktori](#️-struktur-direktori)
- [Instalasi](#️-panduan-instalasi-dan-menjalankan-project)
- [Akun Demo](#-akun-demo-untuk-pengujian)

## 🦷 Tentang Dental Sintara

**Dental Sintara** adalah sistem informasi untuk klinik gigi rawat jalan dengan enam poli: Gigi Umum, Konservasi Gigi, Ortodonti, Estetika Gigi, Bedah Mulut, dan Kedokteran Gigi Anak. Pasien bisa memesan jadwal dokter secara mandiri, sementara resepsionis, dokter, dan admin mengelola antrean, rekam medis, dan apotek dari dashboard masing-masing.

Tagline-nya, *Senyum Sehat, Jadwal Tepat*, menggambarkan dua hal yang dijaga sistem ini: mutu layanan gigi dan ketertiban jadwal.

Dental Sintara dibangun dengan tiga prinsip:

- **Jadwal yang pasti**: kuota setiap sesi dibatasi 2 pasien, nomor antrean terbit otomatis dan urut, serta booking ganda pada dokter dan tanggal yang sama ditolak.
- **Rekam medis yang aman**: riwayat alergi obat pasien tampil mencolok di layar dokter, dan sistem memperingatkan bila resep memuat obat yang membuat pasien alergi.
- **Data yang konsisten**: aturan klinik dijaga langsung oleh PostgreSQL lewat `CHECK`, `UNIQUE`, dan `FOREIGN KEY`, sedangkan stok obat dikurangi di dalam satu transaksi database.

## ✨ Fitur Utama Sistem

### 1. 🏠 Halaman Publik dan Direktori Dokter

- **Beranda:** profil klinik, jam operasional, kartu poli, dan pencarian cepat dokter.
- **Jadwal Dokter:** direktori seluruh dokter beserta foto, spesialisasi, hari praktik, dan **sisa kuota** setiap sesi pada tanggal terdekat.
- **Filter dan pencarian:** berdasarkan nama dokter, spesialisasi, dan hari praktik, lengkap dengan pilihan urutan.
- **Profil dokter:** pengalaman, keahlian, prestasi, daftar layanan yang ditangani, dan tombol booking.
- **Katalog obat:** produk apotek klinik beserta harga, kategori, dan status stok.
- Poli yang dinonaktifkan admin otomatis hilang dari halaman publik beserta dokternya.

### 2. 🔐 Autentikasi dan Hak Akses

- Satu halaman login untuk **Admin, Resepsionis, Dokter, dan Pasien**, dengan tab daftar akun khusus pasien.
- Pengunjung bisa menjelajah halaman publik tanpa login. Tombol booking mengarahkan ke halaman login.
- **Pemisahan domain email:** akun internal wajib memakai `@dentalsintara.id`, sedangkan pasien memakai email umum. Aturan ini dijaga oleh `CHECK` di database.
- Password disimpan sebagai hash **bcrypt**, dan sesi memakai cookie bertanda tangan **HMAC-SHA256** yang berlaku 8 jam.
- Akses `/dashboard/admin`, `/dashboard/resepsionis`, `/dashboard/dokter`, dan `/akun` dibatasi per peran di sisi server (`src/middleware.js` dan pengecekan ulang di setiap halaman, server action, dan endpoint).

### 3. 📅 Booking dan Antrean

- Pasien memilih dokter, tanggal, dan sesi lewat **form bertahap**: data pasien, jadwal, lalu keluhan.
- Bisa memesan **untuk diri sendiri atau anggota keluarga** (misalnya anak yang belum punya akun).
- Sistem memvalidasi hari praktik, sisa kuota, dan pendaftaran ganda sebelum menyimpan.
- Resepsionis memverifikasi booking, dan sistem menerbitkan **nomor antrean urut per sesi per tanggal**.
- **Papan antrean** resepsionis menampilkan pasien per status: Terjadwal, Menunggu, Diperiksa, dan Selesai.
- Pasien **walk-in** bisa didaftarkan langsung di meja depan dan langsung mendapat nomor antrean.
- Pembatalan mandiri oleh pasien hanya saat status masih *Pending* atau paling lambat **24 jam** sebelum jadwal. Di bawah itu, pembatalan dilakukan resepsionis. Setiap pembatalan wajib disertai alasan.

### 4. 🩺 Pemeriksaan dan Rekam Medis

- Dokter melihat **antrean hari ini** dan membuka pemeriksaan pasien yang sudah dipanggil.
- **Peringatan alergi obat** tampil mencolok di atas form pemeriksaan.
- Dokter mengisi layanan, diagnosa, rincian tindakan, catatan, dan **resep obat** (obat, jumlah, aturan pakai).
- Bila resep memuat obat yang membuat pasien alergi, muncul **peringatan di baris obat** dan **konfirmasi sebelum menyimpan**.
- Menyimpan form sekaligus menyelesaikan kunjungan. Satu kunjungan hanya boleh punya satu hasil pemeriksaan.
- Riwayat medis pasien tampil di samping form, lengkap dengan diagnosa dan resep sebelumnya.
- Resep disimpan satu baris per obat pada tabel `resep_obat`, dengan foreign key ke master obat. Nama dan satuan obat ikut disalin, sehingga resep lama tetap terbaca walau obatnya dihapus dari katalog.

### 5. 💊 Apotek dan Penebusan Resep

- Pasien menambahkan obat ke **keranjang**, atau menebus resep dokter langsung dari riwayat konsultasi.
- **Keranjang tersimpan di basis data**, bukan di browser. Isinya tetap ada setelah pasien keluar lalu masuk kembali, bahkan dari perangkat lain, dan keranjang satu pasien tidak pernah terbaca oleh pasien lain.
- Daftar obat, harga, dan asal obat pada pesanan dibaca server langsung dari keranjang, sehingga tidak dapat diubah dari sisi pengguna.
- Obat keras yang dibeli tanpa resep harus **disetujui resepsionis** terlebih dahulu, dan penolakan wajib disertai alasan.
- Resepsionis mengonfirmasi pesanan, menyiapkan obat, lalu menyelesaikannya setelah pembayaran di kasir.
- **Stok berkurang saat pesanan selesai**, untuk seluruh item sekaligus dalam satu transaksi database. Stok tidak pernah bernilai negatif.
- Obat dengan stok menipis (≤ 10) ditandai di dashboard admin.

### 6. 🛡️ Panel Admin

- **Ringkasan:** jumlah pasien, kunjungan hari ini dan bulan ini, serta penjualan obat.
- **Pengguna & Dokter:** membuat akun internal, mendaftarkan dokter beserta foto dan profil publik, mengubah nama, email, password, role, dan biodata pasien, serta menonaktifkan atau menghapus akun.
- **Master Poli:** CRUD poli beserta ikon kartu di beranda.
- **Jadwal Layanan:** CRUD sesi praktik dokter, termasuk **meliburkan satu sesi selama sepekan**.
- **Layanan Gigi dan Master Obat:** CRUD katalog layanan beserta tarif, dan master obat beserta harga dan stok.
- Data yang masih dipakai tidak bisa dihapus. Tombolnya tampil abu-abu, dan alasannya muncul saat kursor diarahkan ke tombol.

### 7. 📊 Laporan Klinik

- Ringkasan kunjungan hari ini, bulan ini, dan per periode yang dipilih.
- Grafik kunjungan 14 hari terakhir, rekap per dokter, dan rekap per jenis layanan.
- Rekap penjualan obat beserta daftar stok menipis.

### 8. 👥 Dashboard Berdasarkan Peran

| Peran | Fokus Dashboard |
|---|---|
| **Admin** | Data master klinik: poli, pengguna dan dokter, jadwal, layanan, obat, serta laporan. |
| **Resepsionis** | Verifikasi booking, papan antrean harian, walk-in, data pasien, jadwal dan kuota dokter, pesanan obat, dan laporan. |
| **Dokter** | Antrean hari ini, form pemeriksaan beserta peringatan alergi, jadwal praktik, dan riwayat pemeriksaan. |
| **Pasien** | Profil dan riwayat alergi, janji temu beserta nomor antrean, riwayat konsultasi, dan pembelian obat. |
| **Pengunjung** | Beranda, direktori dokter dan jadwal, profil dokter, dan katalog obat tanpa login. |

## 🔁 Alur Kunjungan & Penebusan Obat

### Alur Kunjungan Pasien

```text
Pasien booking online                      Resepsionis daftarkan walk-in
          │                                             │
          ▼                                             │
 Pending (menunggu verifikasi)                          │
          │                                             │
 Resepsionis setujui, nomor antrean terbit              │
          │                                             │
          ▼                                             ▼
     Terjadwal ────── pasien tiba di klinik ───────► Menunggu
                                                        │
                                       Resepsionis panggil ke ruang periksa
                                                        ▼
                                                    Diperiksa
                                                        │
                                        Dokter simpan hasil pemeriksaan
                                                        ▼
                                                     Selesai

Batal: dari Pending, Terjadwal, atau Menunggu.
Alasan wajib diisi, dan nomor antrean dilepas agar bisa dipakai pasien lain.
```

### Alur Penebusan Obat

```text
Pasien tambah obat ke keranjang / tebus resep dokter
       (keranjang_obat + detail_keranjang_obat)
                   │
                   ▼
         Menunggu Konfirmasi ──► Pasien atau resepsionis batal ──► Batal
                   │
    Resepsionis putuskan obat keras (setujui / tolak + alasan)
    lalu konfirmasi pesanan
                   │
                   ▼
             Siap Diambil
                   │
         Pembayaran diterima di kasir
                   │
                   ▼
                Selesai ──► stok obat berkurang (satu transaksi database)
```

**Prinsip penting:** pengecekan kuota dan penerbitan nomor antrean berjalan di dalam **transaksi PostgreSQL** (`BEGIN / COMMIT / ROLLBACK` dengan `SELECT ... FOR UPDATE`), sehingga dua pendaftaran bersamaan tidak pernah melebihi kuota sesi. Pengurangan stok obat juga berjalan dalam satu transaksi: bila satu item gagal, seluruh perubahan dibatalkan.

## 👥 Tingkat Pengguna

| Role | Hak Akses Utama |
|---|---|
| **Admin** | Mengelola poli, akun pengguna dan dokter, jadwal praktik, layanan gigi, master obat, serta melihat laporan. |
| **Resepsionis** | Memverifikasi booking, mengelola antrean dan walk-in, memperbaiki biodata pasien, memproses pesanan obat, dan melihat laporan. |
| **Dokter** | Melihat antrean dan jadwal praktik, serta mencatat diagnosa, tindakan, dan resep pasiennya sendiri. |
| **Pasien** | Mengelola biodata dan alergi, memesan dan membatalkan jadwal, melihat riwayat konsultasi, serta membeli dan menebus obat. |
| **Pengunjung** | Menjelajahi informasi klinik, dokter, jadwal, dan katalog obat tanpa bisa melakukan transaksi. |

**Aturan hak akses:**

- **Admin** mengelola seluruh data master dan akun. Admin tidak bisa menonaktifkan, menghapus, atau mengubah role akunnya sendiri.
- **Resepsionis** hanya bisa memperbaiki biodata pasien. Email, password, dan role hanya bisa diubah admin.
- **Dokter** hanya bisa membuka kunjungan yang ditugaskan kepadanya.
- Akun **nonaktif** tidak bisa login, dan dokter nonaktif tidak menerima pasien baru.

**Aturan jadwal praktik:**

- Klinik buka **Senin – Jumat pukul 08.00 – 19.00** dan **Sabtu pukul 09.00 – 17.00**. Minggu tutup.
- Jam praktik mengikuti sesi tetap: 08–10, 10–12, 12–14, 14–16, 16–18, dan 18–19 pada hari kerja, serta 09–11, 11–13, 13–15, dan 15–17 pada hari Sabtu.
- **Kuota setiap sesi 2 pasien.** Booking untuk hari ini ditutup 1 jam sebelum sesi berakhir.
- Satu dokter tidak boleh punya dua jadwal aktif pada hari dan jam yang sama.

## 🛠️ Teknologi yang Digunakan

| Bagian | Teknologi | Peran |
|---|---|---|
| Framework | **Next.js 15 (App Router)** | Routing, Server Components, Server Actions, Route Handlers, dan middleware. |
| Bahasa | **JavaScript (JSX)** | Logika aplikasi dan komponen antarmuka. |
| UI | **React 19** | Komponen interaktif, form bertahap, modal, dan notifikasi. |
| Styling | **Tailwind CSS 4** | Sistem styling responsif dengan tema kaca (*glassmorphism*). |
| Ikon | **react-icons** | Ikon navbar, sidebar, tombol, dan kartu poli. |
| Database | **PostgreSQL** | Penyimpanan pengguna, pasien, dokter, jadwal, kunjungan, rekam medis, resep, dan transaksi obat. |
| Database Driver | **node-postgres (`pg`)** | Koneksi PostgreSQL dan eksekusi parameterized Raw SQL (tanpa ORM). |
| Password Hashing | **bcryptjs** | Hash dan verifikasi password pengguna. |

## 🗂️ Struktur Basis Data

Basis data Dental Sintara terdiri atas **14 tabel** yang saling berhubungan. Tabel-tabel ini digunakan untuk mengelola akun, identitas pasien, data dokter, jadwal praktik, kunjungan, pemeriksaan, resep, hingga transaksi obat.

| No. | Tabel | Kegunaan |
|---:|---|---|
| 1 | `users` | Menyimpan informasi akun pengguna sistem, termasuk data login, role, dan status akun. |
| 2 | `pasien` | Menyimpan informasi identitas pasien, nomor rekam medis, data kontak, dan riwayat alergi. |
| 3 | `poli` | Menyimpan informasi poli klinik gigi beserta deskripsi dan ikon poli. |
| 4 | `dokter` | Menyimpan informasi identitas dan profil dokter, termasuk poli, foto, pengalaman, keahlian, dan prestasi. |
| 5 | `layanan_gigi` | Menyimpan informasi jenis layanan kesehatan gigi beserta deskripsi dan estimasi biayanya. |
| 6 | `jadwal_layanan` | Menyimpan jadwal praktik dokter, meliputi hari, jam praktik, kuota pasien, dan status jadwal. |
| 7 | `kunjungan` | Menyimpan informasi pendaftaran dan kunjungan pasien, termasuk jadwal, keluhan, nomor antrean, dan status kunjungan. |
| 8 | `pemeriksaan` | Menyimpan hasil pemeriksaan pasien, seperti diagnosa, tindakan dokter, dan catatan pemeriksaan. |
| 9 | `obat` | Menyimpan informasi produk obat dan produk perawatan gigi, termasuk kategori, satuan, harga, dan stok. |
| 10 | `resep_obat` | Menyimpan resep obat yang diberikan dokter pada satu pemeriksaan: obat, jumlah, dan aturan pakai. Satu baris untuk satu obat. |
| 11 | `keranjang_obat` | Menyimpan keranjang obat milik pasien. Satu pasien memiliki satu keranjang yang dipakai terus. |
| 12 | `detail_keranjang_obat` | Menyimpan rincian obat di dalam keranjang, termasuk jumlah dan batas jumlah obat resep. |
| 13 | `transaksi_obat` | Menyimpan informasi transaksi pembelian atau penebusan obat pasien, termasuk total harga dan status transaksi. |
| 14 | `detail_transaksi_obat` | Menyimpan rincian obat dalam setiap transaksi, seperti jumlah, harga satuan, dan subtotal. |

> Urutan di atas sama dengan urutan `CREATE TABLE` pada `database/schema.sql`, sehingga tabel induk selalu dibuat sebelum tabel yang merujuknya.

Entitas `kunjungan` menghubungkan pasien, dokter, dan jadwal praktik. Hasil pemeriksaan dicatat pada tabel `pemeriksaan`, sedangkan resep yang diberikan dokter disimpan sebagai baris-baris pada `resep_obat`. Pengelolaan pembelian obat dilakukan melalui `keranjang_obat`, `detail_keranjang_obat`, `transaksi_obat`, dan `detail_transaksi_obat`.

Seluruh aturan integritas ditulis **deklaratif** pada level skema: `PRIMARY KEY`, `FOREIGN KEY` beserta aturan `ON DELETE`, `UNIQUE`, `NOT NULL`, `DEFAULT`, `CHECK`, dan indeks unik parsial. Tidak ada trigger maupun stored procedure, sehingga aturan yang butuh beberapa langkah (kuota, nomor antrean, pengurangan stok) dijalankan aplikasi di dalam transaksi `BEGIN / COMMIT / ROLLBACK`.

## 🗃️ Struktur Direktori

```text
dental-sintara/
├── database/
│   ├── schema.sql               # Definisi tabel, relasi, constraint, dan index
│   └── seed.sql                 # Data contoh akun, dokter, jadwal, kunjungan, dan obat
├── public/
│   ├── images/
│   │   └── logo.png             # Logo navbar, sidebar, dan favicon
│   └── uploads/
│       └── dokter/              # Foto dokter yang di-upload admin
├── src/
│   ├── app/
│   │   ├── page.jsx             # Beranda
│   │   ├── layout.js            # Kerangka halaman dan notifikasi
│   │   ├── globals.css
│   │   ├── login/               # Login dan daftar akun pasien
│   │   ├── jadwal-dokter/       # Direktori dokter dan jadwal
│   │   ├── dokter/[id]/         # Profil dokter
│   │   ├── obat/ · keranjang/   # Katalog obat dan keranjang pasien
│   │   ├── akun/                # Portal pasien: profil, janji temu, riwayat, pembelian
│   │   ├── dashboard/
│   │   │   ├── admin/           # Ringkasan, pengguna, poli, jadwal, layanan, obat
│   │   │   ├── resepsionis/     # Antrean, walk-in, data pasien, pesanan obat, laporan
│   │   │   └── dokter/          # Antrean, pemeriksaan, jadwal praktik, riwayat
│   │   ├── action/              # Server Actions (dipanggil dari form)
│   │   └── api/                 # Route Handlers (dipanggil dengan fetch)
│   ├── components/              # Navbar, DashboardShell, DataTable, Modal, form, dll.
│   ├── data/                    # Menu sidebar dan informasi klinik
│   ├── lib/
│   │   ├── db.js                # Koneksi PostgreSQL, query berparameter, transaksi
│   │   ├── query.js             # Seluruh query baca data
│   │   ├── proses/              # Logika simpan data: akun, master, kunjungan, keranjang, transaksi, foto
│   │   ├── sesi.js · token.js   # Login, cookie sesi, dan cek role
│   │   ├── validasi.js          # Aturan input (dipakai di server dan form)
│   │   └── browser/             # Notifikasi, form, keranjang, dan panggilan API
│   └── middleware.js            # Pembatasan akses halaman per peran
├── .env.example
├── next.config.mjs
├── package.json
└── README.md
```

**Aturan pembagian file:**

- `page.js` mengambil data dan menyiapkan isinya (query, cek sesi, filter).
- `*View.jsx` dan isi `components/` hanya menampilkan. Tidak ada query atau logika bisnis di file `.jsx`.
- Logika simpan data ada di `lib/proses`. Server Action dan Route Handler memanggil fungsi yang sama, jadi aturan bisnis tidak ditulis dua kali.

Foto dokter disimpan sebagai **file** di `public/uploads/dokter/`, sedangkan database hanya menyimpan **lokasinya** (contoh `/uploads/dokter/dokter-ae24c7a5.jpg`). Format yang diterima JPG, PNG, atau WEBP, maksimal **5 MB** per foto.

## ⚙️ Panduan Instalasi dan Menjalankan Project

### 1. Clone Repository

```bash
git clone https://github.com/mawaddah13/dental-sintara.git
cd dental-sintara
```

### 2. Install Dependencies

Pastikan **Node.js 20.6+**, **npm**, dan **PostgreSQL 14+** sudah terpasang, lalu jalankan `npm install` untuk mengunduh seluruh pustaka (`next`, `react`, `pg`, `bcryptjs`, `react-icons`, `tailwindcss`):

```bash
npm install
```

### 3. Buat dan Isi Database PostgreSQL

1. Buka **pgAdmin 4**, klik kanan `Databases` → `Create` → `Database...`, lalu buat database bernama **`dental_sintara`**.
2. Klik kanan database **`dental_sintara`** → **Query Tool**.
3. Buka dan jalankan (**F5**) file berikut **secara berurutan**:
   1. **`database/schema.sql`**: membuat tabel, relasi, constraint, dan index. **Perhatian:** file ini menghapus (DROP) tabel lama beserta isinya.
   2. **`database/seed.sql`**: mengisi data contoh untuk pengujian aplikasi.


Lewat terminal, perintahnya:

```bash
createdb dental_sintara
psql -d dental_sintara -f database/schema.sql
psql -d dental_sintara -f database/seed.sql
```

> Tanggal pada `seed.sql` dihitung dari hari file itu dijalankan, sehingga antrean hari ini dan booking pekan depan selalu terisi. Klinik tutup pada hari Minggu, jadi jalankan seed pada **Senin – Sabtu** bila ingin mendemokan papan antrean.

### 4. Konfigurasi Environment

Salin `.env.example` menjadi **`.env.local`** di root project (sejajar dengan `package.json`), lalu sesuaikan nilainya:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/dental_sintara
SESSION_SECRET=ganti_dengan_kunci_rahasia_minimal_32_karakter
TZ_KLINIK=Asia/Makassar
```

`TZ_KLINIK` menentukan zona waktu klinik: `Asia/Jakarta` (WIB), `Asia/Makassar` (WITA), atau `Asia/Jayapura` (WIT).

Jangan mengunggah `.env.local` ke GitHub. File ini sudah dikecualikan di `.gitignore`.

### 5. Jalankan Aplikasi

Untuk mode pengembangan (halaman otomatis ter-refresh saat kode diubah):

```bash
npm run dev
```

Buka aplikasi di browser:

```text
http://localhost:3000
```

## 🔑 Akun Demo untuk Pengujian

Semua password akun demo disimpan sebagai hash `bcryptjs`. Data demo dilengkapi jadwal praktik, antrean hari ini, riwayat pemeriksaan, dan transaksi obat dengan berbagai status, sehingga seluruh alur bisa langsung diuji.

| Role | Nama | Email | Password | Kondisi Demo |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | Admin Dental Sintara | `admin@dentalsintara.id` | `sintara123` | Akses penuh seluruh data master dan laporan. |
| **Resepsionis** | Talista Aminarti | `resepsionis@dentalsintara.id` | `sintara123` | Ada booking menunggu verifikasi, antrean hari ini, dan pesanan obat yang perlu diputuskan. |
| **Dokter** | drg. Hanni Pham | `drg.hanni@dentalsintara.id` | `sintara123` | Poli **Gigi Umum**, dokter dengan jadwal praktik terbanyak dan antrean paling ramai. |
| **Dokter** | drg. Rasyida Ummul, Sp.KG | `drg.rasyida@dentalsintara.id` | `sintara123` | Poli **Konservasi Gigi**, punya riwayat pemeriksaan perawatan saluran akar. |
| **Dokter** | drg. Teguh Paniro, Sp.Ort | `drg.teguh@dentalsintara.id` | `sintara123` | Poli **Ortodonti**, sesi Senin 16.00 **kuota penuh** pekan depan. |
| **Dokter** | drg. Aura Resky | `drg.aura@dentalsintara.id` | `sintara123` | Poli **Estetika Gigi** (veneer dan bleaching). |
| **Dokter** | drg. Aliyah Husna, Sp.BM | `drg.aliyah@dentalsintara.id` | `sintara123` | Poli **Bedah Mulut** (odontektomi gigi bungsu). |
| **Dokter** | drg. Daia Grayon, Sp.KGA | `drg.daia@dentalsintara.id` | `sintara123` | Poli **Kedokteran Gigi Anak**. |
| **Pasien** | Salwa Lahamuddin | `salwalahamuddin@gmail.com` | `sintara123` | Riwayat konsultasi lengkap, **alergi Amoxicillin**, dan mendaftarkan anaknya (Alya) sebagai pasien tanpa akun. |
| **Pasien** | Nita Anindya | `nitaanindya@gmail.com` | `sintara123` | Punya booking pending dan riwayat pembelian obat. |
| **Pasien** | Nur Aisyah AT | `nuraisyahat@gmail.com` | `sintara123` | **Alergi Ibuprofen**, ada pesanan obat yang menunggu konfirmasi. |
| **Pasien** | Gemini Aryasatya | `geminiaryasatya@gmail.com` | `sintara123` | Ada pesanan obat berstatus **Siap Diambil**. |
| **Pasien** | Asa Wong | `asawong@gmail.com` | `sintara123` | Punya booking terjadwal dan riwayat kunjungan. |
| **Pasien** | Ayu Carmenita | `ayucarmenita@gmail.com` | `sintara123` | **Alergi Metronidazole**, pasien baru yang belum punya riwayat pemeriksaan. |
| **Pengunjung** | - | - | - | Jelajah beranda, direktori dokter, jadwal, profil dokter, dan katalog obat tanpa login. |

Dokter lain yang tersedia di data demo: **drg. Serena Grayon** dan **drg. Rasya Mawar** (Gigi Umum), **drg. Joenathan, Sp.KG** (Konservasi Gigi), serta **drg. Ludwig Elysium, Sp.Ort** (Ortodonti). Seluruh email dokter mengikuti pola `drg.<nama depan>@dentalsintara.id` dengan password yang sama.

> **Mencoba peringatan alergi resep:** login sebagai dokter yang memegang sesi pertama hari ini (pada umumnya drg. Hanni Pham), buka pasien berstatus **Diperiksa** di antrean, lalu tambahkan **Amoxicillin 500 mg** ke resep. Peringatan muncul di baris obat, dan konfirmasi tampil sebelum pemeriksaan disimpan.

---

<div align="center">
  <sub>Dental Sintara · Senyum Sehat, Jadwal Tepat</sub>
  <br />
  <sub>Proyek Akhir Sistem Basis Data & Pemrograman Web 2026 · Kelompok 5</sub>
</div>