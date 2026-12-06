// master data admin: poli, jadwal praktik, katalog layanan gigi, master obat
import { satu, transaksiDb } from '../db';
import { HARI, IKON_POLI, KATEGORI_OBAT, KUNJUNGAN_AKTIF, KUOTA_SESI, POLI_UMUM, TRANSAKSI_AKTIF, sesiUntukHari } from '../konstanta';
import { tanggal } from '../format';
import {
  ErrorAplikasi,
  booleanBawaan,
  nilaiBoolean,
  opsiTeks,
  wajibAngka,
  wajibBulat,
  wajibPilihan,
  wajibTeks,
} from '../validasi';

/* master poli */

function dataPoli(b) {
  return {
    nama: wajibTeks(b.nama_poli, 'Nama poli', { min: 3, maks: 60 }).replace(/\s+/g, ' '),
    deskripsi: opsiTeks(b.deskripsi, 500),
    ikon: wajibPilihan(b.ikon || 'tooth', 'Ikon poli', IKON_POLI.map((i) => i.value)),
    aktif: booleanBawaan(b.is_active),
  };
}

/** nama poli tidak boleh kembar (huruf besar/kecil dianggap sama). database juga menjaga lewat uq_poli_nama */
async function cekNamaPoli(c, nama, idDiubah) {
  const { rows } = await c.query(`SELECT id FROM poli WHERE LOWER(nama_poli) = LOWER($1) AND id <> $2`, [nama, idDiubah || 0]);
  if (rows.length) throw new ErrorAplikasi(`Poli dengan nama ${nama} sudah ada.`);
}

/**
 * tambah poli baru beserta layanan pertamanya dalam satu transaksi.
 * poli tidak boleh tersimpan tanpa layanan, jadi bila layanan gagal disimpan poli ikut dibatalkan
 */
export async function tambahPoli(b) {
  const poli = dataPoli(b);
  const layanan = dataLayananAwal(b);
  await transaksiDb(async (c) => {
    await cekNamaPoli(c, poli.nama, null);
    const { rows } = await c.query(
      `INSERT INTO poli (nama_poli, deskripsi, ikon, is_active) VALUES ($1, $2, $3, $4) RETURNING id`,
      [poli.nama, poli.deskripsi, poli.ikon, poli.aktif],
    );
    await c.query(
      `INSERT INTO layanan_gigi (kode_layanan, nama_layanan, fk_poli_id, deskripsi, estimasi_biaya, is_active)
       VALUES ($1, $2, $3, $4, $5, TRUE)`,
      [layanan.kode, layanan.nama, rows[0].id, layanan.deskripsi, layanan.biaya],
    );
  });
  return { message: `Poli ${poli.nama} dan layanan ${layanan.nama} berhasil ditambahkan.` };
}

/** ubah nama, deskripsi, ikon & status poli. nama baru otomatis tampil di dokter, layanan & landing karena memakai relasi */
/** poli boleh dinonaktifkan asal tidak ada pasien yang sedang menunggu / diperiksa di dokter poli tersebut */
async function cekBolehNonaktif(c, id, nama) {
  const { rows } = await c.query(
    `SELECT COUNT(*)::INT AS jumlah FROM kunjungan k
       JOIN dokter d ON d.id = k.fk_dokter_id
      WHERE d.fk_poli_id = $1 AND k.status_kunjungan IN ('menunggu', 'diperiksa')`,
    [id],
  );
  if (rows[0].jumlah > 0) {
    throw new ErrorAplikasi(`Poli ${nama} belum bisa dinonaktifkan: masih ada ${rows[0].jumlah} pasien yang sedang menunggu atau diperiksa di poli ini.`);
  }
}

export async function ubahPoli(id, b) {
  const poli = dataPoli(b);
  await transaksiDb(async (c) => {
    const { rows } = await c.query(`SELECT id, nama_poli, is_active FROM poli WHERE id = $1 FOR UPDATE`, [id]);
    if (rows.length === 0) throw new ErrorAplikasi('Poli tidak ditemukan.', 404);
    // poli gigi umum dipakai aturan kewenangan dokter (layanan umum boleh dikerjakan semua dokter)
    if (rows[0].nama_poli === POLI_UMUM && poli.nama !== POLI_UMUM) {
      throw new ErrorAplikasi(`Nama poli ${POLI_UMUM} tidak dapat diubah karena layanannya boleh dikerjakan semua dokter.`);
    }
    if (rows[0].nama_poli === POLI_UMUM && !poli.aktif) throw new ErrorAplikasi(`Poli ${POLI_UMUM} tidak dapat dinonaktifkan.`);
    if (rows[0].is_active && !poli.aktif) await cekBolehNonaktif(c, id, rows[0].nama_poli);
    await cekNamaPoli(c, poli.nama, id);
    await c.query(`UPDATE poli SET nama_poli = $2, deskripsi = $3, ikon = $4, is_active = $5 WHERE id = $1`, [
      id,
      poli.nama,
      poli.deskripsi,
      poli.ikon,
      poli.aktif,
    ]);
  });
  return { message: `Poli ${poli.nama} diperbarui.` };
}

/** aktifkan / nonaktifkan poli dari tombol cepat di tabel */
export async function ubahStatusPoli(id, aktif) {
  const nama = await transaksiDb(async (c) => {
    const { rows } = await c.query(`SELECT nama_poli FROM poli WHERE id = $1 FOR UPDATE`, [id]);
    if (rows.length === 0) throw new ErrorAplikasi('Poli tidak ditemukan.', 404);
    if (rows[0].nama_poli === POLI_UMUM && !aktif) throw new ErrorAplikasi(`Poli ${POLI_UMUM} tidak dapat dinonaktifkan.`);
    if (!aktif) await cekBolehNonaktif(c, id, rows[0].nama_poli);
    await c.query(`UPDATE poli SET is_active = $2 WHERE id = $1`, [id, aktif]);
    return rows[0].nama_poli;
  });
  if (aktif) return { message: `Poli ${nama} diaktifkan dan tampil kembali di landing page.` };
  return { message: `Poli ${nama} dinonaktifkan: hilang dari landing page dan tidak menerima booking baru.` };
}

/**
 * hapus poli hanya bila belum punya dokter sama sekali dan layanannya belum pernah dipakai pemeriksaan pasien.
 * layanan milik poli ikut terhapus. poli yang sudah dipakai cukup dinonaktifkan
 */
export async function hapusPoli(id) {
  const nama = await transaksiDb(async (c) => {
    const { rows } = await c.query(
      `SELECT p.nama_poli,
              (SELECT COUNT(*) FROM dokter d WHERE d.fk_poli_id = p.id)::INT AS dokter,
              (SELECT COUNT(*) FROM pemeriksaan pm JOIN layanan_gigi l ON l.id = pm.fk_layanan_id WHERE l.fk_poli_id = p.id)::INT AS riwayat
         FROM poli p WHERE p.id = $1 FOR UPDATE OF p`,
      [id],
    );
    if (rows.length === 0) throw new ErrorAplikasi('Poli tidak ditemukan.', 404);
    const p = rows[0];
    if (p.nama_poli === POLI_UMUM) throw new ErrorAplikasi(`Poli ${POLI_UMUM} tidak dapat dihapus.`);
    if (p.dokter > 0) {
      throw new ErrorAplikasi(`Poli ${p.nama_poli} sudah punya ${p.dokter} dokter, jadi tidak dapat dihapus. Nonaktifkan saja.`);
    }
    if (p.riwayat > 0) {
      throw new ErrorAplikasi(`Poli ${p.nama_poli} sudah punya riwayat pemeriksaan pasien, jadi tidak dapat dihapus. Nonaktifkan saja.`);
    }
    await c.query(`DELETE FROM layanan_gigi WHERE fk_poli_id = $1`, [id]);
    await c.query(`DELETE FROM poli WHERE id = $1`, [id]);
    return p.nama_poli;
  });
  return { message: `Poli ${nama} beserta layanannya dihapus.` };
}

/** poli pilihan untuk dokter / layanan: harus ada dan aktif. poli lama yang sudah nonaktif tetap boleh dipertahankan */
export async function wajibPoliAktif(c, nilai, poliLama) {
  const poliId = wajibBulat(nilai, 'Poli', { min: 1 });
  const { rows } = await c.query(`SELECT id, nama_poli, is_active FROM poli WHERE id = $1`, [poliId]);
  if (rows.length === 0) throw new ErrorAplikasi('Poli tidak ditemukan.');
  if (!rows[0].is_active && poliId !== poliLama) throw new ErrorAplikasi(`Poli ${rows[0].nama_poli} sedang nonaktif dan tidak dapat dipilih.`);
  return poliId;
}

/* jadwal praktik (br-03: bentrok jadwal dicegah database, jam dibatasi sesi tetap) */

/**
 * data jadwal dari form. jam diambil dari pilihan sesi (contoh '08:00-10:00') lalu dipecah
 * menjadi jam_mulai & jam_selesai. kuota selalu 2 pasien per sesi.
 */
function dataJadwal(b) {
  const dokterId = wajibBulat(b.fk_dokter_id, 'Dokter', { min: 1 });
  const hari = wajibPilihan(b.hari_praktik, 'Hari praktik', HARI);
  let sesi = b.sesi;
  if (!sesi && b.jam_mulai && b.jam_selesai) sesi = `${String(b.jam_mulai).slice(0, 5)}-${String(b.jam_selesai).slice(0, 5)}`;
  if (!sesiUntukHari(hari).includes(sesi)) {
    throw new ErrorAplikasi(`Sesi praktik tidak valid untuk hari ${hari}. Pilih salah satu sesi yang tersedia.`);
  }
  const [jamMulai, jamSelesai] = sesi.split('-');
  const status = wajibPilihan(b.status_jadwal || 'aktif', 'Status jadwal', ['aktif', 'nonaktif']);
  return [dokterId, hari, jamMulai, jamSelesai, KUOTA_SESI, status];
}

/** tanggal terdekat (mulai hari ini) untuk satu hari praktik, format yyyy-mm-dd */
async function tanggalTerdekat(c, hari) {
  const { rows } = await c.query(
    `SELECT TO_CHAR(CURRENT_DATE + ((ARRAY_POSITION($1::TEXT[], $2::TEXT) - EXTRACT(ISODOW FROM CURRENT_DATE)::INT + 7) % 7), 'YYYY-MM-DD') AS tgl`,
    [HARI, hari],
  );
  return rows[0].tgl;
}

/**
 * jadwal yang dinonaktifkan hanya libur pada hari praktik terdekat (nonaktif_tanggal), lalu aktif kembali pekan berikutnya.
 * - jadwal yang memang sedang libur dan harinya tidak diganti tetap memakai tanggal libur lamanya
 * - tidak bisa diliburkan bila pada tanggal itu sudah ada pasien yang belum selesai / dibatalkan
 */
async function tanggalLibur(c, id, hari, status) {
  if (status !== 'nonaktif') return null;
  if (id) {
    const { rows } = await c.query(
      `SELECT hari_praktik, TO_CHAR(nonaktif_tanggal, 'YYYY-MM-DD') AS libur FROM jadwal_layanan
        WHERE id = $1 AND status_jadwal = 'nonaktif' AND nonaktif_tanggal >= CURRENT_DATE`,
      [id],
    );
    if (rows.length && rows[0].hari_praktik === hari) return rows[0].libur;
  }
  const tgl = await tanggalTerdekat(c, hari);
  if (id) {
    const { rows: ada } = await c.query(
      `SELECT COUNT(*)::INT AS jumlah FROM kunjungan WHERE fk_jadwal_id = $1 AND tanggal_kunjungan = $2 AND status_kunjungan = ANY($3::TEXT[])`,
      [id, tgl, KUNJUNGAN_AKTIF],
    );
    if (ada[0].jumlah > 0) {
      throw new ErrorAplikasi(
        `Jadwal belum bisa diliburkan pada ${tanggal(tgl)}: masih ada ${ada[0].jumlah} pasien terdaftar. Batalkan atau pindahkan kunjungannya terlebih dahulu.`,
      );
    }
  }
  return tgl;
}

export async function simpanJadwal(id, b) {
  const nilai = dataJadwal(b);
  const hari = nilai[1];
  const status = nilai[5];
  const libur = await transaksiDb(async (c) => {
    if (id) {
      const { rows } = await c.query(`SELECT id FROM jadwal_layanan WHERE id = $1 FOR UPDATE`, [id]);
      if (rows.length === 0) throw new ErrorAplikasi('Jadwal tidak ditemukan.', 404);
    }
    const tgl = await tanggalLibur(c, id, hari, status);
    if (!id) {
      await c.query(
        `INSERT INTO jadwal_layanan (fk_dokter_id, hari_praktik, jam_mulai, jam_selesai, kuota_harian, status_jadwal, nonaktif_tanggal)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [...nilai, tgl],
      );
      return tgl;
    }
    await c.query(
      `UPDATE jadwal_layanan SET fk_dokter_id = $2, hari_praktik = $3, jam_mulai = $4, jam_selesai = $5, kuota_harian = $6,
              status_jadwal = $7, nonaktif_tanggal = $8
        WHERE id = $1`,
      [id, ...nilai, tgl],
    );
    return tgl;
  });
  let pesan = 'Jadwal praktik diperbarui.';
  if (!id) pesan = 'Jadwal praktik berhasil ditambahkan.';
  if (libur) pesan = `${pesan} Jadwal libur pada ${tanggal(libur)} dan otomatis aktif kembali pekan berikutnya.`;
  return { message: pesan };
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
      `SELECT COUNT(*)::INT AS jumlah FROM kunjungan WHERE fk_jadwal_id = $1 AND status_kunjungan = ANY($2::TEXT[])`,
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

/** layanan pertama yang wajib diisi saat menambah poli baru (field berawalan layanan_) */
function dataLayananAwal(b) {
  return {
    kode: wajibTeks(b.layanan_kode, 'Kode layanan pertama', { maks: 20 }).toUpperCase(),
    nama: wajibTeks(b.layanan_nama, 'Nama layanan pertama', { min: 3, maks: 120 }),
    deskripsi: opsiTeks(b.layanan_deskripsi, 1000),
    biaya: wajibAngka(b.layanan_biaya, 'Estimasi biaya layanan pertama', { min: 0 }),
  };
}

function dataLayanan(b) {
  return {
    kode: wajibTeks(b.kode_layanan, 'Kode layanan', { maks: 20 }).toUpperCase(),
    nama: wajibTeks(b.nama_layanan, 'Nama layanan', { min: 3, maks: 120 }),
    deskripsi: opsiTeks(b.deskripsi, 1000),
    biaya: wajibAngka(b.estimasi_biaya, 'Estimasi biaya', { min: 0 }),
    aktif: booleanBawaan(b.is_active),
  };
}

export async function simpanLayanan(id, b) {
  const l = dataLayanan(b);
  await transaksiDb(async (c) => {
    if (!id) {
      const poliId = await wajibPoliAktif(c, b.fk_poli_id, null);
      await c.query(
        `INSERT INTO layanan_gigi (kode_layanan, nama_layanan, fk_poli_id, deskripsi, estimasi_biaya, is_active)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [l.kode, l.nama, poliId, l.deskripsi, l.biaya, l.aktif],
      );
      return;
    }
    const { rows } = await c.query(`SELECT fk_poli_id FROM layanan_gigi WHERE id = $1 FOR UPDATE`, [id]);
    if (rows.length === 0) throw new ErrorAplikasi('Layanan tidak ditemukan.', 404);
    const poliLama = rows[0].fk_poli_id;
    const poliId = await wajibPoliAktif(c, b.fk_poli_id, poliLama);
    // poli lama tidak boleh ditinggal kosong: setiap poli minimal punya satu layanan
    if (poliId !== poliLama) await cekSisaLayanan(c, poliLama, 'dipindahkan ke poli lain');
    await c.query(
      `UPDATE layanan_gigi SET kode_layanan = $2, nama_layanan = $3, fk_poli_id = $4, deskripsi = $5, estimasi_biaya = $6, is_active = $7
        WHERE id = $1`,
      [id, l.kode, l.nama, poliId, l.deskripsi, l.biaya, l.aktif],
    );
  });
  if (!id) return { message: 'Layanan berhasil ditambahkan.' };
  return { message: 'Layanan diperbarui.' };
}

/** setiap poli minimal punya satu layanan, jadi layanan terakhir sebuah poli tidak boleh dihapus / dipindah */
async function cekSisaLayanan(c, poliId, aksi) {
  const { rows } = await c.query(
    `SELECT p.nama_poli, (SELECT COUNT(*) FROM layanan_gigi l WHERE l.fk_poli_id = p.id)::INT AS jumlah FROM poli p WHERE p.id = $1`,
    [poliId],
  );
  if (rows.length && rows[0].jumlah <= 1) {
    throw new ErrorAplikasi(`Layanan ini satu-satunya layanan di poli ${rows[0].nama_poli}, jadi tidak dapat ${aksi}. Tambahkan layanan lain untuk poli tersebut terlebih dahulu, atau nonaktifkan saja.`);
  }
}

/** layanan hanya tercatat pada pemeriksaan yang sudah selesai, jadi boleh dihapus; rekam medis menyimpan nama layanannya */
export async function hapusLayanan(id) {
  await transaksiDb(async (c) => {
    const { rows } = await c.query(`SELECT fk_poli_id FROM layanan_gigi WHERE id = $1 FOR UPDATE`, [id]);
    if (rows.length === 0) throw new ErrorAplikasi('Layanan tidak ditemukan.', 404);
    await cekSisaLayanan(c, rows[0].fk_poli_id, 'dihapus');
    await c.query(`DELETE FROM layanan_gigi WHERE id = $1`, [id]);
  });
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
         FROM detail_transaksi_obat dt JOIN transaksi_obat t ON t.id = dt.fk_transaksi_id
        WHERE dt.fk_obat_id = $1 AND t.status_transaksi = ANY($2::TEXT[])`,
      [id, TRANSAKSI_AKTIF],
    );
    if (aktif[0].jumlah > 0) {
      throw new ErrorAplikasi(`Obat belum bisa dihapus: masih ada ${aktif[0].jumlah} pesanan yang belum selesai atau dibatalkan.`);
    }
    await c.query(`DELETE FROM obat WHERE id = $1`, [id]);
  });
  return { message: 'Obat dihapus. Riwayat transaksi lama tetap tersimpan.' };
}