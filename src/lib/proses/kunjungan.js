// aturan bisnis kunjungan: booking, walk-in, antrean, pembatalan, pemeriksaan (br-04 s/d br-07)
import { transaksiDb } from '../db';
import { layananDiizinkan } from '../konstanta';
import { tanggal as formatTanggal } from '../format';
import { ErrorAplikasi, PESAN_USIA_AKUN, USIA_MIN_AKUN, nilaiBoolean, opsiTeks, wajibBulat, wajibDataPasien, wajibPilihan, wajibTanggal, wajibTeks } from '../validasi';

const HARI_ISO = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

/** kunci per tanggal agar validasi kuota & penomoran antrean tidak balapan */
async function kunciTanggal(c, tanggal) {
  await c.query(`SELECT PG_ADVISORY_XACT_LOCK(HASHTEXT('kunjungan:' || $1::TEXT))`, [tanggal]);
}

async function kodeKunjunganBaru(c, tanggal) {
  const { rows } = await c.query(
    `SELECT 'KNJ-' || TO_CHAR($1::DATE, 'YYYYMMDD') || '-' ||
            LPAD((COALESCE(MAX(SUBSTRING(kode_kunjungan FROM '([0-9]+)$')::INT), 0) + 1)::TEXT, 3, '0') AS kode
       FROM kunjungan WHERE kode_kunjungan LIKE 'KNJ-' || TO_CHAR($1::DATE, 'YYYYMMDD') || '-%'`,
    [tanggal],
  );
  return rows[0].kode;
}

/**
 * nomor antrean berikutnya untuk satu sesi pada satu tanggal (1 atau 2).
 * nomor 1 dipakai lagi bila pemiliknya batal. constraint unique di database menjaga agar tidak dobel.
 */
async function nomorAntreanBaru(c, jadwalId, tanggal) {
  const { rows } = await c.query(
    `SELECT COUNT(*) FILTER (WHERE nomor_antrean = 1)::INT AS ada_satu, COALESCE(MAX(nomor_antrean), 0)::INT AS terbesar
       FROM kunjungan
      WHERE fk_jadwal_id = $1 AND tanggal_kunjungan = $2 AND status_kunjungan <> 'batal'`,
    [jadwalId, tanggal],
  );
  if (rows[0].ada_satu === 0) return 1;
  return rows[0].terbesar + 1;
}

/**
 * inti pembuatan kunjungan: cek jadwal, hari, batas waktu, duplikasi & kuota (br-04).
 * baris jadwal dikunci (for update) agar dua pendaftaran bersamaan tidak melebihi kuota 2 pasien per sesi.
 */
async function buatKunjungan(c, { pasienId, jadwalId, tanggal, keluhan, jenis, diprosesOleh = null, didaftarkanOleh = null }) {
  await kunciTanggal(c, tanggal);
  const { rows: jr } = await c.query(
    `SELECT j.id, j.fk_dokter_id, j.hari_praktik, j.jam_mulai, j.jam_selesai, j.kuota_harian, j.status_jadwal, d.status_aktif, d.nama_dokter,
            po.is_active AS poli_aktif, po.nama_poli,
            j.nonaktif_tanggal IS NOT NULL AS libur_sepekan, j.nonaktif_tanggal = $2::DATE AS libur_di_tanggal,
            ($2::DATE - CURRENT_DATE) AS selisih_hari,
            ($2::DATE + j.jam_selesai) <= LOCALTIMESTAMP AS sesi_lewat,
            ($2::DATE + j.jam_selesai - INTERVAL '1 hour') <= LOCALTIMESTAMP AS waktu_habis,
            DATE_PART('isodow', $2::DATE)::INT AS isodow
       FROM jadwal_layanan j JOIN dokter d ON d.id = j.fk_dokter_id
       JOIN poli po ON po.id = d.fk_poli_id
      WHERE j.id = $1 FOR UPDATE OF j`,
    [jadwalId, tanggal],
  );
  const j = jr[0];
  if (!j) throw new ErrorAplikasi('Jadwal praktik tidak ditemukan.', 404);
  if (!j.status_aktif) throw new ErrorAplikasi('Jadwal praktik ini sedang tidak aktif.');
  // poli nonaktif tidak menerima kunjungan baru (booking maupun walk-in)
  if (!j.poli_aktif) throw new ErrorAplikasi(`Poli ${j.nama_poli} sedang nonaktif dan tidak menerima kunjungan baru.`);
  // jadwal yang diliburkan sepekan hanya tutup pada tanggal liburnya, pekan lain tetap bisa dipesan
  if (j.status_jadwal !== 'aktif') {
    if (!j.libur_sepekan) throw new ErrorAplikasi('Jadwal praktik ini sedang tidak aktif.');
    if (j.libur_di_tanggal) throw new ErrorAplikasi(`${j.nama_dokter} libur pada sesi ini tanggal ${formatTanggal(tanggal)}. Silakan pilih tanggal atau sesi lain.`);
  }
  if (j.isodow === 7) throw new ErrorAplikasi('Klinik tutup pada hari Minggu.');
  if (HARI_ISO[j.isodow - 1] !== j.hari_praktik) {
    throw new ErrorAplikasi(`Tanggal yang dipilih jatuh pada hari ${HARI_ISO[j.isodow - 1]}, sedangkan sesi ini hari ${j.hari_praktik}.`);
  }
  if (j.selisih_hari < 0) throw new ErrorAplikasi('Tanggal kunjungan tidak boleh di masa lalu.');
  if (j.selisih_hari > 60) throw new ErrorAplikasi('Pemesanan hanya dapat dilakukan maksimal 60 hari ke depan.');
  if (jenis === 'walk-in') {
    if (j.selisih_hari !== 0) throw new ErrorAplikasi('Pasien walk-in hanya dapat didaftarkan untuk hari ini.');
    if (j.sesi_lewat) throw new ErrorAplikasi('Sesi praktik ini sudah berakhir.');
  }
  // booking hari ini ditutup 1 jam sebelum sesi berakhir
  if (jenis === 'booking' && j.waktu_habis) {
    throw new ErrorAplikasi('Waktu booking untuk sesi ini sudah habis (paling lambat 1 jam sebelum sesi berakhir). Pilih sesi lain.');
  }

  const { rows: dup } = await c.query(
    `SELECT 1 FROM kunjungan WHERE fk_pasien_id = $1 AND fk_dokter_id = $2 AND tanggal_kunjungan = $3 AND status_kunjungan <> 'batal'`,
    [pasienId, j.fk_dokter_id, tanggal],
  );
  if (dup.length) throw new ErrorAplikasi(`Pasien sudah memiliki jadwal dengan ${j.nama_dokter} pada tanggal tersebut.`);

  const { rows: kr } = await c.query(
    `SELECT COUNT(*)::INT AS terisi FROM kunjungan WHERE fk_jadwal_id = $1 AND tanggal_kunjungan = $2 AND status_kunjungan <> 'batal'`,
    [jadwalId, tanggal],
  );
  if (kr[0].terisi >= j.kuota_harian) {
    throw new ErrorAplikasi(`Kuota sesi ini sudah penuh (maksimal ${j.kuota_harian} pasien). Silakan pilih sesi atau tanggal lain.`);
  }

  const kode = await kodeKunjunganBaru(c, tanggal);
  // booking menunggu verifikasi (pending, belum ada nomor antrean), walk-in langsung menunggu di klinik
  let status = 'pending';
  let nomor = null;
  if (jenis === 'walk-in') {
    status = 'menunggu';
    nomor = await nomorAntreanBaru(c, jadwalId, tanggal);
  }
  // hari & jam sesi disalin ke kunjungan supaya riwayat tetap lengkap walau jadwalnya nanti dihapus
  const { rows } = await c.query(
    `INSERT INTO kunjungan (kode_kunjungan, fk_pasien_id, fk_dokter_id, fk_jadwal_id, hari_praktik, jam_mulai, jam_selesai,
                            tanggal_kunjungan, nomor_antrean, keluhan, status_kunjungan, jenis_kunjungan, fk_diproses_oleh, fk_didaftarkan_oleh)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
     RETURNING id`,
    [kode, pasienId, j.fk_dokter_id, jadwalId, j.hari_praktik, j.jam_mulai, j.jam_selesai, tanggal, nomor, keluhan, status, jenis, diprosesOleh, didaftarkanOleh],
  );
  return ambilTiket(c, rows[0].id);
}

/** ringkasan kunjungan untuk tiket / bukti booking */
async function ambilTiket(c, id) {
  const { rows } = await c.query(
    `SELECT k.id, k.kode_kunjungan, TO_CHAR(k.tanggal_kunjungan, 'YYYY-MM-DD') AS tanggal_kunjungan,
            TO_CHAR(k.jam_mulai, 'HH24:MI') AS jam_mulai, TO_CHAR(k.jam_selesai, 'HH24:MI') AS jam_selesai,
            k.nomor_antrean, k.status_kunjungan, d.nama_dokter, po.nama_poli AS spesialisasi,
            p.nama_pasien, (p.fk_user_id IS NOT NULL AND p.fk_user_id = k.fk_didaftarkan_oleh) AS untuk_diri_sendiri
       FROM kunjungan k
       JOIN dokter d ON d.id = k.fk_dokter_id
       JOIN poli po ON po.id = d.fk_poli_id
       JOIN pasien p ON p.id = k.fk_pasien_id
      WHERE k.id = $1`,
    [id],
  );
  return rows[0];
}

/** pasien mengajukan booking, status awal pending */
/**
 * pasien pemilik akun. bila akun belum punya baris pasien, dibuat dari biodata form (minimal 17 tahun).
 */
async function pasienDiriSendiri(c, userId, b) {
  const { rows } = await c.query(`SELECT id FROM pasien WHERE fk_user_id = $1`, [userId]);
  if (rows.length) return rows[0].id;
  const p = wajibDataPasien(b, { usiaMin: USIA_MIN_AKUN, pesanUsia: PESAN_USIA_AKUN });
  const { rows: baru } = await c.query(
    `INSERT INTO pasien (fk_user_id, nik, nama_pasien, tgl_lahir, jenis_kelamin, no_telepon, alamat, riwayat_alergi)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
    [userId, p.nik, p.nama, p.tglLahir, p.jk, p.telp, p.alamat, p.alergi],
  );
  return baru[0].id;
}

/**
 * pasien lain (anak / keluarga) yang didaftarkan lewat akun ini, minimal 1 tahun.
 * - nik sudah ada: pakai pasien tersebut. telepon/alamat/alergi diperbarui hanya bila pasien itu tidak punya akun sendiri.
 * - nik belum ada: buat pasien baru tanpa akun (fk_user_id null).
 */
async function pasienOrangLain(c, userId, b) {
  const p = wajibDataPasien(b);
  const { rows } = await c.query(`SELECT id, fk_user_id, nama_pasien FROM pasien WHERE nik = $1 FOR UPDATE`, [p.nik]);
  const lama = rows[0];
  if (!lama) {
    const { rows: baru } = await c.query(
      `INSERT INTO pasien (fk_user_id, nik, nama_pasien, tgl_lahir, jenis_kelamin, no_telepon, alamat, riwayat_alergi)
       VALUES (NULL, $1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [p.nik, p.nama, p.tglLahir, p.jk, p.telp, p.alamat, p.alergi],
    );
    return baru[0].id;
  }
  if (lama.fk_user_id === userId) {
    throw new ErrorAplikasi('NIK ini adalah NIK Anda sendiri. Centang "Saya mendaftarkan diri sendiri".');
  }
  // nama harus sama dengan data yang tersimpan, supaya tidak salah memakai identitas orang lain
  if (lama.nama_pasien.toLowerCase() !== p.nama.toLowerCase()) {
    throw new ErrorAplikasi('NIK sudah terdaftar dengan nama yang berbeda. Periksa kembali NIK dan nama pasien sesuai KTP/KK.');
  }
  if (lama.fk_user_id === null) {
    await c.query(`UPDATE pasien SET no_telepon = $2, alamat = $3, riwayat_alergi = $4 WHERE id = $1`, [lama.id, p.telp, p.alamat, p.alergi]);
  }
  return lama.id;
}

/**
 * pasien mengajukan booking untuk diri sendiri atau orang lain.
 * fk_didaftarkan_oleh selalu diisi id akun yang sedang login.
 */
export async function buatBooking(userId, b) {
  const jadwalId = wajibBulat(b.fk_jadwal_id, 'Sesi jadwal', { min: 1 });
  const tanggal = wajibTanggal(b.tanggal_kunjungan, 'Tanggal kunjungan');
  const keluhan = wajibTeks(b.keluhan, 'Keluhan', { maks: 1000, min: 5 });
  const diriSendiri = nilaiBoolean(b.untuk_diri_sendiri);
  const kunjungan = await transaksiDb(async (c) => {
    let pasienId = null;
    if (diriSendiri) pasienId = await pasienDiriSendiri(c, userId, b);
    if (!diriSendiri) pasienId = await pasienOrangLain(c, userId, b);
    return buatKunjungan(c, { pasienId, jadwalId, tanggal, keluhan, jenis: 'booking', didaftarkanOleh: userId });
  });
  let untuk = '';
  if (!kunjungan.untuk_diri_sendiri) untuk = ` untuk ${kunjungan.nama_pasien}`;
  return { message: `Booking ${kunjungan.kode_kunjungan}${untuk} terkirim. Menunggu verifikasi resepsionis.`, kunjungan };
}

/** resepsionis mendaftarkan pasien walk-in (pasien lama atau pasien baru tanpa akun). fk_didaftarkan_oleh dibiarkan null */
export async function daftarWalkIn(userId, b) {
  const jadwalId = wajibBulat(b.fk_jadwal_id, 'Sesi jadwal', { min: 1 });
  const keluhan = wajibTeks(b.keluhan, 'Keluhan', { maks: 1000, min: 5 });
  const kunjungan = await transaksiDb(async (c) => {
    let pasienId = null;
    if (b.fk_pasien_id) pasienId = wajibBulat(b.fk_pasien_id, 'Pasien', { min: 1 });
    if (!pasienId) {
      let isian = {};
      if (b.pasien_baru) isian = b.pasien_baru;
      const p = wajibDataPasien(isian);
      const { rows } = await c.query(
        `INSERT INTO pasien (nik, nama_pasien, tgl_lahir, jenis_kelamin, no_telepon, alamat, riwayat_alergi)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
        [p.nik, p.nama, p.tglLahir, p.jk, p.telp, p.alamat, p.alergi],
      );
      pasienId = rows[0].id;
    }
    const { rows: hari } = await c.query(`SELECT TO_CHAR(CURRENT_DATE, 'YYYY-MM-DD') AS d`);
    return buatKunjungan(c, { pasienId, jadwalId, tanggal: hari[0].d, keluhan, jenis: 'walk-in', diprosesOleh: userId });
  });
  return { message: `Pasien walk-in terdaftar dengan nomor antrean ${kunjungan.nomor_antrean}.`, kunjungan };
}

// alur status oleh resepsionis (br-06): status tujuan -> status asal yang diizinkan
const TRANSISI = { terjadwal: 'pending', menunggu: 'terjadwal', diperiksa: 'menunggu' };

export async function ubahStatusKunjungan(userId, id, status) {
  const target = wajibPilihan(status, 'Status', Object.keys(TRANSISI));
  return transaksiDb(async (c) => {
    const { rows: pre } = await c.query(`SELECT TO_CHAR(tanggal_kunjungan, 'YYYY-MM-DD') AS tgl FROM kunjungan WHERE id = $1`, [id]);
    if (!pre.length) throw new ErrorAplikasi('Kunjungan tidak ditemukan.', 404);
    await kunciTanggal(c, pre[0].tgl);
    const { rows } = await c.query(
      `SELECT id, status_kunjungan, fk_jadwal_id, TO_CHAR(tanggal_kunjungan, 'YYYY-MM-DD') AS tgl,
              tanggal_kunjungan = CURRENT_DATE AS hari_ini, tanggal_kunjungan < CURRENT_DATE AS lewat
         FROM kunjungan WHERE id = $1 FOR UPDATE`,
      [id],
    );
    const k = rows[0];
    if (k.status_kunjungan !== TRANSISI[target]) {
      throw new ErrorAplikasi(`Status hanya dapat diubah menjadi "${target}" dari status "${TRANSISI[target]}".`);
    }
    if (target === 'terjadwal') {
      if (k.lewat) throw new ErrorAplikasi('Tanggal kunjungan sudah lewat. Batalkan pengajuan ini.');
      // nomor antrean urut per sesi (1 atau 2)
      const nomor = await nomorAntreanBaru(c, k.fk_jadwal_id, k.tgl);
      await c.query(`UPDATE kunjungan SET status_kunjungan = 'terjadwal', nomor_antrean = $3, fk_diproses_oleh = $2 WHERE id = $1`, [id, userId, nomor]);
      return { message: `Booking disetujui. Nomor antrean ${nomor} diterbitkan.` };
    }
    if (!k.hari_ini) throw new ErrorAplikasi('Status kedatangan hanya dapat diperbarui pada hari kunjungan.');
    await c.query(`UPDATE kunjungan SET status_kunjungan = $2, fk_diproses_oleh = $3 WHERE id = $1`, [id, target, userId]);
    if (target === 'menunggu') return { message: 'Pasien ditandai hadir dan menunggu.' };
    return { message: 'Pasien dipersilakan masuk ruang periksa.' };
  });
}

/**
 * pembatalan (br-05)
 *  - pasien: status pending, atau terjadwal & minimal 24 jam sebelum jadwal dimulai
 *  - resepsionis: pending / terjadwal / menunggu
 */
export async function batalkanKunjungan(sesi, id, alasanInput) {
  const alasan = wajibTeks(alasanInput, 'Alasan pembatalan', { maks: 500, min: 3 });
  await transaksiDb(async (c) => {
    const { rows } = await c.query(
      `SELECT k.id, k.fk_pasien_id, k.fk_didaftarkan_oleh, k.status_kunjungan,
              (k.tanggal_kunjungan + j.jam_mulai)::TIMESTAMPTZ - NOW() >= INTERVAL '24 hours' AS lebih_24_jam
         FROM kunjungan k JOIN jadwal_layanan j ON j.id = k.fk_jadwal_id
        WHERE k.id = $1 FOR UPDATE OF k`,
      [id],
    );
    const k = rows[0];
    if (!k) throw new ErrorAplikasi('Kunjungan tidak ditemukan.', 404);
    if (sesi.role === 'pasien') {
      // boleh dibatalkan oleh pasiennya sendiri atau oleh akun yang mendaftarkannya
      const { rows: milik } = await c.query(`SELECT id FROM pasien WHERE fk_user_id = $1`, [sesi.uid]);
      let pasienSaya = null;
      if (milik.length) pasienSaya = milik[0].id;
      if (k.fk_pasien_id !== pasienSaya && k.fk_didaftarkan_oleh !== sesi.uid) throw new ErrorAplikasi('Kunjungan ini bukan milik Anda.', 403);
      const boleh = k.status_kunjungan === 'pending' || (k.status_kunjungan === 'terjadwal' && k.lebih_24_jam);
      if (!boleh) {
        if (k.status_kunjungan === 'terjadwal') {
          throw new ErrorAplikasi('Pembatalan mandiri hanya dapat dilakukan minimal 24 jam sebelum jadwal. Silakan hubungi resepsionis.');
        }
        throw new ErrorAplikasi('Kunjungan dengan status ini tidak dapat dibatalkan.');
      }
    } else if (!['pending', 'terjadwal', 'menunggu'].includes(k.status_kunjungan)) {
      throw new ErrorAplikasi('Kunjungan yang sedang/selesai diperiksa tidak dapat dibatalkan.');
    }
    // kunjungan batal melepas nomor antreannya
    await c.query(`UPDATE kunjungan SET status_kunjungan = 'batal', nomor_antrean = NULL, alasan_batal = $2, fk_diproses_oleh = $3 WHERE id = $1`, [
      id,
      alasan,
      sesi.uid,
    ]);
  });
  return { message: 'Kunjungan berhasil dibatalkan.' };
}

/** dokter menyimpan hasil pemeriksaan (br-07) lalu kunjungan menjadi selesai */
export async function simpanPemeriksaan(userId, b) {
  const kunjunganId = wajibBulat(b.fk_kunjungan_id, 'Kunjungan', { min: 1 });
  const layananId = wajibBulat(b.fk_layanan_id, 'Layanan / tindakan', { min: 1 });
  const diagnosa = wajibTeks(b.diagnosa, 'Diagnosa', { maks: 2000, min: 3 });
  const tindakan = wajibTeks(b.tindakan_detail, 'Rincian tindakan', { maks: 2000, min: 3 });
  const catatan = opsiTeks(b.catatan_dokter, 2000);
  let input = [];
  if (Array.isArray(b.resep)) input = b.resep;
  if (input.length > 20) throw new ErrorAplikasi('Maksimal 20 item obat dalam satu resep.');
  const resepRaw = input.map((r, i) => ({
    fk_obat_id: wajibBulat(r.fk_obat_id, `Obat baris ${i + 1}`, { min: 1 }),
    jumlah: wajibBulat(r.jumlah, `Jumlah obat baris ${i + 1}`, { min: 1, maks: 100 }),
    dosis: wajibTeks(r.dosis, `Aturan pakai baris ${i + 1}`, { maks: 200 }),
  }));
  if (new Set(resepRaw.map((r) => r.fk_obat_id)).size !== resepRaw.length) {
    throw new ErrorAplikasi('Obat yang sama tercantum lebih dari sekali dalam resep.');
  }

  await transaksiDb(async (c) => {
    const { rows: dr } = await c.query(
      `SELECT d.id, p.nama_poli AS spesialisasi FROM dokter d JOIN poli p ON p.id = d.fk_poli_id WHERE d.fk_user_id = $1`,
      [userId],
    );
    if (!dr.length) throw new ErrorAplikasi('Profil dokter tidak ditemukan.', 404);
    const { rows } = await c.query(`SELECT id, fk_dokter_id, status_kunjungan FROM kunjungan WHERE id = $1 FOR UPDATE`, [kunjunganId]);
    const k = rows[0];
    if (!k) throw new ErrorAplikasi('Kunjungan tidak ditemukan.', 404);
    if (k.fk_dokter_id !== dr[0].id) throw new ErrorAplikasi('Kunjungan ini bukan pasien Anda.', 403);
    if (k.status_kunjungan !== 'diperiksa') throw new ErrorAplikasi('Hasil pemeriksaan hanya dapat diinput saat status kunjungan Diperiksa.');

    const { rows: lay } = await c.query(
      `SELECT l.id, l.nama_layanan, p.nama_poli AS kategori_poli FROM layanan_gigi l JOIN poli p ON p.id = l.fk_poli_id
        WHERE l.id = $1 AND l.is_active`,
      [layananId],
    );
    if (!lay.length) throw new ErrorAplikasi('Layanan tidak ditemukan / tidak aktif.');
    // dokter hanya boleh mengerjakan layanan umum + layanan spesialisasinya sendiri
    if (!layananDiizinkan(dr[0].spesialisasi, lay[0].kategori_poli)) {
      throw new ErrorAplikasi(`${lay[0].nama_layanan} termasuk layanan ${lay[0].kategori_poli}, di luar kewenangan dokter ${dr[0].spesialisasi}. Rujuk ke dokter yang sesuai.`);
    }

    let resep = [];
    if (resepRaw.length) {
      const { rows: obat } = await c.query(`SELECT id, nama_obat, satuan FROM obat WHERE id = ANY($1::INTEGER[]) AND is_active`, [
        resepRaw.map((r) => r.fk_obat_id),
      ]);
      resep = resepRaw.map((r) => {
        const o = obat.find((x) => x.id === r.fk_obat_id);
        if (!o) throw new ErrorAplikasi('Ada obat resep yang tidak ditemukan / tidak aktif.');
        return { fk_obat_id: o.id, nama_obat: o.nama_obat, satuan: o.satuan, jumlah: r.jumlah, dosis: r.dosis };
      });
    }
    const { rows: pm } = await c.query(
      `INSERT INTO pemeriksaan (fk_kunjungan_id, fk_layanan_id, nama_layanan, diagnosa, tindakan_detail, catatan_dokter)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [kunjunganId, layananId, lay[0].nama_layanan, diagnosa, tindakan, catatan],
    );
    // satu baris resep_obat per obat. nama & satuan disalin supaya resep tetap terbaca walau obatnya dihapus
    for (const r of resep) {
      await c.query(
        `INSERT INTO resep_obat (fk_pemeriksaan_id, fk_obat_id, nama_obat, satuan, jumlah, dosis)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [pm[0].id, r.fk_obat_id, r.nama_obat, r.satuan, r.jumlah, r.dosis],
      );
    }
    await c.query(`UPDATE kunjungan SET status_kunjungan = 'selesai', fk_diproses_oleh = $2 WHERE id = $1`, [kunjunganId, userId]);
  });
  return { message: 'Hasil pemeriksaan tersimpan. Kunjungan selesai.' };
}