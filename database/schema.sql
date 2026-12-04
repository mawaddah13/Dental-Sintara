-- dental sintara: sistem informasi klinik gigi (kelompok 5)
-- skema basis data postgresql, 9 tabel
-- jalankan file ini lewat pgadmin (query tool) atau psql, sebelum seed.sql
-- semua primary key & foreign key memakai integer, foreign key berawalan fk_

DROP TABLE IF EXISTS detail_transaksi_obat CASCADE;
DROP TABLE IF EXISTS transaksi_obat CASCADE;
DROP TABLE IF EXISTS pemeriksaan CASCADE;
DROP TABLE IF EXISTS kunjungan CASCADE;
DROP TABLE IF EXISTS jadwal_layanan CASCADE;
DROP TABLE IF EXISTS obat CASCADE;
DROP TABLE IF EXISTS layanan_gigi CASCADE;
DROP TABLE IF EXISTS dokter CASCADE;
DROP TABLE IF EXISTS pasien CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP SEQUENCE IF EXISTS seq_no_rekam_medis;
DROP FUNCTION IF EXISTS fn_cek_jadwal_bentrok() CASCADE;
DROP FUNCTION IF EXISTS fn_snapshot_kunjungan() CASCADE;
DROP FUNCTION IF EXISTS fn_cek_kuota_antrean() CASCADE;
DROP FUNCTION IF EXISTS fn_set_updated_at() CASCADE;
DROP FUNCTION IF EXISTS fn_cek_status_pemeriksaan() CASCADE;
DROP FUNCTION IF EXISTS fn_snapshot_pemeriksaan() CASCADE;
DROP FUNCTION IF EXISTS fn_snapshot_detail_obat() CASCADE;


-- 1. users: akun login semua role
CREATE TABLE users (
  id             SERIAL PRIMARY KEY,
  nama_lengkap   VARCHAR(120) NOT NULL,
  email          VARCHAR(150) UNIQUE NOT NULL,
  password_hash  TEXT         NOT NULL,
  role           VARCHAR(20)  NOT NULL,
  status_akun    VARCHAR(15)  NOT NULL DEFAULT 'active',
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_users_email   UNIQUE (email),
  CONSTRAINT ck_users_email_lower CHECK (email = LOWER(email)),
  CONSTRAINT ck_users_role    CHECK (role IN ('admin', 'resepsionis', 'dokter', 'pasien')),
  CONSTRAINT ck_users_status  CHECK (status_akun IN ('active', 'inactive')),
  -- br-01: akun internal wajib @dentalsintara.id, akun pasien wajib email umum
  CONSTRAINT ck_users_domain CHECK (
    (role IN ('admin', 'resepsionis', 'dokter') AND email LIKE '%@dentalsintara.id')
    OR (role = 'pasien' AND email NOT LIKE '%@dentalsintara.id')
  )
);


-- 2. pasien: biodata pasien (pasien walk-in boleh tanpa akun)
CREATE SEQUENCE seq_no_rekam_medis START 1;

CREATE TABLE pasien (
  id              SERIAL PRIMARY KEY,
  fk_user_id      INTEGER      REFERENCES users(id) ON DELETE SET NULL,
  no_rekam_medis  VARCHAR(25)  NOT NULL DEFAULT ('DS-RM-' || NEXTVAL('seq_no_rekam_medis')),
  nik             CHAR(16)     NOT NULL,
  nama_pasien     VARCHAR(120) NOT NULL,
  tgl_lahir       DATE         NOT NULL,
  jenis_kelamin   CHAR(1)      NOT NULL,
  no_telepon      VARCHAR(20)  NOT NULL,
  alamat          TEXT         NOT NULL,
  riwayat_alergi  TEXT         DEFAULT 'Tidak ada',
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_pasien_user  UNIQUE (fk_user_id),
  CONSTRAINT uq_pasien_rm    UNIQUE (no_rekam_medis),
  CONSTRAINT uq_pasien_nik   UNIQUE (nik),
  CONSTRAINT ck_pasien_jk    CHECK (jenis_kelamin IN ('L', 'P')),
  CONSTRAINT ck_pasien_tgl   CHECK (tgl_lahir <= CURRENT_DATE)
);


-- 3. dokter: profil dokter gigi
CREATE TABLE dokter (
  id            SERIAL PRIMARY KEY,
  fk_user_id    INTEGER      NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  kode_dokter   VARCHAR(20)  NOT NULL,
  nama_dokter   VARCHAR(120) NOT NULL,
  spesialisasi  VARCHAR(60)  NOT NULL,
  no_telepon    VARCHAR(20)  NOT NULL,
  status_aktif  BOOLEAN      NOT NULL DEFAULT TRUE,
  CONSTRAINT uq_dokter_user  UNIQUE (fk_user_id),
  CONSTRAINT uq_dokter_kode  UNIQUE (kode_dokter),
  CONSTRAINT ck_dokter_spesialisasi CHECK (spesialisasi IN
    ('Gigi Umum', 'Konservasi Gigi', 'Ortodonti', 'Estetika Gigi', 'Bedah Mulut'))
);


-- 4. layanan_gigi: katalog layanan perawatan
CREATE TABLE layanan_gigi (
  id              SERIAL PRIMARY KEY,
  kode_layanan    VARCHAR(20)   NOT NULL,
  nama_layanan    VARCHAR(120)  NOT NULL,
  kategori_poli   VARCHAR(50)   NOT NULL,
  deskripsi       TEXT,
  estimasi_biaya  NUMERIC(12,2) NOT NULL,
  is_active       BOOLEAN       NOT NULL DEFAULT TRUE,
  CONSTRAINT uq_layanan_kode  UNIQUE (kode_layanan),
  CONSTRAINT uq_layanan_nama  UNIQUE (nama_layanan),
  CONSTRAINT ck_layanan_biaya CHECK (estimasi_biaya >= 0),
  CONSTRAINT ck_layanan_poli  CHECK (kategori_poli IN
    ('Gigi Umum', 'Konservasi Gigi', 'Ortodonti', 'Estetika Gigi', 'Bedah Mulut'))
);


-- 5. jadwal_layanan: satu baris = satu sesi praktik dokter
-- senin-jumat (buka 08.00-19.00): 08-10, 10-12, 12-14, 14-16, 16-18, 18-19
-- sabtu (buka 09.00-17.00): 09-11, 11-13, 13-15, 15-17
-- minggu tutup
CREATE TABLE jadwal_layanan (
  id             SERIAL PRIMARY KEY,
  fk_dokter_id   INTEGER     NOT NULL REFERENCES dokter(id) ON DELETE RESTRICT,
  hari_praktik   VARCHAR(15) NOT NULL,
  jam_mulai      TIME        NOT NULL,
  jam_selesai    TIME        NOT NULL,
  kuota_harian   INTEGER     NOT NULL DEFAULT 2,
  status_jadwal  VARCHAR(15) NOT NULL DEFAULT 'aktif',
  CONSTRAINT ck_jadwal_hari   CHECK (hari_praktik IN ('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu')),
  CONSTRAINT ck_jadwal_kuota  CHECK (kuota_harian = 2),
  CONSTRAINT ck_jadwal_status CHECK (status_jadwal IN ('aktif', 'nonaktif')),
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

-- br-03: satu dokter tidak boleh punya dua jadwal aktif yang bertumpuk pada hari yang sama
-- dua rentang jam bertumpuk bila: mulai baru < selesai lama dan selesai baru > mulai lama
CREATE FUNCTION fn_cek_jadwal_bentrok() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status_jadwal = 'aktif' AND EXISTS (
    SELECT 1 FROM jadwal_layanan j
    WHERE j.fk_dokter_id = NEW.fk_dokter_id
      AND j.hari_praktik = NEW.hari_praktik
      AND j.status_jadwal = 'aktif'
      AND j.id <> NEW.id
      AND NEW.jam_mulai < j.jam_selesai
      AND NEW.jam_selesai > j.jam_mulai
  ) THEN
    RAISE EXCEPTION 'Jadwal bentrok dengan jadwal aktif lain milik dokter yang sama'
      USING CONSTRAINT = 'ck_jadwal_bentrok';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_jadwal_bentrok
  BEFORE INSERT OR UPDATE ON jadwal_layanan
  FOR EACH ROW EXECUTE FUNCTION fn_cek_jadwal_bentrok();


-- 6. kunjungan: booking, walk-in & antrean
CREATE TABLE kunjungan (
  id                 SERIAL PRIMARY KEY,
  kode_kunjungan     VARCHAR(30) NOT NULL,
  fk_pasien_id       INTEGER     NOT NULL REFERENCES pasien(id) ON DELETE RESTRICT,
  fk_dokter_id       INTEGER     NOT NULL REFERENCES dokter(id) ON DELETE RESTRICT,
  -- jadwal boleh dihapus bila kunjungannya sudah selesai/batal, karena hari & jamnya sudah disalin di bawah
  fk_jadwal_id       INTEGER     REFERENCES jadwal_layanan(id) ON DELETE SET NULL,
  hari_praktik       VARCHAR(15),
  jam_mulai          TIME,
  jam_selesai        TIME,
  tanggal_kunjungan  DATE        NOT NULL,
  nomor_antrean      INTEGER,
  keluhan            TEXT        NOT NULL,
  alasan_batal       TEXT,
  status_kunjungan   VARCHAR(20) NOT NULL DEFAULT 'pending',
  jenis_kunjungan    VARCHAR(10) NOT NULL DEFAULT 'booking',
  fk_diproses_oleh   INTEGER     REFERENCES users(id) ON DELETE SET NULL,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_kunjungan_kode    UNIQUE (kode_kunjungan),
  -- nomor antrean urut per sesi per tanggal (1 atau 2)
  CONSTRAINT uq_kunjungan_antrean UNIQUE (fk_jadwal_id, tanggal_kunjungan, nomor_antrean),
  CONSTRAINT ck_kunjungan_status  CHECK (status_kunjungan IN
    ('pending', 'terjadwal', 'menunggu', 'diperiksa', 'selesai', 'batal')),
  CONSTRAINT ck_kunjungan_jenis   CHECK (jenis_kunjungan IN ('booking', 'walk-in')),
  CONSTRAINT ck_kunjungan_keluhan CHECK (keluhan <> ''),
  -- br-06: alasan pembatalan wajib diisi
  CONSTRAINT ck_kunjungan_alasan_batal CHECK (status_kunjungan <> 'batal' OR alasan_batal <> ''),
  -- kunjungan yang masih berjalan wajib punya jadwal
  CONSTRAINT ck_kunjungan_jadwal_aktif CHECK (fk_jadwal_id IS NOT NULL OR status_kunjungan IN ('selesai', 'batal'))
);

-- br-04: satu pasien hanya satu kunjungan aktif pada dokter & tanggal yang sama
CREATE UNIQUE INDEX uq_kunjungan_pasien_dokter_tanggal
  ON kunjungan (fk_pasien_id, fk_dokter_id, tanggal_kunjungan)
  WHERE status_kunjungan <> 'batal';

-- salin hari & jam sesi ke kunjungan, supaya riwayat tetap lengkap walau jadwalnya nanti dihapus
CREATE FUNCTION fn_snapshot_kunjungan() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.fk_jadwal_id IS NOT NULL THEN
    SELECT hari_praktik, jam_mulai, jam_selesai
    INTO NEW.hari_praktik, NEW.jam_mulai, NEW.jam_selesai
    FROM jadwal_layanan
    WHERE id = NEW.fk_jadwal_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_kunjungan_snapshot
  BEFORE INSERT ON kunjungan
  FOR EACH ROW EXECUTE FUNCTION fn_snapshot_kunjungan();

-- kuota & nomor antrean per sesi
--  1. kunjungan baru ditolak bila sesi pada tanggal itu sudah berisi 2 pasien (yang batal tidak dihitung)
--  2. nomor antrean diisi otomatis saat kunjungan disetujui (terjadwal) atau didaftarkan walk-in (menunggu)
--  3. kunjungan yang dibatalkan melepas nomor antreannya
CREATE FUNCTION fn_cek_kuota_antrean() RETURNS TRIGGER AS $$
DECLARE
  v_kuota  INTEGER;
  v_terisi INTEGER;
BEGIN
  IF NEW.status_kunjungan = 'batal' THEN
    NEW.nomor_antrean := NULL;
    RETURN NEW;
  END IF;

  -- kunci baris jadwal supaya dua pendaftaran bersamaan tidak sama-sama lolos
  SELECT kuota_harian INTO v_kuota
  FROM jadwal_layanan
  WHERE id = NEW.fk_jadwal_id
  FOR UPDATE;

  IF TG_OP = 'INSERT' THEN
    SELECT COUNT(*) INTO v_terisi
    FROM kunjungan
    WHERE fk_jadwal_id = NEW.fk_jadwal_id
      AND tanggal_kunjungan = NEW.tanggal_kunjungan
      AND status_kunjungan <> 'batal';

    IF v_terisi >= v_kuota THEN
      RAISE EXCEPTION 'Kuota sesi sudah penuh'
        USING CONSTRAINT = 'ck_kunjungan_kuota';
    END IF;
  END IF;

  IF NEW.status_kunjungan <> 'pending' AND NEW.nomor_antrean IS NULL THEN
    IF NOT EXISTS (
      SELECT 1 FROM kunjungan
      WHERE fk_jadwal_id = NEW.fk_jadwal_id
        AND tanggal_kunjungan = NEW.tanggal_kunjungan
        AND nomor_antrean = 1
    ) THEN
      NEW.nomor_antrean := 1;
    ELSE
      SELECT MAX(nomor_antrean) + 1 INTO NEW.nomor_antrean
      FROM kunjungan
      WHERE fk_jadwal_id = NEW.fk_jadwal_id
        AND tanggal_kunjungan = NEW.tanggal_kunjungan;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_kunjungan_kuota_antrean
  BEFORE INSERT OR UPDATE ON kunjungan
  FOR EACH ROW EXECUTE FUNCTION fn_cek_kuota_antrean();

-- updated_at otomatis diperbarui setiap kali kunjungan diubah
CREATE FUNCTION fn_set_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_kunjungan_updated_at
  BEFORE UPDATE ON kunjungan
  FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();


-- 7. pemeriksaan: rekam medis per kunjungan
CREATE TABLE pemeriksaan (
  id               SERIAL PRIMARY KEY,
  fk_kunjungan_id  INTEGER     NOT NULL REFERENCES kunjungan(id) ON DELETE RESTRICT,
  -- layanan boleh dihapus, namanya disalin ke nama_layanan agar rekam medis tetap terbaca
  fk_layanan_id    INTEGER     REFERENCES layanan_gigi(id) ON DELETE SET NULL,
  nama_layanan     VARCHAR(120),
  diagnosa         TEXT        NOT NULL,
  tindakan_detail  TEXT        NOT NULL,
  catatan_dokter   TEXT,
  resep_json       JSONB       NOT NULL DEFAULT '[]',
  waktu_periksa    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_pemeriksaan_kunjungan UNIQUE (fk_kunjungan_id)
);

-- br-07: hasil pemeriksaan hanya dapat diinput saat status kunjungan = 'diperiksa'
CREATE FUNCTION fn_cek_status_pemeriksaan() RETURNS TRIGGER AS $$
DECLARE
  v_status VARCHAR(20);
BEGIN
  SELECT status_kunjungan INTO v_status
  FROM kunjungan
  WHERE id = NEW.fk_kunjungan_id;

  IF v_status IS NULL OR v_status <> 'diperiksa' THEN
    RAISE EXCEPTION 'Hasil pemeriksaan hanya dapat diinput saat status kunjungan diperiksa'
      USING CONSTRAINT = 'ck_pemeriksaan_status';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_pemeriksaan_status
  BEFORE INSERT ON pemeriksaan
  FOR EACH ROW EXECUTE FUNCTION fn_cek_status_pemeriksaan();

CREATE FUNCTION fn_snapshot_pemeriksaan() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.fk_layanan_id IS NOT NULL THEN
    SELECT nama_layanan INTO NEW.nama_layanan
    FROM layanan_gigi
    WHERE id = NEW.fk_layanan_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_pemeriksaan_snapshot
  BEFORE INSERT ON pemeriksaan
  FOR EACH ROW EXECUTE FUNCTION fn_snapshot_pemeriksaan();


-- 8. obat: master obat & produk perawatan gigi
CREATE TABLE obat (
  id             SERIAL PRIMARY KEY,
  kode_obat      VARCHAR(25)   NOT NULL,
  nama_obat      VARCHAR(120)  NOT NULL,
  kategori_obat  VARCHAR(50)   NOT NULL,
  satuan         VARCHAR(25)   NOT NULL,
  harga          NUMERIC(12,2) NOT NULL,
  stok           INTEGER       NOT NULL DEFAULT 0,
  butuh_resep    BOOLEAN       NOT NULL DEFAULT FALSE,
  is_active      BOOLEAN       NOT NULL DEFAULT TRUE,
  CONSTRAINT uq_obat_kode     UNIQUE (kode_obat),
  CONSTRAINT ck_obat_harga    CHECK (harga >= 0),
  CONSTRAINT ck_obat_stok     CHECK (stok >= 0),
  CONSTRAINT ck_obat_kategori CHECK (kategori_obat IN
    ('Analgesik', 'Antibiotik', 'Antiseptik Mulut', 'Perawatan Gigi'))
);


-- 9. transaksi_obat & detail_transaksi_obat: pembelian / tebus resep
CREATE TABLE transaksi_obat (
  id                 SERIAL PRIMARY KEY,
  kode_transaksi     VARCHAR(30)   NOT NULL,
  fk_pasien_id       INTEGER       NOT NULL REFERENCES pasien(id) ON DELETE RESTRICT,
  fk_kunjungan_id    INTEGER       REFERENCES kunjungan(id) ON DELETE RESTRICT,
  total_harga        NUMERIC(12,2) NOT NULL,
  status_transaksi   VARCHAR(25)   NOT NULL DEFAULT 'menunggu_konfirmasi',
  fk_diproses_oleh   INTEGER       REFERENCES users(id) ON DELETE SET NULL,
  tanggal_transaksi  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_transaksi_kode   UNIQUE (kode_transaksi),
  CONSTRAINT ck_transaksi_total  CHECK (total_harga >= 0),
  CONSTRAINT ck_transaksi_status CHECK (status_transaksi IN
    ('menunggu_konfirmasi', 'siap_diambil', 'selesai', 'batal'))
);

CREATE TABLE detail_transaksi_obat (
  id               SERIAL PRIMARY KEY,
  fk_transaksi_id  INTEGER       NOT NULL REFERENCES transaksi_obat(id) ON DELETE CASCADE,
  -- obat boleh dihapus bila transaksinya sudah selesai/batal, nama & satuannya disalin di bawah
  fk_obat_id       INTEGER       REFERENCES obat(id) ON DELETE SET NULL,
  nama_obat        VARCHAR(120),
  satuan           VARCHAR(25),
  butuh_resep      BOOLEAN,
  jumlah           INTEGER       NOT NULL,
  harga_satuan     NUMERIC(12,2) NOT NULL,
  subtotal         NUMERIC(12,2) NOT NULL,
  CONSTRAINT uq_detail_transaksi_obat UNIQUE (fk_transaksi_id, fk_obat_id),
  CONSTRAINT ck_detail_jumlah   CHECK (jumlah > 0),
  CONSTRAINT ck_detail_harga    CHECK (harga_satuan >= 0),
  CONSTRAINT ck_detail_subtotal CHECK (subtotal = jumlah * harga_satuan)
);

CREATE FUNCTION fn_snapshot_detail_obat() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.fk_obat_id IS NOT NULL THEN
    SELECT nama_obat, satuan, butuh_resep
    INTO NEW.nama_obat, NEW.satuan, NEW.butuh_resep
    FROM obat
    WHERE id = NEW.fk_obat_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_detail_obat_snapshot
  BEFORE INSERT ON detail_transaksi_obat
  FOR EACH ROW EXECUTE FUNCTION fn_snapshot_detail_obat();


-- indeks untuk pencarian & laporan
CREATE INDEX idx_jadwal_dokter_hari       ON jadwal_layanan (fk_dokter_id, hari_praktik);
CREATE INDEX idx_kunjungan_tanggal_dokter ON kunjungan (tanggal_kunjungan, fk_dokter_id);
CREATE INDEX idx_kunjungan_jadwal_tanggal ON kunjungan (fk_jadwal_id, tanggal_kunjungan);
CREATE INDEX idx_kunjungan_pasien         ON kunjungan (fk_pasien_id);
CREATE INDEX idx_kunjungan_status         ON kunjungan (status_kunjungan);
CREATE INDEX idx_transaksi_pasien         ON transaksi_obat (fk_pasien_id);
CREATE INDEX idx_transaksi_status         ON transaksi_obat (status_transaksi);