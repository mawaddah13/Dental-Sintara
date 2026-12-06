-- data awal dental sintara, jalankan setelah schema.sql
-- password semua akun: sintara123. kalau ada error, jalankan rollback; lalu ulangi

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
  ('drg. Serena Grayon', 'drg.serena@dentalsintara.id', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'dokter'),
  ('drg. Rasya Mawar', 'drg.rasya@dentalsintara.id', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'dokter'),
  ('drg. Joenathan, Sp.KG', 'drg.joenathan@dentalsintara.id', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'dokter'),
  ('drg. Ludwig Elysium, Sp.Ort', 'drg.ludwig@dentalsintara.id', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'dokter'),
  ('drg. Daia Grayon, Sp.KGA', 'drg.daia@dentalsintara.id', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'dokter'),
  ('Salwa Lahamuddin', 'salwalahamuddin@gmail.com', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'pasien'),
  ('Nita Anindya', 'nitaanindya@gmail.com', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'pasien'),
  ('Nur Aisyah AT', 'nuraisyahat@gmail.com', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'pasien'),
  ('Gemini Aryasatya', 'geminiaryasatya@gmail.com', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'pasien'),
  ('Asa Wong', 'asawong@gmail.com', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'pasien'),
  ('Ayu Carmenita', 'ayucarmenita@gmail.com', '$2a$10$1jC8g57E6xPZO6wAVBvQJ.YxuwYjp9GqeEIjOQyzlLI/9JINGiN8C', 'pasien');

-- master poli (urutan = urutan kartu di landing page)
INSERT INTO poli (nama_poli, deskripsi, ikon) VALUES
  ('Estetika Gigi', 'Veneer dan in-office bleaching untuk memperbaiki warna serta bentuk gigi depan.', 'sun'),
  ('Bedah Mulut', 'Odontektomi gigi bungsu impaksi dan bedah minor, cukup rawat jalan.', 'scissors'),
  ('Gigi Umum', 'Pemeriksaan rutin, scaling, dan pencabutan.', 'tooth'),
  ('Konservasi Gigi', 'Tambalan dan perawatan saluran akar untuk menyelamatkan gigi.', 'teeth'),
  ('Ortodonti', 'Pemasangan behel dan kontrol berkala.', 'teethOpen'),
  ('Kedokteran Gigi Anak', 'Perawatan gigi susu, fluor, dan sealant dengan pendekatan ramah anak.', 'child');

-- profil dokter. foto = path hasil unggah asli lewat form admin, filenya ada di public/uploads/dokter
INSERT INTO dokter (fk_user_id, kode_dokter, nama_dokter, fk_poli_id, no_telepon, foto)
SELECT u.id, d.kode, u.nama_lengkap, p.id, d.telp, d.foto
FROM (VALUES
  ('drg.hanni@dentalsintara.id', 'DOK-DS-01', 'Gigi Umum', '081234560001', '/uploads/dokter/dokter-ae24c7a5-0963-49e8-9b0c-7d746bf02299.jpg'),
  ('drg.rasyida@dentalsintara.id', 'DOK-DS-02', 'Konservasi Gigi', '081234560002', '/uploads/dokter/dokter-08d408cc-cfc3-4f91-9854-0ee9baf9eb66.jpg'),
  ('drg.teguh@dentalsintara.id', 'DOK-DS-03', 'Ortodonti', '081234560003', '/uploads/dokter/dokter-bd9023e8-4c27-4437-9417-70fa347aa5fa.jpg'),
  ('drg.aura@dentalsintara.id', 'DOK-DS-04', 'Estetika Gigi', '081234560004', '/uploads/dokter/dokter-1e4f205a-e410-407a-99d9-c407ae04feda.jpg'),
  ('drg.aliyah@dentalsintara.id', 'DOK-DS-05', 'Bedah Mulut', '081234560005', '/uploads/dokter/dokter-1c0bcaa5-f620-4d8e-a19f-c1d2e17b4bac.jpg'),
  ('drg.serena@dentalsintara.id', 'DOK-DS-06', 'Gigi Umum', '081234560006', '/uploads/dokter/dokter-b66c9b64-407d-4bbe-a073-30cbd7946d92.png'),
  ('drg.rasya@dentalsintara.id', 'DOK-DS-07', 'Gigi Umum', '081234560007', '/uploads/dokter/dokter-96b521e5-2ec7-4654-bd8e-36d922d8b886.jpg'),
  ('drg.joenathan@dentalsintara.id', 'DOK-DS-08', 'Konservasi Gigi', '081234560008', '/uploads/dokter/dokter-2ed15b3e-3685-4004-af61-690af3d83523.png'),
  ('drg.ludwig@dentalsintara.id', 'DOK-DS-09', 'Ortodonti', '081234560009', '/uploads/dokter/dokter-00ec1f55-3bb1-41fc-8fd4-92cd00c07faa.jpg'),
  ('drg.daia@dentalsintara.id', 'DOK-DS-10', 'Kedokteran Gigi Anak', '081234560010', '/uploads/dokter/dokter-99533582-dee0-44d8-ac91-f1cd40b7e574.png')
) AS d(email, kode, poli, telp, foto)
JOIN users u ON u.email = d.email
JOIN poli p ON p.nama_poli = d.poli
ORDER BY d.kode;

-- profil publik dokter. keahlian & prestasi: satu poin per baris (\n)
UPDATE dokter d
SET tahun_pengalaman = v.tahun, tentang = v.tentang, keahlian = v.keahlian, prestasi = v.prestasi
FROM (VALUES
  ('DOK-DS-01', 8,
   'Dokter gigi umum yang menangani pemeriksaan rutin, scaling, dan pencabutan untuk pasien dewasa maupun anak. Dikenal sabar dan senang menjelaskan kondisi gigi dengan bahasa sederhana.',
   E'Pemeriksaan & konsultasi gigi umum\nScaling dan pembersihan karang gigi\nPencabutan gigi dewasa dan gigi susu anak\nEdukasi kebersihan gigi keluarga',
   E'Pemateri penyuluhan kesehatan gigi anak sekolah di Makassar\nSertifikasi pelatihan penanganan pasien anak (pedodonsia dasar)'),
  ('DOK-DS-02', 12,
   'Spesialis konservasi gigi yang berfokus menyelamatkan gigi asli lewat tambalan estetik dan perawatan saluran akar.',
   E'Perawatan saluran akar (endodontik)\nTambalan komposit sewarna gigi\nRestorasi gigi patah\nPerawatan gigi sensitif',
   E'Lulusan program spesialis konservasi gigi\nPeserta pelatihan endodontik dengan rotary file\nPembicara seminar restorasi estetik tingkat daerah'),
  ('DOK-DS-03', 15,
   'Spesialis ortodonti yang menangani gigi berjejal, gigitan tidak rata, dan perawatan behel untuk remaja hingga dewasa.',
   E'Pemasangan behel cekat\nKontrol dan aktivasi kawat ortodonti\nRetainer setelah perawatan behel\nKonsultasi susunan gigi remaja',
   E'Menangani lebih dari 500 kasus perawatan ortodonti\nAnggota perhimpunan ortodontis daerah\nPelatihan teknik self-ligating bracket'),
  ('DOK-DS-04', 6,
   'Dokter gigi dengan minat pada estetika senyum: pemutihan gigi, veneer, dan perbaikan bentuk gigi depan.',
   E'In-office bleaching\nVeneer komposit dan porselen\nPerbaikan bentuk gigi depan\nDesain senyum',
   E'Sertifikasi pelatihan veneer komposit\nPeserta workshop desain senyum digital'),
  ('DOK-DS-05', 10,
   'Spesialis bedah mulut yang menangani gigi bungsu impaksi dan tindakan bedah minor secara rawat jalan.',
   E'Odontektomi gigi bungsu\nPencabutan gigi dengan penyulit\nBedah minor rongga mulut\nPenanganan infeksi dan pembengkakan gusi',
   E'Lulusan program spesialis bedah mulut dan maksilofasial\nMenangani lebih dari 800 tindakan odontektomi\nPembicara simposium bedah mulut rawat jalan'),
  ('DOK-DS-06', 4,
   'Dokter gigi umum yang melayani pemeriksaan, pencabutan sisa akar, dan perawatan gigi untuk pekerja dengan jadwal padat.',
   E'Pemeriksaan gigi menyeluruh\nPencabutan sisa akar\nPerawatan gigi berlubang ringan\nKonsultasi kesehatan gusi',
   E'Dokter gigi teladan program pengabdian masyarakat\nPeserta pelatihan anestesi lokal tanpa nyeri'),
  ('DOK-DS-07', 3,
   'Dokter gigi umum yang ramah anak, terbiasa menangani pemeriksaan pertama dan perawatan gigi susu.',
   E'Pemeriksaan gigi anak\nPerawatan gigi susu berlubang\nAplikasi fluoride\nEdukasi menyikat gigi untuk anak',
   E'Peserta pelatihan manajemen perilaku pasien anak\nRelawan program sikat gigi massal sekolah dasar'),
  ('DOK-DS-08', 9,
   'Spesialis konservasi gigi dengan fokus perawatan saluran akar ulang dan restorasi gigi belakang.',
   E'Perawatan saluran akar ulang\nInlay dan onlay\nTambalan gigi belakang\nPenanganan gigi retak',
   E'Lulusan program spesialis konservasi gigi\nPembicara kelas endodontik untuk dokter gigi umum'),
  ('DOK-DS-09', 11,
   'Spesialis ortodonti yang menangani behel remaja dan dewasa, termasuk kasus gigi gingsul dan celah antargigi.',
   E'Behel cekat metal dan keramik\nKoreksi gigi gingsul\nPenutupan celah antargigi\nRetainer lepasan',
   E'Menangani lebih dari 400 kasus ortodonti\nSertifikasi pelatihan behel keramik'),
  ('DOK-DS-10', 7,
   'Spesialis kedokteran gigi anak yang berfokus pada perawatan gigi susu, pencegahan karies dini, dan penanganan trauma gigi anak dengan pendekatan ramah anak.',
   E'Perawatan saluran akar gigi susu (pulpektomi)\nPemasangan space maintainer anak\nTopikal aplikasi fluor & fissure sealant\nPenanganan anak dengan kecemasan berlebih ke dokter gigi',
   E'Lulusan program spesialis kedokteran gigi anak\nPembicara seminar kesehatan gigi anak dan ibu hamil di Makassar')
) AS v(kode, tahun, tentang, keahlian, prestasi)
WHERE d.kode_dokter = v.kode;

-- pasien: 6 punya akun, 2 walk-in tanpa akun, 1 anak (alya) lewat akun salwa
INSERT INTO pasien (fk_user_id, nik, nama_pasien, tgl_lahir, jenis_kelamin, no_telepon, alamat, riwayat_alergi) VALUES
  ((SELECT id FROM users WHERE email = 'salwalahamuddin@gmail.com'), '7371015203950001', 'Salwa Lahamuddin', '1995-03-12', 'P', '085211110001', 'Jl. Pettarani No. 21, Makassar', 'Amoxicillin (ruam kulit)'),
  ((SELECT id FROM users WHERE email = 'nitaanindya@gmail.com'), '7371014507990002', 'Nita Anindya', '1999-07-05', 'P', '085211110002', 'Jl. Hertasning Blok C2, Makassar', 'Tidak ada'),
  (NULL, '7371012208880003', 'Choi Jiwoo', '1988-08-22', 'P', '085211110003', 'Jl. Veteran Selatan No. 9, Makassar', 'Tidak ada'),
  ((SELECT id FROM users WHERE email = 'nuraisyahat@gmail.com'), '7371010411900004', 'Nur Aisyah AT', '1990-11-04', 'P', '085211110004', 'Jl. Perintis Kemerdekaan Km. 10, Makassar', 'Ibuprofen (sesak napas)'),
  ((SELECT id FROM users WHERE email = 'geminiaryasatya@gmail.com'), '7371016702870005', 'Gemini Aryasatya', '1987-02-27', 'L', '085211110005', 'Jl. Boulevard No. 45, Makassar', 'Tidak ada'),
  ((SELECT id FROM users WHERE email = 'asawong@gmail.com'), '7371011509010006', 'Asa Wong', '2001-09-15', 'P', '085211110006', 'Jl. Sultan Alauddin No. 120, Makassar', 'Tidak ada'),
  ((SELECT id FROM users WHERE email = 'ayucarmenita@gmail.com'), '7371016306960007', 'Ayu Carmenita', '1996-06-23', 'P', '085211110007', 'Jl. AP Pettarani No. 88, Makassar', 'Metronidazole (mual berat)'),
  (NULL, '7371010101850008', 'Pramoedya Resahara', '1985-01-01', 'P', '085211110008', 'Jl. Urip Sumoharjo No. 17, Makassar', 'Tidak ada'),
  (NULL, '7371014403200009', 'Alya Lahamuddin', '2020-03-04', 'P', '085211110001', 'Jl. Pettarani No. 21, Makassar', 'Tidak ada');

-- layanan gigi umum bisa dikerjakan semua dokter, lainnya sesuai spesialisasi
INSERT INTO layanan_gigi (kode_layanan, nama_layanan, fk_poli_id, deskripsi, estimasi_biaya)
SELECT v.kode, v.nama, p.id, v.deskripsi, v.biaya
FROM (VALUES
  ('LYN-01', 'Konsultasi & Pemeriksaan Gigi', 'Gigi Umum', 'Pemeriksaan menyeluruh kondisi gigi dan gusi beserta rencana perawatan.', 100000),
  ('LYN-02', 'Scaling Karang Gigi', 'Gigi Umum', 'Pembersihan karang gigi dengan ultrasonic scaler dan polishing.', 250000),
  ('LYN-03', 'Pencabutan Gigi', 'Gigi Umum', 'Pencabutan gigi sederhana (gigi permanen maupun gigi susu) dengan anestesi lokal.', 300000),
  ('LYN-04', 'Penambalan Gigi Komposit', 'Gigi Umum', 'Penambalan gigi berlubang dengan resin komposit sewarna gigi.', 350000),
  ('LYN-05', 'Perawatan Saluran Akar', 'Konservasi Gigi', 'Perawatan saluran akar (endodontik) untuk menyelamatkan gigi.', 1500000),
  ('LYN-06', 'Pemasangan Kawat Gigi', 'Ortodonti', 'Pemasangan behel cekat untuk merapikan susunan gigi.', 7500000),
  ('LYN-07', 'Kontrol Ortodonti', 'Ortodonti', 'Kontrol berkala dan penggantian karet behel.', 300000),
  ('LYN-08', 'Veneer Gigi', 'Estetika Gigi', 'Lapisan tipis komposit/porselen untuk memperbaiki bentuk dan warna gigi.', 2500000),
  ('LYN-09', 'In-Office Bleaching', 'Estetika Gigi', 'Pemutihan gigi di klinik dengan bahan pemutih profesional.', 3000000),
  ('LYN-10', 'Odontektomi Gigi Bungsu', 'Bedah Mulut', 'Bedah pengangkatan gigi bungsu impaksi secara rawat jalan.', 2500000),
  ('LYN-11', 'Bedah Mulut Minor', 'Bedah Mulut', 'Tindakan bedah minor rawat jalan seperti eksisi dan alveolektomi.', 1200000),
  ('LYN-12', 'Inlay / Onlay', 'Konservasi Gigi', 'Restorasi gigi belakang yang rusak besar dengan inlay atau onlay buatan laboratorium.', 2000000),
  ('LYN-13', 'Tambal Gigi Sementara', 'Gigi Umum', 'Penambalan sementara untuk meredakan nyeri sebelum perawatan lanjutan.', 150000),
  ('LYN-14', 'Topikal Aplikasi Fluor (Anak)', 'Kedokteran Gigi Anak', 'Pelapisan fluor pada gigi anak untuk mencegah gigi berlubang.', 200000),
  ('LYN-15', 'Mahkota Tiruan (Dental Crown)', 'Konservasi Gigi', 'Pembuatan selubung mahkota gigi porselen/zirkonia untuk gigi yang patah luas.', 3500000),
  ('LYN-16', 'Retreatment Saluran Akar', 'Konservasi Gigi', 'Perawatan ulang saluran akar pada gigi yang pernah dirawat sebelumnya.', 2000000),
  ('LYN-17', 'Clear Aligner (Behel Transparan)', 'Ortodonti', 'Perawatan merapikan gigi menggunakan aligner bening lepasan.', 12000000),
  ('LYN-18', 'Pemasangan Retainer Gigi', 'Ortodonti', 'Pemasangan alat penahan posisi gigi setelah pelepasan kawat gigi.', 1200000),
  ('LYN-19', 'Gingivoplasty (Contouring Gusi)', 'Estetika Gigi', 'Pembentukan ulang kontur gusi untuk memperbaiki senyum (gummy smile).', 1800000),
  ('LYN-20', 'Insisi & Drainase Abses', 'Bedah Mulut', 'Tindakan bedah minor untuk mengeluarkan nanah akibat infeksi gigi akut.', 850000),
  ('LYN-21', 'Fissure Sealant Gigi Anak', 'Kedokteran Gigi Anak', 'Pelapisan pelindung pada ceruk gigi geraham anak agar terhindar dari karies.', 250000),
  ('LYN-22', 'Perawatan Saraf Gigi Susu (Pulpektomi)', 'Kedokteran Gigi Anak', 'Perawatan saluran akar khusus gigi susu agar gigi bertahan hingga waktunya tanggal.', 650000),
  ('LYN-23', 'Space Maintainer Anak', 'Kedokteran Gigi Anak', 'Alat penahan ruang gigi pada anak setelah pencabutan gigi susu dini.', 1200000)
) AS v(kode, nama, poli, deskripsi, biaya)
JOIN poli p ON p.nama_poli = v.poli
ORDER BY v.kode;

-- jadwal praktik: satu baris = satu sesi, kuota 2 pasien per sesi
-- senin-jumat 08-10, 10-12, 12-14, 14-16, 16-18, 18-19 | sabtu 09-11, 11-13, 13-15, 15-17
INSERT INTO jadwal_layanan (fk_dokter_id, hari_praktik, jam_mulai, jam_selesai, kuota_harian)
SELECT d.id, j.hari, j.mulai::TIME, j.selesai::TIME, 2
FROM (VALUES
  ('DOK-DS-01', 'Senin', '08:00', '10:00'),
  ('DOK-DS-01', 'Senin', '10:00', '12:00'),
  ('DOK-DS-01', 'Selasa', '08:00', '10:00'),
  ('DOK-DS-01', 'Selasa', '10:00', '12:00'),
  ('DOK-DS-01', 'Rabu', '08:00', '10:00'),
  ('DOK-DS-01', 'Jumat', '08:00', '10:00'),
  ('DOK-DS-01', 'Sabtu', '09:00', '11:00'),
  ('DOK-DS-01', 'Sabtu', '11:00', '13:00'),

  ('DOK-DS-02', 'Senin', '12:00', '14:00'),
  ('DOK-DS-02', 'Senin', '14:00', '16:00'),
  ('DOK-DS-02', 'Selasa', '12:00', '14:00'),
  ('DOK-DS-02', 'Selasa', '14:00', '16:00'),
  ('DOK-DS-02', 'Kamis', '12:00', '14:00'),
  ('DOK-DS-02', 'Kamis', '14:00', '16:00'),
  ('DOK-DS-02', 'Jumat', '14:00', '16:00'),

  ('DOK-DS-03', 'Senin', '16:00', '18:00'),
  ('DOK-DS-03', 'Senin', '18:00', '19:00'),
  ('DOK-DS-03', 'Rabu', '16:00', '18:00'),
  ('DOK-DS-03', 'Kamis', '16:00', '18:00'),
  ('DOK-DS-03', 'Kamis', '18:00', '19:00'),
  ('DOK-DS-03', 'Sabtu', '13:00', '15:00'),
  ('DOK-DS-03', 'Sabtu', '15:00', '17:00'),

  ('DOK-DS-04', 'Selasa', '08:00', '10:00'),
  ('DOK-DS-04', 'Selasa', '10:00', '12:00'),
  ('DOK-DS-04', 'Kamis', '10:00', '12:00'),
  ('DOK-DS-04', 'Jumat', '16:00', '18:00'),
  ('DOK-DS-04', 'Jumat', '18:00', '19:00'),
  ('DOK-DS-04', 'Sabtu', '09:00', '11:00'),

  ('DOK-DS-05', 'Senin', '10:00', '12:00'),
  ('DOK-DS-05', 'Rabu', '12:00', '14:00'),
  ('DOK-DS-05', 'Rabu', '14:00', '16:00'),
  ('DOK-DS-05', 'Jumat', '10:00', '12:00'),
  ('DOK-DS-05', 'Sabtu', '11:00', '13:00'),
  ('DOK-DS-05', 'Sabtu', '13:00', '15:00'),

  ('DOK-DS-06', 'Selasa', '08:00', '10:00'),
  ('DOK-DS-06', 'Kamis', '08:00', '10:00'),
  ('DOK-DS-06', 'Kamis', '16:00', '18:00'),
  ('DOK-DS-06', 'Kamis', '18:00', '19:00'),
  ('DOK-DS-06', 'Sabtu', '13:00', '15:00'),
  ('DOK-DS-06', 'Sabtu', '15:00', '17:00'),

  ('DOK-DS-07', 'Senin', '12:00', '14:00'),
  ('DOK-DS-07', 'Rabu', '08:00', '10:00'),
  ('DOK-DS-07', 'Rabu', '10:00', '12:00'),
  ('DOK-DS-07', 'Jumat', '12:00', '14:00'),
  ('DOK-DS-07', 'Sabtu', '09:00', '11:00'),

  ('DOK-DS-08', 'Selasa', '14:00', '16:00'),
  ('DOK-DS-08', 'Selasa', '16:00', '18:00'),
  ('DOK-DS-08', 'Kamis', '08:00', '10:00'),
  ('DOK-DS-08', 'Kamis', '10:00', '12:00'),
  ('DOK-DS-08', 'Jumat', '14:00', '16:00'),

  ('DOK-DS-09', 'Rabu', '16:00', '18:00'),
  ('DOK-DS-09', 'Rabu', '18:00', '19:00'),
  ('DOK-DS-09', 'Jumat', '16:00', '18:00'),
  ('DOK-DS-09', 'Jumat', '18:00', '19:00'),

  ('DOK-DS-10', 'Senin', '14:00', '16:00'),
  ('DOK-DS-10', 'Rabu', '14:00', '16:00'),
  ('DOK-DS-10', 'Kamis', '14:00', '16:00'),
  ('DOK-DS-10', 'Sabtu', '09:00', '11:00'),
  ('DOK-DS-10', 'Sabtu', '11:00', '13:00')
) AS j(kode, hari, mulai, selesai)
JOIN dokter d ON d.kode_dokter = j.kode;

-- obat & produk perawatan gigi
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

-- tanggal kunjungan = senin minggu ini + (minggu x 7) + urutan hari (senin 0 ... sabtu 5)
-- minggu -1 = minggu lalu, 1 = minggu depan. pending & batal tidak punya nomor antrean

-- riwayat 2 minggu terakhir (diisi 'diperiksa' dulu, nanti diubah jadi selesai)
INSERT INTO kunjungan (kode_kunjungan, fk_pasien_id, fk_dokter_id, fk_jadwal_id, hari_praktik, jam_mulai, jam_selesai, tanggal_kunjungan, nomor_antrean, keluhan, status_kunjungan, jenis_kunjungan, fk_diproses_oleh, fk_didaftarkan_oleh)
SELECT 'KNJ-' || TO_CHAR((CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) + (v.minggu * 7) + h.urutan, 'YYYYMMDD') || '-' || v.no,
  p.id, d.id, j.id, j.hari_praktik, j.jam_mulai, j.jam_selesai,
  (CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) + (v.minggu * 7) + h.urutan, v.nomor, v.keluhan, 'diperiksa', v.jenis, u.id,
  CASE WHEN v.jenis = 'booking' THEN p.fk_user_id END
FROM (VALUES
  ('001', '7371014507990002', 'DOK-DS-01', 'Senin', '08:00', -2, 1, 'Gusi di sela gigi geraham kanan bawah sering berdarah saat memakai benang gigi', 'booking'),
  ('002', '7371012208880003', 'DOK-DS-01', 'Senin', '10:00', -2, 1, 'Karang gigi menumpuk keras di bagian dalam gigi seri bawah depan', 'walk-in'),
  ('003', '7371010411900004', 'DOK-DS-01', 'Rabu', '08:00', -2, 1, 'Bau mulut tidak sedap menetap meski sudah rutin menyikat gigi pagi dan malam', 'booking'),
  ('004', '7371016702870005', 'DOK-DS-01', 'Jumat', '08:00', -2, 1, 'Permukaan gigi geraham atas terasa kasar dan tampak berkerak kekuningan', 'walk-in'),
  ('005', '7371011509010006', 'DOK-DS-01', 'Sabtu', '09:00', -2, 1, 'Gusi bagian depan atas tampak merah terang dan terasa perih saat tersentuh sikat', 'booking'),
  ('006', '7371010101850008', 'DOK-DS-02', 'Selasa', '14:00', -2, 1, 'Gigi geraham kiri bawah berlubang dalam dan berdenyut spontan tiap malam', 'walk-in'),
  ('007', '7371015203950001', 'DOK-DS-02', 'Kamis', '14:00', -2, 1, 'Ngilu menusuk setiap kali mengonsumsi makanan atau minuman manis di sisi kanan', 'booking'),
  ('008', '7371014507990002', 'DOK-DS-02', 'Jumat', '14:00', -2, 1, 'Nyeri gigi belakang kiri menjalar hingga ke pelipis dan telinga sejak tiga hari lalu', 'walk-in'),
  ('009', '7371012208880003', 'DOK-DS-03', 'Senin', '16:00', -2, 1, 'Kontrol rutin behel bulanan sekaligus evaluasi pergeseran garis tengah gigi', 'walk-in'),
  ('010', '7371010411900004', 'DOK-DS-03', 'Kamis', '16:00', -2, 1, 'Karet power chain behel putus dan kawat lengkung terasa bergeser ke arah kiri', 'booking'),
  ('011', '7371016702870005', 'DOK-DS-03', 'Sabtu', '13:00', -2, 1, 'Satu bracket pada gigi taring kanan atas terlepas saat makan buah apel', 'booking'),
  ('012', '7371011509010006', 'DOK-DS-04', 'Selasa', '10:00', -2, 1, 'Gigi depan tampak kusam kecokelatan akibat kebiasaan minum kopi hitam tiap pagi', 'walk-in'),
  ('013', '7371010101850008', 'DOK-DS-04', 'Jumat', '16:00', -2, 1, 'Ingin mencerahkan warna gigi yang tampak kekuningan menjelang acara wisuda', 'walk-in'),
  ('014', '7371015203950001', 'DOK-DS-05', 'Rabu', '14:00', -2, 1, 'Gigi bungsu kanan bawah tumbuh miring ke depan dan menekan gigi di depannya', 'booking'),
  ('015', '7371014507990002', 'DOK-DS-05', 'Sabtu', '11:00', -2, 1, 'Gusi paling belakang kanan bawah membengkak disertai rahang kaku sulit dibuka lebar', 'booking'),
  ('016', '7371012208880003', 'DOK-DS-06', 'Selasa', '08:00', -2, 1, 'Gigi geraham atas kanan terasa goyang dan nyeri tajam setiap dipakai menggigit', 'walk-in'),
  ('017', '7371010411900004', 'DOK-DS-06', 'Kamis', '08:00', -2, 1, 'Sisa akar gigi geraham kiri bawah yang patah terasa tajam menggores pinggir lidah', 'booking'),
  ('018', '7371016702870005', 'DOK-DS-06', 'Kamis', '18:00', -2, 1, 'Mahkota gigi geraham kanan bawah sudah habis keropos dan ingin dicabut tuntas', 'booking'),
  ('019', '7371011509010006', 'DOK-DS-06', 'Sabtu', '15:00', -2, 1, 'Muncul benjolan kecil berisi nanah di gusi atas dekat gigi geraham yang berlubang', 'booking'),
  ('020', '7371010101850008', 'DOK-DS-01', 'Senin', '08:00', -1, 1, 'Jadwal pembersihan karang gigi berkala enam bulanan agar gusi tetap sehat', 'walk-in'),
  ('021', '7371015203950001', 'DOK-DS-01', 'Senin', '08:00', -1, 2, 'Leher gigi taring kanan bawah terasa linu tajam setiap berkumur air dingin', 'booking'),
  ('022', '7371014507990002', 'DOK-DS-01', 'Senin', '10:00', -1, 1, 'Gusi atas terasa lunak dan mudah berdarah ketika menggigit roti atau buah', 'booking'),
  ('023', '7371012208880003', 'DOK-DS-01', 'Rabu', '08:00', -1, 1, 'Pemeriksaan kesehatan gigi menyeluruh karena sudah lebih dari setahun tidak kontrol', 'walk-in'),
  ('024', '7371010411900004', 'DOK-DS-01', 'Jumat', '08:00', -1, 1, 'Gusi di antara dua gigi seri atas terasa gatal dan tampak agak membengkak', 'walk-in'),
  ('025', '7371016702870005', 'DOK-DS-01', 'Jumat', '08:00', -1, 2, 'Serat daging selalu tersangkut di celah gigi geraham kanan atas setiap habis makan', 'booking'),
  ('026', '7371011509010006', 'DOK-DS-01', 'Sabtu', '09:00', -1, 1, 'Mulut terasa kering dan pahit setiap bangun tidur pagi disertai lidah keputihan', 'booking'),
  ('027', '7371010101850008', 'DOK-DS-02', 'Selasa', '14:00', -1, 1, 'Tambalan lama pada gigi geraham kiri atas retak sebagian dan terasa ngilu saat minum', 'walk-in'),
  ('028', '7371015203950001', 'DOK-DS-02', 'Kamis', '14:00', -1, 1, 'Lubang cukup besar di sisi samping gigi geraham membuat makanan mudah masuk', 'walk-in'),
  ('029', '7371014507990002', 'DOK-DS-02', 'Kamis', '14:00', -1, 2, 'Gigi geraham bawah kanan langsung berdenyut hebat setelah minum sup panas', 'booking'),
  ('030', '7371012208880003', 'DOK-DS-02', 'Jumat', '14:00', -1, 1, 'Rasa ngilu bertahan beberapa detik setelah makan es krim di gigi belakang kiri', 'walk-in'),
  ('031', '7371010411900004', 'DOK-DS-03', 'Senin', '16:00', -1, 1, 'Ujung kawat behel belakang kanan menusuk mukosa pipi bagian dalam hingga sariawan', 'booking'),
  ('032', '7371016702870005', 'DOK-DS-03', 'Kamis', '16:00', -1, 1, 'Evaluasi perkembangan susunan gigi depan setelah enam bulan pemakaian behel', 'walk-in'),
  ('033', '7371011509010006', 'DOK-DS-03', 'Kamis', '16:00', -1, 2, 'Gigi depan terasa tegang dan pegal saat menggigit setelah aktivasi kawat minggu lalu', 'booking'),
  ('034', '7371010101850008', 'DOK-DS-03', 'Sabtu', '13:00', -1, 1, 'Konsultasi pembuatan retainer transparan setelah rencana pelepasan behel bulan ini', 'walk-in'),
  ('035', '7371015203950001', 'DOK-DS-04', 'Selasa', '10:00', -1, 1, 'Bercak putih kapur dan noda kekuningan menetap pada permukaan gigi seri atas', 'booking'),
  ('036', '7371014507990002', 'DOK-DS-04', 'Jumat', '16:00', -1, 1, 'Warna gigi taring tampak jauh lebih gelap dibanding gigi seri di sebelahnya', 'walk-in'),
  ('037', '7371012208880003', 'DOK-DS-04', 'Jumat', '16:00', -1, 2, 'Tepi gigi seri depan kanan sedikit gompal akibat terbentur sendok logam', 'walk-in'),
  ('038', '7371010411900004', 'DOK-DS-05', 'Rabu', '14:00', -1, 1, 'Pipi kiri membengkak dan terasa hangat akibat infeksi gigi bungsu bawah kiri', 'booking'),
  ('039', '7371016702870005', 'DOK-DS-05', 'Sabtu', '11:00', -1, 1, 'Benjolan kecil kenyal di bibir bawah bagian dalam yang sering tergigit saat makan', 'booking'),
  ('040', '7371011509010006', 'DOK-DS-06', 'Selasa', '08:00', -1, 1, 'Gigi premolar kanan atas nyeri tajam setiap terkena tekanan gigitan keras', 'walk-in'),
  ('041', '7371010101850008', 'DOK-DS-06', 'Selasa', '08:00', -1, 2, 'Tunggul sisa akar gigi lama di rahang bawah kanan sering memicu gusi meradang', 'walk-in'),
  ('042', '7371015203950001', 'DOK-DS-06', 'Kamis', '08:00', -1, 1, 'Gigi seri bawah terasa goyang ringan setelah terbentur gagang pintu kemarin sore', 'booking'),
  ('043', '7371014507990002', 'DOK-DS-06', 'Kamis', '18:00', -1, 1, 'Pemeriksaan menyeluruh kondisi gigi untuk melengkapi surat keterangan sehat kerja', 'booking'),
  ('044', '7371012208880003', 'DOK-DS-06', 'Sabtu', '15:00', -1, 1, 'Gigi terasa ngilu merata setelah mencoba pasta gigi pemutih berbutir kasar', 'walk-in'),
  ('045', '7371010411900004', 'DOK-DS-06', 'Sabtu', '15:00', -1, 2, 'Gusi di bawah plat gigi tiruan lepasan terasa lecet dan perih saat dipakai makan', 'booking')
) AS v(no, nik, kode_dokter, hari, jam, minggu, nomor, keluhan, jenis)
JOIN (VALUES ('Senin', 0), ('Selasa', 1), ('Rabu', 2), ('Kamis', 3), ('Jumat', 4), ('Sabtu', 5)) AS h(hari, urutan) ON h.hari = v.hari
JOIN pasien p ON p.nik = v.nik
JOIN dokter d ON d.kode_dokter = v.kode_dokter
JOIN jadwal_layanan j ON j.fk_dokter_id = d.id AND j.hari_praktik = v.hari AND j.jam_mulai = v.jam::TIME
JOIN users u ON u.email = 'resepsionis@dentalsintara.id';

-- riwayat alya yang didaftarkan salwa
INSERT INTO kunjungan (kode_kunjungan, fk_pasien_id, fk_dokter_id, fk_jadwal_id, hari_praktik, jam_mulai, jam_selesai, tanggal_kunjungan, nomor_antrean, keluhan, status_kunjungan, jenis_kunjungan, fk_diproses_oleh, fk_didaftarkan_oleh)
SELECT 'KNJ-' || TO_CHAR((CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) - 14 + 2, 'YYYYMMDD') || '-050',
  p.id, d.id, j.id, j.hari_praktik, j.jam_mulai, j.jam_selesai,
  (CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) - 14 + 2, 2,
  'Gigi seri susu bawah goyang kuat karena gigi tetap penggantinya sudah mulai tumbuh di belakang', 'diperiksa', 'booking', u.id, ibu.id
FROM pasien p, dokter d, jadwal_layanan j, users u, users ibu
WHERE p.nik = '7371014403200009'
  AND d.kode_dokter = 'DOK-DS-01'
  AND j.fk_dokter_id = d.id AND j.hari_praktik = 'Rabu' AND j.jam_mulai = '08:00'
  AND u.email = 'resepsionis@dentalsintara.id'
  AND ibu.email = 'salwalahamuddin@gmail.com';

-- hasil pemeriksaan riwayat (fk_obat_id = urutan obat di atas)
INSERT INTO pemeriksaan (fk_kunjungan_id, fk_layanan_id, nama_layanan, diagnosa, tindakan_detail, catatan_dokter, resep_json, waktu_periksa)
SELECT k.id, l.id, l.nama_layanan, v.diagnosa, v.tindakan, v.catatan, v.resep::JSONB, k.tanggal_kunjungan + k.jam_mulai + INTERVAL '30 minutes'
FROM kunjungan k
JOIN (VALUES
  ('001', 'LYN-02', 'Gingivitis marginalis kronis regio geraham kanan bawah akibat plak menumpuk', 'Pembersihan karang gigi (scaling) rahang bawah dan edukasi cara flossing', 'Gunakan benang gigi perlahan mengikuti lengkung gusi tiap malam', '[{"fk_obat_id": 7, "nama_obat": "Chlorhexidine 0,2% Obat Kumur", "jumlah": 1, "dosis": "Kumur 2x sehari selama 5 hari"}, {"fk_obat_id": 11, "nama_obat": "Benang Gigi (Dental Floss)", "jumlah": 1, "dosis": "Gunakan 1x sehari sebelum tidur"}]'),
  ('002', 'LYN-02', 'Kalkulus supragingiva tebal pada sisi dalam gigi depan bawah', 'Scaling seluruh rahang dengan ultrasonic scaler dan pemolesan gigi', 'Kontrol pembersihan karang gigi secara rutin setiap 6 bulan', '[{"fk_obat_id": 7, "nama_obat": "Chlorhexidine 0,2% Obat Kumur", "jumlah": 1, "dosis": "Kumur 2x sehari selama 5 hari"}]'),
  ('003', 'LYN-02', 'Halitosis intraoral disertai karang gigi bawah gusi dan selaput lidah', 'Full-mouth scaling, polishing, dan pembersihan permukaan lidah', 'Perbanyak minum air putih dan bersihkan lidah setiap pagi', '[{"fk_obat_id": 7, "nama_obat": "Chlorhexidine 0,2% Obat Kumur", "jumlah": 1, "dosis": "Kumur 2x sehari selama 7 hari"}]'),
  ('004', 'LYN-02', 'Kalkulus supragingiva sedang dengan noda ekstrinsik pada gigi atas', 'Scaling ultrasonik rahang atas dan bawah serta poles pasta profilaksis', 'Kurangi minuman berwarna pekat dan sikat gigi 2x sehari', '[{"fk_obat_id": 9, "nama_obat": "Pasta Gigi Sensitif", "jumlah": 1, "dosis": "Gunakan untuk menyikat gigi pagi dan malam"}]'),
  ('005', 'LYN-01', 'Radang gusi akut terlokalisir pada gigi depan atas akibat tekanan sikat gigi', 'Pembilasan antiseptik area gusi dan koreksi teknik menyikat gigi', 'Ganti sikat gigi dengan bulu ekstra lembut dan sikat secara perlahan', '[{"fk_obat_id": 7, "nama_obat": "Chlorhexidine 0,2% Obat Kumur", "jumlah": 1, "dosis": "Kumur 2x sehari selama 5 hari"}]'),
  ('006', 'LYN-05', 'Pulpitis ireversibel pada gigi geraham 36 dengan lubang mencapai ruang saraf', 'Pembukaan ruang pulpa, pembersihan saraf gigi, dan pemberian obat sterilisasi', 'Kembali 1 minggu lagi untuk pembersihan lanjutan dan pengisian saluran akar', '[{"fk_obat_id": 1, "nama_obat": "Paracetamol 500 mg", "jumlah": 1, "dosis": "3x1 tablet sesudah makan bila nyeri"}]'),
  ('007', 'LYN-04', 'Karies dentin dalam pada gigi geraham 46 tanpa infeksi ruang saraf', 'Pembersihan jaringan lubang, pelapisan pelindung pulpa, dan tambal komposit', 'Hindari menggigit makanan keras di sisi kanan selama 24 jam pertama', '[{"fk_obat_id": 9, "nama_obat": "Pasta Gigi Sensitif", "jumlah": 1, "dosis": "Sikat gigi 2x sehari secara rutin"}]'),
  ('008', 'LYN-05', 'Nekrosis pulpa gigi 37 disertai peradangan ujung akar akut (periodontitis apikalis)', 'Pembukaan akses saluran akar, irigasi antiseptik, dan penempatan obat saluran akar', 'Habiskan antibiotik sesuai anjuran dan datang kontrol tepat waktu', '[{"fk_obat_id": 3, "nama_obat": "Asam Mefenamat 500 mg", "jumlah": 1, "dosis": "3x1 tablet sesudah makan bila nyeri"}, {"fk_obat_id": 4, "nama_obat": "Amoxicillin 500 mg", "jumlah": 1, "dosis": "3x1 kapsul sesudah makan sampai habis"}]'),
  ('009', 'LYN-07', 'Maloklusi kelas I dalam tahap perataan lengkung gigi dengan progres stabil', 'Penggantian karet power O-ring dan evaluasi kesejajaran garis tengah gigi', 'Jaga kebersihan sela bracket dan datang kontrol 4 minggu lagi', '[{"fk_obat_id": 10, "nama_obat": "Sikat Gigi Ortodonti", "jumlah": 1, "dosis": "Sikat gigi tiap selesai makan"}]'),
  ('010', 'LYN-07', 'Pergeseran kawat lengkung (archwire) kiri akibat putusnya karet rantai behel', 'Pengembalian posisi kawat, pemotongan kelebihan ujung kawat, dan ganti karet baru', 'Hindari makanan lengket seperti permen karet atau dodol', '[{"fk_obat_id": 10, "nama_obat": "Sikat Gigi Ortodonti", "jumlah": 1, "dosis": "Gunakan pagi dan malam hari"}]'),
  ('011', 'LYN-07', 'Lepasnya bracket ortodonti pada gigi taring 13 akibat tekanan gigitan keras', 'Pembersihan sisa lem komposit pada gigi 13 dan pemasangan ulang bracket baru', 'Potong buah atau makanan keras menjadi bagian kecil sebelum dikunyah', '[{"fk_obat_id": 1, "nama_obat": "Paracetamol 500 mg", "jumlah": 1, "dosis": "3x1 tablet bila gigi terasa pegal"}]'),
  ('012', 'LYN-09', 'Diskolorasi ekstrinsik sedang pada gigi depan atas dan bawah akibat noda minuman', 'Pembersihan noda permukaan dan pemutihan gigi di klinik (in-office bleaching)', 'Hindari kopi, teh, dan makanan berwarna pekat selama 48 jam', '[{"fk_obat_id": 9, "nama_obat": "Pasta Gigi Sensitif", "jumlah": 1, "dosis": "Sikat gigi 2x sehari untuk mencegah ngilu"}]'),
  ('013', 'LYN-09', 'Diskolorasi fisiologis tingkat A3 pada gigi depan rahang atas dan bawah', 'In-office bleaching 3 siklus dan pengolesan gel pelindung sensitivitas', 'Gunakan pasta gigi sensitif bila muncul rasa ngilu ringan dalam 24 jam pertama', '[{"fk_obat_id": 9, "nama_obat": "Pasta Gigi Sensitif", "jumlah": 1, "dosis": "Gunakan 2x sehari selama 2 minggu"}]'),
  ('014', 'LYN-10', 'Impaksi gigi bungsu 48 posisi miring ke depan (mesioangular)', 'Operasi pengangkatan gigi bungsu 48 (odontektomi) dengan bius lokal dan jahitan', 'Kompres dingin pipi kanan 24 jam pertama dan kontrol lepas jahitan hari ke-7', '[{"fk_obat_id": 3, "nama_obat": "Asam Mefenamat 500 mg", "jumlah": 1, "dosis": "3x1 tablet sesudah makan bila nyeri"}, {"fk_obat_id": 5, "nama_obat": "Clindamycin 300 mg", "jumlah": 1, "dosis": "3x1 kapsul sesudah makan sampai habis"}]'),
  ('015', 'LYN-11', 'Perikoronitis akut pada lipatan gusi gigi bungsu 48 disertai kaku otot rahang', 'Pembersihan kantung gusi dengan larutan steril dan pemotongan lipatan gusi berlebih', 'Kumur antiseptik teratur dan jadwalkan pencabutan gigi bungsu setelah radang reda', '[{"fk_obat_id": 6, "nama_obat": "Metronidazole 500 mg", "jumlah": 1, "dosis": "3x1 tablet sesudah makan selama 5 hari"}, {"fk_obat_id": 7, "nama_obat": "Chlorhexidine 0,2% Obat Kumur", "jumlah": 1, "dosis": "Kumur 2x sehari selama 7 hari"}]'),
  ('016', 'LYN-03', 'Periodontitis kronis lanjut pada gigi 16 dengan kegoyangan derajat 3', 'Pencabutan gigi 16 dengan bius lokal dan pembersihan jaringan radang soket', 'Gigit tampon selama 30 menit dan jangan berkumur keras selama 24 jam', '[{"fk_obat_id": 2, "nama_obat": "Ibuprofen 400 mg", "jumlah": 1, "dosis": "3x1 tablet sesudah makan bila nyeri"}]'),
  ('017', 'LYN-03', 'Sisa akar gigi 36 dengan tepi tajam yang melukai sisi samping lidah', 'Pencabutan sisa akar gigi 36 dan pembilasan larutan antiseptik', 'Konsumsi makanan lunak hangat dan hindari sisi kiri saat mengunyah', '[{"fk_obat_id": 3, "nama_obat": "Asam Mefenamat 500 mg", "jumlah": 1, "dosis": "3x1 tablet sesudah makan bila nyeri"}]'),
  ('018', 'LYN-03', 'Gangren radiks gigi 46 dengan mahkota hancur di bawah garis gusi', 'Pencabutan sisa akar gigi 46 dengan bius lokal', 'Jangan menyedot area bekas cabutan dan minum obat pereda nyeri bila perlu', '[{"fk_obat_id": 1, "nama_obat": "Paracetamol 500 mg", "jumlah": 1, "dosis": "3x1 tablet sesudah makan bila nyeri"}]'),
  ('019', 'LYN-01', 'Abses ujung akar kronis disertai saluran nanah (fistula) pada gusi gigi 26', 'Pengeluaran nanah melalui saluran gusi, irigasi antiseptik, dan jadwal rawat lanjut', 'Habiskan antibiotik dan kembali 5 hari lagi untuk perawatan lanjutan', '[{"fk_obat_id": 4, "nama_obat": "Amoxicillin 500 mg", "jumlah": 1, "dosis": "3x1 kapsul sesudah makan sampai habis"}, {"fk_obat_id": 1, "nama_obat": "Paracetamol 500 mg", "jumlah": 1, "dosis": "3x1 tablet bila nyeri"}]'),
  ('020', 'LYN-02', 'Kalkulus supragingiva ringan pada bagian belakang rahang bawah', 'Scaling pemeliharaan ringan dan pemolesan seluruh permukaan gigi', 'Pertahankan kebiasaan menyikat gigi 2x sehari dan flossing rutin', '[{"fk_obat_id": 11, "nama_obat": "Benang Gigi (Dental Floss)", "jumlah": 1, "dosis": "Gunakan setiap malam sebelum tidur"}]'),
  ('021', 'LYN-01', 'Gigi sensitif (hipersensitivitas dentin) akibat penurunan ringan gusi pada gigi 43', 'Pengolesan gel fluoride pelindung pada bagian leher gigi 43', 'Gunakan pasta gigi khusus gigi sensitif dan hindari minuman terlalu asam', '[{"fk_obat_id": 12, "nama_obat": "Gel Fluoride Topikal", "jumlah": 1, "dosis": "Oleskan tipis pada leher gigi tiap malam setelah sikat gigi"}]'),
  ('022', 'LYN-02', 'Radang gusi menyeluruh (gingivitis ringan) disertai penumpukan plak sela gigi', 'Pembersihan karang gigi dan pelatihan menyikat gigi dengan arah vertikal lembut', 'Kumur antiseptik selama 5 hari dan kontrol ulang bila perdarahan berlanjut', '[{"fk_obat_id": 7, "nama_obat": "Chlorhexidine 0,2% Obat Kumur", "jumlah": 1, "dosis": "Kumur 2x sehari selama 5 hari"}]'),
  ('023', 'LYN-01', 'Kondisi rongga mulut baik dengan lubang awal pada ceruk gigi geraham 17', 'Pemeriksaan seluruh gigi (odontogram) dan aplikasi fluoride pencegahan', 'Lakukan pemeriksaan rutin setiap 6 bulan untuk mencegah lubang membesar', '[{"fk_obat_id": 12, "nama_obat": "Gel Fluoride Topikal", "jumlah": 1, "dosis": "Gunakan 2x seminggu sebelum tidur"}]'),
  ('024', 'LYN-01', 'Peradangan puncak gusi sela gigi seri 11–21 akibat sisa makanan terjepit', 'Pembersihan sisa makanan di sela gusi dan pembilasan antiseptik', 'Bersihkan sela gigi seri dengan dental floss setiap selesai makan', '[{"fk_obat_id": 11, "nama_obat": "Benang Gigi (Dental Floss)", "jumlah": 1, "dosis": "Gunakan setiap selesai makan"}]'),
  ('025', 'LYN-01', 'Penumpukan sisa makanan (food impaction) di celah gigi geraham 15–16', 'Pembersihan sela gigi dan penghalusan tepi tambalan lama yang mengganjal', 'Hindari mencungkil sisa makanan dengan tusuk gigi kayu agar gusi tidak luka', '[{"fk_obat_id": 11, "nama_obat": "Benang Gigi (Dental Floss)", "jumlah": 1, "dosis": "Gunakan 1x sehari sebelum tidur"}]'),
  ('026', 'LYN-01', 'Mulut kering ringan saat tidur (xerostomia nokturnal) disertai selaput plak lidah', 'Pemeriksaan aliran air liur dan edukasi kecukupan cairan serta pembersihan lidah', 'Minum segelas air putih sebelum tidur dan kurangi kafein di malam hari', '[{"fk_obat_id": 9, "nama_obat": "Pasta Gigi Sensitif", "jumlah": 1, "dosis": "Gunakan 2x sehari pagi dan malam"}]'),
  ('027', 'LYN-04', 'Tambalan lama gigi 26 pecah sebagian disertai lubang baru di bawah tambalan', 'Pembongkaran tambalan lama, pembersihan lubang baru, dan penambalan komposit', 'Tambalan sudah langsung mengeras, hindari menggigit es batu atau kacang keras', '[{"fk_obat_id": 1, "nama_obat": "Paracetamol 500 mg", "jumlah": 1, "dosis": "3x1 tablet bila terasa ngilu pasca-tindakan"}]'),
  ('028', 'LYN-12', 'Kerusakan luas pada sisi kunyah dan samping gigi 35 yang membutuhkan restorasi kuat', 'Preparasi kavitas gigi 35 dan pencetakan untuk pembuatan restorasi Onlay', 'Jaga tambalan sementara dan datang 5 hari lagi untuk pemasangan Onlay permanen', '[{"fk_obat_id": 11, "nama_obat": "Benang Gigi (Dental Floss)", "jumlah": 1, "dosis": "Gunakan tiap malam sebelum tidur"}]'),
  ('029', 'LYN-05', 'Peradangan saraf gigi berat (pulpitis ireversibel) pada gigi 47 yang sensitif panas', 'Bius lokal, pembukaan kamar saraf, dan perawatan saluran akar tahap pertama', 'Jangan mengunyah di sisi kanan selama menggunakan tambalan sementara', '[{"fk_obat_id": 3, "nama_obat": "Asam Mefenamat 500 mg", "jumlah": 1, "dosis": "3x1 tablet sesudah makan bila nyeri"}]'),
  ('030', 'LYN-04', 'Pulpitis reversibel akibat lubang gigi sedang pada gigi geraham kecil 25', 'Pembersihan jaringan karies, pemberian pelapis pelindung saraf, dan tambal komposit', 'Bila nyeri berdenyut muncul di kemudian hari segera datang kontrol ulang', '[{"fk_obat_id": 9, "nama_obat": "Pasta Gigi Sensitif", "jumlah": 1, "dosis": "Sikat gigi 2x sehari secara teratur"}]'),
  ('031', 'LYN-07', 'Luka gesekan pada dinding pipi kanan akibat ujung kawat behel belakang menonjol', 'Pemotongan ujung kawat belakang yang berlebih dan pemberian lilin pelindung (wax)', 'Tempelkan lilin pelindung pada bracket bila terasa menggesek area sariawan', '[{"fk_obat_id": 7, "nama_obat": "Chlorhexidine 0,2% Obat Kumur", "jumlah": 1, "dosis": "Kumur 2x sehari untuk mempercepat penyembuhan sariawan"}]'),
  ('032', 'LYN-07', 'Maloklusi kelas II divisi 1 dalam tahap penutupan celah gigi depan', 'Peningkatan ukuran kawat lentur dan pemasangan karet elastik antar-rahang', 'Ganti karet elastik setiap hari dan pakai minimal 20 jam sehari', '[{"fk_obat_id": 10, "nama_obat": "Sikat Gigi Ortodonti", "jumlah": 1, "dosis": "Gunakan tiap selesai makan"}]'),
  ('033', 'LYN-07', 'Rasa pegal normal akibat pergerakan gigi pasca-pengencangan kawat behel', 'Pemeriksaan tekanan kawat ortodonti dan penyesuaian ikatan karet', 'Konsumsi makanan lunak selama 2–3 hari pertama setelah kontrol', '[{"fk_obat_id": 1, "nama_obat": "Paracetamol 500 mg", "jumlah": 1, "dosis": "3x1 tablet bila rasa pegal mengganggu"}]'),
  ('034', 'LYN-07', 'Tahap pemeliharaan posisi gigi pasca-perawatan behel dengan gigitan stabil', 'Pencetakan rahang atas dan bawah untuk pembuatan retainer bening', 'Retainer wajib dipakai rutin sesuai jadwal agar gigi tidak kembali bergeser', '[{"fk_obat_id": 10, "nama_obat": "Sikat Gigi Ortodonti", "jumlah": 1, "dosis": "Gunakan untuk membersihkan retainer dan gigi"}]'),
  ('035', 'LYN-08', 'Hipoplasia lapisan email ringan disertai perubahan warna pada gigi seri 11 dan 21', 'Penghalusan tipis permukaan depan dan pemasangan veneer komposit pada gigi 11–21', 'Hindari menggigit benda keras dengan gigi depan dan kontrol poles 1 minggu lagi', '[{"fk_obat_id": 9, "nama_obat": "Pasta Gigi Sensitif", "jumlah": 1, "dosis": "Gunakan sikat bulu lembut 2x sehari"}]'),
  ('036', 'LYN-09', 'Perubahan warna alami derajat ringan pada gigi taring 13 dan 23', 'Pemutihan gigi di klinik terfokus pada area gigi taring hingga geraham kecil', 'Hindari merokok serta minuman berpewarna selama 48 jam ke depan', '[{"fk_obat_id": 9, "nama_obat": "Pasta Gigi Sensitif", "jumlah": 1, "dosis": "Sikat gigi 2x sehari"}]'),
  ('037', 'LYN-08', 'Patah ringan lapisan email (fraktur Ellis kelas I) pada ujung gigi seri 11', 'Perapian tepi ujung gigi dan pembentukan ulang dengan veneer komposit sewarna gigi', 'Jangan menggunakan gigi depan untuk membuka kemasan atau menggigit kerupuk keras', '[{"fk_obat_id": 9, "nama_obat": "Pasta Gigi Sensitif", "jumlah": 1, "dosis": "Sikat gigi pagi dan malam"}]'),
  ('038', 'LYN-10', 'Impaksi gigi bungsu 38 posisi tidur disertai pembengkakan jaringan pipi kiri', 'Pemberian antibiotik pra-tindakan dan operasi pencabutan gigi bungsu 38', 'Istirahat cukup, hindari aktivitas berat, dan kembali lepas jahitan 7 hari lagi', '[{"fk_obat_id": 5, "nama_obat": "Clindamycin 300 mg", "jumlah": 1, "dosis": "3x1 kapsul sesudah makan sampai habis"}, {"fk_obat_id": 3, "nama_obat": "Asam Mefenamat 500 mg", "jumlah": 1, "dosis": "3x1 tablet sesudah makan bila nyeri"}]'),
  ('039', 'LYN-11', 'Kista kelenjar air liur kecil (mukokel) pada bagian dalam bibir bawah', 'Bedah minor pengangkatan mukokel dengan bius lokal dan penjahitan mukosa', 'Hindari makanan pedas atau panas sementara dan kontrol lepas jahitan hari ke-7', '[{"fk_obat_id": 1, "nama_obat": "Paracetamol 500 mg", "jumlah": 1, "dosis": "3x1 tablet bila nyeri"}, {"fk_obat_id": 7, "nama_obat": "Chlorhexidine 0,2% Obat Kumur", "jumlah": 1, "dosis": "Kumur perlahan 2x sehari selama 5 hari"}]'),
  ('040', 'LYN-03', 'Retak vertikal pada mahkota gigi 14 sehingga tidak dapat dipertahankan', 'Pencabutan gigi 14 dengan bius lokal sisi pipi dan langit-langit', 'Gigit kasa steril selama 30 menit dan jangan meludah berlebihan', '[{"fk_obat_id": 2, "nama_obat": "Ibuprofen 400 mg", "jumlah": 1, "dosis": "3x1 tablet sesudah makan bila nyeri"}]'),
  ('041', 'LYN-03', 'Sisa akar gigi 45 disertai radang gusi kronis di sekitar area akar', 'Pencabutan sisa akar gigi 45 dan pembersihan jaringan radang pada soket', 'Hindari minuman panas dan sedotan selama 24 jam pasca-pencabutan', '[{"fk_obat_id": 3, "nama_obat": "Asam Mefenamat 500 mg", "jumlah": 1, "dosis": "3x1 tablet sesudah makan bila nyeri"}]'),
  ('042', 'LYN-01', 'Gigi seri 31 goyang ringan akibat benturan tanpa patah tulang akar', 'Pemeriksaan daya hidup saraf gigi, penyesuaian gigitan, dan stabilisasi ringan', 'Istirahatkan gigi depan dari gigitan langsung selama 2 minggu dan kontrol ulang', '[{"fk_obat_id": 1, "nama_obat": "Paracetamol 500 mg", "jumlah": 1, "dosis": "3x1 tablet bila nyeri"}]'),
  ('043', 'LYN-01', 'Kesehatan gigi dan jaringan penyangga gusi baik tanpa kelainan aktif', 'Pemeriksaan klinis seluruh rahang dan penerbitan surat keterangan sehat gigi', 'Tetap lakukan pembersihan karang gigi rutin setiap 6 bulan', '[]'),
  ('044', 'LYN-01', 'Pengikisan tipis lapisan email leher gigi akibat pasta gigi berbutir kasar', 'Pengolesan bahan pereda ngilu pada seluruh bagian leher gigi', 'Hentikan pemakaian pasta gigi pemutih kasar dan gunakan bulu sikat lembut', '[{"fk_obat_id": 9, "nama_obat": "Pasta Gigi Sensitif", "jumlah": 1, "dosis": "Gunakan 2x sehari pagi dan malam"}]'),
  ('045', 'LYN-01', 'Luka tekan pada gusi akibat tepi plat gigi tiruan lepasan yang terlalu menekan', 'Pengurangan bagian dalam plat gigi tiruan yang menekan dan penghalusan tepi', 'Lepas gigi tiruan saat tidur malam dan rendam dalam air bersih', '[{"fk_obat_id": 7, "nama_obat": "Chlorhexidine 0,2% Obat Kumur", "jumlah": 1, "dosis": "Kumur 2x sehari selama 5 hari tanpa memakai gigi tiruan"}]'),
  ('050', 'LYN-03', 'Gigi seri susu bawah 71 bertahan lama saat gigi tetap 31 sudah mulai tumbuh', 'Pencabutan gigi susu 71 menggunakan gel bius oles tanpa suntikan', 'Gigit kapas bersih selama 20 menit dan berikan makanan lembut hari ini', '[{"fk_obat_id": 12, "nama_obat": "Gel Fluoride Topikal", "jumlah": 1, "dosis": "Oleskan tipis pada gigi anak tiap malam sebelum tidur"}]')
) AS v(no, kode_layanan, diagnosa, tindakan, catatan, resep) ON RIGHT(k.kode_kunjungan, 3) = v.no
JOIN layanan_gigi l ON l.kode_layanan = v.kode_layanan
WHERE k.status_kunjungan = 'diperiksa' AND k.tanggal_kunjungan < CURRENT_DATE;

-- riwayat yang sudah diperiksa jadi selesai
UPDATE kunjungan SET status_kunjungan = 'selesai'
WHERE status_kunjungan = 'diperiksa' AND tanggal_kunjungan < CURRENT_DATE;

-- antrean hari ini di sesi pertama (hari minggu klinik tutup, jadi kosong)
INSERT INTO kunjungan (kode_kunjungan, fk_pasien_id, fk_dokter_id, fk_jadwal_id, hari_praktik, jam_mulai, jam_selesai, tanggal_kunjungan, nomor_antrean, keluhan, status_kunjungan, jenis_kunjungan, fk_diproses_oleh, fk_didaftarkan_oleh)
SELECT 'KNJ-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-' || v.no,
  p.id, j.fk_dokter_id, j.id, j.hari_praktik, j.jam_mulai, j.jam_selesai, CURRENT_DATE, v.nomor, v.keluhan, v.status, v.jenis, u.id, CASE WHEN v.jenis = 'booking' THEN p.fk_user_id END
FROM (VALUES
  ('901', '7371015203950001', 1, 'Mahkota gigi depan atas patah seperempat setelah terpeleset di kamar mandi', 'diperiksa', 'booking'),
  ('902', '7371012208880003', 2, 'Gusi di bagian rahang bawah mudah berdarah setiap selesai berkumur', 'menunggu', 'walk-in')
) AS v(no, nik, nomor, keluhan, status, jenis)
JOIN pasien p ON p.nik = v.nik
JOIN users u ON u.email = 'resepsionis@dentalsintara.id'
CROSS JOIN (
  SELECT * FROM jadwal_layanan
  WHERE hari_praktik = (ARRAY['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'])[DATE_PART('isodow', CURRENT_DATE)::INT]
  ORDER BY jam_mulai, id
  LIMIT 1
) AS j;

-- antrean hari ini di sesi kedua
INSERT INTO kunjungan (kode_kunjungan, fk_pasien_id, fk_dokter_id, fk_jadwal_id, hari_praktik, jam_mulai, jam_selesai, tanggal_kunjungan, nomor_antrean, keluhan, status_kunjungan, jenis_kunjungan, fk_diproses_oleh, fk_didaftarkan_oleh)
SELECT 'KNJ-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-' || v.no,
  p.id, j.fk_dokter_id, j.id, j.hari_praktik, j.jam_mulai, j.jam_selesai, CURRENT_DATE, v.nomor, v.keluhan, v.status, v.jenis, u.id, CASE WHEN v.jenis = 'booking' THEN p.fk_user_id END
FROM (VALUES
  ('911', '7371016702870005', 1, 'Tambalan semen sementara dari klinik luar terlepas saat makan siang', 'menunggu', 'booking'),
  ('912', '7371011509010006', 2, 'Pemeriksaan kondisi gigi dan gusi secara menyeluruh sebelum rencana pasang behel', 'terjadwal', 'booking')
) AS v(no, nik, nomor, keluhan, status, jenis)
JOIN pasien p ON p.nik = v.nik
JOIN users u ON u.email = 'resepsionis@dentalsintara.id'
CROSS JOIN (
  SELECT * FROM jadwal_layanan
  WHERE hari_praktik = (ARRAY['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'])[DATE_PART('isodow', CURRENT_DATE)::INT]
  ORDER BY jam_mulai, id
  LIMIT 1 OFFSET 1
) AS j;

-- booking minggu depan yang sudah disetujui (teguh senin 16.00 penuh)
INSERT INTO kunjungan (kode_kunjungan, fk_pasien_id, fk_dokter_id, fk_jadwal_id, hari_praktik, jam_mulai, jam_selesai, tanggal_kunjungan, nomor_antrean, keluhan, status_kunjungan, fk_diproses_oleh, fk_didaftarkan_oleh)
SELECT 'KNJ-' || TO_CHAR((CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) + (v.minggu * 7) + h.urutan, 'YYYYMMDD') || '-' || v.no,
  p.id, d.id, j.id, j.hari_praktik, j.jam_mulai, j.jam_selesai,
  (CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) + (v.minggu * 7) + h.urutan, v.nomor, v.keluhan, 'terjadwal', u.id, p.fk_user_id
FROM (VALUES
  ('801', '7371016702870005', 'DOK-DS-03', 'Senin', '16:00', 1, 1, 'Konsultasi pemasangan kawat gigi untuk merapikan gigi depan atas yang renggang'),
  ('802', '7371015203950001', 'DOK-DS-03', 'Senin', '16:00', 1, 2, 'Gigi taring dan seri bawah tumbuh bertumpuk sehingga sulit dibersihkan'),
  ('803', '7371010411900004', 'DOK-DS-02', 'Selasa', '14:00', 1, 1, 'Gigi berlubang di geraham kanan atas terasa ngilu setiap minum air dingin'),
  ('804', '7371016306960007', 'DOK-DS-06', 'Selasa', '08:00', 1, 1, 'Scaling karang gigi dan pembersihan noda kecokelatan di sela gigi'),
  ('805', '7371011509010006', 'DOK-DS-05', 'Rabu', '14:00', 1, 1, 'Rencana pencabutan gigi bungsu atas yang tumbuh miring ke arah pipi')
) AS v(no, nik, kode_dokter, hari, jam, minggu, nomor, keluhan)
JOIN (VALUES ('Senin', 0), ('Selasa', 1), ('Rabu', 2), ('Kamis', 3), ('Jumat', 4), ('Sabtu', 5)) AS h(hari, urutan) ON h.hari = v.hari
JOIN pasien p ON p.nik = v.nik
JOIN dokter d ON d.kode_dokter = v.kode_dokter
JOIN jadwal_layanan j ON j.fk_dokter_id = d.id AND j.hari_praktik = v.hari AND j.jam_mulai = v.jam::TIME
JOIN users u ON u.email = 'resepsionis@dentalsintara.id';

-- booking minggu depan yang masih pending
INSERT INTO kunjungan (kode_kunjungan, fk_pasien_id, fk_dokter_id, fk_jadwal_id, hari_praktik, jam_mulai, jam_selesai, tanggal_kunjungan, keluhan, status_kunjungan, fk_didaftarkan_oleh)
SELECT 'KNJ-' || TO_CHAR((CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) + (v.minggu * 7) + h.urutan, 'YYYYMMDD') || '-' || v.no,
  p.id, d.id, j.id, j.hari_praktik, j.jam_mulai, j.jam_selesai, (CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) + (v.minggu * 7) + h.urutan, v.keluhan, 'pending', p.fk_user_id
FROM (VALUES
  ('806', '7371014507990002', 'DOK-DS-04', 'Selasa', '10:00', 1, 'Konsultasi veneer gigi untuk memperbaiki bentuk gigi depan yang kecil'),
  ('807', '7371010411900004', 'DOK-DS-01', 'Senin', '08:00', 1, 'Kontrol pasca-penambalan gigi geraham minggu lalu sekaligus cek gigitan'),
  ('808', '7371016306960007', 'DOK-DS-05', 'Sabtu', '11:00', 1, 'Gigi bungsu bawah kanan terasa nyeri berdenyut disertai pembengkakan gusi'),
  ('809', '7371015203950001', 'DOK-DS-06', 'Kamis', '08:00', 1, 'Pemeriksaan rutin enam bulanan dan pembersihan plak gigi')
) AS v(no, nik, kode_dokter, hari, jam, minggu, keluhan)
JOIN (VALUES ('Senin', 0), ('Selasa', 1), ('Rabu', 2), ('Kamis', 3), ('Jumat', 4), ('Sabtu', 5)) AS h(hari, urutan) ON h.hari = v.hari
JOIN pasien p ON p.nik = v.nik
JOIN dokter d ON d.kode_dokter = v.kode_dokter
JOIN jadwal_layanan j ON j.fk_dokter_id = d.id AND j.hari_praktik = v.hari AND j.jam_mulai = v.jam::TIME;

-- booking minggu depan yang dibatalkan
INSERT INTO kunjungan (kode_kunjungan, fk_pasien_id, fk_dokter_id, fk_jadwal_id, hari_praktik, jam_mulai, jam_selesai, tanggal_kunjungan, keluhan, status_kunjungan, alasan_batal, fk_diproses_oleh, fk_didaftarkan_oleh)
SELECT 'KNJ-' || TO_CHAR((CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) + 7 + 2, 'YYYYMMDD') || '-810',
  p.id, d.id, j.id, j.hari_praktik, j.jam_mulai, j.jam_selesai, (CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) + 7 + 2,
  'Gigi sensitif saat terkena angin dingin maupun minuman bersoda', 'batal', 'Pasien ada urusan keluarga di luar kota', u.id, p.fk_user_id
FROM pasien p, dokter d, jadwal_layanan j, users u
WHERE p.nik = '7371011509010006'
  AND d.kode_dokter = 'DOK-DS-01'
  AND j.fk_dokter_id = d.id AND j.hari_praktik = 'Rabu' AND j.jam_mulai = '08:00'
  AND u.email = 'resepsionis@dentalsintara.id';

-- booking alya oleh salwa, masih pending
INSERT INTO kunjungan (kode_kunjungan, fk_pasien_id, fk_dokter_id, fk_jadwal_id, hari_praktik, jam_mulai, jam_selesai, tanggal_kunjungan, keluhan, status_kunjungan, fk_didaftarkan_oleh)
SELECT 'KNJ-' || TO_CHAR((CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) + 7, 'YYYYMMDD') || '-811',
  p.id, d.id, j.id, j.hari_praktik, j.jam_mulai, j.jam_selesai, (CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) + 7,
  'Kontrol gigi susu anak dan aplikasi lapisan pelindung fluoride', 'pending', ibu.id
FROM pasien p, dokter d, jadwal_layanan j, users ibu
WHERE p.nik = '7371014403200009'
  AND d.kode_dokter = 'DOK-DS-01'
  AND j.fk_dokter_id = d.id AND j.hari_praktik = 'Senin' AND j.jam_mulai = '10:00'
  AND ibu.email = 'salwalahamuddin@gmail.com';

-- walk-in hari ini di sesi ketiga
INSERT INTO kunjungan (kode_kunjungan, fk_pasien_id, fk_dokter_id, fk_jadwal_id, hari_praktik, jam_mulai, jam_selesai, tanggal_kunjungan, nomor_antrean, keluhan, status_kunjungan, jenis_kunjungan, fk_diproses_oleh)
SELECT 'KNJ-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-921',
  p.id, j.fk_dokter_id, j.id, j.hari_praktik, j.jam_mulai, j.jam_selesai, CURRENT_DATE, 1,
  'Mahkota gigi depan atas patah seperempat setelah terpeleset di kamar mandi.', 'menunggu', 'walk-in', u.id
FROM pasien p
JOIN users u ON u.email = 'resepsionis@dentalsintara.id'
CROSS JOIN (
  SELECT * FROM jadwal_layanan
  WHERE hari_praktik = (ARRAY['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'])[DATE_PART('isodow', CURRENT_DATE)::INT]
  ORDER BY jam_mulai, id
  LIMIT 1 OFFSET 2
) AS j
WHERE p.nik = '7371010101850008';

-- skenario booking minggu depan: kuota penuh, sisa 1 slot, untuk diri sendiri & orang lain
-- pendaftar = akun yang booking. kalau bukan pemilik nik, berarti mendaftarkan orang lain
INSERT INTO kunjungan (kode_kunjungan, fk_pasien_id, fk_dokter_id, fk_jadwal_id, hari_praktik, jam_mulai, jam_selesai, tanggal_kunjungan, nomor_antrean, keluhan, status_kunjungan, alasan_batal, fk_diproses_oleh, fk_didaftarkan_oleh)
SELECT 'KNJ-' || TO_CHAR((CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) + 7 + h.urutan, 'YYYYMMDD') || '-' || v.no,
  p.id, d.id, j.id, j.hari_praktik, j.jam_mulai, j.jam_selesai,
  (CURRENT_DATE - (DATE_PART('isodow', CURRENT_DATE)::INT - 1)) + 7 + h.urutan, v.nomor, v.keluhan, v.status, v.alasan,
  CASE WHEN v.status <> 'pending' THEN r.id END, pendaftar.id
FROM (VALUES
  ('812', '7371015203950001', 'DOK-DS-01', 'Selasa', '08:00', 1, 'Gigi geraham kanan bawah berlubang dan ngilu saat minum dingin.', 'terjadwal', NULL, 'salwalahamuddin@gmail.com'),
  ('813', '7371014507990002', 'DOK-DS-01', 'Selasa', '08:00', 2, 'Pembersihan karang gigi rutin 6 bulan sekali.', 'terjadwal', NULL, 'nitaanindya@gmail.com'),
  ('814', '7371014403200009', 'DOK-DS-07', 'Rabu', '10:00', 1, 'Gigi susu depan atas goyang dan sakit saat mengunyah.', 'terjadwal', NULL, 'salwalahamuddin@gmail.com'),
  ('815', '7371010411900004', 'DOK-DS-03', 'Rabu', '16:00', 1, 'Kontrol kawat gigi bulanan dan ganti karet behel.', 'terjadwal', NULL, 'nuraisyahat@gmail.com'),
  ('816', '7371015203950001', 'DOK-DS-04', 'Kamis', '10:00', NULL, 'Konsultasi pemutihan gigi (bleaching) sebelum acara wisuda.', 'pending', NULL, 'salwalahamuddin@gmail.com'),
  ('817', '7371014507990002', 'DOK-DS-05', 'Jumat', '10:00', NULL, 'Gigi bungsu kiri bawah bengkak dan nyeri.', 'batal', 'Berhalangan hadir karena ada tugas mendadak ke luar kota.', 'nitaanindya@gmail.com'),
  ('818', '7371012208880003', 'DOK-DS-06', 'Sabtu', '13:00', 1, 'Gigi berlubang besar sering berdenyut pada malam hari.', 'terjadwal', NULL, 'salwalahamuddin@gmail.com')
) AS v(no, nik, kode_dokter, hari, jam, nomor, keluhan, status, alasan, email_pendaftar)
JOIN (VALUES ('Senin', 0), ('Selasa', 1), ('Rabu', 2), ('Kamis', 3), ('Jumat', 4), ('Sabtu', 5)) AS h(hari, urutan) ON h.hari = v.hari
JOIN pasien p ON p.nik = v.nik
JOIN dokter d ON d.kode_dokter = v.kode_dokter
JOIN jadwal_layanan j ON j.fk_dokter_id = d.id AND j.hari_praktik = v.hari AND j.jam_mulai = v.jam::TIME
JOIN users pendaftar ON pendaftar.email = v.email_pendaftar
JOIN users r ON r.email = 'resepsionis@dentalsintara.id';

-- transaksi obat (yang selesai sudah mengurangi stok)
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

-- pesanan obat hari ini, belum dikonfirmasi
INSERT INTO transaksi_obat (kode_transaksi, fk_pasien_id, total_harga, status_transaksi, tanggal_transaksi)
SELECT 'TRX-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-001', p.id, 74000, 'menunggu_konfirmasi', CURRENT_DATE + TIME '08:15'
FROM pasien p
WHERE p.nik = '7371010411900004';

-- isi tiap transaksi
-- semua pembelian di bawah adalah pilihan sendiri. obat bebas langsung disetujui,
-- obat keras (butuh resep) pada pesanan yang belum dikonfirmasi menunggu keputusan resepsionis
INSERT INTO detail_transaksi_obat (fk_transaksi_id, fk_obat_id, nama_obat, satuan, butuh_resep, jumlah, harga_satuan, subtotal, sumber, status_persetujuan)
SELECT t.id, o.id, o.nama_obat, o.satuan, o.butuh_resep, v.jumlah, o.harga, o.harga * v.jumlah,
  'mandiri',
  CASE WHEN t.status_transaksi = 'menunggu_konfirmasi' AND o.butuh_resep THEN 'menunggu' ELSE 'disetujui' END
FROM (VALUES
  ('7371014507990002', 'OBT-007', 1),
  ('7371014507990002', 'OBT-009', 1),
  ('7371015203950001', 'OBT-011', 2),
  ('7371016702870005', 'OBT-007', 1),
  ('7371010411900004', 'OBT-001', 2),
  ('7371010411900004', 'OBT-010', 1),
  ('7371010411900004', 'OBT-003', 1)
) AS v(nik, kode_obat, jumlah)
JOIN pasien p ON p.nik = v.nik
JOIN transaksi_obat t ON t.fk_pasien_id = p.id
JOIN obat o ON o.kode_obat = v.kode_obat;

COMMIT;