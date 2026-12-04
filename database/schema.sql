-- dental sintara: sistem informasi klinik gigi (kelompok 5)
-- skema basis data postgresql, 9 entitas dalam bentuk normal ketiga (3nf)
-- jalankan file ini lewat pgadmin (query tool) atau psql, sebelum seed.sql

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
DROP FUNCTION IF EXISTS fn_snapshot_pemeriksaan() CASCADE;
DROP FUNCTION IF EXISTS fn_snapshot_detail_obat() CASCADE;
DROP FUNCTION IF EXISTS fn_cek_status_pemeriksaan() CASCADE;
DROP FUNCTION IF EXISTS fn_set_updated_at() CASCADE;

-- 1. users — akun autentikasi seluruh role
CREATE TABLE users (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nama_lengkap   VARCHAR(120) NOT NULL,
  email          VARCHAR(150) NOT NULL,
  password_hash  TEXT         NOT NULL,
  role           VARCHAR(20)  NOT NULL,
  status_akun    VARCHAR(15)  NOT NULL DEFAULT 'active',
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_users_email      UNIQUE (email),
  CONSTRAINT ck_users_email_lower CHECK (email = LOWER(email)),
  CONSTRAINT ck_users_role       CHECK (role IN ('admin','resepsionis','dokter','pasien')),
  CONSTRAINT ck_users_status     CHECK (status_akun IN ('active','inactive')),
  -- br-01: akun internal wajib @dentalsintara.id, akun pasien wajib email umum
  CONSTRAINT ck_users_domain CHECK (
    (role IN ('admin','resepsionis','dokter') AND email LIKE '%@dentalsintara.id')
    OR (role = 'pasien' AND email NOT LIKE '%@dentalsintara.id')
  )
);

-- 2. pasien — biodata pasien (termasuk walk-in tanpa akun)
CREATE SEQUENCE seq_no_rekam_medis START 1;

CREATE TABLE pasien (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id         BIGINT UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  no_rekam_medis  VARCHAR(25) NOT NULL
                  DEFAULT ('DS-RM-' || TO_CHAR(NOW(), 'YYYY') || LPAD(NEXTVAL('seq_no_rekam_medis')::TEXT, 3, '0')),
  nik             CHAR(16)     NOT NULL,
  nama_pasien     VARCHAR(120) NOT NULL,
  tgl_lahir       DATE         NOT NULL,
  jenis_kelamin   CHAR(1)      NOT NULL,
  no_telepon      VARCHAR(20)  NOT NULL,
  alamat          TEXT         NOT NULL,
  riwayat_alergi  TEXT                  DEFAULT 'Tidak ada',
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_pasien_rm   UNIQUE (no_rekam_medis),
  CONSTRAINT uq_pasien_nik  UNIQUE (nik),
  CONSTRAINT ck_pasien_nik  CHECK (nik ~ '^[0-9]{16}$'),
  CONSTRAINT ck_pasien_jk   CHECK (jenis_kelamin IN ('L','P')),
  CONSTRAINT ck_pasien_tgl  CHECK (tgl_lahir <= CURRENT_DATE)
);

-- 3. dokter — profil dokter gigi
CREATE TABLE dokter (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id       BIGINT       NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  kode_dokter   VARCHAR(20)  NOT NULL,
  nama_dokter   VARCHAR(120) NOT NULL,
  spesialisasi  VARCHAR(60)  NOT NULL,
  no_telepon    VARCHAR(20)  NOT NULL,
  status_aktif  BOOLEAN      NOT NULL DEFAULT TRUE,
  CONSTRAINT uq_dokter_user  UNIQUE (user_id),
  CONSTRAINT uq_dokter_kode  UNIQUE (kode_dokter),
  CONSTRAINT ck_dokter_spesialisasi CHECK (spesialisasi IN
    ('Gigi Umum','Konservasi Gigi','Ortodonti','Estetika Gigi','Bedah Mulut'))
);

-- 4. layanan_gigi — katalog layanan perawatan
CREATE TABLE layanan_gigi (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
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
    ('Gigi Umum','Konservasi Gigi','Ortodonti','Estetika Gigi','Bedah Mulut'))
);

-- 5. jadwal_layanan — jadwal praktik dokter
CREATE TABLE jadwal_layanan (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  dokter_id      BIGINT      NOT NULL REFERENCES dokter(id) ON DELETE RESTRICT,
  hari_praktik   VARCHAR(15) NOT NULL,
  jam_mulai      TIME        NOT NULL,
  jam_selesai    TIME        NOT NULL,
  kuota_harian   INTEGER     NOT NULL,
  status_jadwal  VARCHAR(15) NOT NULL DEFAULT 'aktif',
  CONSTRAINT ck_jadwal_hari   CHECK (hari_praktik IN ('Senin','Selasa','Rabu','Kamis','Jumat','Sabtu')),
  CONSTRAINT ck_jadwal_jam    CHECK (jam_selesai > jam_mulai),
  CONSTRAINT ck_jadwal_kuota  CHECK (kuota_harian > 0),
  CONSTRAINT ck_jadwal_status CHECK (status_jadwal IN ('aktif','nonaktif'))
);

-- br-03: satu dokter tidak boleh punya dua jadwal aktif yang bertumpuk pada hari yang sama
CREATE FUNCTION fn_cek_jadwal_bentrok() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status_jadwal = 'aktif' AND EXISTS (
    SELECT 1 FROM jadwal_layanan j
     WHERE j.dokter_id = NEW.dokter_id
       AND j.hari_praktik = NEW.hari_praktik
       AND j.status_jadwal = 'aktif'
       AND j.id <> NEW.id
       AND NEW.jam_mulai < j.jam_selesai
       AND j.jam_mulai < NEW.jam_selesai
  ) THEN
    RAISE EXCEPTION 'Jadwal bentrok: dokter sudah memiliki jadwal aktif pada % di rentang jam tersebut', NEW.hari_praktik
      USING ERRCODE = '23P01', CONSTRAINT = 'ck_jadwal_bentrok';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_jadwal_bentrok
  BEFORE INSERT OR UPDATE ON jadwal_layanan
  FOR EACH ROW EXECUTE FUNCTION fn_cek_jadwal_bentrok();

-- 6. kunjungan — reservasi & antrean (tabel transaksi inti)
CREATE TABLE kunjungan (
  id                 BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kode_kunjungan     VARCHAR(30) NOT NULL,
  pasien_id          BIGINT      NOT NULL REFERENCES pasien(id) ON DELETE RESTRICT,
  dokter_id          BIGINT      NOT NULL REFERENCES dokter(id) ON DELETE RESTRICT,
  -- jadwal boleh dihapus bila kunjungannya sudah selesai/batal; hari & jam disalin ke kolom snapshot di bawah
  jadwal_id          BIGINT      REFERENCES jadwal_layanan(id) ON DELETE SET NULL,
  hari_praktik       VARCHAR(15),
  jam_mulai          TIME,
  jam_selesai        TIME,
  tanggal_kunjungan  DATE        NOT NULL,
  nomor_antrean      INTEGER,
  keluhan            TEXT        NOT NULL,
  alasan_batal       TEXT,
  status_kunjungan   VARCHAR(20) NOT NULL DEFAULT 'pending',
  jenis_kunjungan    VARCHAR(10) NOT NULL DEFAULT 'booking',
  diproses_oleh      BIGINT      REFERENCES users(id) ON DELETE SET NULL,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_kunjungan_kode   UNIQUE (kode_kunjungan),
  CONSTRAINT uq_kunjungan_antrean UNIQUE (dokter_id, tanggal_kunjungan, nomor_antrean),
  CONSTRAINT ck_kunjungan_status CHECK (status_kunjungan IN
    ('pending','terjadwal','menunggu','diperiksa','selesai','batal')),
  CONSTRAINT ck_kunjungan_jenis  CHECK (jenis_kunjungan IN ('booking','walk-in')),
  CONSTRAINT ck_kunjungan_antrean_positif CHECK (nomor_antrean IS NULL OR nomor_antrean > 0),
  -- nomor antrean null saat pending, wajib terisi sejak terjadwal (br-06)
  CONSTRAINT ck_kunjungan_antrean_pending CHECK (status_kunjungan <> 'pending' OR nomor_antrean IS NULL),
  CONSTRAINT ck_kunjungan_antrean_wajib   CHECK (status_kunjungan IN ('pending','batal') OR nomor_antrean IS NOT NULL),
  -- alasan pembatalan wajib diisi (br-06)
  CONSTRAINT ck_kunjungan_alasan_batal CHECK (
    status_kunjungan <> 'batal' OR (alasan_batal IS NOT NULL AND LENGTH(TRIM(alasan_batal)) > 0)
  ),
  CONSTRAINT ck_kunjungan_keluhan CHECK (LENGTH(TRIM(keluhan)) > 0),
  -- kunjungan yang masih berjalan wajib punya jadwal (jadwal tidak bisa dihapus selama masih ada proses)
  CONSTRAINT ck_kunjungan_jadwal_aktif CHECK (jadwal_id IS NOT NULL OR status_kunjungan IN ('selesai','batal'))
);

-- br-04: satu pasien hanya satu kunjungan aktif pada dokter & tanggal yang sama
CREATE UNIQUE INDEX uq_kunjungan_pasien_dokter_tanggal
  ON kunjungan (pasien_id, dokter_id, tanggal_kunjungan)
  WHERE status_kunjungan <> 'batal';

CREATE FUNCTION fn_set_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_kunjungan_updated_at
  BEFORE UPDATE ON kunjungan
  FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

-- salin hari & jam praktik ke kunjungan, supaya riwayat tetap lengkap walau jadwalnya nanti dihapus
CREATE FUNCTION fn_snapshot_kunjungan() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.jadwal_id IS NOT NULL THEN
    SELECT j.hari_praktik, j.jam_mulai, j.jam_selesai
      INTO NEW.hari_praktik, NEW.jam_mulai, NEW.jam_selesai
      FROM jadwal_layanan j WHERE j.id = NEW.jadwal_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_kunjungan_snapshot
  BEFORE INSERT ON kunjungan
  FOR EACH ROW EXECUTE FUNCTION fn_snapshot_kunjungan();

-- 7. pemeriksaan — rekam medis per kunjungan
CREATE TABLE pemeriksaan (
  id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kunjungan_id     BIGINT      NOT NULL REFERENCES kunjungan(id) ON DELETE RESTRICT,
  -- layanan boleh dihapus; namanya disalin ke nama_layanan agar rekam medis tetap terbaca
  layanan_id       BIGINT      REFERENCES layanan_gigi(id) ON DELETE SET NULL,
  nama_layanan     VARCHAR(120),
  diagnosa         TEXT        NOT NULL,
  tindakan_detail  TEXT        NOT NULL,
  catatan_dokter   TEXT,
  resep_json       JSONB       NOT NULL DEFAULT '[]'::JSONB,
  waktu_periksa    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_pemeriksaan_kunjungan UNIQUE (kunjungan_id),
  CONSTRAINT ck_pemeriksaan_resep CHECK (JSONB_TYPEOF(resep_json) = 'array')
);

-- br-07: hasil pemeriksaan hanya dapat diinput saat status_kunjungan = 'diperiksa'
CREATE FUNCTION fn_cek_status_pemeriksaan() RETURNS TRIGGER AS $$
DECLARE v_status VARCHAR(20);
BEGIN
  SELECT status_kunjungan INTO v_status FROM kunjungan WHERE id = NEW.kunjungan_id;
  IF v_status IS DISTINCT FROM 'diperiksa' THEN
    RAISE EXCEPTION 'Hasil pemeriksaan hanya dapat diinput saat status kunjungan = diperiksa (status saat ini: %)', v_status
      USING ERRCODE = '23514', CONSTRAINT = 'ck_pemeriksaan_status';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_pemeriksaan_status
  BEFORE INSERT ON pemeriksaan
  FOR EACH ROW EXECUTE FUNCTION fn_cek_status_pemeriksaan();

CREATE FUNCTION fn_snapshot_pemeriksaan() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.layanan_id IS NOT NULL THEN
    SELECT l.nama_layanan INTO NEW.nama_layanan FROM layanan_gigi l WHERE l.id = NEW.layanan_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_pemeriksaan_snapshot
  BEFORE INSERT ON pemeriksaan
  FOR EACH ROW EXECUTE FUNCTION fn_snapshot_pemeriksaan();

-- 8. obat — master obat & produk perawatan gigi
CREATE TABLE obat (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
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
    ('Analgesik','Antibiotik','Antiseptik Mulut','Perawatan Gigi'))
);

-- 9. transaksi_obat & detail_transaksi_obat — pembelian / tebus resep
CREATE TABLE transaksi_obat (
  id                 BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kode_transaksi     VARCHAR(30)   NOT NULL,
  pasien_id          BIGINT        NOT NULL REFERENCES pasien(id) ON DELETE RESTRICT,
  kunjungan_id       BIGINT        REFERENCES kunjungan(id) ON DELETE RESTRICT,
  total_harga        NUMERIC(12,2) NOT NULL,
  status_transaksi   VARCHAR(25)   NOT NULL DEFAULT 'menunggu_konfirmasi',
  diproses_oleh      BIGINT        REFERENCES users(id) ON DELETE SET NULL,
  tanggal_transaksi  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_transaksi_kode  UNIQUE (kode_transaksi),
  CONSTRAINT ck_transaksi_total CHECK (total_harga >= 0),
  CONSTRAINT ck_transaksi_status CHECK (status_transaksi IN
    ('menunggu_konfirmasi','siap_diambil','selesai','batal'))
);

CREATE TABLE detail_transaksi_obat (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  transaksi_id  BIGINT        NOT NULL REFERENCES transaksi_obat(id) ON DELETE CASCADE,
  -- obat boleh dihapus bila transaksinya sudah selesai/batal; nama, satuan & status resep disalin di bawah
  obat_id       BIGINT        REFERENCES obat(id) ON DELETE SET NULL,
  nama_obat     VARCHAR(120),
  satuan        VARCHAR(25),
  butuh_resep   BOOLEAN,
  jumlah        INTEGER       NOT NULL,
  harga_satuan  NUMERIC(12,2) NOT NULL,
  subtotal      NUMERIC(12,2) NOT NULL,
  CONSTRAINT uq_detail_transaksi_obat UNIQUE (transaksi_id, obat_id),
  CONSTRAINT ck_detail_jumlah   CHECK (jumlah > 0),
  CONSTRAINT ck_detail_harga    CHECK (harga_satuan >= 0),
  CONSTRAINT ck_detail_subtotal CHECK (subtotal = jumlah * harga_satuan)
);

CREATE FUNCTION fn_snapshot_detail_obat() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.obat_id IS NOT NULL THEN
    SELECT o.nama_obat, o.satuan, o.butuh_resep
      INTO NEW.nama_obat, NEW.satuan, NEW.butuh_resep
      FROM obat o WHERE o.id = NEW.obat_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_detail_obat_snapshot
  BEFORE INSERT ON detail_transaksi_obat
  FOR EACH ROW EXECUTE FUNCTION fn_snapshot_detail_obat();

-- indeks pencarian & laporan
CREATE INDEX idx_users_role               ON users (role);
CREATE INDEX idx_pasien_nama              ON pasien (LOWER(nama_pasien));
CREATE INDEX idx_dokter_spesialisasi      ON dokter (spesialisasi);
CREATE INDEX idx_jadwal_dokter_hari       ON jadwal_layanan (dokter_id, hari_praktik);
CREATE INDEX idx_kunjungan_tanggal_dokter ON kunjungan (tanggal_kunjungan, dokter_id);
CREATE INDEX idx_kunjungan_jadwal_tanggal ON kunjungan (jadwal_id, tanggal_kunjungan);
CREATE INDEX idx_kunjungan_pasien         ON kunjungan (pasien_id);
CREATE INDEX idx_kunjungan_status         ON kunjungan (status_kunjungan);
CREATE INDEX idx_pemeriksaan_layanan      ON pemeriksaan (layanan_id);
CREATE INDEX idx_transaksi_pasien         ON transaksi_obat (pasien_id);
CREATE INDEX idx_transaksi_status         ON transaksi_obat (status_transaksi);
CREATE INDEX idx_detail_obat              ON detail_transaksi_obat (obat_id);