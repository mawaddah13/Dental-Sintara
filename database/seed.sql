-- dental sintara: data awal (seed)
-- semua akun demo memakai password sintara123 (hash bcrypt, cost 10)
-- jalankan setelah schema.sql, pada database yang masih kosong
-- semua perintah dibungkus begin ... commit: kalau ada error, jalankan rollback; lalu ulangi

BEGIN;

-- akun pengguna
INSERT INTO users (nama_lengkap, email, password_hash, role) VALUES
  ('Admin Dental Sintara', 'admin@dentalsintara.id', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'admin'),
  ('Talista Aminarti', 'resepsionis@dentalsintara.id', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'resepsionis'),
  ('drg. Hanni Pham', 'drg.hanni@dentalsintara.id', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'dokter'),
  ('drg. Rasyida Ummul, Sp.KG', 'drg.rasyida@dentalsintara.id', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'dokter'),
  ('drg. Teguh Paniro, Sp.Ort', 'drg.teguh@dentalsintara.id', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'dokter'),
  ('drg. Aura Resky', 'drg.aura@dentalsintara.id', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'dokter'),
  ('drg. Aliyah Husna, Sp.BM', 'drg.aliyah@dentalsintara.id', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'dokter'),
  ('drg. Elise Zakaria', 'drg.elise@dentalsintara.id', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'dokter'),
  ('Salwa Lahamuddin', 'salwalahamuddin@gmail.com', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'pasien'),
  ('Nita Anindya', 'nitaanindya@gmail.com', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'pasien'),
  ('Nur Aisyah AT', 'nuraisyahat@gmail.com', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'pasien'),
  ('Gemini Aryasatya', 'geminiaryasatya@gmail.com', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'pasien'),
  ('Asa Wong', 'asawong@gmail.com', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'pasien'),
  ('Ayu Carmenita', 'ayucarmenita@gmail.com', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'pasien');

-- profil dokter
INSERT INTO dokter (fk_user_id, kode_dokter, nama_dokter, spesialisasi, no_telepon)
SELECT u.id, d.kode, u.nama_lengkap, d.spesialisasi, d.telp
FROM (VALUES
  ('drg.hanni@dentalsintara.id', 'DOK-DS-01', 'Gigi Umum', '081234560001'),
  ('drg.rasyida@dentalsintara.id', 'DOK-DS-02', 'Konservasi Gigi', '081234560002'),
  ('drg.teguh@dentalsintara.id', 'DOK-DS-03', 'Ortodonti', '081234560003'),
  ('drg.aura@dentalsintara.id', 'DOK-DS-04', 'Estetika Gigi', '081234560004'),
  ('drg.aliyah@dentalsintara.id', 'DOK-DS-05', 'Bedah Mulut', '081234560005'),
  ('drg.elise@dentalsintara.id', 'DOK-DS-06', 'Gigi Umum', '081234560006')
) AS d(email, kode, spesialisasi, telp)
JOIN users u ON u.email = d.email;

-- pasien (6 pasien terdaftar + 2 pasien walk-in tanpa akun)
INSERT INTO pasien (fk_user_id, nik, nama_pasien, tgl_lahir, jenis_kelamin, no_telepon, alamat, riwayat_alergi) VALUES
  ((SELECT id FROM users WHERE email = 'salwalahamuddin@gmail.com'), '7371015203950001', 'Salwa Lahamuddin', '1995-03-12', 'P', '085211110001', 'Jl. Pettarani No. 21, Makassar', 'Amoxicillin (ruam kulit)'),
  ((SELECT id FROM users WHERE email = 'nitaanindya@gmail.com'), '7371014507990002', 'Nita Anindya', '1999-07-05', 'P', '085211110002', 'Jl. Hertasning Blok C2, Makassar', 'Tidak ada'),
  (NULL, '7371012208880003', 'Andi Saputra', '1988-08-22', 'L', '085211110003', 'Jl. Veteran Selatan No. 9, Makassar', 'Tidak ada'),
  ((SELECT id FROM users WHERE email = 'nuraisyahat@gmail.com'), '7371010411900004', 'Nur Aisyah AT', '1990-11-04', 'P', '085211110004', 'Jl. Perintis Kemerdekaan Km. 10, Makassar', 'Ibuprofen (sesak napas)'),
  ((SELECT id FROM users WHERE email = 'geminiaryasatya@gmail.com'), '7371016702870005', 'Gemini Aryasatya', '1987-02-27', 'L', '085211110005', 'Jl. Boulevard No. 45, Makassar', 'Tidak ada'),
  ((SELECT id FROM users WHERE email = 'asawong@gmail.com'), '7371011509010006', 'Asa Wong', '2001-09-15', 'P', '085211110006', 'Jl. Sultan Alauddin No. 120, Makassar', 'Tidak ada'),
  ((SELECT id FROM users WHERE email = 'ayucarmenita@gmail.com'), '7371016306960007', 'Ayu Carmenita', '1996-06-23', 'P', '085211110007', 'Jl. AP Pettarani No. 88, Makassar', 'Metronidazole (mual berat)'),
  (NULL, '7371010101850008', 'Pramoedya Resahara', '1985-01-01', 'P', '085211110008', 'Jl. Urip Sumoharjo No. 17, Makassar', 'Tidak ada');

-- katalog layanan gigi
INSERT INTO layanan_gigi (kode_layanan, nama_layanan, kategori_poli, deskripsi, estimasi_biaya) VALUES
  ('LYN-01', 'Konsultasi & Pemeriksaan Gigi', 'Gigi Umum', 'Pemeriksaan menyeluruh kondisi gigi dan gusi beserta rencana perawatan.', 100000),
  ('LYN-02', 'Scaling Karang Gigi', 'Gigi Umum', 'Pembersihan karang gigi dengan ultrasonic scaler dan polishing.', 250000),
  ('LYN-03', 'Pencabutan Gigi', 'Gigi Umum', 'Pencabutan gigi permanen maupun gigi susu dengan anestesi lokal.', 300000),
  ('LYN-04', 'Penambalan Gigi Komposit', 'Konservasi Gigi', 'Penambalan gigi berlubang dengan resin komposit sewarna gigi.', 350000),
  ('LYN-05', 'Perawatan Saluran Akar', 'Konservasi Gigi', 'Perawatan saluran akar (endodontik) untuk menyelamatkan gigi.', 1500000),
  ('LYN-06', 'Pemasangan Kawat Gigi', 'Ortodonti', 'Pemasangan behel cekat untuk merapikan susunan gigi.', 7500000),
  ('LYN-07', 'Kontrol Ortodonti', 'Ortodonti', 'Kontrol berkala dan penggantian karet behel.', 300000),
  ('LYN-08', 'Veneer Gigi', 'Estetika Gigi', 'Lapisan tipis komposit/porselen untuk memperbaiki bentuk dan warna gigi.', 2500000),
  ('LYN-09', 'In-Office Bleaching', 'Estetika Gigi', 'Pemutihan gigi di klinik dengan bahan pemutih profesional.', 3000000),
  ('LYN-10', 'Odontektomi Gigi Bungsu', 'Bedah Mulut', 'Bedah pengangkatan gigi bungsu impaksi secara rawat jalan.', 2500000),
  ('LYN-11', 'Bedah Mulut Minor', 'Bedah Mulut', 'Tindakan bedah minor rawat jalan seperti eksisi dan alveolektomi.', 1200000);

-- jadwal praktik: satu baris = satu sesi, kuota tetap 2 pasien per sesi
-- senin-jumat: 08-10, 10-12, 12-14, 14-16, 16-18, 18-19 | sabtu: 09-11, 11-13, 13-15, 15-17
INSERT INTO jadwal_layanan (fk_dokter_id, hari_praktik, jam_mulai, jam_selesai, kuota_harian)
SELECT d.id, j.hari, j.mulai::TIME, j.selesai::TIME, 2
FROM (VALUES
  ('DOK-DS-01', 'Senin', '08:00', '10:00'),
  ('DOK-DS-01', 'Senin', '10:00', '12:00'),
  ('DOK-DS-01', 'Rabu', '08:00', '10:00'),
  ('DOK-DS-01', 'Jumat', '08:00', '10:00'),
  ('DOK-DS-01', 'Sabtu', '09:00', '11:00'),
  ('DOK-DS-02', 'Selasa', '14:00', '16:00'),
  ('DOK-DS-02', 'Kamis', '14:00', '16:00'),
  ('DOK-DS-02', 'Jumat', '14:00', '16:00'),
  ('DOK-DS-03', 'Senin', '16:00', '18:00'),
  ('DOK-DS-03', 'Kamis', '16:00', '18:00'),
  ('DOK-DS-03', 'Sabtu', '13:00', '15:00'),
  ('DOK-DS-04', 'Selasa', '10:00', '12:00'),
  ('DOK-DS-04', 'Jumat', '16:00', '18:00'),
  ('DOK-DS-05', 'Rabu', '14:00', '16:00'),
  ('DOK-DS-05', 'Sabtu', '11:00', '13:00'),
  ('DOK-DS-06', 'Selasa', '08:00', '10:00'),
  ('DOK-DS-06', 'Kamis', '08:00', '10:00'),
  ('DOK-DS-06', 'Kamis', '18:00', '19:00'),
  ('DOK-DS-06', 'Sabtu', '15:00', '17:00')
) AS j(kode, hari, mulai, selesai)
JOIN dokter d ON d.kode_dokter = j.kode;

-- master obat & produk perawatan gigi
INSERT INTO obat (kode_obat, nama_obat, kategori_obat, satuan, harga, stok, butuh_resep) VALUES
  ('OBT-001', 'Paracetamol 500 mg', 'Analgesik', 'Strip (10 tablet)', 12000, 80, FALSE),
  ('OBT-002', 'Ibuprofen 400 mg', 'Analgesik', 'Strip (10 tablet)', 18000, 60, FALSE),
  ('OBT-003', 'Asam Mefenamat 500 mg', 'Analgesik', 'Strip (10 tablet)', 15000, 45, TRUE),
  ('OBT-004', 'Amoxicillin 500 mg', 'Antibiotik', 'Strip (10 kapsul)', 25000, 40, TRUE),
  ('OBT-005', 'Clindamycin 300 mg', 'Antibiotik', 'Strip (10 kapsul)', 65000, 8, TRUE),
  ('OBT-006', 'Metronidazole 500 mg', 'Antibiotik', 'Strip (10 tablet)', 22000, 30, TRUE),
  ('OBT-007', 'Chlorhexidine 0,2% Obat Kumur', 'Antiseptik Mulut', 'Botol 150 ml', 45000, 35, FALSE),
  ('OBT-008', 'Povidone Iodine Kumur 1%', 'Antiseptik Mulut', 'Botol 100 ml', 38000, 0, FALSE),
  ('OBT-009', 'Pasta Gigi Sensitif', 'Perawatan Gigi', 'Tube 100 g', 42000, 50, FALSE),
  ('OBT-010', 'Sikat Gigi Ortodonti', 'Perawatan Gigi', 'Pcs', 35000, 30, FALSE),
  ('OBT-011', 'Benang Gigi (Dental Floss)', 'Perawatan Gigi', 'Pcs (50 m)', 28000, 25, FALSE),
  ('OBT-012', 'Gel Fluoride Topikal', 'Perawatan Gigi', 'Tube 56 g', 65000, 6, FALSE);

-- catatan tanggal:
-- date_part('isodow', current_date) = nomor hari ini (senin 1, selasa 2, ... minggu 7)
-- current_date - (nomor hari ini - 1) = hari senin pada minggu ini
-- contoh: hari ini jumat (5), maka senin = hari ini - 4 hari
-- minggu -2 = dua minggu lalu, -1 = minggu lalu, 1 = minggu depan
-- jadi tanggal kunjungan = senin minggu ini + (minggu x 7) + urutan hari (senin 0, selasa 1, dst)
-- dengan cara ini data selalu terlihat baru kapan pun seed dijalankan
--
-- catatan antrean:
-- nomor_antrean tidak perlu diisi, trigger database mengisinya otomatis (1 atau 2 per sesi)
-- kolom jam pada data di bawah = jam mulai sesi, dipakai untuk mencari baris jadwal yang tepat

-- riwayat kunjungan 2 minggu terakhir (status awal 'diperiksa' supaya hasil pemeriksaan boleh diisi)
INSERT INTO kunjungan (kode_kunjungan, fk_pasien_id, fk_dokter_id, fk_jadwal_id, tanggal_kunjungan, keluhan, status_kunjungan, jenis_kunjungan, fk_diproses_oleh)
SELECT 'KNJ-' || TO_CHAR((CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) + (v.minggu * 7) + h.urutan, 'YYYYMMDD') || '-' || v.no,
  p.id, d.id, j.id, (CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) + (v.minggu * 7) + h.urutan, v.keluhan, 'diperiksa', v.jenis, u.id
FROM (VALUES
  ('001', '7371014507990002', 'DOK-DS-01', 'Senin', '08:00', -2, 'Gusi berdarah setiap kali menyikat gigi', 'booking'),
  ('002', '7371012208880003', 'DOK-DS-01', 'Senin', '10:00', -2, 'Ada karang gigi tebal di gigi bawah depan', 'booking'),
  ('003', '7371010411900004', 'DOK-DS-01', 'Rabu', '08:00', -2, 'Bau mulut tidak hilang walau sudah sikat gigi', 'booking'),
  ('004', '7371016702870005', 'DOK-DS-01', 'Jumat', '08:00', -2, 'Gigi terasa kasar dan ada noda kuning', 'walk-in'),
  ('005', '7371011509010006', 'DOK-DS-01', 'Sabtu', '09:00', -2, 'Gusi bengkak dan kemerahan sejak seminggu', 'booking'),
  ('006', '7371010101850008', 'DOK-DS-02', 'Selasa', '14:00', -2, 'Gigi geraham kiri bawah berlubang dan berdenyut malam hari', 'booking'),
  ('007', '7371015203950001', 'DOK-DS-02', 'Kamis', '14:00', -2, 'Nyeri tajam saat mengunyah makanan manis', 'booking'),
  ('008', '7371014507990002', 'DOK-DS-02', 'Jumat', '14:00', -2, 'Sakit gigi menjalar sampai ke telinga', 'walk-in'),
  ('009', '7371012208880003', 'DOK-DS-03', 'Senin', '16:00', -2, 'Kontrol rutin behel bulanan', 'booking'),
  ('010', '7371010411900004', 'DOK-DS-03', 'Kamis', '16:00', -2, 'Karet behel putus dan kawat terasa longgar', 'booking'),
  ('011', '7371016702870005', 'DOK-DS-03', 'Sabtu', '13:00', -2, 'Bracket gigi depan lepas satu', 'booking'),
  ('012', '7371011509010006', 'DOK-DS-04', 'Selasa', '10:00', -2, 'Gigi depan kusam karena kebiasaan minum kopi', 'walk-in'),
  ('013', '7371010101850008', 'DOK-DS-04', 'Jumat', '16:00', -2, 'Ingin gigi lebih putih untuk acara pernikahan', 'booking'),
  ('014', '7371015203950001', 'DOK-DS-05', 'Rabu', '14:00', -2, 'Gigi bungsu kanan bawah tumbuh miring dan nyeri', 'booking'),
  ('015', '7371014507990002', 'DOK-DS-05', 'Sabtu', '11:00', -2, 'Gusi belakang bengkak dan sulit membuka mulut', 'booking'),
  ('016', '7371012208880003', 'DOK-DS-06', 'Selasa', '08:00', -2, 'Gigi geraham atas goyang dan sakit saat menggigit', 'walk-in'),
  ('017', '7371010411900004', 'DOK-DS-06', 'Kamis', '08:00', -2, 'Sisa akar gigi terasa tajam di lidah', 'booking'),
  ('018', '7371016702870005', 'DOK-DS-06', 'Kamis', '18:00', -2, 'Gigi berlubang parah dan ingin dicabut saja', 'booking'),
  ('019', '7371011509010006', 'DOK-DS-06', 'Sabtu', '15:00', -2, 'Gigi geraham bawah hancur dan gusi di sekitarnya bengkak', 'booking'),
  ('020', '7371010101850008', 'DOK-DS-01', 'Senin', '08:00', -1, 'Ingin pembersihan karang gigi rutin', 'walk-in'),
  ('021', '7371015203950001', 'DOK-DS-01', 'Senin', '08:00', -1, 'Gigi bawah depan terasa ngilu saat minum dingin', 'booking'),
  ('022', '7371014507990002', 'DOK-DS-01', 'Senin', '10:00', -1, 'Gusi mudah berdarah saat makan buah', 'booking'),
  ('023', '7371012208880003', 'DOK-DS-01', 'Rabu', '08:00', -1, 'Ingin cek kesehatan gigi menyeluruh', 'booking'),
  ('024', '7371010411900004', 'DOK-DS-01', 'Jumat', '08:00', -1, 'Gusi terasa gatal dan sedikit bengkak', 'walk-in'),
  ('025', '7371016702870005', 'DOK-DS-01', 'Jumat', '08:00', -1, 'Sela gigi sering terselip makanan', 'booking'),
  ('026', '7371011509010006', 'DOK-DS-01', 'Sabtu', '09:00', -1, 'Napas terasa kurang segar di pagi hari', 'booking'),
  ('027', '7371010101850008', 'DOK-DS-02', 'Selasa', '14:00', -1, 'Tambalan lama pecah dan gigi terasa nyeri', 'booking'),
  ('028', '7371015203950001', 'DOK-DS-02', 'Kamis', '14:00', -1, 'Gigi berlubang besar, makanan sering tersangkut', 'walk-in'),
  ('029', '7371014507990002', 'DOK-DS-02', 'Kamis', '14:00', -1, 'Gigi berdenyut setelah minum panas', 'booking'),
  ('030', '7371012208880003', 'DOK-DS-02', 'Jumat', '14:00', -1, 'Ngilu lama setelah makan es krim', 'booking'),
  ('031', '7371010411900004', 'DOK-DS-03', 'Senin', '16:00', -1, 'Kawat behel menusuk pipi bagian dalam', 'booking'),
  ('032', '7371016702870005', 'DOK-DS-03', 'Kamis', '16:00', -1, 'Ingin cek perkembangan kerapian gigi', 'walk-in'),
  ('033', '7371011509010006', 'DOK-DS-03', 'Kamis', '16:00', -1, 'Gigi terasa pegal setelah aktivasi kawat', 'booking'),
  ('034', '7371010101850008', 'DOK-DS-03', 'Sabtu', '13:00', -1, 'Konsultasi retainer setelah lepas behel', 'booking'),
  ('035', '7371015203950001', 'DOK-DS-04', 'Selasa', '10:00', -1, 'Noda kecokelatan di gigi depan atas', 'booking'),
  ('036', '7371014507990002', 'DOK-DS-04', 'Jumat', '16:00', -1, 'Warna gigi tidak rata dan tampak kekuningan', 'walk-in'),
  ('037', '7371012208880003', 'DOK-DS-04', 'Jumat', '16:00', -1, 'Ujung gigi depan sedikit gompal', 'booking'),
  ('038', '7371010411900004', 'DOK-DS-05', 'Rabu', '14:00', -1, 'Pipi kiri bengkak karena gigi bungsu', 'booking'),
  ('039', '7371016702870005', 'DOK-DS-05', 'Sabtu', '11:00', -1, 'Nyeri rahang belakang saat mengunyah', 'booking'),
  ('040', '7371011509010006', 'DOK-DS-06', 'Selasa', '08:00', -1, 'Sakit saat menggigit di sisi kanan', 'walk-in'),
  ('041', '7371010101850008', 'DOK-DS-06', 'Selasa', '08:00', -1, 'Sisa akar gigi lama sering membuat gusi meradang', 'booking'),
  ('042', '7371015203950001', 'DOK-DS-06', 'Kamis', '08:00', -1, 'Gigi depan bawah goyang setelah terbentur', 'booking'),
  ('043', '7371014507990002', 'DOK-DS-06', 'Kamis', '18:00', -1, 'Ingin cek gigi sebelum perjalanan dinas', 'booking'),
  ('044', '7371012208880003', 'DOK-DS-06', 'Sabtu', '15:00', -1, 'Gigi sensitif setelah memakai pasta gigi baru', 'walk-in'),
  ('045', '7371010411900004', 'DOK-DS-06', 'Sabtu', '15:00', -1, 'Gusi di sekitar gigi palsu terasa perih', 'booking')
) AS v(no, nik, kode_dokter, hari, jam, minggu, keluhan, jenis)
JOIN (VALUES ('Senin', 0), ('Selasa', 1), ('Rabu', 2), ('Kamis', 3), ('Jumat', 4), ('Sabtu', 5)) AS h(hari, urutan) ON h.hari = v.hari
JOIN pasien p ON p.nik = v.nik
JOIN dokter d ON d.kode_dokter = v.kode_dokter
JOIN jadwal_layanan j ON j.fk_dokter_id = d.id AND j.hari_praktik = v.hari AND j.jam_mulai = v.jam::TIME
JOIN users u ON u.email = 'resepsionis@dentalsintara.id';

-- hasil pemeriksaan untuk semua riwayat di atas (satu jenis pemeriksaan per dokter)
-- fk_obat_id mengikuti urutan insert obat di atas (1 = paracetamol, 7 = chlorhexidine, dst)
INSERT INTO pemeriksaan (fk_kunjungan_id, fk_layanan_id, diagnosa, tindakan_detail, catatan_dokter, resep_json, waktu_periksa)
SELECT k.id, l.id, v.diagnosa, v.tindakan, v.catatan, v.resep::JSONB, k.tanggal_kunjungan + k.jam_mulai + INTERVAL '30 minutes'
FROM kunjungan k
JOIN dokter d ON d.id = k.fk_dokter_id
JOIN (VALUES
  ('DOK-DS-01', 'LYN-02', 'Kalkulus supragingiva dan gingivitis ringan', 'Scaling seluruh rahang dan polishing', 'Kontrol 6 bulan lagi', '[{"fk_obat_id": 7, "nama_obat": "Chlorhexidine 0,2% Obat Kumur", "jumlah": 1, "dosis": "Kumur 2x sehari selama 7 hari"}]'),
  ('DOK-DS-02', 'LYN-05', 'Pulpitis ireversibel gigi 36', 'Perawatan saluran akar kunjungan pertama', 'Kunjungan lanjutan 1 minggu', '[{"fk_obat_id": 1, "nama_obat": "Paracetamol 500 mg", "jumlah": 1, "dosis": "3x1 sesudah makan bila nyeri"}]'),
  ('DOK-DS-03', 'LYN-07', 'Maloklusi kelas I, perawatan ortodonti berjalan', 'Penggantian karet dan aktivasi kawat', 'Jaga kebersihan bracket', '[{"fk_obat_id": 10, "nama_obat": "Sikat Gigi Ortodonti", "jumlah": 1, "dosis": "Sikat gigi 2x sehari"}]'),
  ('DOK-DS-04', 'LYN-09', 'Diskolorasi ekstrinsik gigi anterior', 'In-office bleaching 3 siklus', 'Hindari kopi dan teh 48 jam', '[{"fk_obat_id": 9, "nama_obat": "Pasta Gigi Sensitif", "jumlah": 1, "dosis": "Sikat gigi 2x sehari"}]'),
  ('DOK-DS-05', 'LYN-10', 'Impaksi gigi 48 mesioangular', 'Odontektomi gigi 48 dengan anestesi lokal', 'Kontrol dan lepas jahitan 7 hari', '[{"fk_obat_id": 3, "nama_obat": "Asam Mefenamat 500 mg", "jumlah": 1, "dosis": "3x1 sesudah makan bila nyeri"}, {"fk_obat_id": 5, "nama_obat": "Clindamycin 300 mg", "jumlah": 1, "dosis": "3x1 sampai habis"}]'),
  ('DOK-DS-06', 'LYN-03', 'Gangren radiks gigi 46', 'Pencabutan sisa akar gigi 46 dengan anestesi lokal', 'Gigit tampon 30 menit, jangan berkumur keras 24 jam', '[{"fk_obat_id": 1, "nama_obat": "Paracetamol 500 mg", "jumlah": 1, "dosis": "3x1 bila nyeri"}]')
) AS v(kode_dokter, kode_layanan, diagnosa, tindakan, catatan, resep) ON v.kode_dokter = d.kode_dokter
JOIN layanan_gigi l ON l.kode_layanan = v.kode_layanan
WHERE k.status_kunjungan = 'diperiksa' AND k.tanggal_kunjungan < CURRENT_DATE;

-- setelah pemeriksaan tersimpan, riwayat ditandai selesai (alur br-07)
UPDATE kunjungan SET status_kunjungan = 'selesai'
WHERE status_kunjungan = 'diperiksa' AND tanggal_kunjungan < CURRENT_DATE;

-- antrean hari ini, sesi pertama yang buka hari ini (2 pasien = kuota penuh)
-- kalau hari ini minggu (klinik tutup), tidak ada data yang masuk
INSERT INTO kunjungan (kode_kunjungan, fk_pasien_id, fk_dokter_id, fk_jadwal_id, tanggal_kunjungan, keluhan, status_kunjungan, jenis_kunjungan, fk_diproses_oleh)
SELECT 'KNJ-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-' || v.no,
  p.id, j.fk_dokter_id, j.id, CURRENT_DATE, v.keluhan, v.status, v.jenis, u.id
FROM (VALUES
  ('901', '7371015203950001', 'Gigi depan atas patah sebagian setelah terjatuh', 'diperiksa', 'booking'),
  ('902', '7371012208880003', 'Gusi berdarah saat menyikat gigi', 'menunggu', 'walk-in')
) AS v(no, nik, keluhan, status, jenis)
JOIN pasien p ON p.nik = v.nik
JOIN users u ON u.email = 'resepsionis@dentalsintara.id'
CROSS JOIN (
  SELECT * FROM jadwal_layanan
  WHERE hari_praktik = (ARRAY['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'])[DATE_PART('isodow', CURRENT_DATE)::INT]
  ORDER BY jam_mulai, id
  LIMIT 1
) AS j;

-- antrean hari ini, sesi kedua yang buka hari ini (offset 1 = lewati sesi pertama)
INSERT INTO kunjungan (kode_kunjungan, fk_pasien_id, fk_dokter_id, fk_jadwal_id, tanggal_kunjungan, keluhan, status_kunjungan, jenis_kunjungan, fk_diproses_oleh)
SELECT 'KNJ-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-' || v.no,
  p.id, j.fk_dokter_id, j.id, CURRENT_DATE, v.keluhan, v.status, v.jenis, u.id
FROM (VALUES
  ('911', '7371016702870005', 'Tambalan lama lepas dan gigi terasa ngilu', 'menunggu', 'booking'),
  ('912', '7371011509010006', 'Ingin cek gigi sebelum pasang behel', 'terjadwal', 'booking')
) AS v(no, nik, keluhan, status, jenis)
JOIN pasien p ON p.nik = v.nik
JOIN users u ON u.email = 'resepsionis@dentalsintara.id'
CROSS JOIN (
  SELECT * FROM jadwal_layanan
  WHERE hari_praktik = (ARRAY['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'])[DATE_PART('isodow', CURRENT_DATE)::INT]
  ORDER BY jam_mulai, id
  LIMIT 1 OFFSET 1
) AS j;

-- booking minggu depan yang sudah disetujui (nomor antrean terisi otomatis)
-- sesi teguh senin 16.00 berisi 2 pasien, jadi tampil "kuota penuh" saat booking
INSERT INTO kunjungan (kode_kunjungan, fk_pasien_id, fk_dokter_id, fk_jadwal_id, tanggal_kunjungan, keluhan, status_kunjungan, fk_diproses_oleh)
SELECT 'KNJ-' || TO_CHAR((CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) + (v.minggu * 7) + h.urutan, 'YYYYMMDD') || '-' || v.no,
  p.id, d.id, j.id, (CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) + (v.minggu * 7) + h.urutan, v.keluhan, 'terjadwal', u.id
FROM (VALUES
  ('801', '7371016702870005', 'DOK-DS-03', 'Senin', '16:00', 1, 'Konsultasi pemasangan kawat gigi'),
  ('802', '7371015203950001', 'DOK-DS-03', 'Senin', '16:00', 1, 'Gigi depan bawah bertumpuk'),
  ('803', '7371010411900004', 'DOK-DS-02', 'Selasa', '14:00', 1, 'Gigi berlubang di geraham kanan atas'),
  ('804', '7371016306960007', 'DOK-DS-06', 'Selasa', '08:00', 1, 'Scaling dan pembersihan noda gigi'),
  ('805', '7371011509010006', 'DOK-DS-05', 'Rabu', '14:00', 1, 'Rencana cabut gigi bungsu atas')
) AS v(no, nik, kode_dokter, hari, jam, minggu, keluhan)
JOIN (VALUES ('Senin', 0), ('Selasa', 1), ('Rabu', 2), ('Kamis', 3), ('Jumat', 4), ('Sabtu', 5)) AS h(hari, urutan) ON h.hari = v.hari
JOIN pasien p ON p.nik = v.nik
JOIN dokter d ON d.kode_dokter = v.kode_dokter
JOIN jadwal_layanan j ON j.fk_dokter_id = d.id AND j.hari_praktik = v.hari AND j.jam_mulai = v.jam::TIME
JOIN users u ON u.email = 'resepsionis@dentalsintara.id';

-- booking minggu depan yang masih pending (menunggu verifikasi resepsionis, belum ada nomor antrean)
INSERT INTO kunjungan (kode_kunjungan, fk_pasien_id, fk_dokter_id, fk_jadwal_id, tanggal_kunjungan, keluhan, status_kunjungan)
SELECT 'KNJ-' || TO_CHAR((CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) + (v.minggu * 7) + h.urutan, 'YYYYMMDD') || '-' || v.no,
  p.id, d.id, j.id, (CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) + (v.minggu * 7) + h.urutan, v.keluhan, 'pending'
FROM (VALUES
  ('806', '7371014507990002', 'DOK-DS-04', 'Selasa', '10:00', 1, 'Konsultasi veneer untuk gigi depan yang renggang'),
  ('807', '7371010411900004', 'DOK-DS-01', 'Senin', '08:00', 1, 'Kontrol setelah penambalan gigi'),
  ('808', '7371016306960007', 'DOK-DS-05', 'Sabtu', '11:00', 1, 'Gigi bungsu bawah terasa nyeri dan pipi bengkak'),
  ('809', '7371015203950001', 'DOK-DS-06', 'Kamis', '08:00', 1, 'Pemeriksaan rutin 6 bulanan')
) AS v(no, nik, kode_dokter, hari, jam, minggu, keluhan)
JOIN (VALUES ('Senin', 0), ('Selasa', 1), ('Rabu', 2), ('Kamis', 3), ('Jumat', 4), ('Sabtu', 5)) AS h(hari, urutan) ON h.hari = v.hari
JOIN pasien p ON p.nik = v.nik
JOIN dokter d ON d.kode_dokter = v.kode_dokter
JOIN jadwal_layanan j ON j.fk_dokter_id = d.id AND j.hari_praktik = v.hari AND j.jam_mulai = v.jam::TIME;

-- satu booking minggu depan yang dibatalkan (alasan wajib diisi, tidak memakai kuota)
INSERT INTO kunjungan (kode_kunjungan, fk_pasien_id, fk_dokter_id, fk_jadwal_id, tanggal_kunjungan, keluhan, status_kunjungan, alasan_batal, fk_diproses_oleh)
SELECT 'KNJ-' || TO_CHAR((CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) + 7 + 2, 'YYYYMMDD') || '-810',
  p.id, d.id, j.id, (CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) + 7 + 2,
  'Gigi sensitif saat minum dingin', 'batal', 'Pasien ada urusan keluarga di luar kota', u.id
FROM pasien p, dokter d, jadwal_layanan j, users u
WHERE p.nik = '7371011509010006'
  AND d.kode_dokter = 'DOK-DS-01'
  AND j.fk_dokter_id = d.id AND j.hari_praktik = 'Rabu' AND j.jam_mulai = '08:00'
  AND u.email = 'resepsionis@dentalsintara.id';

-- transaksi obat
-- yang 'selesai' sudah mengurangi stok pada data obat di atas, yang lain belum
INSERT INTO transaksi_obat (kode_transaksi, fk_pasien_id, total_harga, status_transaksi, fk_diproses_oleh, tanggal_transaksi)
SELECT 'TRX-' || TO_CHAR(CURRENT_DATE - v.mundur, 'YYYYMMDD') || '-001',
  p.id, v.total, v.status, u.id, CURRENT_DATE - v.mundur + v.jam::TIME
FROM (VALUES
  ('7371014507990002', 6, '11:00', 87000, 'selesai'),
  ('7371015203950001', 3, '15:00', 56000, 'selesai'),
  ('7371016702870005', 1, '16:30', 45000, 'siap_diambil')
) AS v(nik, mundur, jam, total, status)
JOIN pasien p ON p.nik = v.nik
JOIN users u ON u.email = 'resepsionis@dentalsintara.id';

-- pesanan obat hari ini yang belum dikonfirmasi resepsionis (belum ada yang memproses)
INSERT INTO transaksi_obat (kode_transaksi, fk_pasien_id, total_harga, status_transaksi, tanggal_transaksi)
SELECT 'TRX-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-001', p.id, 59000, 'menunggu_konfirmasi', CURRENT_DATE + TIME '08:15'
FROM pasien p
WHERE p.nik = '7371010411900004';

-- isi tiap transaksi (subtotal = jumlah x harga)
INSERT INTO detail_transaksi_obat (fk_transaksi_id, fk_obat_id, jumlah, harga_satuan, subtotal)
SELECT t.id, o.id, v.jumlah, o.harga, o.harga * v.jumlah
FROM (VALUES
  ('7371014507990002', 'OBT-007', 1),
  ('7371014507990002', 'OBT-009', 1),
  ('7371015203950001', 'OBT-011', 2),
  ('7371016702870005', 'OBT-007', 1),
  ('7371010411900004', 'OBT-001', 2),
  ('7371010411900004', 'OBT-010', 1)
) AS v(nik, kode_obat, jumlah)
JOIN pasien p ON p.nik = v.nik
JOIN transaksi_obat t ON t.fk_pasien_id = p.id
JOIN obat o ON o.kode_obat = v.kode_obat;

COMMIT;