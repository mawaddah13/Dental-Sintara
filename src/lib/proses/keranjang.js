// aturan bisnis keranjang obat pasien (br-09)
// keranjang tersimpan di tabel keranjang_obat & detail_keranjang_obat, satu keranjang per pasien,
// sehingga isinya tetap ada setelah pasien keluar lalu masuk kembali, bahkan dari perangkat lain
import { banyak, satu, transaksiDb } from '../db';
import { ErrorAplikasi, wajibBulat } from '../validasi';

const KOSONG = { fk_kunjungan_id: null, kode_kunjungan: null, items: [] };
const JUMLAH_MAKS = 100;

/** batas jumlah satu baris keranjang: stok obat, dan jumlah resep bila obatnya dari resep dokter */
function batasJumlah(stok, maksResep) {
  let maks = Math.min(Number(stok), JUMLAH_MAKS);
  if (maksResep !== null && maksResep !== undefined) maks = Math.min(maks, Number(maksResep));
  return maks;
}

async function idPasienKeranjang(c, userId) {
  const { rows } = await c.query(`SELECT id FROM pasien WHERE fk_user_id = $1`, [userId]);
  if (!rows.length) throw new ErrorAplikasi('Profil pasien tidak ditemukan.', 404);
  return rows[0].id;
}

/** keranjang pasien dibuat sekali lalu dipakai terus, jadi barisnya cukup dipastikan ada */
async function pastikanKeranjang(c, pasienId) {
  const { rows } = await c.query(
    `INSERT INTO keranjang_obat (fk_pasien_id) VALUES ($1)
     ON CONFLICT (fk_pasien_id) DO UPDATE SET updated_at = NOW()
     RETURNING id, fk_kunjungan_id`,
    [pasienId],
  );
  return rows[0];
}

/** keranjang tidak lagi memuat obat resep, jadi penanda kunjungannya dilepas */
async function rapikanPenandaResep(c, keranjangId) {
  await c.query(
    `UPDATE keranjang_obat SET fk_kunjungan_id = NULL, updated_at = NOW()
      WHERE id = $1
        AND NOT EXISTS (SELECT 1 FROM detail_keranjang_obat WHERE fk_keranjang_id = $1 AND dari_resep)`,
    [keranjangId],
  );
}

/**
 * isi keranjang pasien beserta harga & stok obat terkini.
 * obat yang sudah dinonaktifkan admin tidak ditampilkan dan tidak ikut dihitung
 */
export async function ambilKeranjang(userId) {
  const pasien = await satu(`SELECT id FROM pasien WHERE fk_user_id = $1`, [userId]);
  if (!pasien) return { ...KOSONG };
  const keranjang = await satu(
    `SELECT kr.id, kr.fk_kunjungan_id, k.kode_kunjungan FROM keranjang_obat kr
       LEFT JOIN kunjungan k ON k.id = kr.fk_kunjungan_id
      WHERE kr.fk_pasien_id = $1`,
    [pasien.id],
  );
  if (!keranjang) return { ...KOSONG };
  const baris = await banyak(
    `SELECT d.fk_obat_id, o.nama_obat, o.satuan, o.harga, o.stok, o.butuh_resep, d.jumlah, d.dari_resep, d.maks_resep
       FROM detail_keranjang_obat d JOIN obat o ON o.id = d.fk_obat_id
      WHERE d.fk_keranjang_id = $1 AND o.is_active
      ORDER BY d.id`,
    [keranjang.id],
  );
  const items = baris.map((b) => ({
    fk_obat_id: b.fk_obat_id,
    nama_obat: b.nama_obat,
    satuan: b.satuan,
    harga: Number(b.harga),
    stok: b.stok,
    butuh_resep: b.butuh_resep,
    jumlah: b.jumlah,
    dari_resep: b.dari_resep,
    maks_resep: b.maks_resep,
  }));
  return { fk_kunjungan_id: keranjang.fk_kunjungan_id, kode_kunjungan: keranjang.kode_kunjungan, items };
}

/** pasien menambah satu obat dari katalog apotek */
export async function tambahItem(userId, obatIdRaw) {
  const obatId = wajibBulat(obatIdRaw, 'Obat', { min: 1 });
  return transaksiDb(async (c) => {
    const pasienId = await idPasienKeranjang(c, userId);
    const keranjang = await pastikanKeranjang(c, pasienId);
    const { rows: ob } = await c.query(`SELECT id, nama_obat, stok, is_active FROM obat WHERE id = $1`, [obatId]);
    if (!ob.length || !ob[0].is_active) throw new ErrorAplikasi('Obat tidak tersedia di katalog.', 404);
    const o = ob[0];
    if (o.stok <= 0) throw new ErrorAplikasi(`Stok ${o.nama_obat} sedang kosong.`);

    const { rows: ada } = await c.query(
      `SELECT id, jumlah, maks_resep FROM detail_keranjang_obat
        WHERE fk_keranjang_id = $1 AND fk_obat_id = $2 FOR UPDATE`,
      [keranjang.id, obatId],
    );
    if (!ada.length) {
      await c.query(
        `INSERT INTO detail_keranjang_obat (fk_keranjang_id, fk_obat_id, jumlah) VALUES ($1, $2, 1)`,
        [keranjang.id, obatId],
      );
    } else {
      const maks = batasJumlah(o.stok, ada[0].maks_resep);
      if (ada[0].jumlah >= maks) {
        if (ada[0].maks_resep !== null) throw new ErrorAplikasi(`Jumlah ${o.nama_obat} sudah sesuai resep dokter.`);
        throw new ErrorAplikasi(`Jumlah ${o.nama_obat} sudah mencapai batas stok (${maks}).`);
      }
      await c.query(`UPDATE detail_keranjang_obat SET jumlah = jumlah + 1 WHERE id = $1`, [ada[0].id]);
    }
    await c.query(`UPDATE keranjang_obat SET updated_at = NOW() WHERE id = $1`, [keranjang.id]);
    let message = `${o.nama_obat} masuk ke keranjang.`;
    if (o.butuh_resep) message = `${o.nama_obat} masuk ke keranjang. Obat keras perlu disetujui resepsionis.`;
    return { message };
  });
}

/** pasien menambah atau mengurangi jumlah satu obat di keranjang */
export async function ubahItem(userId, obatIdRaw, deltaRaw) {
  const obatId = wajibBulat(obatIdRaw, 'Obat', { min: 1 });
  const delta = wajibBulat(deltaRaw, 'Perubahan jumlah', { min: -JUMLAH_MAKS, maks: JUMLAH_MAKS });
  if (delta === 0) throw new ErrorAplikasi('Perubahan jumlah tidak boleh nol.');
  return transaksiDb(async (c) => {
    const pasienId = await idPasienKeranjang(c, userId);
    const { rows } = await c.query(
      `SELECT d.id, d.jumlah, d.maks_resep, d.fk_keranjang_id, o.nama_obat, o.stok, o.is_active
         FROM detail_keranjang_obat d
         JOIN keranjang_obat kr ON kr.id = d.fk_keranjang_id
         JOIN obat o ON o.id = d.fk_obat_id
        WHERE kr.fk_pasien_id = $1 AND d.fk_obat_id = $2 FOR UPDATE OF d`,
      [pasienId, obatId],
    );
    if (!rows.length) throw new ErrorAplikasi('Obat tersebut tidak ada di keranjang.', 404);
    const d = rows[0];
    if (!d.is_active) throw new ErrorAplikasi(`${d.nama_obat} tidak tersedia lagi di katalog.`);
    const maks = batasJumlah(d.stok, d.maks_resep);
    const jumlahBaru = Math.max(1, Math.min(maks, d.jumlah + delta));
    if (jumlahBaru === d.jumlah) {
      if (delta < 0) throw new ErrorAplikasi('Jumlah minimal 1. Gunakan tombol hapus untuk mengeluarkan obat.');
      if (d.maks_resep !== null) throw new ErrorAplikasi(`Jumlah ${d.nama_obat} sudah sesuai resep dokter.`);
      throw new ErrorAplikasi(`Jumlah ${d.nama_obat} sudah mencapai batas stok (${maks}).`);
    }
    await c.query(`UPDATE detail_keranjang_obat SET jumlah = $2 WHERE id = $1`, [d.id, jumlahBaru]);
    await c.query(`UPDATE keranjang_obat SET updated_at = NOW() WHERE id = $1`, [d.fk_keranjang_id]);
    return { message: `Jumlah ${d.nama_obat} menjadi ${jumlahBaru}.` };
  });
}

/** pasien mengeluarkan satu obat dari keranjang */
export async function hapusItem(userId, obatIdRaw) {
  const obatId = wajibBulat(obatIdRaw, 'Obat', { min: 1 });
  return transaksiDb(async (c) => {
    const pasienId = await idPasienKeranjang(c, userId);
    const { rows } = await c.query(
      `DELETE FROM detail_keranjang_obat d
        USING keranjang_obat kr
        WHERE kr.id = d.fk_keranjang_id AND kr.fk_pasien_id = $1 AND d.fk_obat_id = $2
        RETURNING d.fk_keranjang_id`,
      [pasienId, obatId],
    );
    if (!rows.length) throw new ErrorAplikasi('Obat tersebut tidak ada di keranjang.', 404);
    await rapikanPenandaResep(c, rows[0].fk_keranjang_id);
    return { message: 'Obat dikeluarkan dari keranjang.' };
  });
}

/** keranjang dibersihkan, dipakai pasien lewat tombol & setelah pesanan dibuat */
export async function kosongkanKeranjang(userId) {
  return transaksiDb(async (c) => {
    const pasienId = await idPasienKeranjang(c, userId);
    const { rows } = await c.query(`SELECT id FROM keranjang_obat WHERE fk_pasien_id = $1`, [pasienId]);
    if (!rows.length) return { message: 'Keranjang sudah kosong.' };
    await c.query(`DELETE FROM detail_keranjang_obat WHERE fk_keranjang_id = $1`, [rows[0].id]);
    await c.query(`UPDATE keranjang_obat SET fk_kunjungan_id = NULL, updated_at = NOW() WHERE id = $1`, [rows[0].id]);
    return { message: 'Keranjang dikosongkan.' };
  });
}

/**
 * tebus resep otomatis: isi keranjang diganti dengan obat resep kunjungan tersebut.
 * jumlah tiap obat dibatasi jumlah resep dokter lewat kolom maks_resep
 */
export async function tebusResep(userId, kunjunganIdRaw) {
  const kunjunganId = wajibBulat(kunjunganIdRaw, 'Kunjungan', { min: 1 });
  return transaksiDb(async (c) => {
    const pasienId = await idPasienKeranjang(c, userId);
    const { rows: pm } = await c.query(
      `SELECT pm.id FROM kunjungan k JOIN pemeriksaan pm ON pm.fk_kunjungan_id = k.id
        WHERE k.id = $1 AND k.fk_pasien_id = $2 AND k.status_kunjungan = 'selesai'`,
      [kunjunganId, pasienId],
    );
    if (!pm.length) throw new ErrorAplikasi('Resep dari kunjungan tersebut tidak ditemukan.', 404);

    const { rows: sudah } = await c.query(
      `SELECT kode_transaksi FROM transaksi_obat WHERE fk_kunjungan_id = $1 AND status_transaksi <> 'batal'`,
      [kunjunganId],
    );
    if (sudah.length) throw new ErrorAplikasi(`Resep ini sudah ditebus pada transaksi ${sudah[0].kode_transaksi}.`);

    const { rows: resep } = await c.query(
      `SELECT r.fk_obat_id, r.nama_obat, r.jumlah, o.stok, o.is_active FROM resep_obat r
         LEFT JOIN obat o ON o.id = r.fk_obat_id
        WHERE r.fk_pemeriksaan_id = $1 ORDER BY r.id`,
      [pm[0].id],
    );
    if (!resep.length) throw new ErrorAplikasi('Pemeriksaan ini tidak memuat resep obat.');

    const masuk = [];
    const habis = [];
    const siap = [];
    for (const r of resep) {
      if (r.fk_obat_id === null || !r.is_active || r.stok <= 0) {
        habis.push(r.nama_obat);
        continue;
      }
      masuk.push(r.nama_obat);
      siap.push({ fk_obat_id: r.fk_obat_id, jumlah: Math.min(r.jumlah, r.stok), maks_resep: r.jumlah });
    }
    if (!masuk.length) throw new ErrorAplikasi('Seluruh obat pada resep ini sedang kosong. Hubungi apotek klinik.');

    const keranjang = await pastikanKeranjang(c, pasienId);
    await c.query(`DELETE FROM detail_keranjang_obat WHERE fk_keranjang_id = $1`, [keranjang.id]);
    for (const s of siap) {
      await c.query(
        `INSERT INTO detail_keranjang_obat (fk_keranjang_id, fk_obat_id, jumlah, dari_resep, maks_resep)
         VALUES ($1, $2, $3, TRUE, $4)`,
        [keranjang.id, s.fk_obat_id, s.jumlah, s.maks_resep],
      );
    }
    await c.query(`UPDATE keranjang_obat SET fk_kunjungan_id = $2, updated_at = NOW() WHERE id = $1`, [keranjang.id, kunjunganId]);

    let message = 'Seluruh obat resep masuk ke keranjang.';
    if (habis.length) message = `Obat resep masuk ke keranjang. Stok habis, tidak dimasukkan: ${habis.join(', ')}.`;
    return { message, masuk, habis };
  });
}