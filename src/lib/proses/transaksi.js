// aturan bisnis transaksi obat: checkout keranjang / tebus resep & verifikasi pesanan (br-08)
import { transaksiDb } from '../db';
import { ErrorAplikasi, wajibPilihan, wajibTeks } from '../validasi';

/**
 * pasien membuat pesanan dari isi keranjangnya.
 * daftar obat, harga & asal obat dibaca server dari tabel keranjang, bukan dari browser,
 * supaya harga dan status resep tidak dapat diubah dari sisi pengguna
 */
export async function checkout(userId) {
  const trx = await transaksiDb(async (c) => {
    const { rows: pr } = await c.query(`SELECT id FROM pasien WHERE fk_user_id = $1`, [userId]);
    if (!pr.length) throw new ErrorAplikasi('Profil pasien tidak ditemukan.', 404);
    const pasienId = pr[0].id;

    const { rows: kr } = await c.query(
      `SELECT id, fk_kunjungan_id FROM keranjang_obat WHERE fk_pasien_id = $1 FOR UPDATE`,
      [pasienId],
    );
    if (!kr.length) throw new ErrorAplikasi('Keranjang masih kosong.');
    const keranjangId = kr[0].id;

    const { rows: baris } = await c.query(
      `SELECT d.fk_obat_id, d.jumlah, d.dari_resep, d.maks_resep,
              o.nama_obat, o.satuan, o.harga, o.stok, o.butuh_resep, o.is_active
         FROM detail_keranjang_obat d JOIN obat o ON o.id = d.fk_obat_id
        WHERE d.fk_keranjang_id = $1 ORDER BY d.id`,
      [keranjangId],
    );
    if (!baris.length) throw new ErrorAplikasi('Keranjang masih kosong.');

    // kunjungan hanya dicatat bila keranjang benar-benar memuat obat dari resep dokter
    let kunjunganId = null;
    if (baris.some((b) => b.dari_resep)) kunjunganId = kr[0].fk_kunjungan_id;

    if (kunjunganId !== null) {
      const { rows: pm } = await c.query(
        `SELECT pm.id FROM kunjungan k JOIN pemeriksaan pm ON pm.fk_kunjungan_id = k.id
          WHERE k.id = $1 AND k.fk_pasien_id = $2 AND k.status_kunjungan = 'selesai'`,
        [kunjunganId, pasienId],
      );
      if (!pm.length) throw new ErrorAplikasi('Resep dari kunjungan tersebut tidak ditemukan.');
      const { rows: sudah } = await c.query(
        `SELECT kode_transaksi FROM transaksi_obat WHERE fk_kunjungan_id = $1 AND status_transaksi <> 'batal'`,
        [kunjunganId],
      );
      if (sudah.length) throw new ErrorAplikasi(`Resep ini sudah ditebus pada transaksi ${sudah[0].kode_transaksi}.`);
    }

    let total = 0;
    const detail = baris.map((b) => {
      if (!b.is_active) throw new ErrorAplikasi(`${b.nama_obat} tidak tersedia lagi di katalog. Keluarkan dari keranjang.`);
      if (b.jumlah > b.stok) throw new ErrorAplikasi(`Stok ${b.nama_obat} tidak mencukupi (tersisa ${b.stok}).`);
      const subtotal = Number(b.harga) * b.jumlah;
      total += subtotal;
      // asal obat ditentukan server dari penanda keranjang:
      // - obat resep dokter & jumlahnya tidak melebihi resep = 'resep', langsung disetujui
      // - obat bebas pilihan sendiri = 'mandiri', langsung disetujui
      // - obat keras pilihan sendiri = 'mandiri', menunggu keputusan resepsionis
      let sumber = 'mandiri';
      let statusSetuju = 'disetujui';
      if (b.dari_resep && b.maks_resep !== null && b.jumlah <= b.maks_resep) sumber = 'resep';
      else if (b.butuh_resep) statusSetuju = 'menunggu';
      // nama, satuan & status resep disalin supaya riwayat tetap terbaca walau obatnya nanti dihapus
      return {
        fk_obat_id: b.fk_obat_id,
        jumlah: b.jumlah,
        nama_obat: b.nama_obat,
        satuan: b.satuan,
        butuh_resep: b.butuh_resep,
        harga: Number(b.harga),
        subtotal,
        sumber,
        status_persetujuan: statusSetuju,
      };
    });

    await c.query(`SELECT PG_ADVISORY_XACT_LOCK(HASHTEXT('transaksi:' || CURRENT_DATE::TEXT))`);
    const { rows: kode } = await c.query(
      `SELECT 'TRX-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-' ||
              LPAD((COALESCE(MAX(SUBSTRING(kode_transaksi FROM '([0-9]+)$')::INT), 0) + 1)::TEXT, 3, '0') AS kode
         FROM transaksi_obat WHERE kode_transaksi LIKE 'TRX-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-%'`,
    );
    const { rows: tr } = await c.query(
      `INSERT INTO transaksi_obat (kode_transaksi, fk_pasien_id, fk_kunjungan_id, total_harga)
       VALUES ($1, $2, $3, $4) RETURNING id, kode_transaksi, total_harga, status_transaksi`,
      [kode[0].kode, pasienId, kunjunganId, total],
    );
    for (const d of detail) {
      await c.query(
        `INSERT INTO detail_transaksi_obat (fk_transaksi_id, fk_obat_id, nama_obat, satuan, butuh_resep, jumlah, harga_satuan, subtotal, sumber, status_persetujuan)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [tr[0].id, d.fk_obat_id, d.nama_obat, d.satuan, d.butuh_resep, d.jumlah, d.harga, d.subtotal, d.sumber, d.status_persetujuan],
      );
    }
    // keranjang dikosongkan di transaksi yang sama supaya pesanan tidak bisa dibuat dua kali
    await c.query(`DELETE FROM detail_keranjang_obat WHERE fk_keranjang_id = $1`, [keranjangId]);
    await c.query(`UPDATE keranjang_obat SET fk_kunjungan_id = NULL, updated_at = NOW() WHERE id = $1`, [keranjangId]);
    return { ...tr[0], ada_menunggu: detail.some((d) => d.status_persetujuan === 'menunggu') };
  });

  let pesan = `Pesanan ${trx.kode_transaksi} dibuat. Silakan bayar & ambil obat di kasir klinik.`;
  if (trx.ada_menunggu) pesan = `Pesanan ${trx.kode_transaksi} dibuat. Obat keras pilihan sendiri menunggu persetujuan resepsionis sebelum bisa diambil.`;
  return { message: pesan, transaksi: trx };
}

/** resepsionis memutuskan obat keras pilihan pasien: disetujui / ditolak (alasan wajib). obat resep & obat bebas tidak perlu diputuskan */
export async function putuskanItem(sesi, transaksiId, detailId, keputusan, alasan) {
  const hasil = wajibPilihan(keputusan, 'Keputusan', ['disetujui', 'ditolak']);
  let alasanTolak = null;
  if (hasil === 'ditolak') alasanTolak = wajibTeks(alasan, 'Alasan penolakan', { min: 5, maks: 500 });
  const message = await transaksiDb(async (c) => {
    const { rows } = await c.query(`SELECT id, kode_transaksi, status_transaksi FROM transaksi_obat WHERE id = $1 FOR UPDATE`, [transaksiId]);
    const t = rows[0];
    if (!t) throw new ErrorAplikasi('Transaksi tidak ditemukan.', 404);
    if (t.status_transaksi !== 'menunggu_konfirmasi') throw new ErrorAplikasi('Obat hanya dapat diputuskan selama pesanan masih menunggu konfirmasi.');

    const { rows: dr } = await c.query(
      `SELECT id, nama_obat, sumber, butuh_resep FROM detail_transaksi_obat WHERE id = $1 AND fk_transaksi_id = $2`,
      [detailId, transaksiId],
    );
    const d = dr[0];
    if (!d) throw new ErrorAplikasi('Item pesanan tidak ditemukan.', 404);
    if (d.sumber !== 'mandiri' || !d.butuh_resep) throw new ErrorAplikasi('Obat ini tidak perlu persetujuan resepsionis.');

    await c.query(`UPDATE detail_transaksi_obat SET status_persetujuan = $2, alasan_tolak = $3 WHERE id = $1`, [detailId, hasil, alasanTolak]);
    // total hanya menghitung obat yang tidak ditolak
    const { rows: sisa } = await c.query(
      `UPDATE transaksi_obat SET total_harga = (SELECT COALESCE(SUM(subtotal), 0) FROM detail_transaksi_obat WHERE fk_transaksi_id = $1 AND status_persetujuan <> 'ditolak')
        WHERE id = $1 RETURNING total_harga,
              (SELECT COUNT(*)::INT FROM detail_transaksi_obat WHERE fk_transaksi_id = $1 AND status_persetujuan <> 'ditolak') AS jumlah_sisa`,
      [transaksiId],
    );
    if (sisa[0].jumlah_sisa === 0) {
      await c.query(
        `UPDATE transaksi_obat SET status_transaksi = 'batal', fk_diproses_oleh = $2, alasan_batal = $3 WHERE id = $1`,
        [transaksiId, sesi.uid, `Semua obat ditolak resepsionis. ${alasanTolak}`],
      );
      return `${d.nama_obat} ditolak. Semua obat ditolak, pesanan ${t.kode_transaksi} dibatalkan.`;
    }
    if (hasil === 'ditolak') return `${d.nama_obat} ditolak. Total pesanan diperbarui.`;
    return `${d.nama_obat} disetujui.`;
  });
  return { message };
}

const TRANSISI = {
  siap_diambil: ['menunggu_konfirmasi'],
  selesai: ['siap_diambil'],
  batal: ['menunggu_konfirmasi', 'siap_diambil'],
};

/** alur: menunggu_konfirmasi -> siap_diambil -> selesai (stok berkurang atomik) atau batal (resepsionis wajib isi alasan) */
export async function ubahStatusTransaksi(sesi, id, status, alasan) {
  const target = wajibPilihan(status, 'Status', Object.keys(TRANSISI));
  let alasanBatal = null;
  if (target === 'batal' && sesi.role === 'pasien') alasanBatal = 'Dibatalkan oleh pasien.';
  if (target === 'batal' && sesi.role !== 'pasien') alasanBatal = wajibTeks(alasan, 'Alasan pembatalan', { min: 5, maks: 500 });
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
      `SELECT dt.fk_obat_id, dt.jumlah, dt.status_persetujuan, o.nama_obat, o.stok
         FROM detail_transaksi_obat dt JOIN obat o ON o.id = dt.fk_obat_id
        WHERE dt.fk_transaksi_id = $1 ORDER BY dt.fk_obat_id`,
      [id],
    );
    if (target === 'siap_diambil') {
      if (items.some((i) => i.status_persetujuan === 'menunggu')) {
        throw new ErrorAplikasi('Masih ada obat keras pilihan pasien yang belum diputuskan. Pilih Setujui atau Tolak untuk setiap obat tersebut.');
      }
      if (!items.some((i) => i.status_persetujuan === 'disetujui')) throw new ErrorAplikasi('Tidak ada obat yang disetujui. Batalkan pesanan ini.');
      const kurang = items.find((i) => i.status_persetujuan !== 'ditolak' && i.jumlah > i.stok);
      if (kurang) throw new ErrorAplikasi(`Stok ${kurang.nama_obat} tidak mencukupi (tersisa ${kurang.stok}).`);
    }
    if (target === 'selesai') {
      // begin ... commit: seluruh item berhasil dikurangi, atau seluruhnya di-rollback
      for (const i of items) {
        if (i.status_persetujuan === 'ditolak') continue;
        const { rowCount } = await c.query(`UPDATE obat SET stok = stok - $2 WHERE id = $1 AND stok >= $2`, [i.fk_obat_id, i.jumlah]);
        if (rowCount === 0) throw new ErrorAplikasi(`Stok ${i.nama_obat} tidak mencukupi. Transaksi dibatalkan.`);
      }
    }
    let diprosesOleh = null;
    if (sesi.role === 'resepsionis') diprosesOleh = sesi.uid;
    await c.query(`UPDATE transaksi_obat SET status_transaksi = $2, fk_diproses_oleh = $3, alasan_batal = $4 WHERE id = $1`, [
      id,
      target,
      diprosesOleh,
      alasanBatal,
    ]);
    const pesan = {
      siap_diambil: `Pesanan ${t.kode_transaksi} siap diambil.`,
      selesai: `Pesanan ${t.kode_transaksi} selesai. Stok obat diperbarui.`,
      batal: `Pesanan ${t.kode_transaksi} dibatalkan.`,
    };
    return pesan[target];
  });
  return { message };
}