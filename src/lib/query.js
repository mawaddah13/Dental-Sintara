// semua query select (baca data) yang dipakai page.js & api route
import { banyak, query, satu } from './db';
import { urutanSql } from './filter';
import { HARI, KUNJUNGAN_AKTIF, STOK_MENIPIS, TRANSAKSI_AKTIF } from './konstanta';

const HARI_DAN_MINGGU = [...HARI, 'Minggu'];

/**
 * syarat sql sebuah jadwal (alias j) buka pada tanggal tertentu:
 * status aktif, atau sedang libur sepekan tetapi tanggalnya bukan tanggal libur tersebut
 */
function jadwalBuka(kolomTanggal) {
  return `(j.status_jadwal = 'aktif' OR (j.nonaktif_tanggal IS NOT NULL AND j.nonaktif_tanggal <> ${kolomTanggal}))`;
}

// jadwal yang tetap tampil di daftar dokter (aktif, atau hanya libur sepekan)
const JADWAL_TAMPIL = `(j.status_jadwal = 'aktif' OR j.nonaktif_tanggal IS NOT NULL)`;

/**
 * tanggal praktik terdekat (>= hari ini) untuk jadwal alias j. bila tanggal itu libur,
 * dipakai tanggal yang sama pada pekan berikutnya. $hari = parameter daftar hari senin-sabtu
 */
function tanggalTerdekatSql(parameterHari) {
  return `CROSS JOIN LATERAL (SELECT CURRENT_DATE + ((ARRAY_POSITION(${parameterHari}::TEXT[], j.hari_praktik)
                                  - EXTRACT(ISODOW FROM CURRENT_DATE)::INT + 7) % 7) AS tgl) nd0
       CROSS JOIN LATERAL (SELECT nd0.tgl + (CASE WHEN j.nonaktif_tanggal = nd0.tgl THEN 7 ELSE 0 END) AS tgl) nd`;
}

/**
 * jadwal yang diliburkan sepekan otomatis aktif kembali setelah tanggal liburnya lewat.
 * dijalankan setiap kali data jadwal dimuat, jadi admin tidak perlu mengaktifkan ulang
 */
export async function pulihkanJadwalLibur() {
  await query(
    `UPDATE jadwal_layanan SET status_jadwal = 'aktif', nonaktif_tanggal = NULL
      WHERE status_jadwal = 'nonaktif' AND nonaktif_tanggal < CURRENT_DATE`,
  );
}

/** pekan operasional aktif (senin - sabtu). hari minggu klinik tutup, jadi yang aktif adalah pekan berikutnya */
export async function ambilPekanAktif() {
  return satu(
    `SELECT TO_CHAR(DATE_TRUNC('week', CURRENT_DATE + 1), 'YYYY-MM-DD') AS senin,
            TO_CHAR(DATE_TRUNC('week', CURRENT_DATE + 1) + INTERVAL '5 days', 'YYYY-MM-DD') AS sabtu`,
  );
}

/** tanggal terdekat (mulai hari ini) untuk setiap hari praktik, contoh { senin: '2026-12-07', ... } */
export async function ambilTanggalTerdekatHari() {
  const rows = await banyak(
    `SELECT h.hari, TO_CHAR(CURRENT_DATE + ((h.urutan::INT - EXTRACT(ISODOW FROM CURRENT_DATE)::INT + 7) % 7), 'YYYY-MM-DD') AS tgl
       FROM UNNEST($1::TEXT[]) WITH ORDINALITY AS h(hari, urutan)`,
    [HARI],
  );
  const hasil = {};
  for (const r of rows) hasil[r.hari] = r.tgl;
  return hasil;
}

/* publik */

export async function ambilHariIni() {
  const row = await satu(`SELECT TO_CHAR(CURRENT_DATE, 'YYYY-MM-DD') AS d`);
  return row.d;
}

export async function ambilLayanan({ hanyaAktif = true } = {}) {
  return banyak(
    `SELECT l.id, l.kode_layanan, l.nama_layanan, l.fk_poli_id, p.nama_poli AS kategori_poli, l.deskripsi, l.estimasi_biaya, l.is_active
       FROM layanan_gigi l JOIN poli p ON p.id = l.fk_poli_id
      WHERE ($1::BOOLEAN = FALSE OR (l.is_active AND p.is_active)) ORDER BY l.kode_layanan`,
    [hanyaAktif],
  );
}

/**
 * master poli. jumlah_dokter & jumlah_layanan dipakai halaman admin untuk menentukan
 * apakah poli masih bisa dihapus (poli yang sudah dipakai hanya bisa dinonaktifkan)
 */
export async function daftarPoli({ hanyaAktif = false } = {}) {
  return banyak(
    `SELECT p.id, p.nama_poli, p.deskripsi, p.ikon, p.is_active,
            (SELECT COUNT(*) FROM dokter d WHERE d.fk_poli_id = p.id)::INT AS jumlah_dokter,
            (SELECT COUNT(*) FROM layanan_gigi l WHERE l.fk_poli_id = p.id)::INT AS jumlah_layanan,
            (SELECT COUNT(*) FROM layanan_gigi l WHERE l.fk_poli_id = p.id AND l.is_active)::INT AS layanan_aktif,
            (SELECT COUNT(*) FROM kunjungan k JOIN dokter d ON d.id = k.fk_dokter_id WHERE d.fk_poli_id = p.id)::INT AS jumlah_kunjungan,
            (SELECT COUNT(*) FROM pemeriksaan pm JOIN layanan_gigi l ON l.id = pm.fk_layanan_id WHERE l.fk_poli_id = p.id)::INT AS jumlah_pemeriksaan
       FROM poli p
      WHERE ($1::BOOLEAN = FALSE OR p.is_active)
      ORDER BY p.id`,
    [hanyaAktif],
  );
}

export async function ambilStatistikPublik() {
  return satu(
    `SELECT (SELECT COUNT(*) FROM dokter WHERE status_aktif)::INT AS total_dokter,
            (SELECT COUNT(*) FROM layanan_gigi WHERE is_active)::INT AS total_layanan,
            (SELECT COUNT(*) FROM pasien)::INT AS total_pasien,
            (SELECT COUNT(*) FROM kunjungan WHERE status_kunjungan = 'selesai')::INT AS total_selesai`,
  );
}

const URUT_DOKTER = { kode: 'd.kode_dokter', nama: 'd.nama_dokter', spesialisasi: 'p.nama_poli, d.nama_dokter' };

/** profil publik satu dokter aktif (halaman profil dokter). foto = path yang tersimpan di database */
export async function ambilProfilDokter(id) {
  return satu(
    `SELECT d.id, d.nama_dokter, p.nama_poli AS spesialisasi, p.deskripsi AS deskripsi_poli, d.foto,
            d.tahun_pengalaman, d.tentang, d.keahlian, d.prestasi
       FROM dokter d JOIN users u ON u.id = d.fk_user_id AND u.status_akun = 'active'
       JOIN poli p ON p.id = d.fk_poli_id AND p.is_active
      WHERE d.id = $1 AND d.status_aktif`,
    [id],
  );
}

/** dokter aktif + jadwal yang buka + sisa kuota pada tanggal praktik terdekat */
export async function ambilDokterDenganJadwal({ spesialisasi = '', hari = '', q = '', urut = 'kode' } = {}) {
  await pulihkanJadwalLibur();
  const dokter = await banyak(
    `SELECT d.id, d.kode_dokter, d.nama_dokter, p.nama_poli AS spesialisasi, d.foto
       FROM dokter d JOIN users u ON u.id = d.fk_user_id AND u.status_akun = 'active'
       JOIN poli p ON p.id = d.fk_poli_id AND p.is_active
      WHERE d.status_aktif
        AND ($1::TEXT = '' OR p.nama_poli = $1)
        AND ($2::TEXT = '' OR d.nama_dokter ILIKE '%' || $2 || '%')
        AND ($3::TEXT = '' OR EXISTS (SELECT 1 FROM jadwal_layanan j
                                       WHERE j.fk_dokter_id = d.id AND ${JADWAL_TAMPIL} AND j.hari_praktik = $3))
      ORDER BY ${urutanSql(urut, URUT_DOKTER, 'kode')}`,
    [spesialisasi, q.trim(), hari],
  );
  if (dokter.length === 0) return [];
  const jadwal = await banyak(
    `SELECT j.id, j.fk_dokter_id, j.hari_praktik, j.jam_mulai, j.jam_selesai, j.kuota_harian, nd.tgl AS tanggal_terdekat,
            j.kuota_harian - (SELECT COUNT(*) FROM kunjungan k WHERE k.fk_jadwal_id = j.id AND k.tanggal_kunjungan = nd.tgl
                                AND k.status_kunjungan <> 'batal')::INT AS sisa_kuota
       FROM jadwal_layanan j
       ${tanggalTerdekatSql('$1')}
      WHERE ${JADWAL_TAMPIL} AND j.fk_dokter_id = ANY($2::INTEGER[])
      ORDER BY ARRAY_POSITION($1::TEXT[], j.hari_praktik), j.jam_mulai`,
    [HARI, dokter.map((d) => d.id)],
  );
  return dokter.map((d) => ({ ...d, jadwal: jadwal.filter((j) => j.fk_dokter_id === d.id) }));
}

/**
 * sesi jadwal seorang dokter pada tanggal tertentu.
 * sisa_kuota = 2 dikurangi pendaftar yang tidak batal.
 * waktu_habis = booking hari ini ditutup 1 jam sebelum sesi berakhir (untuk tanggal berikutnya selalu false).
 */
export async function ambilSesiPadaTanggal(dokterId, tanggal) {
  await pulihkanJadwalLibur();
  return banyak(
    `SELECT j.id, j.hari_praktik, j.jam_mulai, j.jam_selesai, j.kuota_harian,
            j.kuota_harian - (SELECT COUNT(*) FROM kunjungan k WHERE k.fk_jadwal_id = j.id AND k.tanggal_kunjungan = $3::DATE
                                AND k.status_kunjungan <> 'batal')::INT AS sisa_kuota,
            ($3::DATE + j.jam_selesai - INTERVAL '1 hour') <= LOCALTIMESTAMP AS waktu_habis
       FROM jadwal_layanan j
      WHERE j.fk_dokter_id = $2 AND ${jadwalBuka('$3::DATE')}
        AND j.hari_praktik = ($1::TEXT[])[DATE_PART('isodow', $3::DATE)::INT]
        AND EXISTS (SELECT 1 FROM dokter d JOIN poli p ON p.id = d.fk_poli_id WHERE d.id = j.fk_dokter_id AND p.is_active)
      ORDER BY j.jam_mulai`,
    [HARI_DAN_MINGGU, dokterId, tanggal],
  );
}

/**
 * jadwal & kuota semua dokter pada satu tanggal (halaman jadwal dokter resepsionis, baca saja).
 * libur = jadwal diliburkan admin tepat pada tanggal itu. sisa_kuota = kuota dikurangi pendaftar yang tidak batal.
 * hanya dokter yang menerima pasien, akunnya aktif, dan poli-nya aktif
 */
export async function ambilJadwalPadaTanggal({ tanggal, poliId = null, dokterId = null }) {
  await pulihkanJadwalLibur();
  return banyak(
    `SELECT j.id, j.fk_dokter_id, d.nama_dokter, d.foto, p.id AS fk_poli_id, p.nama_poli AS spesialisasi,
            TO_CHAR(j.jam_mulai, 'HH24:MI') AS jam_mulai, TO_CHAR(j.jam_selesai, 'HH24:MI') AS jam_selesai, j.kuota_harian,
            COALESCE(j.nonaktif_tanggal = $1::DATE, FALSE) AS libur,
            j.kuota_harian - (SELECT COUNT(*) FROM kunjungan k WHERE k.fk_jadwal_id = j.id AND k.tanggal_kunjungan = $1::DATE
                                AND k.status_kunjungan <> 'batal')::INT AS sisa_kuota,
            ($1::DATE + j.jam_selesai) <= LOCALTIMESTAMP AS sudah_lewat
       FROM jadwal_layanan j
       JOIN dokter d ON d.id = j.fk_dokter_id AND d.status_aktif
       JOIN users u ON u.id = d.fk_user_id AND u.status_akun = 'active'
       JOIN poli p ON p.id = d.fk_poli_id AND p.is_active
      WHERE ${JADWAL_TAMPIL}
        AND j.hari_praktik = ($2::TEXT[])[DATE_PART('isodow', $1::DATE)::INT]
        AND ($3::INTEGER IS NULL OR p.id = $3)
        AND ($4::INTEGER IS NULL OR d.id = $4)
      ORDER BY d.nama_dokter, j.jam_mulai`,
    [tanggal, HARI_DAN_MINGGU, poliId, dokterId],
  );
}

/** dokter yang menerima pasien (pilihan filter jadwal resepsionis) */
export async function daftarDokterAktif() {
  return banyak(
    `SELECT d.id, d.nama_dokter, p.nama_poli AS spesialisasi
       FROM dokter d JOIN users u ON u.id = d.fk_user_id AND u.status_akun = 'active'
       JOIN poli p ON p.id = d.fk_poli_id AND p.is_active
      WHERE d.status_aktif
      ORDER BY d.nama_dokter`,
  );
}

/** semua sesi praktik aktif hari ini + sisa kuota */
export async function ambilSesiHariIni({ dokterId = null } = {}) {
  await pulihkanJadwalLibur();
  return banyak(
    `SELECT j.id, j.fk_dokter_id, j.jam_mulai, j.jam_selesai, j.kuota_harian, d.nama_dokter, p.nama_poli AS spesialisasi,
            j.kuota_harian - (SELECT COUNT(*) FROM kunjungan k WHERE k.fk_jadwal_id = j.id AND k.tanggal_kunjungan = CURRENT_DATE
                                AND k.status_kunjungan <> 'batal')::INT AS sisa_kuota,
            (CURRENT_DATE + j.jam_selesai)::TIMESTAMPTZ <= NOW() AS sudah_lewat
       FROM jadwal_layanan j JOIN dokter d ON d.id = j.fk_dokter_id AND d.status_aktif
       JOIN poli p ON p.id = d.fk_poli_id
      WHERE ${jadwalBuka('CURRENT_DATE')} AND j.hari_praktik = ($1::TEXT[])[EXTRACT(ISODOW FROM CURRENT_DATE)::INT]
        AND ($2::INTEGER IS NULL OR j.fk_dokter_id = $2)
        -- daftar walk-in (tanpa dokter tertentu) tidak menampilkan poli nonaktif, dashboard dokter tetap tampil
        AND ($2::INTEGER IS NOT NULL OR p.is_active)
      ORDER BY j.jam_mulai, d.nama_dokter`,
    [HARI_DAN_MINGGU, dokterId],
  );
}

const URUT_OBAT = {
  kode: 'o.kode_obat',
  nama: 'o.nama_obat',
  stok_sedikit: 'o.stok, o.nama_obat',
  harga_rendah: 'o.harga, o.nama_obat',
  harga_tinggi: 'o.harga DESC, o.nama_obat',
};

/** katalog obat. stok: '' | 'menipis' | 'habis'. dipakai = semua transaksi, aktif = transaksi yang belum selesai/batal (menghalangi hapus) */
export async function ambilObat({ hanyaAktif = true, kategori = '', q = '', stok = '', urut = 'nama' } = {}) {
  return banyak(
    `SELECT o.id, o.kode_obat, o.nama_obat, o.kategori_obat, o.satuan, o.harga, o.stok, o.butuh_resep, o.is_active,
            (SELECT COUNT(*) FROM detail_transaksi_obat dt WHERE dt.fk_obat_id = o.id)::INT AS dipakai,
            (SELECT COUNT(*) FROM detail_transaksi_obat dt JOIN transaksi_obat t ON t.id = dt.fk_transaksi_id
              WHERE dt.fk_obat_id = o.id AND t.status_transaksi = ANY($6::TEXT[]))::INT AS aktif
       FROM obat o
      WHERE ($1::BOOLEAN = FALSE OR o.is_active)
        AND ($2::TEXT = '' OR o.kategori_obat = $2)
        AND ($3::TEXT = '' OR o.nama_obat ILIKE '%' || $3 || '%' OR o.kode_obat ILIKE '%' || $3 || '%')
        AND ($4::TEXT = '' OR ($4 = 'habis' AND o.stok <= 0) OR ($4 = 'menipis' AND o.stok > 0 AND o.stok <= $5))
      ORDER BY ${urutanSql(urut, URUT_OBAT, 'nama')}`,
    [hanyaAktif, kategori, q.trim(), stok, STOK_MENIPIS, TRANSAKSI_AKTIF],
  );
}

/* kunjungan */

const URUT_KUNJUNGAN = {
  terbaru: 'k.tanggal_kunjungan DESC, k.id DESC',
  terlama: 'k.tanggal_kunjungan, k.id',
  antrean: 'k.tanggal_kunjungan, d.nama_dokter, k.nomor_antrean NULLS LAST',
  pasien: 'ps.nama_pasien, k.tanggal_kunjungan DESC',
};

/** daftar kunjungan + kolom bisa_batal_mandiri (br-05: pending, atau terjadwal & minimal 24 jam lagi) */
export async function daftarKunjungan({ pasienId = null, milikUserId = null, dokterId = null, dari = null, sampai = null, status = null, tanggal = null, q = '', urut = 'terbaru', limit = 300 } = {}) {
  return banyak(
    `SELECT k.id, k.kode_kunjungan, k.tanggal_kunjungan, k.nomor_antrean, k.keluhan, k.alasan_batal,
            k.status_kunjungan, k.jenis_kunjungan,
            COALESCE(j.hari_praktik, k.hari_praktik) AS hari_praktik, COALESCE(j.jam_mulai, k.jam_mulai) AS jam_mulai,
            COALESCE(j.jam_selesai, k.jam_selesai) AS jam_selesai,
            d.id AS fk_dokter_id, d.nama_dokter, po.nama_poli AS spesialisasi,
            ps.id AS fk_pasien_id, ps.nama_pasien, ps.no_rekam_medis, ps.no_telepon, ps.riwayat_alergi,
            TRIM(ps.nik) AS nik, ps.tgl_lahir, ps.jenis_kelamin, ps.alamat, (ps.fk_user_id IS NOT NULL) AS pasien_punya_akun,
            (ps.fk_user_id IS NOT NULL AND ps.fk_user_id = $9) AS untuk_diri_sendiri,
            (k.status_kunjungan = 'pending'
              OR (k.status_kunjungan = 'terjadwal'
                  AND (k.tanggal_kunjungan + COALESCE(j.jam_mulai, k.jam_mulai))::TIMESTAMPTZ - NOW() >= INTERVAL '24 hours')) AS bisa_batal_mandiri
       FROM kunjungan k
       LEFT JOIN jadwal_layanan j ON j.id = k.fk_jadwal_id
       JOIN dokter d ON d.id = k.fk_dokter_id
       JOIN poli po ON po.id = d.fk_poli_id
       JOIN pasien ps ON ps.id = k.fk_pasien_id
      WHERE ($1::INTEGER IS NULL OR k.fk_pasien_id = $1)
        AND ($9::INTEGER IS NULL OR k.fk_didaftarkan_oleh = $9 OR ps.fk_user_id = $9)
        AND ($2::INTEGER IS NULL OR k.fk_dokter_id = $2)
        AND ($3::DATE IS NULL OR k.tanggal_kunjungan >= $3)
        AND ($4::DATE IS NULL OR k.tanggal_kunjungan <= $4)
        AND ($5::TEXT IS NULL OR k.status_kunjungan = $5)
        AND ($6::DATE IS NULL OR k.tanggal_kunjungan = $6)
        AND ($7::TEXT = '' OR ps.nama_pasien ILIKE '%' || $7 || '%' OR ps.no_rekam_medis = UPPER($7)
             OR k.kode_kunjungan = UPPER($7) OR d.nama_dokter ILIKE '%' || $7 || '%')
      ORDER BY ${urutanSql(urut, URUT_KUNJUNGAN, 'terbaru')}
      LIMIT $8`,
    [pasienId, dokterId, dari, sampai, status, tanggal, q.trim(), limit, milikUserId],
  );
}

export async function ambilStatAntrean() {
  return satu(
    `SELECT (SELECT COUNT(*) FROM kunjungan WHERE status_kunjungan = 'pending' AND tanggal_kunjungan >= CURRENT_DATE)::INT AS pending,
            (SELECT COUNT(*) FROM kunjungan WHERE tanggal_kunjungan = CURRENT_DATE AND status_kunjungan <> 'batal')::INT AS hari_ini,
            (SELECT COUNT(*) FROM kunjungan WHERE tanggal_kunjungan = CURRENT_DATE AND status_kunjungan = 'menunggu')::INT AS menunggu,
            (SELECT COUNT(*) FROM transaksi_obat WHERE status_transaksi IN ('menunggu_konfirmasi','siap_diambil'))::INT AS pesanan`,
  );
}

const URUT_RIWAYAT = { terbaru: 'k.tanggal_kunjungan DESC, k.id DESC', terlama: 'k.tanggal_kunjungan, k.id' };

/**
 * melengkapi satu baris resep_obat dengan harga & stok terkini dari master obat.
 * obat yang sudah dihapus tetap terbaca karena nama & satuannya tersimpan di baris resep
 */
function lengkapiResep(item, daftarObat) {
  let obatId = null;
  if (item.fk_obat_id !== null && item.fk_obat_id !== undefined) obatId = Number(item.fk_obat_id);
  const o = daftarObat.find((x) => x.id === obatId);
  const hasil = {
    fk_obat_id: obatId,
    nama_obat: item.nama_obat,
    satuan: item.satuan,
    harga: 0,
    stok: 0,
    butuh_resep: true,
    tersedia: false,
    jumlah: Number(item.jumlah),
    dosis: item.dosis,
  };
  if (o) {
    hasil.nama_obat = o.nama_obat;
    hasil.satuan = o.satuan;
    hasil.harga = Number(o.harga);
    hasil.stok = o.stok;
    hasil.butuh_resep = o.butuh_resep;
    hasil.tersedia = true;
  }
  return hasil;
}

/** riwayat konsultasi pasien (kunjungan selesai + hasil pemeriksaan + status tebus resep) */
export async function ambilRiwayatKonsul({ pasienId, dari = null, sampai = null, urut = 'terbaru' }) {
  const rows = await banyak(
    `SELECT k.id, k.kode_kunjungan, k.tanggal_kunjungan, k.keluhan, d.nama_dokter, po.nama_poli AS spesialisasi,
            COALESCE(l.nama_layanan, pm.nama_layanan) AS nama_layanan, pm.diagnosa, pm.tindakan_detail, pm.catatan_dokter,
            pm.id AS fk_pemeriksaan_id, t.kode_transaksi AS tebus_kode, t.status_transaksi AS tebus_status
       FROM kunjungan k
       JOIN pemeriksaan pm ON pm.fk_kunjungan_id = k.id
       JOIN dokter d ON d.id = k.fk_dokter_id
       JOIN poli po ON po.id = d.fk_poli_id
       LEFT JOIN layanan_gigi l ON l.id = pm.fk_layanan_id
       LEFT JOIN LATERAL (SELECT kode_transaksi, status_transaksi FROM transaksi_obat
                           WHERE fk_kunjungan_id = k.id AND status_transaksi <> 'batal' ORDER BY id DESC LIMIT 1) t ON TRUE
      WHERE k.fk_pasien_id = $1 AND k.status_kunjungan = 'selesai'
        AND ($2::DATE IS NULL OR k.tanggal_kunjungan >= $2)
        AND ($3::DATE IS NULL OR k.tanggal_kunjungan <= $3)
      ORDER BY ${urutanSql(urut, URUT_RIWAYAT, 'terbaru')}`,
    [pasienId, dari, sampai],
  );
  if (rows.length === 0) return [];
  const [daftarObat, barisResep] = await Promise.all([
    banyak(`SELECT id, nama_obat, satuan, harga, stok, butuh_resep FROM obat WHERE is_active`),
    banyak(
      `SELECT fk_pemeriksaan_id, fk_obat_id, nama_obat, satuan, jumlah, dosis FROM resep_obat
        WHERE fk_pemeriksaan_id = ANY($1::INTEGER[]) ORDER BY id`,
      [rows.map((r) => r.fk_pemeriksaan_id)],
    ),
  ]);
  return rows.map((r) => ({
    ...r,
    resep: barisResep.filter((x) => x.fk_pemeriksaan_id === r.fk_pemeriksaan_id).map((item) => lengkapiResep(item, daftarObat)),
  }));
}

/** detail satu kunjungan untuk halaman pemeriksaan dokter */
export async function ambilDetailPemeriksaan(kunjunganId) {
  const kunjungan = await satu(
    `SELECT k.id, k.kode_kunjungan, k.tanggal_kunjungan, k.nomor_antrean, k.keluhan, k.status_kunjungan, k.fk_dokter_id,
            COALESCE(j.jam_mulai, k.jam_mulai) AS jam_mulai, COALESCE(j.jam_selesai, k.jam_selesai) AS jam_selesai, po.nama_poli AS spesialisasi,
            ps.id AS fk_pasien_id, ps.nama_pasien, ps.no_rekam_medis, ps.tgl_lahir, ps.jenis_kelamin, ps.no_telepon, ps.riwayat_alergi
       FROM kunjungan k LEFT JOIN jadwal_layanan j ON j.id = k.fk_jadwal_id JOIN dokter d ON d.id = k.fk_dokter_id
       JOIN poli po ON po.id = d.fk_poli_id
       JOIN pasien ps ON ps.id = k.fk_pasien_id
      WHERE k.id = $1`,
    [kunjunganId],
  );
  if (!kunjungan) return null;
  const [riwayat, hasil] = await Promise.all([
    banyak(
      `SELECT k.kode_kunjungan, k.tanggal_kunjungan, d.nama_dokter, COALESCE(l.nama_layanan, pm.nama_layanan) AS nama_layanan, pm.diagnosa,
              (SELECT STRING_AGG(r.nama_obat, ', ' ORDER BY r.id) FROM resep_obat r WHERE r.fk_pemeriksaan_id = pm.id) AS resep_nama
         FROM pemeriksaan pm JOIN kunjungan k ON k.id = pm.fk_kunjungan_id JOIN dokter d ON d.id = k.fk_dokter_id
         LEFT JOIN layanan_gigi l ON l.id = pm.fk_layanan_id
        WHERE k.fk_pasien_id = $1 AND k.id <> $2 ORDER BY k.tanggal_kunjungan DESC LIMIT 10`,
      [kunjungan.fk_pasien_id, kunjungan.id],
    ),
    satu(
      `SELECT pm.id, pm.diagnosa, pm.tindakan_detail, pm.catatan_dokter, COALESCE(l.nama_layanan, pm.nama_layanan) AS nama_layanan
         FROM pemeriksaan pm LEFT JOIN layanan_gigi l ON l.id = pm.fk_layanan_id WHERE pm.fk_kunjungan_id = $1`,
      [kunjungan.id],
    ),
  ]);
  if (!hasil) return { kunjungan, riwayat, hasil: null };
  const resep = await banyak(
    `SELECT fk_obat_id, nama_obat, satuan, jumlah, dosis FROM resep_obat WHERE fk_pemeriksaan_id = $1 ORDER BY id`,
    [hasil.id],
  );
  return { kunjungan, riwayat, hasil: { ...hasil, resep } };
}

export async function ambilRiwayatPemeriksaanDokter({ dokterId, dari = null, sampai = null, q = '', urut = 'terbaru' }) {
  return banyak(
    `SELECT k.id, k.kode_kunjungan, k.tanggal_kunjungan, ps.nama_pasien, ps.no_rekam_medis,
            COALESCE(l.nama_layanan, pm.nama_layanan) AS nama_layanan, pm.diagnosa,
            (SELECT COUNT(*) FROM resep_obat r WHERE r.fk_pemeriksaan_id = pm.id)::INT AS jumlah_resep
       FROM pemeriksaan pm JOIN kunjungan k ON k.id = pm.fk_kunjungan_id JOIN pasien ps ON ps.id = k.fk_pasien_id
       LEFT JOIN layanan_gigi l ON l.id = pm.fk_layanan_id
      WHERE k.fk_dokter_id = $1
        AND ($2::DATE IS NULL OR k.tanggal_kunjungan >= $2)
        AND ($3::DATE IS NULL OR k.tanggal_kunjungan <= $3)
        AND ($4::TEXT = '' OR ps.nama_pasien ILIKE '%' || $4 || '%' OR ps.no_rekam_medis = UPPER($4))
      ORDER BY ${urutanSql(urut, URUT_RIWAYAT, 'terbaru')}
      LIMIT 300`,
    [dokterId, dari, sampai, q.trim()],
  );
}

/** semua jadwal milik satu dokter + sisa kuota tanggal terdekat */
export async function ambilJadwalDokter(dokterId) {
  await pulihkanJadwalLibur();
  return banyak(
    `SELECT j.id, j.hari_praktik, j.jam_mulai, j.jam_selesai, j.kuota_harian, j.status_jadwal,
            TO_CHAR(j.nonaktif_tanggal, 'YYYY-MM-DD') AS nonaktif_tanggal, nd.tgl AS tanggal_terdekat,
            j.kuota_harian - (SELECT COUNT(*) FROM kunjungan k WHERE k.fk_jadwal_id = j.id AND k.tanggal_kunjungan = nd.tgl
                                AND k.status_kunjungan <> 'batal')::INT AS sisa_kuota
       FROM jadwal_layanan j
       ${tanggalTerdekatSql('$2')}
      WHERE j.fk_dokter_id = $1
      ORDER BY ARRAY_POSITION($2::TEXT[], j.hari_praktik), j.jam_mulai`,
    [dokterId, HARI],
  );
}

/* pasien */

export async function ambilProfilPasien(userId) {
  return satu(
    `SELECT p.id, p.no_rekam_medis, TRIM(p.nik) AS nik, p.nama_pasien, p.tgl_lahir, p.jenis_kelamin, p.no_telepon,
            p.alamat, COALESCE(p.riwayat_alergi, 'Tidak ada') AS riwayat_alergi, p.created_at, u.email,
            (SELECT COUNT(*) FROM kunjungan k WHERE k.fk_pasien_id = p.id AND k.status_kunjungan = 'selesai')::INT AS total_selesai,
            (SELECT COUNT(*) FROM kunjungan k WHERE k.fk_pasien_id = p.id AND k.status_kunjungan = ANY($2::TEXT[]))::INT AS total_aktif
       FROM pasien p JOIN users u ON u.id = p.fk_user_id WHERE p.fk_user_id = $1`,
    [userId, KUNJUNGAN_AKTIF],
  );
}

export async function cariPasien(q) {
  if (!q || q.trim().length < 2) return [];
  return banyak(
    `SELECT id, no_rekam_medis, TRIM(nik) AS nik, nama_pasien, tgl_lahir, no_telepon, riwayat_alergi
       FROM pasien
      WHERE no_rekam_medis = UPPER($1::TEXT) OR nik = $1::TEXT OR nama_pasien ILIKE '%' || $1::TEXT || '%'
      ORDER BY nama_pasien LIMIT 10`,
    [q.trim()],
  );
}

/* transaksi obat */

const URUT_TRANSAKSI = {
  terbaru: 't.tanggal_transaksi DESC',
  terlama: 't.tanggal_transaksi',
  total_tinggi: 't.total_harga DESC',
  total_rendah: 't.total_harga',
};

export async function daftarTransaksi({ pasienId = null, status = null, q = '', urut = 'terbaru', limit = 200 } = {}) {
  return banyak(
    `SELECT t.id, t.kode_transaksi, t.total_harga, t.status_transaksi, t.tanggal_transaksi, t.fk_kunjungan_id, t.alasan_batal,
            ps.nama_pasien, ps.no_rekam_medis, k.kode_kunjungan, u.nama_lengkap AS diproses_oleh_nama,
            COALESCE(JSON_AGG(JSON_BUILD_OBJECT(
              'fk_obat_id', o.id, 'nama_obat', COALESCE(o.nama_obat, dt.nama_obat), 'satuan', COALESCE(o.satuan, dt.satuan),
              'stok', COALESCE(o.stok, 0), 'butuh_resep', COALESCE(o.butuh_resep, dt.butuh_resep, FALSE),
              'jumlah', dt.jumlah, 'harga_satuan', dt.harga_satuan, 'subtotal', dt.subtotal,
              'detail_id', dt.id, 'sumber', dt.sumber, 'status_persetujuan', dt.status_persetujuan, 'alasan_tolak', dt.alasan_tolak
            ) ORDER BY COALESCE(o.nama_obat, dt.nama_obat)) FILTER (WHERE dt.id IS NOT NULL), '[]') AS items
       FROM transaksi_obat t
       JOIN pasien ps ON ps.id = t.fk_pasien_id
       LEFT JOIN kunjungan k ON k.id = t.fk_kunjungan_id
       LEFT JOIN users u ON u.id = t.fk_diproses_oleh
       LEFT JOIN detail_transaksi_obat dt ON dt.fk_transaksi_id = t.id
       LEFT JOIN obat o ON o.id = dt.fk_obat_id
      WHERE ($1::INTEGER IS NULL OR t.fk_pasien_id = $1)
        AND ($2::TEXT IS NULL OR t.status_transaksi = $2)
        AND ($3::TEXT = '' OR ps.nama_pasien ILIKE '%' || $3 || '%' OR t.kode_transaksi = UPPER($3) OR ps.no_rekam_medis = UPPER($3))
      GROUP BY t.id, ps.id, k.id, u.id
      ORDER BY ${urutanSql(urut, URUT_TRANSAKSI, 'terbaru')}
      LIMIT $4`,
    [pasienId, status, q.trim(), limit],
  );
}

/* admin */

const URUT_PENGGUNA = {
  role: "ARRAY_POSITION(ARRAY['admin','resepsionis','dokter','pasien'], u.role), u.nama_lengkap",
  nama: 'u.nama_lengkap',
  terbaru: 'u.created_at DESC',
};

/**
 * daftar akun. proses_aktif = jumlah kunjungan / pesanan obat yang belum selesai milik akun ini
 * (akun dengan proses aktif tidak boleh dinonaktifkan)
 */
export async function daftarPengguna({ role = '', status = '', q = '', urut = 'role' } = {}) {
  return banyak(
    `SELECT u.id, u.nama_lengkap, u.email, u.role, u.status_akun, u.created_at,
            d.id AS fk_dokter_id, d.kode_dokter, d.fk_poli_id, po.nama_poli AS spesialisasi, d.no_telepon AS telp_dokter, d.status_aktif,
            d.foto, d.tahun_pengalaman, d.tentang, d.keahlian, d.prestasi,
            p.no_rekam_medis, p.id AS fk_pasien_id, TRIM(p.nik) AS nik, p.tgl_lahir, p.jenis_kelamin, p.no_telepon AS telp_pasien, p.alamat,
            COALESCE(p.riwayat_alergi, 'Tidak ada') AS riwayat_alergi,
            (COALESCE((SELECT COUNT(*) FROM kunjungan k WHERE k.fk_pasien_id = p.id AND k.status_kunjungan = ANY($4::TEXT[])), 0)
             + COALESCE((SELECT COUNT(*) FROM transaksi_obat t WHERE t.fk_pasien_id = p.id AND t.status_transaksi = ANY($5::TEXT[])), 0)
             + COALESCE((SELECT COUNT(*) FROM kunjungan k WHERE k.fk_dokter_id = d.id AND k.status_kunjungan = ANY($4::TEXT[])), 0)
            )::INT AS proses_aktif
       FROM users u LEFT JOIN dokter d ON d.fk_user_id = u.id LEFT JOIN poli po ON po.id = d.fk_poli_id
       LEFT JOIN pasien p ON p.fk_user_id = u.id
      WHERE ($1::TEXT = '' OR u.role = $1)
        AND ($2::TEXT = '' OR u.status_akun = $2)
        AND ($3::TEXT = '' OR u.nama_lengkap ILIKE '%' || $3 || '%' OR u.email ILIKE '%' || $3 || '%')
      ORDER BY ${urutanSql(urut, URUT_PENGGUNA, 'role')}`,
    [role, status, q.trim(), KUNJUNGAN_AKTIF, TRANSAKSI_AKTIF],
  );
}

/** usulan kode layanan berikutnya, contoh lyn-24 (dipakai form tambah poli & layanan) */
export async function ambilKodeLayananBerikut() {
  const row = await satu(
    `SELECT 'LYN-' || LPAD((COALESCE(MAX(SUBSTRING(kode_layanan FROM '([0-9]+)$')::INT), 0) + 1)::TEXT, 2, '0') AS kode FROM layanan_gigi`,
  );
  return row.kode;
}

export async function ambilKodeDokterBerikut() {
  const row = await satu(
    `SELECT 'DOK-DS-' || LPAD((COALESCE(MAX(SUBSTRING(kode_dokter FROM '([0-9]+)$')::INT), 0) + 1)::TEXT, 2, '0') AS kode FROM dokter`,
  );
  return row.kode;
}

const URUT_PASIEN = {
  terbaru: 'p.created_at DESC',
  nama: 'p.nama_pasien',
  rm: 'p.id',
};

// biodata lengkap pasien untuk form edit data pasien (resepsionis & admin)
const KOLOM_BIODATA = `p.id, p.no_rekam_medis, TRIM(p.nik) AS nik, p.nama_pasien, p.tgl_lahir, p.jenis_kelamin, p.no_telepon, p.alamat,
            COALESCE(p.riwayat_alergi, 'Tidak ada') AS riwayat_alergi, p.created_at, (p.fk_user_id IS NOT NULL) AS punya_akun`;

/** semua pasien (punya akun maupun tidak) untuk halaman data pasien resepsionis */
export async function daftarPasien({ q = '', akun = '', urut = 'terbaru' } = {}) {
  return banyak(
    `SELECT ${KOLOM_BIODATA}, u.email,
            (SELECT COUNT(*) FROM kunjungan k WHERE k.fk_pasien_id = p.id AND k.status_kunjungan <> 'batal')::INT AS jumlah_kunjungan
       FROM pasien p
       LEFT JOIN users u ON u.id = p.fk_user_id
      WHERE ($1::TEXT = '' OR p.nama_pasien ILIKE '%' || $1 || '%' OR p.nik = $1 OR p.no_rekam_medis = UPPER($1) OR p.no_telepon LIKE '%' || $1 || '%')
        AND ($2::TEXT = '' OR ($2 = 'punya' AND p.fk_user_id IS NOT NULL) OR ($2 = 'tanpa' AND p.fk_user_id IS NULL))
      ORDER BY ${urutanSql(urut, URUT_PASIEN, 'terbaru')}
      LIMIT 300`,
    [q.trim(), akun],
  );
}

export async function daftarPasienWalkIn() {
  return banyak(
    `SELECT ${KOLOM_BIODATA} FROM pasien p WHERE p.fk_user_id IS NULL ORDER BY p.created_at DESC LIMIT 100`,
  );
}

const URUT_JADWAL = {
  dokter: 'd.nama_dokter, ARRAY_POSITION($3::TEXT[], j.hari_praktik), j.jam_mulai',
  hari: 'ARRAY_POSITION($3::TEXT[], j.hari_praktik), j.jam_mulai, d.nama_dokter',
  kuota: 'j.kuota_harian DESC, d.nama_dokter',
};

/** dipakai = semua kunjungan pada jadwal ini, aktif = kunjungan yang belum selesai/batal (menghalangi hapus) */
export async function daftarJadwalAdmin({ dokterId = null, hari = '', urut = 'dokter' } = {}) {
  await pulihkanJadwalLibur();
  return banyak(
    `SELECT j.id, j.fk_dokter_id, j.hari_praktik, TO_CHAR(j.jam_mulai, 'HH24:MI') AS jam_mulai,
            TO_CHAR(j.jam_selesai, 'HH24:MI') AS jam_selesai, j.kuota_harian, j.status_jadwal,
            TO_CHAR(j.nonaktif_tanggal, 'YYYY-MM-DD') AS nonaktif_tanggal,
            d.nama_dokter, p.nama_poli AS spesialisasi, (SELECT COUNT(*) FROM kunjungan k WHERE k.fk_jadwal_id = j.id)::INT AS dipakai,
            (SELECT COUNT(*) FROM kunjungan k WHERE k.fk_jadwal_id = j.id AND k.status_kunjungan = ANY($4::TEXT[]))::INT AS aktif
       FROM jadwal_layanan j JOIN dokter d ON d.id = j.fk_dokter_id JOIN poli p ON p.id = d.fk_poli_id
      WHERE ($1::INTEGER IS NULL OR j.fk_dokter_id = $1) AND ($2::TEXT = '' OR j.hari_praktik = $2)
        AND CARDINALITY($3::TEXT[]) > 0
      ORDER BY ${urutanSql(urut, URUT_JADWAL, 'dokter')}`,
    [dokterId, hari, HARI, KUNJUNGAN_AKTIF],
  );
}

export async function daftarDokterRingkas() {
  return banyak(
    `SELECT d.id, d.nama_dokter, p.nama_poli AS spesialisasi FROM dokter d JOIN poli p ON p.id = d.fk_poli_id ORDER BY d.nama_dokter`,
  );
}

const URUT_LAYANAN = {
  kode: 'l.kode_layanan',
  nama: 'l.nama_layanan',
  biaya_rendah: 'l.estimasi_biaya, l.nama_layanan',
  biaya_tinggi: 'l.estimasi_biaya DESC, l.nama_layanan',
};

export async function daftarLayananAdmin({ poli = '', q = '', urut = 'kode' } = {}) {
  return banyak(
    `SELECT l.id, l.kode_layanan, l.nama_layanan, l.fk_poli_id, p.nama_poli AS kategori_poli, p.is_active AS poli_aktif,
            l.deskripsi, l.estimasi_biaya, l.is_active,
            (SELECT COUNT(*) FROM pemeriksaan pm WHERE pm.fk_layanan_id = l.id)::INT AS dipakai,
            (SELECT COUNT(*) FROM layanan_gigi lx WHERE lx.fk_poli_id = l.fk_poli_id)::INT AS layanan_satu_poli
       FROM layanan_gigi l JOIN poli p ON p.id = l.fk_poli_id
      WHERE ($1::TEXT = '' OR p.nama_poli = $1)
        AND ($2::TEXT = '' OR l.nama_layanan ILIKE '%' || $2 || '%' OR l.kode_layanan ILIKE '%' || $2 || '%')
      ORDER BY ${urutanSql(urut, URUT_LAYANAN, 'kode')}`,
    [poli, q.trim()],
  );
}

/* laporan */

/**
 * periode laporan dari url, bawaan: awal bulan ini sampai hari ini.
 * ikut dikirim senin - sabtu pekan berjalan (hari minggu ikut pekan yang baru selesai) untuk tombol pintas pekan ini
 */
export async function ambilPeriodeLaporan(sp = {}) {
  const bawaan = await satu(
    `SELECT TO_CHAR(DATE_TRUNC('month', CURRENT_DATE), 'YYYY-MM-DD') AS dari, TO_CHAR(CURRENT_DATE, 'YYYY-MM-DD') AS sampai,
            TO_CHAR(DATE_TRUNC('week', CURRENT_DATE), 'YYYY-MM-DD') AS senin,
            TO_CHAR(DATE_TRUNC('week', CURRENT_DATE) + INTERVAL '5 days', 'YYYY-MM-DD') AS sabtu`,
  );
  let dari = bawaan.dari;
  let sampai = bawaan.sampai;
  const pekanIni = { dari: bawaan.senin, sampai: bawaan.sabtu };
  if (typeof sp.dari === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(sp.dari)) dari = sp.dari;
  if (typeof sp.sampai === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(sp.sampai)) sampai = sp.sampai;
  if (dari > sampai) return { dari: sampai, sampai: dari, pekanIni };
  return { dari, sampai, pekanIni };
}

export async function ambilLaporan({ dari, sampai }) {
  const p = [dari, sampai];
  const [ringkasan, perDokter, perLayanan, penjualanObat, harian, stokMenipis, rekapObatPekan] = await Promise.all([
    satu(
      `SELECT (SELECT COUNT(*) FROM pasien)::INT AS total_pasien,
              (SELECT COUNT(*) FROM kunjungan WHERE tanggal_kunjungan = CURRENT_DATE AND status_kunjungan <> 'batal')::INT AS kunjungan_hari_ini,
              (SELECT COUNT(*) FROM kunjungan WHERE DATE_TRUNC('month', tanggal_kunjungan) = DATE_TRUNC('month', CURRENT_DATE)
                                               AND status_kunjungan <> 'batal')::INT AS kunjungan_bulan_ini,
              (SELECT COUNT(*) FROM kunjungan WHERE tanggal_kunjungan BETWEEN $1 AND $2 AND status_kunjungan <> 'batal')::INT AS kunjungan_periode,
              (SELECT COUNT(*) FROM kunjungan WHERE tanggal_kunjungan BETWEEN $1 AND $2 AND status_kunjungan = 'selesai')::INT AS selesai_periode,
              (SELECT COUNT(*) FROM kunjungan WHERE tanggal_kunjungan BETWEEN $1 AND $2 AND status_kunjungan = 'batal')::INT AS batal_periode,
              (SELECT COALESCE(SUM(total_harga), 0) FROM transaksi_obat
                WHERE status_transaksi = 'selesai' AND tanggal_transaksi::DATE BETWEEN $1 AND $2) AS penjualan_obat_periode`,
      p,
    ),
    banyak(
      `SELECT d.nama_dokter, COUNT(k.id) FILTER (WHERE k.status_kunjungan <> 'batal')::INT AS total
         FROM dokter d LEFT JOIN kunjungan k ON k.fk_dokter_id = d.id AND k.tanggal_kunjungan BETWEEN $1 AND $2
        GROUP BY d.id ORDER BY total DESC, d.nama_dokter`,
      p,
    ),
    banyak(
      `SELECT COALESCE(l.nama_layanan, pm.nama_layanan, 'Layanan dihapus') AS nama_layanan, COUNT(pm.id)::INT AS total
         FROM pemeriksaan pm JOIN kunjungan k ON k.id = pm.fk_kunjungan_id AND k.tanggal_kunjungan BETWEEN $1 AND $2
         LEFT JOIN layanan_gigi l ON l.id = pm.fk_layanan_id
        GROUP BY COALESCE(l.nama_layanan, pm.nama_layanan, 'Layanan dihapus') ORDER BY total DESC, nama_layanan`,
      p,
    ),
    banyak(
      `SELECT COALESCE(o.nama_obat, dt.nama_obat, 'Obat dihapus') AS nama_obat, SUM(dt.jumlah)::INT AS qty, SUM(dt.subtotal) AS omzet
         FROM detail_transaksi_obat dt JOIN transaksi_obat t ON t.id = dt.fk_transaksi_id LEFT JOIN obat o ON o.id = dt.fk_obat_id
        WHERE t.status_transaksi = 'selesai' AND dt.status_persetujuan <> 'ditolak' AND t.tanggal_transaksi::DATE BETWEEN $1 AND $2
        GROUP BY COALESCE(o.nama_obat, dt.nama_obat, 'Obat dihapus') ORDER BY omzet DESC`,
      p,
    ),
    banyak(
      `SELECT g.tgl::DATE AS tanggal, COUNT(k.id)::INT AS total
         FROM GENERATE_SERIES(CURRENT_DATE - 13, CURRENT_DATE, INTERVAL '1 day') g(tgl)
         LEFT JOIN kunjungan k ON k.tanggal_kunjungan = g.tgl::DATE AND k.status_kunjungan <> 'batal'
        GROUP BY g.tgl ORDER BY g.tgl`,
    ),
    banyak(`SELECT kode_obat, nama_obat, stok FROM obat WHERE is_active AND stok <= $1 ORDER BY stok, nama_obat`, [STOK_MENIPIS]),
    // rekap penjualan obat per hari selama 6 hari operasional (senin - sabtu) pada pekan tanggal akhir periode
    banyak(
      `SELECT TO_CHAR(g.tgl, 'YYYY-MM-DD') AS tanggal, COUNT(DISTINCT t.id)::INT AS transaksi,
              COALESCE(SUM(dt.jumlah), 0)::INT AS qty, COALESCE(SUM(dt.subtotal), 0) AS omzet
         FROM GENERATE_SERIES(DATE_TRUNC('week', $1::DATE), DATE_TRUNC('week', $1::DATE) + INTERVAL '5 days', INTERVAL '1 day') g(tgl)
         LEFT JOIN transaksi_obat t ON t.tanggal_transaksi::DATE = g.tgl::DATE AND t.status_transaksi = 'selesai'
         LEFT JOIN detail_transaksi_obat dt ON dt.fk_transaksi_id = t.id AND dt.status_persetujuan <> 'ditolak'
        GROUP BY g.tgl ORDER BY g.tgl`,
      [sampai],
    ),
  ]);
  return { ringkasan, perDokter, perLayanan, penjualanObat, harian, stokMenipis, rekapObatPekan };
}