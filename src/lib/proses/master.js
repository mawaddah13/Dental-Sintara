// master data admin: jadwal praktik, katalog layanan gigi, master obat
import { satu, transaksiDb } from '../db';
import { HARI, KATEGORI_OBAT, KUNJUNGAN_AKTIF, SPESIALISASI, TRANSAKSI_AKTIF } from '../konstanta';
import {
  ErrorAplikasi,
  booleanBawaan,
  nilaiBoolean,
  opsiTeks,
  wajibAngka,
  wajibBulat,
  wajibJam,
  wajibPilihan,
  wajibTeks,
} from '../validasi';

/* jadwal praktik (br-03: bentrok jadwal dicegah trigger database) */

function dataJadwal(b) {
  const d = [
    wajibBulat(b.dokter_id, 'Dokter', { min: 1 }),
    wajibPilihan(b.hari_praktik, 'Hari praktik', HARI),
    wajibJam(b.jam_mulai, 'Jam mulai'),
    wajibJam(b.jam_selesai, 'Jam selesai'),
    wajibBulat(b.kuota_harian, 'Kuota harian', { min: 1, maks: 100 }),
    wajibPilihan(b.status_jadwal || 'aktif', 'Status jadwal', ['aktif', 'nonaktif']),
  ];
  if (d[3] <= d[2]) throw new ErrorAplikasi('Jam selesai harus lebih besar dari jam mulai.');
  return d;
}

/** id kosong = tambah, id terisi = ubah */
export async function simpanJadwal(id, b) {
  const nilai = dataJadwal(b);
  if (!id) {
    await satu(
      `INSERT INTO jadwal_layanan (dokter_id, hari_praktik, jam_mulai, jam_selesai, kuota_harian, status_jadwal)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      nilai,
    );
    return { message: 'Jadwal praktik berhasil ditambahkan.' };
  }
  const row = await satu(
    `UPDATE jadwal_layanan SET dokter_id = $2, hari_praktik = $3, jam_mulai = $4, jam_selesai = $5, kuota_harian = $6, status_jadwal = $7
      WHERE id = $1 RETURNING id`,
    [id, ...nilai],
  );
  if (!row) throw new ErrorAplikasi('Jadwal tidak ditemukan.', 404);
  return { message: 'Jadwal praktik diperbarui.' };
}

/**
 * jadwal hanya ditolak bila masih ada kunjungan berjalan (pending / terjadwal / menunggu / diperiksa).
 * kunjungan yang sudah selesai atau batal tetap ada di riwayat (hari & jam tersalin di kunjungan).
 */
export async function hapusJadwal(id) {
  await transaksiDb(async (c) => {
    // kunci baris jadwal supaya booking baru tidak menyelip saat pengecekan
    const { rows } = await c.query(`SELECT id FROM jadwal_layanan WHERE id = $1 FOR UPDATE`, [id]);
    if (rows.length === 0) throw new ErrorAplikasi('Jadwal tidak ditemukan.', 404);
    const { rows: aktif } = await c.query(
      `SELECT COUNT(*)::INT AS jumlah FROM kunjungan WHERE jadwal_id = $1 AND status_kunjungan = ANY($2::TEXT[])`,
      [id, KUNJUNGAN_AKTIF],
    );
    if (aktif[0].jumlah > 0) {
      throw new ErrorAplikasi(`Jadwal belum bisa dihapus: masih ada ${aktif[0].jumlah} kunjungan yang belum selesai atau dibatalkan.`);
    }
    await c.query(`DELETE FROM jadwal_layanan WHERE id = $1`, [id]);
  });
  return { message: 'Jadwal praktik dihapus. Riwayat kunjungan lama tetap tersimpan.' };
}

/* layanan gigi */

function dataLayanan(b) {
  return [
    wajibTeks(b.kode_layanan, 'Kode layanan', { maks: 20 }).toUpperCase(),
    wajibTeks(b.nama_layanan, 'Nama layanan', { min: 3, maks: 120 }),
    wajibPilihan(b.kategori_poli, 'Kategori poli', SPESIALISASI),
    opsiTeks(b.deskripsi, 1000),
    wajibAngka(b.estimasi_biaya, 'Estimasi biaya', { min: 0 }),
    booleanBawaan(b.is_active),
  ];
}

export async function simpanLayanan(id, b) {
  const nilai = dataLayanan(b);
  if (!id) {
    await satu(
      `INSERT INTO layanan_gigi (kode_layanan, nama_layanan, kategori_poli, deskripsi, estimasi_biaya, is_active)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      nilai,
    );
    return { message: 'Layanan berhasil ditambahkan.' };
  }
  const row = await satu(
    `UPDATE layanan_gigi SET kode_layanan = $2, nama_layanan = $3, kategori_poli = $4, deskripsi = $5, estimasi_biaya = $6, is_active = $7
      WHERE id = $1 RETURNING id`,
    [id, ...nilai],
  );
  if (!row) throw new ErrorAplikasi('Layanan tidak ditemukan.', 404);
  return { message: 'Layanan diperbarui.' };
}

/** layanan hanya tercatat pada pemeriksaan yang sudah selesai, jadi selalu boleh dihapus; rekam medis menyimpan nama layanannya */
export async function hapusLayanan(id) {
  const row = await satu(`DELETE FROM layanan_gigi WHERE id = $1 RETURNING id`, [id]);
  if (!row) throw new ErrorAplikasi('Layanan tidak ditemukan.', 404);
  return { message: 'Layanan dihapus. Rekam medis lama tetap menampilkan nama layanannya.' };
}

/* master obat (br-08: stok tidak boleh negatif) */

function dataObat(b) {
  return [
    wajibTeks(b.kode_obat, 'Kode obat', { maks: 25 }).toUpperCase(),
    wajibTeks(b.nama_obat, 'Nama obat', { min: 2, maks: 120 }),
    wajibPilihan(b.kategori_obat, 'Kategori obat', KATEGORI_OBAT),
    wajibTeks(b.satuan, 'Satuan', { maks: 25 }),
    wajibAngka(b.harga, 'Harga', { min: 0 }),
    wajibBulat(b.stok, 'Stok', { min: 0 }),
    nilaiBoolean(b.butuh_resep),
    booleanBawaan(b.is_active),
  ];
}

export async function simpanObat(id, b) {
  const nilai = dataObat(b);
  if (!id) {
    await satu(
      `INSERT INTO obat (kode_obat, nama_obat, kategori_obat, satuan, harga, stok, butuh_resep, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      nilai,
    );
    return { message: 'Obat berhasil ditambahkan.' };
  }
  const row = await satu(
    `UPDATE obat SET kode_obat = $2, nama_obat = $3, kategori_obat = $4, satuan = $5, harga = $6, stok = $7, butuh_resep = $8, is_active = $9
      WHERE id = $1 RETURNING id`,
    [id, ...nilai],
  );
  if (!row) throw new ErrorAplikasi('Obat tidak ditemukan.', 404);
  return { message: 'Data obat diperbarui.' };
}

/** obat ditolak hanya bila masih ada pesanan berjalan (menunggu konfirmasi / siap diambil); pesanan selesai/batal tetap di riwayat */
export async function hapusObat(id) {
  await transaksiDb(async (c) => {
    const { rows } = await c.query(`SELECT id FROM obat WHERE id = $1 FOR UPDATE`, [id]);
    if (rows.length === 0) throw new ErrorAplikasi('Obat tidak ditemukan.', 404);
    const { rows: aktif } = await c.query(
      `SELECT COUNT(DISTINCT t.id)::INT AS jumlah
         FROM detail_transaksi_obat dt JOIN transaksi_obat t ON t.id = dt.transaksi_id
        WHERE dt.obat_id = $1 AND t.status_transaksi = ANY($2::TEXT[])`,
      [id, TRANSAKSI_AKTIF],
    );
    if (aktif[0].jumlah > 0) {
      throw new ErrorAplikasi(`Obat belum bisa dihapus: masih ada ${aktif[0].jumlah} pesanan yang belum selesai atau dibatalkan.`);
    }
    await c.query(`DELETE FROM obat WHERE id = $1`, [id]);
  });
  return { message: 'Obat dihapus. Riwayat transaksi lama tetap tersimpan.' };
}