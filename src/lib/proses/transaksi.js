// aturan bisnis transaksi obat: checkout keranjang / tebus resep & verifikasi pesanan (br-08)
import { transaksiDb } from '../db';
import { ErrorAplikasi, wajibBulat, wajibPilihan } from '../validasi';

/** pasien checkout, body: { fk_kunjungan_id (opsional), items: [{ fk_obat_id, jumlah }] } */
export async function checkout(userId, b) {
  let daftar = [];
  if (Array.isArray(b.items)) daftar = b.items;
  const items = daftar.map((it, i) => ({
    fk_obat_id: wajibBulat(it.fk_obat_id, `Obat baris ${i + 1}`, { min: 1 }),
    jumlah: wajibBulat(it.jumlah, `Jumlah baris ${i + 1}`, { min: 1, maks: 100 }),
  }));
  if (!items.length) throw new ErrorAplikasi('Keranjang masih kosong.');
  if (new Set(items.map((i) => i.fk_obat_id)).size !== items.length) throw new ErrorAplikasi('Ada obat ganda di keranjang.');
  let kunjunganId = null;
  if (b.fk_kunjungan_id) kunjunganId = wajibBulat(b.fk_kunjungan_id, 'Kunjungan', { min: 1 });

  const trx = await transaksiDb(async (c) => {
    const { rows: pr } = await c.query(`SELECT id FROM pasien WHERE fk_user_id = $1`, [userId]);
    if (!pr.length) throw new ErrorAplikasi('Profil pasien tidak ditemukan.', 404);
    const pasienId = pr[0].id;

    const { rows: obat } = await c.query(
      `SELECT id, nama_obat, satuan, harga, stok, butuh_resep, is_active FROM obat WHERE id = ANY($1::INTEGER[])`,
      [items.map((i) => i.fk_obat_id)],
    );

    let resep = null;
    if (kunjunganId) {
      const { rows } = await c.query(
        `SELECT pm.resep_json FROM kunjungan k JOIN pemeriksaan pm ON pm.fk_kunjungan_id = k.id
          WHERE k.id = $1 AND k.fk_pasien_id = $2 AND k.status_kunjungan = 'selesai'`,
        [kunjunganId, pasienId],
      );
      if (!rows.length) throw new ErrorAplikasi('Resep dari kunjungan tersebut tidak ditemukan.');
      resep = rows[0].resep_json || [];
      const { rows: sudah } = await c.query(
        `SELECT kode_transaksi FROM transaksi_obat WHERE fk_kunjungan_id = $1 AND status_transaksi <> 'batal'`,
        [kunjunganId],
      );
      if (sudah.length) throw new ErrorAplikasi(`Resep ini sudah ditebus pada transaksi ${sudah[0].kode_transaksi}.`);
    }

    let total = 0;
    const detail = items.map((it) => {
      const o = obat.find((x) => x.id === it.fk_obat_id);
      if (!o || !o.is_active) throw new ErrorAplikasi('Ada obat yang tidak tersedia lagi di katalog.');
      if (it.jumlah > o.stok) throw new ErrorAplikasi(`Stok ${o.nama_obat} tidak mencukupi (tersisa ${o.stok}).`);
      if (o.butuh_resep) {
        let r = null;
        if (resep) r = resep.find((x) => Number(x.fk_obat_id) === o.id);
        if (!r) throw new ErrorAplikasi(`${o.nama_obat} adalah obat resep dan hanya dapat dibeli melalui Tebus Resep.`);
        if (it.jumlah > Number(r.jumlah)) throw new ErrorAplikasi(`Jumlah ${o.nama_obat} melebihi resep dokter (maksimal ${r.jumlah}).`);
      }
      const subtotal = Number(o.harga) * it.jumlah;
      total += subtotal;
      // nama, satuan & status resep disalin supaya riwayat tetap terbaca walau obatnya nanti dihapus
      return { ...it, nama_obat: o.nama_obat, satuan: o.satuan, butuh_resep: o.butuh_resep, harga: Number(o.harga), subtotal };
    });

    await c.query(`SELECT PG_ADVISORY_XACT_LOCK(HASHTEXT('transaksi:' || CURRENT_DATE::TEXT))`);
    const { rows: kr } = await c.query(
      `SELECT 'TRX-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-' ||
              LPAD((COALESCE(MAX(SUBSTRING(kode_transaksi FROM '([0-9]+)$')::INT), 0) + 1)::TEXT, 3, '0') AS kode
         FROM transaksi_obat WHERE kode_transaksi LIKE 'TRX-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-%'`,
    );
    const { rows: tr } = await c.query(
      `INSERT INTO transaksi_obat (kode_transaksi, fk_pasien_id, fk_kunjungan_id, total_harga)
       VALUES ($1, $2, $3, $4) RETURNING id, kode_transaksi, total_harga, status_transaksi`,
      [kr[0].kode, pasienId, kunjunganId, total],
    );
    for (const d of detail) {
      await c.query(
        `INSERT INTO detail_transaksi_obat (fk_transaksi_id, fk_obat_id, nama_obat, satuan, butuh_resep, jumlah, harga_satuan, subtotal)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [tr[0].id, d.fk_obat_id, d.nama_obat, d.satuan, d.butuh_resep, d.jumlah, d.harga, d.subtotal],
      );
    }
    return tr[0];
  });

  return {
    message: `Pesanan ${trx.kode_transaksi} dibuat. Silakan bayar & ambil obat di kasir klinik.`,
    transaksi: trx,
  };
}

const TRANSISI = {
  siap_diambil: ['menunggu_konfirmasi'],
  selesai: ['siap_diambil'],
  batal: ['menunggu_konfirmasi', 'siap_diambil'],
};

/** alur: menunggu_konfirmasi -> siap_diambil -> selesai (stok berkurang atomik) atau batal */
export async function ubahStatusTransaksi(sesi, id, status) {
  const target = wajibPilihan(status, 'Status', Object.keys(TRANSISI));
  const message = await transaksiDb(async (c) => {
    const { rows } = await c.query(
      `SELECT id, fk_pasien_id, kode_transaksi, status_transaksi FROM transaksi_obat WHERE id = $1 FOR UPDATE`,
      [id],
    );
    const t = rows[0];
    if (!t) throw new ErrorAplikasi('Transaksi tidak ditemukan.', 404);

    if (sesi.role === 'pasien') {
      const { rows: pr } = await c.query(`SELECT id FROM pasien WHERE fk_user_id = $1`, [sesi.uid]);
      if (pr.length === 0 || t.fk_pasien_id !== pr[0].id) throw new ErrorAplikasi('Transaksi ini bukan milik Anda.', 403);
      if (target !== 'batal' || t.status_transaksi !== 'menunggu_konfirmasi') {
        throw new ErrorAplikasi('Pesanan hanya dapat dibatalkan selama masih menunggu konfirmasi.');
      }
    } else if (!TRANSISI[target].includes(t.status_transaksi)) {
      throw new ErrorAplikasi('Perubahan status pesanan tidak sesuai alur.');
    }

    const { rows: items } = await c.query(
      `SELECT dt.fk_obat_id, dt.jumlah, o.nama_obat, o.stok
         FROM detail_transaksi_obat dt JOIN obat o ON o.id = dt.fk_obat_id
        WHERE dt.fk_transaksi_id = $1 ORDER BY dt.fk_obat_id`,
      [id],
    );
    if (target === 'siap_diambil') {
      const kurang = items.find((i) => i.jumlah > i.stok);
      if (kurang) throw new ErrorAplikasi(`Stok ${kurang.nama_obat} tidak mencukupi (tersisa ${kurang.stok}).`);
    }
    if (target === 'selesai') {
      // begin ... commit: seluruh item berhasil dikurangi, atau seluruhnya di-rollback
      for (const i of items) {
        const { rowCount } = await c.query(`UPDATE obat SET stok = stok - $2 WHERE id = $1 AND stok >= $2`, [i.fk_obat_id, i.jumlah]);
        if (rowCount === 0) throw new ErrorAplikasi(`Stok ${i.nama_obat} tidak mencukupi. Transaksi dibatalkan.`);
      }
    }
    let diprosesOleh = null;
    if (sesi.role === 'resepsionis') diprosesOleh = sesi.uid;
    await c.query(`UPDATE transaksi_obat SET status_transaksi = $2, fk_diproses_oleh = $3 WHERE id = $1`, [id, target, diprosesOleh]);
    const pesan = {
      siap_diambil: `Pesanan ${t.kode_transaksi} siap diambil.`,
      selesai: `Pesanan ${t.kode_transaksi} selesai. Stok obat diperbarui.`,
      batal: `Pesanan ${t.kode_transaksi} dibatalkan.`,
    };
    return pesan[target];
  });
  return { message };
}