-- dental sintara: data awal (seed)
-- semua akun demo memakai password sintara123 (hash bcrypt, cost 10)
-- jalankan setelah schema.sql

-- akun pengguna
INSERT INTO users (nama_lengkap, email, password_hash, role) VALUES
 ('Admin Dental Sintara',      'admin@dentalsintara.id',       '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'admin'),
 ('Talista Aminarti',          'resepsionis@dentalsintara.id', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'resepsionis'),
 ('drg. Hanni Pham',           'dr.hanni@dentalsintara.id',    '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'dokter'),
 ('drg. Rasyida Ummul, Sp.KG', 'dr.rasyida@dentalsintara.id',  '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'dokter'),
 ('drg. Teguh Paniro, Sp.Ort', 'dr.teguh@dentalsintara.id',    '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'dokter'),
 ('drg. Aura Resky',           'dr.aura@dentalsintara.id',     '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'dokter'),
 ('drg. Aliyah Husna, Sp.BM',  'dr.aliyah@dentalsintara.id',   '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'dokter'),
 ('Salwa Lahamuddin',          'salwalahamuddin@gmail.com',    '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'pasien'),
 ('Nita Anindya',              'nitaanindya@gmail.com',        '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'pasien');

-- profil dokter
INSERT INTO dokter (user_id, kode_dokter, nama_dokter, spesialisasi, no_telepon)
SELECT u.id, d.kode, u.nama_lengkap, d.spesialisasi, d.telp
  FROM (VALUES
    ('dr.hanni@dentalsintara.id' , 'DOK-DS-01', 'Gigi Umum',       '081234560001'),
    ('dr.rasyida@dentalsintara.id', 'DOK-DS-02', 'Konservasi Gigi', '081234560002'),
    ('dr.teguh@dentalsintara.id', 'DOK-DS-03', 'Ortodonti',       '081234560003'),
    ('dr.aura@dentalsintara.id' , 'DOK-DS-04', 'Estetika Gigi',   '081234560004'),
    ('dr.aliyah@dentalsintara.id', 'DOK-DS-05', 'Bedah Mulut',     '081234560005')
  ) AS d(email, kode, spesialisasi, telp)
  JOIN users u ON u.email = d.email;

-- pasien (2 pasien terdaftar + 1 pasien walk-in tanpa akun)
INSERT INTO pasien (user_id, nik, nama_pasien, tgl_lahir, jenis_kelamin, no_telepon, alamat, riwayat_alergi) VALUES
 ((SELECT id FROM users WHERE email = 'salwalahamuddin@gmail.com'), '7371015203950001', 'Salwa Lahamuddin', '1995-03-12', 'P', '085211110001',
  'Jl. Pettarani No. 21, Makassar', 'Amoxicillin (ruam kulit)'),
 ((SELECT id FROM users WHERE email = 'nitaanindya@gmail.com'),     '7371014507990002', 'Nita Anindya',     '1999-07-05', 'P', '085211110002',
  'Jl. Hertasning Blok C2, Makassar', 'Tidak ada'),
 (NULL, '7371012208880003', 'Andi Saputra', '1988-08-22', 'L', '085211110003',
  'Jl. Veteran Selatan No. 9, Makassar', 'Tidak ada');

-- katalog layanan gigi
INSERT INTO layanan_gigi (kode_layanan, nama_layanan, kategori_poli, deskripsi, estimasi_biaya) VALUES
 ('LYN-01', 'Konsultasi & Pemeriksaan Gigi', 'Gigi Umum',       'Pemeriksaan menyeluruh kondisi gigi dan gusi beserta rencana perawatan.', 100000),
 ('LYN-02', 'Scaling Karang Gigi',           'Gigi Umum',       'Pembersihan karang gigi dengan ultrasonic scaler dan polishing.',          250000),
 ('LYN-03', 'Pencabutan Gigi',               'Gigi Umum',       'Pencabutan gigi permanen maupun gigi susu dengan anestesi lokal.',         300000),
 ('LYN-04', 'Penambalan Gigi Komposit',      'Konservasi Gigi', 'Penambalan gigi berlubang dengan resin komposit sewarna gigi.',            350000),
 ('LYN-05', 'Perawatan Saluran Akar',        'Konservasi Gigi', 'Perawatan saluran akar (endodontik) untuk menyelamatkan gigi.',           1500000),
 ('LYN-06', 'Pemasangan Kawat Gigi',         'Ortodonti',       'Pemasangan behel cekat untuk merapikan susunan gigi.',                    7500000),
 ('LYN-07', 'Kontrol Ortodonti',             'Ortodonti',       'Kontrol berkala dan penggantian karet behel.',                             300000),
 ('LYN-08', 'Veneer Gigi',                   'Estetika Gigi',   'Lapisan tipis komposit/porselen untuk memperbaiki bentuk dan warna gigi.',2500000),
 ('LYN-09', 'In-Office Bleaching',           'Estetika Gigi',   'Pemutihan gigi di klinik dengan bahan pemutih profesional.',              3000000),
 ('LYN-10', 'Odontektomi Gigi Bungsu',       'Bedah Mulut',     'Bedah pengangkatan gigi bungsu impaksi secara rawat jalan.',              2500000),
 ('LYN-11', 'Bedah Mulut Minor',             'Bedah Mulut',     'Tindakan bedah minor rawat jalan seperti eksisi dan alveolektomi.',       1200000);

-- jadwal praktik
INSERT INTO jadwal_layanan (dokter_id, hari_praktik, jam_mulai, jam_selesai, kuota_harian)
SELECT d.id, j.hari, j.mulai::TIME, j.selesai::TIME, j.kuota
  FROM (VALUES
    ('DOK-DS-01', 'Senin',  '08:00', '12:00', 12),
    ('DOK-DS-01', 'Rabu',   '08:00', '12:00', 12),
    ('DOK-DS-01', 'Jumat',  '08:00', '11:30', 10),
    ('DOK-DS-01', 'Sabtu',  '09:00', '13:00', 10),
    ('DOK-DS-02', 'Selasa', '13:00', '17:00', 8),
    ('DOK-DS-02', 'Kamis',  '13:00', '17:00', 8),
    ('DOK-DS-02', 'Jumat',  '13:30', '17:00', 6),
    ('DOK-DS-03', 'Senin',  '15:00', '19:00', 10),
    ('DOK-DS-03', 'Kamis',  '15:00', '19:00', 10),
    ('DOK-DS-03', 'Sabtu',  '13:00', '17:00', 10),
    ('DOK-DS-04', 'Selasa', '09:00', '13:00', 6),
    ('DOK-DS-04', 'Jumat',  '14:00', '18:00', 6),
    ('DOK-DS-05', 'Rabu',   '13:00', '17:00', 5),
    ('DOK-DS-05', 'Sabtu',  '08:00', '12:00', 5)
  ) AS j(kode, hari, mulai, selesai, kuota)
  JOIN dokter d ON d.kode_dokter = j.kode;

-- master obat & produk perawatan gigi
INSERT INTO obat (kode_obat, nama_obat, kategori_obat, satuan, harga, stok, butuh_resep) VALUES
 ('OBT-001', 'Paracetamol 500 mg',            'Analgesik',        'Strip (10 tablet)', 12000,  80, FALSE),
 ('OBT-002', 'Ibuprofen 400 mg',              'Analgesik',        'Strip (10 tablet)', 18000,  60, FALSE),
 ('OBT-003', 'Asam Mefenamat 500 mg',         'Analgesik',        'Strip (10 tablet)', 15000,  45, TRUE),
 ('OBT-004', 'Amoxicillin 500 mg',            'Antibiotik',       'Strip (10 kapsul)', 25000,  40, TRUE),
 ('OBT-005', 'Clindamycin 300 mg',            'Antibiotik',       'Strip (10 kapsul)', 65000,   8, TRUE),
 ('OBT-006', 'Metronidazole 500 mg',          'Antibiotik',       'Strip (10 tablet)', 22000,  30, TRUE),
 ('OBT-007', 'Chlorhexidine 0,2% Obat Kumur', 'Antiseptik Mulut', 'Botol 150 ml',      45000,  35, FALSE),
 ('OBT-008', 'Povidone Iodine Kumur 1%',      'Antiseptik Mulut', 'Botol 100 ml',      38000,   0, FALSE),
 ('OBT-009', 'Pasta Gigi Sensitif',           'Perawatan Gigi',   'Tube 100 g',        42000,  50, FALSE),
 ('OBT-010', 'Sikat Gigi Ortodonti',          'Perawatan Gigi',   'Pcs',               35000,  30, FALSE),
 ('OBT-011', 'Benang Gigi (Dental Floss)',    'Perawatan Gigi',   'Pcs (50 m)',        28000,  25, FALSE),
 ('OBT-012', 'Gel Fluoride Topikal',          'Perawatan Gigi',   'Tube 56 g',         65000,   6, FALSE);

-- contoh kunjungan, pemeriksaan & transaksi obat (relatif terhadap tanggal hari ini)
DO $$
DECLARE
  nama_hari   TEXT[] := ARRAY['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'];
  hari_ini    TEXT   := nama_hari[EXTRACT(ISODOW FROM CURRENT_DATE)::INT];
  v_admin     BIGINT := (SELECT id FROM users WHERE email = 'resepsionis@dentalsintara.id');
  p_salwa     BIGINT := (SELECT id FROM pasien WHERE nik = '7371015203950001');
  p_nita      BIGINT := (SELECT id FROM pasien WHERE nik = '7371014507990002');
  p_andi      BIGINT := (SELECT id FROM pasien WHERE nik = '7371012208880003');
  r           RECORD;
  v_tgl       DATE;
  v_kunj      BIGINT;
  v_trx       BIGINT;
  n           INT := 0;
BEGIN
  -- (a) riwayat kunjungan selesai pada 2 minggu terakhir untuk laporan
  FOR r IN
    SELECT j.id AS jadwal_id, j.dokter_id, j.hari_praktik, d.kode_dokter
      FROM jadwal_layanan j JOIN dokter d ON d.id = j.dokter_id
     ORDER BY j.id
  LOOP
    n := n + 1;
    -- tanggal dengan hari yang sama pada minggu lalu
    v_tgl := CURRENT_DATE - ((EXTRACT(ISODOW FROM CURRENT_DATE)::INT - ARRAY_POSITION(nama_hari, r.hari_praktik) + 7) % 7) - 7;

    INSERT INTO kunjungan (kode_kunjungan, pasien_id, dokter_id, jadwal_id, tanggal_kunjungan, nomor_antrean,
                           keluhan, status_kunjungan, diproses_oleh)
    VALUES ('KNJ-' || TO_CHAR(v_tgl, 'YYYYMMDD') || '-' || LPAD(n::TEXT, 3, '0'),
            CASE n % 3 WHEN 0 THEN p_salwa WHEN 1 THEN p_nita ELSE p_andi END,
            r.dokter_id, r.jadwal_id, v_tgl, 1,
            CASE r.kode_dokter
              WHEN 'DOK-DS-01' THEN 'Gigi geraham kanan bawah terasa ngilu saat minum dingin'
              WHEN 'DOK-DS-02' THEN 'Gigi berlubang besar dan sering berdenyut'
              WHEN 'DOK-DS-03' THEN 'Kontrol rutin behel bulanan'
              WHEN 'DOK-DS-04' THEN 'Ingin memperbaiki warna gigi depan yang kusam'
              ELSE 'Gusi belakang bengkak, gigi bungsu tumbuh miring' END,
            'diperiksa', v_admin)
    RETURNING id INTO v_kunj;

    INSERT INTO pemeriksaan (kunjungan_id, layanan_id, diagnosa, tindakan_detail, catatan_dokter, resep_json, waktu_periksa)
    SELECT v_kunj, l.id, x.diagnosa, x.tindakan, x.catatan, x.resep::JSONB, v_tgl + TIME '10:00'
      FROM (VALUES
        ('DOK-DS-01', 'LYN-02', 'Kalkulus supragingiva dan gingivitis ringan', 'Scaling seluruh rahang dan polishing', 'Kontrol 6 bulan lagi',
         '[{"obat_id": 7, "nama_obat": "Chlorhexidine 0,2% Obat Kumur", "jumlah": 1, "dosis": "Kumur 2x sehari selama 7 hari"}]'),
        ('DOK-DS-02', 'LYN-05', 'Pulpitis ireversibel gigi 36', 'Perawatan saluran akar kunjungan pertama', 'Kunjungan lanjutan 1 minggu',
         '[{"obat_id": 2, "nama_obat": "Ibuprofen 400 mg", "jumlah": 1, "dosis": "3x1 sesudah makan bila nyeri"}, {"obat_id": 6, "nama_obat": "Metronidazole 500 mg", "jumlah": 1, "dosis": "3x1 sesudah makan"}]'),
        ('DOK-DS-03', 'LYN-07', 'Maloklusi kelas I, perawatan ortodonti berjalan', 'Penggantian karet dan aktivasi kawat', 'Jaga kebersihan bracket',
         '[]'),
        ('DOK-DS-04', 'LYN-09', 'Diskolorasi ekstrinsik gigi anterior', 'In-office bleaching 3 siklus', 'Hindari kopi dan teh 48 jam',
         '[{"obat_id": 9, "nama_obat": "Pasta Gigi Sensitif", "jumlah": 1, "dosis": "Sikat gigi 2x sehari"}]'),
        ('DOK-DS-05', 'LYN-10', 'Impaksi gigi 48 mesioangular', 'Odontektomi gigi 48 dengan anestesi lokal', 'Kontrol dan lepas jahitan 7 hari',
         '[{"obat_id": 3, "nama_obat": "Asam Mefenamat 500 mg", "jumlah": 1, "dosis": "3x1 sesudah makan bila nyeri"}, {"obat_id": 5, "nama_obat": "Clindamycin 300 mg", "jumlah": 1, "dosis": "3x1 sampai habis"}]')
      ) AS x(kode_dokter, kode_layanan, diagnosa, tindakan, catatan, resep)
      JOIN layanan_gigi l ON l.kode_layanan = x.kode_layanan
     WHERE x.kode_dokter = r.kode_dokter
     LIMIT 1;

    -- alur br-07: pemeriksaan diinput saat 'diperiksa', lalu kunjungan diselesaikan
    UPDATE kunjungan SET status_kunjungan = 'selesai' WHERE id = v_kunj;
  END LOOP;

  -- perbaiki referensi obat_id pada resep agar sesuai id sebenarnya (berdasarkan nama obat)
  UPDATE pemeriksaan p
     SET resep_json = (
       SELECT COALESCE(JSONB_AGG(item || JSONB_BUILD_OBJECT('obat_id', o.id)), '[]'::JSONB)
         FROM JSONB_ARRAY_ELEMENTS(p.resep_json) item
         JOIN obat o ON o.nama_obat = item->>'nama_obat'
     );

  -- (b) dua transaksi obat yang sudah selesai (stok sudah dikurangi pada data awal)
  INSERT INTO transaksi_obat (kode_transaksi, pasien_id, kunjungan_id, total_harga, status_transaksi, diproses_oleh, tanggal_transaksi)
  VALUES ('TRX-' || TO_CHAR(CURRENT_DATE - 6, 'YYYYMMDD') || '-001', p_nita, NULL, 87000, 'selesai', v_admin, CURRENT_DATE - 6 + TIME '11:00')
  RETURNING id INTO v_trx;
  INSERT INTO detail_transaksi_obat (transaksi_id, obat_id, jumlah, harga_satuan, subtotal)
  SELECT v_trx, id, 1, harga, harga FROM obat WHERE kode_obat IN ('OBT-007', 'OBT-009');

  INSERT INTO transaksi_obat (kode_transaksi, pasien_id, kunjungan_id, total_harga, status_transaksi, diproses_oleh, tanggal_transaksi)
  VALUES ('TRX-' || TO_CHAR(CURRENT_DATE - 3, 'YYYYMMDD') || '-001', p_salwa, NULL, 46000, 'selesai', v_admin, CURRENT_DATE - 3 + TIME '15:00')
  RETURNING id INTO v_trx;
  INSERT INTO detail_transaksi_obat (transaksi_id, obat_id, jumlah, harga_satuan, subtotal)
  SELECT v_trx, id, 2, harga, harga * 2 FROM obat WHERE kode_obat = 'OBT-011';

  -- (c) antrean hari ini (hanya jika klinik buka hari ini)
  IF hari_ini <> 'Minggu' THEN
    n := 0;
    FOR r IN
      SELECT j.id AS jadwal_id, j.dokter_id
        FROM jadwal_layanan j
       WHERE j.hari_praktik = hari_ini
       ORDER BY j.jam_mulai
       LIMIT 1
    LOOP
      INSERT INTO kunjungan (kode_kunjungan, pasien_id, dokter_id, jadwal_id, tanggal_kunjungan, nomor_antrean, keluhan, status_kunjungan, jenis_kunjungan, diproses_oleh) VALUES
        ('KNJ-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-901', p_salwa, r.dokter_id, r.jadwal_id, CURRENT_DATE, 1,
         'Gigi depan atas patah sebagian setelah terjatuh', 'diperiksa', 'booking', v_admin),
        ('KNJ-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-902', p_andi, r.dokter_id, r.jadwal_id, CURRENT_DATE, 2,
         'Gusi berdarah saat menyikat gigi', 'menunggu', 'walk-in', v_admin),
        ('KNJ-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-903', p_nita, r.dokter_id, r.jadwal_id, CURRENT_DATE, 3,
         'Ingin konsultasi pembersihan karang gigi', 'terjadwal', 'booking', v_admin);
    END LOOP;
  END IF;

  -- (d) satu booking pending untuk minggu depan (menunggu verifikasi resepsionis)
  SELECT j.id, j.dokter_id, j.hari_praktik INTO r
    FROM jadwal_layanan j JOIN dokter d ON d.id = j.dokter_id
   WHERE d.kode_dokter = 'DOK-DS-04'
   ORDER BY j.id LIMIT 1;
  v_tgl := CURRENT_DATE + ((ARRAY_POSITION(nama_hari, r.hari_praktik) - EXTRACT(ISODOW FROM CURRENT_DATE)::INT + 7) % 7) + 7;
  INSERT INTO kunjungan (kode_kunjungan, pasien_id, dokter_id, jadwal_id, tanggal_kunjungan, keluhan, status_kunjungan)
  VALUES ('KNJ-' || TO_CHAR(v_tgl, 'YYYYMMDD') || '-001', p_nita, r.dokter_id, r.id, v_tgl,
          'Konsultasi veneer untuk gigi depan yang renggang', 'pending');
END $$;
