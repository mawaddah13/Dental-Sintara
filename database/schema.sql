-- dental sintara: sistem informasi klinik gigi (kelompok 5)
-- skema basis data postgresql, 14 tabel
-- jalankan file ini lewat pgadmin (query tool) atau psql, sebelum seed.sql
-- semua primary key & foreign key memakai integer, foreign key berawalan fk_
-- aturan yang butuh logika (kuota, nomor antrean, salinan data) dijalankan oleh aplikasi, bukan trigger

DROP TABLE IF EXISTS detail_transaksi_obat CASCADE;
DROP TABLE IF EXISTS transaksi_obat CASCADE;
DROP TABLE IF EXISTS detail_keranjang_obat CASCADE;
DROP TABLE IF EXISTS keranjang_obat CASCADE;
DROP TABLE IF EXISTS resep_obat CASCADE;
DROP TABLE IF EXISTS pemeriksaan CASCADE;
DROP TABLE IF EXISTS kunjungan CASCADE;
DROP TABLE IF EXISTS jadwal_layanan CASCADE;
DROP TABLE IF EXISTS obat CASCADE;
DROP TABLE IF EXISTS layanan_gigi CASCADE;
DROP TABLE IF EXISTS dokter CASCADE;
DROP TABLE IF EXISTS poli CASCADE;
DROP TABLE IF EXISTS pasien CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP SEQUENCE IF EXISTS seq_no_rekam_medis;

-- 1. users: akun login semua role
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  nama_lengkap VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL,
  status_akun VARCHAR(15) NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_users_email UNIQUE (email),
  CONSTRAINT ck_users_email_lower CHECK (email = LOWER(email)),
  CONSTRAINT ck_users_role CHECK (role IN ('admin', 'resepsionis', 'dokter', 'pasien')),
  CONSTRAINT ck_users_status CHECK (status_akun IN ('active', 'inactive')),
  -- br-01: akun internal wajib @dentalsintara.id, akun pasien wajib email umum
  CONSTRAINT ck_users_domain CHECK (
    (role IN ('admin', 'resepsionis', 'dokter') AND email LIKE '%@dentalsintara.id')
    OR (role = 'pasien' AND email NOT LIKE '%@dentalsintara.id')
  )
);

-- 2. pasien: biodata pasien
-- fk_user_id terisi = pemilik akun. fk_user_id null = pasien tanpa akun (walk-in, atau anak/keluarga yang didaftarkan lewat akun lain)
CREATE SEQUENCE seq_no_rekam_medis START 1;

CREATE TABLE pasien (
  id SERIAL PRIMARY KEY,
  fk_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  no_rekam_medis VARCHAR(25) NOT NULL DEFAULT ('DS-RM-' || NEXTVAL('seq_no_rekam_medis')),
  nik CHAR(16) NOT NULL,
  nama_pasien VARCHAR(120) NOT NULL,
  tgl_lahir DATE NOT NULL,
  jenis_kelamin CHAR(1) NOT NULL,
  no_telepon VARCHAR(20) NOT NULL,
  alamat TEXT NOT NULL,
  riwayat_alergi TEXT DEFAULT 'Tidak ada',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_pasien_user UNIQUE (fk_user_id),
  CONSTRAINT uq_pasien_rm UNIQUE (no_rekam_medis),
  CONSTRAINT uq_pasien_nik UNIQUE (nik),
  CONSTRAINT ck_pasien_jk CHECK (jenis_kelamin IN ('L', 'P')),
  CONSTRAINT ck_pasien_tgl CHECK (tgl_lahir <= CURRENT_DATE),
  -- pasien minimal 1 tahun (pemeriksaan gigi pertama anak)
  CONSTRAINT ck_pasien_usia_min CHECK (tgl_lahir <= CURRENT_DATE - INTERVAL '1 year'),
  -- pemilik akun (punya fk_user_id) minimal 17 tahun
  CONSTRAINT ck_pasien_usia_akun CHECK (fk_user_id IS NULL OR tgl_lahir <= CURRENT_DATE - INTERVAL '17 years')
);

-- 3. poli: master poli rawat jalan, dikelola admin. dokter & layanan merujuk ke sini
-- poli yang sudah punya dokter atau riwayat pemeriksaan tidak bisa dihapus, cukup dinonaktifkan
CREATE TABLE poli (
  id SERIAL PRIMARY KEY,
  nama_poli VARCHAR(60) NOT NULL,
  deskripsi TEXT,
  -- nama ikon kartu poli di landing page (daftar ikon ada di lib/konstanta.js)
  ikon VARCHAR(20) NOT NULL DEFAULT 'tooth',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT ck_poli_nama CHECK (nama_poli <> ''),
  CONSTRAINT ck_poli_ikon CHECK (ikon IN ('tooth', 'teeth', 'teethOpen', 'sun', 'scissors', 'child', 'smile', 'shield'))
);

-- nama poli tidak boleh kembar walau beda huruf besar/kecil
CREATE UNIQUE INDEX uq_poli_nama ON poli (LOWER(nama_poli));

-- 4. dokter: profil dokter gigi
CREATE TABLE dokter (
  id SERIAL PRIMARY KEY,
  fk_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  kode_dokter VARCHAR(20) NOT NULL,
  nama_dokter VARCHAR(120) NOT NULL,
  -- poli tempat dokter praktik (nama poli = spesialisasi dokter)
  fk_poli_id INTEGER NOT NULL REFERENCES poli(id) ON DELETE RESTRICT,
  no_telepon VARCHAR(20) NOT NULL,
  status_aktif BOOLEAN NOT NULL DEFAULT TRUE,
  -- path foto di folder public, contoh /uploads/dokter/dokter-ab12.webp. null = tampil inisial
  foto VARCHAR(255),
  -- profil publik dokter. keahlian & prestasi ditulis satu poin per baris
  tahun_pengalaman INTEGER NOT NULL DEFAULT 0,
  tentang TEXT,
  keahlian TEXT,
  prestasi TEXT,
  CONSTRAINT uq_dokter_user UNIQUE (fk_user_id),
  CONSTRAINT ck_dokter_pengalaman CHECK (tahun_pengalaman >= 0 AND tahun_pengalaman <= 60),
  CONSTRAINT uq_dokter_kode UNIQUE (kode_dokter),
  -- foto hanya boleh path lokal di folder public (bukan alamat situs lain)
  CONSTRAINT ck_dokter_foto CHECK (foto IS NULL OR foto ~ '^/[A-Za-z0-9/_.-]+$')
);

-- 5. layanan_gigi: katalog layanan perawatan
CREATE TABLE layanan_gigi (
  id SERIAL PRIMARY KEY,
  kode_layanan VARCHAR(20) NOT NULL,
  nama_layanan VARCHAR(120) NOT NULL,
  fk_poli_id INTEGER NOT NULL REFERENCES poli(id) ON DELETE RESTRICT,
  deskripsi TEXT,
  estimasi_biaya NUMERIC(12,2) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT uq_layanan_kode UNIQUE (kode_layanan),
  CONSTRAINT uq_layanan_nama UNIQUE (nama_layanan),
  CONSTRAINT ck_layanan_biaya CHECK (estimasi_biaya >= 0)
);

-- 6. jadwal_layanan: satu baris = satu sesi praktik dokter
-- senin-jumat (buka 08.00-19.00): 08-10, 10-12, 12-14, 14-16, 16-18, 18-19
-- sabtu (buka 09.00-17.00): 09-11, 11-13, 13-15, 15-17
-- minggu tutup
CREATE TABLE jadwal_layanan (
  id SERIAL PRIMARY KEY,
  fk_dokter_id INTEGER NOT NULL REFERENCES dokter(id) ON DELETE RESTRICT,
  hari_praktik VARCHAR(15) NOT NULL,
  jam_mulai TIME NOT NULL,
  jam_selesai TIME NOT NULL,
  kuota_harian INTEGER NOT NULL DEFAULT 2,
  status_jadwal VARCHAR(15) NOT NULL DEFAULT 'aktif',
  -- jadwal yang dinonaktifkan admin hanya libur pada tanggal ini (hari praktik terdekat).
  -- setelah tanggal ini lewat, aplikasi mengembalikan status menjadi aktif & mengosongkan kolom ini
  nonaktif_tanggal DATE,
  CONSTRAINT ck_jadwal_hari CHECK (hari_praktik IN ('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu')),
  CONSTRAINT ck_jadwal_kuota CHECK (kuota_harian = 2),
  CONSTRAINT ck_jadwal_status CHECK (status_jadwal IN ('aktif', 'nonaktif')),
  -- tanggal libur hanya untuk jadwal nonaktif
  CONSTRAINT ck_jadwal_libur CHECK (nonaktif_tanggal IS NULL OR status_jadwal = 'nonaktif'),
  -- jam hanya boleh salah satu sesi tetap sesuai harinya
  CONSTRAINT ck_jadwal_sesi CHECK (
    (hari_praktik IN ('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat') AND (
         (jam_mulai = '08:00' AND jam_selesai = '10:00')
      OR (jam_mulai = '10:00' AND jam_selesai = '12:00')
      OR (jam_mulai = '12:00' AND jam_selesai = '14:00')
      OR (jam_mulai = '14:00' AND jam_selesai = '16:00')
      OR (jam_mulai = '16:00' AND jam_selesai = '18:00')
      OR (jam_mulai = '18:00' AND jam_selesai = '19:00')))
    OR (hari_praktik = 'Sabtu' AND (
         (jam_mulai = '09:00' AND jam_selesai = '11:00')
      OR (jam_mulai = '11:00' AND jam_selesai = '13:00')
      OR (jam_mulai = '13:00' AND jam_selesai = '15:00')
      OR (jam_mulai = '15:00' AND jam_selesai = '17:00')))
  )
);

-- br-03: satu dokter tidak boleh punya dua jadwal aktif yang bertumpuk pada hari yang sama.
-- karena jam sudah dibatasi sesi tetap yang tidak saling bertumpuk, cukup dicegah jam mulai yang sama.
-- jadwal yang sedang libur sepekan (nonaktif_tanggal terisi) tetap memegang sesinya karena akan aktif kembali
CREATE UNIQUE INDEX uq_jadwal_bentrok
  ON jadwal_layanan (fk_dokter_id, hari_praktik, jam_mulai)
  WHERE status_jadwal = 'aktif' OR nonaktif_tanggal IS NOT NULL;

-- 7. kunjungan: booking, walk-in & antrean
CREATE TABLE kunjungan (
  id SERIAL PRIMARY KEY,
  kode_kunjungan VARCHAR(30) NOT NULL,
  fk_pasien_id INTEGER NOT NULL REFERENCES pasien(id) ON DELETE RESTRICT,
  fk_dokter_id INTEGER NOT NULL REFERENCES dokter(id) ON DELETE RESTRICT,
  -- jadwal boleh dihapus bila kunjungannya sudah selesai/batal, karena hari & jamnya sudah disalin di bawah
  fk_jadwal_id INTEGER REFERENCES jadwal_layanan(id) ON DELETE SET NULL,
  -- salinan hari & jam sesi, diisi aplikasi saat kunjungan dibuat
  hari_praktik VARCHAR(15),
  jam_mulai TIME,
  jam_selesai TIME,
  tanggal_kunjungan DATE NOT NULL,
  nomor_antrean INTEGER,
  keluhan TEXT NOT NULL,
  alasan_batal TEXT,
  status_kunjungan VARCHAR(20) NOT NULL DEFAULT 'pending',
  jenis_kunjungan VARCHAR(10) NOT NULL DEFAULT 'booking',
  fk_diproses_oleh INTEGER REFERENCES users(id) ON DELETE SET NULL,
  -- akun yang membuat booking online (bisa untuk diri sendiri atau orang lain). walk-in = null
  fk_didaftarkan_oleh INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_kunjungan_kode UNIQUE (kode_kunjungan),
  -- nomor antrean urut per sesi per tanggal (1 atau 2), diisi aplikasi saat disetujui / walk-in
  CONSTRAINT uq_kunjungan_antrean UNIQUE (fk_jadwal_id, tanggal_kunjungan, nomor_antrean),
  CONSTRAINT ck_kunjungan_status CHECK (status_kunjungan IN
    ('pending', 'terjadwal', 'menunggu', 'diperiksa', 'selesai', 'batal')),
  CONSTRAINT ck_kunjungan_jenis CHECK (jenis_kunjungan IN ('booking', 'walk-in')),
  CONSTRAINT ck_kunjungan_keluhan CHECK (keluhan <> ''),
  -- br-06: alasan pembatalan wajib diisi
  -- coalesce: check yang hasilnya null dianggap lolos, jadi alasan null harus diperlakukan sebagai kosong
  CONSTRAINT ck_kunjungan_alasan_batal CHECK (status_kunjungan <> 'batal' OR COALESCE(alasan_batal, '') <> ''),
  -- kunjungan yang masih berjalan wajib punya jadwal
  CONSTRAINT ck_kunjungan_jadwal_aktif CHECK (fk_jadwal_id IS NOT NULL OR status_kunjungan IN ('selesai', 'batal'))
);

-- br-04: satu pasien hanya satu kunjungan aktif pada dokter & tanggal yang sama
CREATE UNIQUE INDEX uq_kunjungan_pasien_dokter_tanggal
  ON kunjungan (fk_pasien_id, fk_dokter_id, tanggal_kunjungan)
  WHERE status_kunjungan <> 'batal';

-- 8. pemeriksaan: rekam medis per kunjungan. baris resepnya ada di tabel resep_obat
CREATE TABLE pemeriksaan (
  id SERIAL PRIMARY KEY,
  fk_kunjungan_id INTEGER NOT NULL REFERENCES kunjungan(id) ON DELETE RESTRICT,
  -- layanan boleh dihapus, namanya disalin aplikasi ke nama_layanan agar rekam medis tetap terbaca
  -- br-07 (input hanya saat status diperiksa) dicek aplikasi sebelum insert
  fk_layanan_id INTEGER REFERENCES layanan_gigi(id) ON DELETE SET NULL,
  nama_layanan VARCHAR(120),
  diagnosa TEXT NOT NULL,
  tindakan_detail TEXT NOT NULL,
  catatan_dokter TEXT,
  waktu_periksa TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_pemeriksaan_kunjungan UNIQUE (fk_kunjungan_id)
);

-- 9. obat: master obat & produk perawatan gigi
CREATE TABLE obat (
  id SERIAL PRIMARY KEY,
  kode_obat VARCHAR(25) NOT NULL,
  nama_obat VARCHAR(120) NOT NULL,
  kategori_obat VARCHAR(50) NOT NULL,
  satuan VARCHAR(25) NOT NULL,
  harga NUMERIC(12,2) NOT NULL,
  stok INTEGER NOT NULL DEFAULT 0,
  butuh_resep BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT uq_obat_kode UNIQUE (kode_obat),
  CONSTRAINT ck_obat_harga CHECK (harga >= 0),
  CONSTRAINT ck_obat_stok CHECK (stok >= 0),
  CONSTRAINT ck_obat_kategori CHECK (kategori_obat IN
    ('Analgesik', 'Antibiotik', 'Antiseptik Mulut', 'Perawatan Gigi'))
);

-- 10. resep_obat: satu baris = satu obat pada resep sebuah pemeriksaan
-- nama & satuan obat disalin aplikasi supaya resep lama tetap terbaca walau obatnya nanti dihapus
CREATE TABLE resep_obat (
  id SERIAL PRIMARY KEY,
  fk_pemeriksaan_id INTEGER NOT NULL REFERENCES pemeriksaan(id) ON DELETE CASCADE,
  fk_obat_id INTEGER REFERENCES obat(id) ON DELETE SET NULL,
  nama_obat VARCHAR(120) NOT NULL,
  satuan VARCHAR(25) NOT NULL,
  jumlah INTEGER NOT NULL DEFAULT 1,
  dosis VARCHAR(160) NOT NULL,
  CONSTRAINT uq_resep_obat UNIQUE (fk_pemeriksaan_id, fk_obat_id),
  CONSTRAINT ck_resep_jumlah CHECK (jumlah > 0 AND jumlah <= 100),
  CONSTRAINT ck_resep_nama CHECK (nama_obat <> ''),
  CONSTRAINT ck_resep_satuan CHECK (satuan <> ''),
  CONSTRAINT ck_resep_dosis CHECK (dosis <> '')
);

-- 11. keranjang_obat: satu keranjang permanen untuk setiap pasien
-- keranjang disimpan di basis data, bukan di browser, supaya isinya tetap ada setelah pasien keluar & masuk lagi
-- fk_kunjungan_id terisi = keranjang sedang memuat obat dari resep kunjungan tersebut
CREATE TABLE keranjang_obat (
  id SERIAL PRIMARY KEY,
  fk_pasien_id INTEGER NOT NULL REFERENCES pasien(id) ON DELETE CASCADE,
  fk_kunjungan_id INTEGER REFERENCES kunjungan(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_keranjang_pasien UNIQUE (fk_pasien_id)
);

-- 12. detail_keranjang_obat: daftar obat dalam keranjang
CREATE TABLE detail_keranjang_obat (
  id SERIAL PRIMARY KEY,
  fk_keranjang_id INTEGER NOT NULL
    REFERENCES keranjang_obat(id) ON DELETE CASCADE,
  fk_obat_id INTEGER NOT NULL
    REFERENCES obat(id) ON DELETE CASCADE,
  jumlah INTEGER NOT NULL DEFAULT 1,
  dari_resep BOOLEAN NOT NULL DEFAULT FALSE,
  maks_resep INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_detail_keranjang UNIQUE (fk_keranjang_id, fk_obat_id),
  CONSTRAINT ck_keranjang_jumlah CHECK (jumlah > 0 AND jumlah <= 100),
  CONSTRAINT ck_keranjang_maks_resep CHECK (maks_resep IS NULL OR maks_resep > 0),
  -- batas jumlah hanya berlaku untuk obat yang diambil dari resep dokter
  CONSTRAINT ck_keranjang_sumber CHECK (dari_resep OR maks_resep IS NULL),
  -- br-09: jumlah obat resep di keranjang tidak boleh melebihi jumlah yang diresepkan dokter
  CONSTRAINT ck_keranjang_batas_resep CHECK (maks_resep IS NULL OR jumlah <= maks_resep)
);

CREATE INDEX idx_detail_keranjang ON detail_keranjang_obat (fk_keranjang_id);

-- 13. transaksi_obat & 14. detail_transaksi_obat: pembelian / tebus resep
CREATE TABLE transaksi_obat (
  id SERIAL PRIMARY KEY,
  kode_transaksi VARCHAR(30) NOT NULL,
  fk_pasien_id INTEGER NOT NULL REFERENCES pasien(id) ON DELETE RESTRICT,
  fk_kunjungan_id INTEGER REFERENCES kunjungan(id) ON DELETE RESTRICT,
  total_harga NUMERIC(12,2) NOT NULL,
  status_transaksi VARCHAR(25) NOT NULL DEFAULT 'menunggu_konfirmasi',
  fk_diproses_oleh INTEGER REFERENCES users(id) ON DELETE SET NULL,
  tanggal_transaksi TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- alasan pesanan dibatalkan, tampil di riwayat pembelian pasien
  alasan_batal TEXT,
  CONSTRAINT uq_transaksi_kode UNIQUE (kode_transaksi),
  CONSTRAINT ck_transaksi_total CHECK (total_harga >= 0),
  CONSTRAINT ck_transaksi_status CHECK (status_transaksi IN
    ('menunggu_konfirmasi', 'siap_diambil', 'selesai', 'batal')),
  CONSTRAINT ck_transaksi_alasan_batal CHECK (status_transaksi <> 'batal' OR COALESCE(alasan_batal, '') <> '')
);

CREATE TABLE detail_transaksi_obat (
  id SERIAL PRIMARY KEY,
  fk_transaksi_id INTEGER NOT NULL REFERENCES transaksi_obat(id) ON DELETE CASCADE,
  -- obat boleh dihapus bila transaksinya sudah selesai/batal, nama & satuannya disalin aplikasi di bawah
  fk_obat_id INTEGER REFERENCES obat(id) ON DELETE SET NULL,
  nama_obat VARCHAR(120),
  satuan VARCHAR(25),
  butuh_resep BOOLEAN,
  jumlah INTEGER NOT NULL,
  harga_satuan NUMERIC(12,2) NOT NULL,
  subtotal NUMERIC(12,2) NOT NULL,
  -- sumber: 'resep' = dari resep dokter, 'mandiri' = pilihan pasien sendiri
  -- obat resep & obat bebas langsung disetujui. obat keras yang dibeli mandiri menunggu keputusan resepsionis
  sumber VARCHAR(10) NOT NULL DEFAULT 'mandiri',
  status_persetujuan VARCHAR(10) NOT NULL DEFAULT 'menunggu',
  alasan_tolak TEXT,
  CONSTRAINT uq_detail_transaksi_obat UNIQUE (fk_transaksi_id, fk_obat_id),
  CONSTRAINT ck_detail_jumlah CHECK (jumlah > 0),
  CONSTRAINT ck_detail_harga CHECK (harga_satuan >= 0),
  CONSTRAINT ck_detail_subtotal CHECK (subtotal = jumlah * harga_satuan),
  CONSTRAINT ck_detail_sumber CHECK (sumber IN ('resep', 'mandiri')),
  CONSTRAINT ck_detail_setuju CHECK (status_persetujuan IN ('menunggu', 'disetujui', 'ditolak')),
  -- obat dari resep dokter wajib disetujui, obat yang ditolak wajib punya alasan
  CONSTRAINT ck_detail_resep_setuju CHECK (sumber <> 'resep' OR status_persetujuan = 'disetujui'),
  CONSTRAINT ck_detail_alasan_tolak CHECK (status_persetujuan <> 'ditolak' OR COALESCE(alasan_tolak, '') <> '')
);

-- indeks untuk pencarian & laporan
CREATE INDEX idx_resep_pemeriksaan ON resep_obat (fk_pemeriksaan_id);
CREATE INDEX idx_resep_obat ON resep_obat (fk_obat_id);
CREATE INDEX idx_dokter_poli ON dokter (fk_poli_id);
CREATE INDEX idx_layanan_poli ON layanan_gigi (fk_poli_id);
CREATE INDEX idx_jadwal_dokter_hari ON jadwal_layanan (fk_dokter_id, hari_praktik);
CREATE INDEX idx_kunjungan_tanggal_dokter ON kunjungan (tanggal_kunjungan, fk_dokter_id);
CREATE INDEX idx_kunjungan_jadwal_tanggal ON kunjungan (fk_jadwal_id, tanggal_kunjungan);
CREATE INDEX idx_kunjungan_pasien ON kunjungan (fk_pasien_id);
CREATE INDEX idx_kunjungan_didaftarkan ON kunjungan (fk_didaftarkan_oleh);
CREATE INDEX idx_kunjungan_status ON kunjungan (status_kunjungan);
CREATE INDEX idx_transaksi_pasien ON transaksi_obat (fk_pasien_id);
CREATE INDEX idx_transaksi_status ON transaksi_obat (status_transaksi);