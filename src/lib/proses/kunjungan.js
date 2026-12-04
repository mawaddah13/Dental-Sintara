// aturan bisnis kunjungan: booking, walk-in, antrean, pembatalan, pemeriksaan (br-04 s/d br-07)
import { transaksiDb } from '../db';
import { ErrorAplikasi, opsiTeks, wajibBulat, wajibNik, wajibPilihan, wajibTanggal, wajibTelepon, wajibTeks } from '../validasi';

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

async function pasienIdDariUser(c, userId) {
  const { rows } = await c.query(`SELECT id FROM pasien WHERE fk_user_id = $1`, [userId]);
  if (!rows.length) throw new ErrorAplikasi('Profil pasien tidak ditemukan.', 404);
  return rows[0].id;
}

/**
 * inti pembuatan kunjungan: cek jadwal, hari, batas waktu, duplikasi & kuota (br-04).
 * kuota 2 pasien per sesi dan nomor antrean juga dijaga trigger database.
 */
async function buatKunjungan(c, { pasienId, jadwalId, tanggal, keluhan, jenis, diprosesOleh = null }) {
  await kunciTanggal(c, tanggal);
  const { rows: jr } = await c.query(
    `SELECT j.id, j.fk_dokter_id, j.hari_praktik, j.kuota_harian, j.status_jadwal, d.status_aktif, d.nama_dokter,
            ($2::DATE - CURRENT_DATE) AS selisih_hari,
            ($2::DATE + j.jam_selesai) <= LOCALTIMESTAMP AS sesi_lewat,
            ($2::DATE + j.jam_selesai - INTERVAL '1 hour') <= LOCALTIMESTAMP AS waktu_habis,
            DATE_PART('isodow', $2::DATE)::INT AS isodow
       FROM jadwal_layanan j JOIN dokter d ON d.id = j.fk_dokter_id
      WHERE j.id = $1 FOR UPDATE OF j`,
    [jadwalId, tanggal],
  );
  const j = jr[0];
  if (!j) throw new ErrorAplikasi('Jadwal praktik tidak ditemukan.', 404);
  if (j.status_jadwal !== 'aktif' || !j.status_aktif) throw new ErrorAplikasi('Jadwal praktik ini sedang tidak aktif.');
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
  // booking menunggu verifikasi (pending), walk-in langsung menunggu di klinik.
  // nomor antrean diisi otomatis oleh trigger database saat status bukan pending.
  let status = 'pending';
  if (jenis === 'walk-in') status = 'menunggu';
  const { rows } = await c.query(
    `INSERT INTO kunjungan (kode_kunjungan, fk_pasien_id, fk_dokter_id, fk_jadwal_id, tanggal_kunjungan,
                            keluhan, status_kunjungan, jenis_kunjungan, fk_diproses_oleh)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id`,
    [kode, pasienId, j.fk_dokter_id, jadwalId, tanggal, keluhan, status, jenis, diprosesOleh],
  );
  return ambilTiket(c, rows[0].id);
}

/** ringkasan kunjungan untuk tiket / bukti booking */
async function ambilTiket(c, id) {
  const { rows } = await c.query(
    `SELECT k.id, k.kode_kunjungan, TO_CHAR(k.tanggal_kunjungan, 'YYYY-MM-DD') AS tanggal_kunjungan,
            TO_CHAR(k.jam_mulai, 'HH24:MI') AS jam_mulai, TO_CHAR(k.jam_selesai, 'HH24:MI') AS jam_selesai,
            k.nomor_antrean, k.status_kunjungan, d.nama_dokter, d.spesialisasi
       FROM kunjungan k JOIN dokter d ON d.id = k.fk_dokter_id
      WHERE k.id = $1`,
    [id],
  );
  return rows[0];
}

/** pasien mengajukan booking, status awal pending */
export async function buatBooking(userId, b) {
  const jadwalId = wajibBulat(b.fk_jadwal_id, 'Sesi jadwal', { min: 1 });
  const tanggal = wajibTanggal(b.tanggal_kunjungan, 'Tanggal kunjungan');
  const keluhan = wajibTeks(b.keluhan, 'Keluhan', { maks: 1000, min: 5 });
  const kunjungan = await transaksiDb(async (c) =>
    buatKunjungan(c, { pasienId: await pasienIdDariUser(c, userId), jadwalId, tanggal, keluhan, jenis: 'booking' }),
  );
  return { message: `Booking ${kunjungan.kode_kunjungan} terkirim. Menunggu verifikasi resepsionis.`, kunjungan };
}

/** resepsionis mendaftarkan pasien walk-in (pasien lama atau pasien baru tanpa akun) */
export async function daftarWalkIn(userId, b) {
  const jadwalId = wajibBulat(b.fk_jadwal_id, 'Sesi jadwal', { min: 1 });
  const keluhan = wajibTeks(b.keluhan, 'Keluhan', { maks: 1000, min: 5 });
  const kunjungan = await transaksiDb(async (c) => {
    let pasienId = null;
    if (b.fk_pasien_id) pasienId = wajibBulat(b.fk_pasien_id, 'Pasien', { min: 1 });
    if (!pasienId) {
      const p = b.pasien_baru || {};
      const nik = wajibNik(p.nik);
      const { rows } = await c.query(
        `INSERT INTO pasien (nik, nama_pasien, tgl_lahir, jenis_kelamin, no_telepon, alamat, riwayat_alergi)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
        [
          nik,
          wajibTeks(p.nama_pasien, 'Nama pasien', { maks: 120, min: 3 }),
          wajibTanggal(p.tgl_lahir, 'Tanggal lahir'),
          wajibPilihan(p.jenis_kelamin, 'Jenis kelamin', ['L', 'P']),
          wajibTelepon(p.no_telepon),
          wajibTeks(p.alamat, 'Alamat', { maks: 500 }),
          opsiTeks(p.riwayat_alergi, 500) || 'Tidak ada',
        ],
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
      `SELECT id, status_kunjungan,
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
      // nomor antrean (1 atau 2 per sesi) diisi otomatis oleh trigger database
      const { rows: hasil } = await c.query(
        `UPDATE kunjungan SET status_kunjungan = 'terjadwal', fk_diproses_oleh = $2 WHERE id = $1 RETURNING nomor_antrean`,
        [id, userId],
      );
      return { message: `Booking disetujui. Nomor antrean ${hasil[0].nomor_antrean} diterbitkan.` };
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
      `SELECT k.id, k.fk_pasien_id, k.status_kunjungan,
              (k.tanggal_kunjungan + j.jam_mulai)::TIMESTAMPTZ - NOW() >= INTERVAL '24 hours' AS lebih_24_jam
         FROM kunjungan k JOIN jadwal_layanan j ON j.id = k.fk_jadwal_id
        WHERE k.id = $1 FOR UPDATE OF k`,
      [id],
    );
    const k = rows[0];
    if (!k) throw new ErrorAplikasi('Kunjungan tidak ditemukan.', 404);
    if (sesi.role === 'pasien') {
      if (k.fk_pasien_id !== (await pasienIdDariUser(c, sesi.uid))) throw new ErrorAplikasi('Kunjungan ini bukan milik Anda.', 403);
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
    await c.query(`UPDATE kunjungan SET status_kunjungan = 'batal', alasan_batal = $2, fk_diproses_oleh = $3 WHERE id = $1`, [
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
    const { rows: dr } = await c.query(`SELECT id FROM dokter WHERE fk_user_id = $1`, [userId]);
    if (!dr.length) throw new ErrorAplikasi('Profil dokter tidak ditemukan.', 404);
    const { rows } = await c.query(`SELECT id, fk_dokter_id, status_kunjungan FROM kunjungan WHERE id = $1 FOR UPDATE`, [kunjunganId]);
    const k = rows[0];
    if (!k) throw new ErrorAplikasi('Kunjungan tidak ditemukan.', 404);
    if (k.fk_dokter_id !== dr[0].id) throw new ErrorAplikasi('Kunjungan ini bukan pasien Anda.', 403);
    if (k.status_kunjungan !== 'diperiksa') throw new ErrorAplikasi('Hasil pemeriksaan hanya dapat diinput saat status kunjungan Diperiksa.');

    const { rows: lay } = await c.query(`SELECT id FROM layanan_gigi WHERE id = $1 AND is_active`, [layananId]);
    if (!lay.length) throw new ErrorAplikasi('Layanan tidak ditemukan / tidak aktif.');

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
    await c.query(
      `INSERT INTO pemeriksaan (fk_kunjungan_id, fk_layanan_id, diagnosa, tindakan_detail, catatan_dokter, resep_json)
       VALUES ($1, $2, $3, $4, $5, $6::JSONB)`,
      [kunjunganId, layananId, diagnosa, tindakan, catatan, JSON.stringify(resep)],
    );
    await c.query(`UPDATE kunjungan SET status_kunjungan = 'selesai', fk_diproses_oleh = $2 WHERE id = $1`, [kunjunganId, userId]);
  });
  return { message: 'Hasil pemeriksaan tersimpan. Kunjungan selesai.' };
}
