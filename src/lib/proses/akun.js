// aturan bisnis akun: daftar pasien, login, profil, akun dokter & akun internal
import bcrypt from 'bcryptjs';
import { satu, transaksiDb } from '../db';
import { DOMAIN_RESMI, KUNJUNGAN_AKTIF, TRANSAKSI_AKTIF } from '../konstanta';
import { adaFile, hapusFotoDokter, simpanFotoDokter } from './foto';
import { wajibPoliAktif } from './master';
import { halamanAwal } from '../token';
import {
  ErrorAplikasi,
  PESAN_USIA_AKUN,
  PESAN_USIA_PASIEN,
  USIA_MIN_AKUN,
  USIA_MIN_PASIEN,
  booleanBawaan,
  opsiTeks,
  wajibBulat,
  wajibDataPasien,
  wajibEmail,
  wajibPassword,
  wajibPilihan,
  wajibTelepon,
  wajibTeks,
} from '../validasi';

const PUTARAN_HASH = 10;

/** br-01: registrasi mandiri hanya untuk pasien dengan email umum */
export async function daftarPasien(b) {
  const email = wajibEmail(b.email);
  if (email.endsWith(DOMAIN_RESMI)) throw new ErrorAplikasi(`Email ${DOMAIN_RESMI} khusus akun internal klinik. Gunakan email pribadi Anda.`);
  const password = wajibPassword(b.password);
  if (b.password2 !== undefined && b.password2 !== password) throw new ErrorAplikasi('Konfirmasi password belum sama.');
  const p = wajibDataPasien(b, { fieldNama: 'nama_lengkap', usiaMin: USIA_MIN_AKUN, pesanUsia: PESAN_USIA_AKUN });
  const hash = await bcrypt.hash(password, PUTARAN_HASH);

  return transaksiDb(async (c) => {
    const { rows } = await c.query(
      `INSERT INTO users (nama_lengkap, email, password_hash, role) VALUES ($1, $2, $3, 'pasien')
       RETURNING id, nama_lengkap, email, role`,
      [p.nama, email, hash],
    );
    await c.query(
      `INSERT INTO pasien (fk_user_id, nik, nama_pasien, tgl_lahir, jenis_kelamin, no_telepon, alamat, riwayat_alergi)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [rows[0].id, p.nik, p.nama, p.tglLahir, p.jk, p.telp, p.alamat, p.alergi],
    );
    return rows[0];
  });
}

/** tujuan ?next= hanya diikuti bila aman & sesuai role */
function tujuanSetelahLogin(role, next) {
  const awal = halamanAwal(role);
  if (typeof next !== 'string' || !next.startsWith('/') || next.startsWith('//')) return awal;
  if (role === 'pasien' && /^\/(akun|keranjang|obat|jadwal-dokter)?(\/|\?|$)/.test(next)) return next;
  if (role !== 'pasien' && next.startsWith(awal)) return next;
  return awal;
}

/** login terpusat untuk seluruh role */
export async function masuk(b) {
  const email = wajibEmail(b.email);
  if (typeof b.password !== 'string' || b.password.length === 0) throw new ErrorAplikasi('Password wajib diisi.');
  const user = await satu(`SELECT id, nama_lengkap, email, password_hash, role, status_akun FROM users WHERE email = $1`, [email]);
  let cocok = false;
  if (user) cocok = await bcrypt.compare(b.password, user.password_hash);
  if (!cocok) throw new ErrorAplikasi('Email atau password salah.', 401);
  if (user.status_akun !== 'active') throw new ErrorAplikasi('Akun Anda dinonaktifkan. Hubungi admin klinik.', 403);
  return { user, redirect: tujuanSetelahLogin(user.role, b.next) };
}

export async function simpanProfilPasien(userId, b) {
  const p = wajibDataPasien(b, { fieldNama: 'nama_pasien', usiaMin: USIA_MIN_AKUN, pesanUsia: PESAN_USIA_AKUN });
  await transaksiDb(async (c) => {
    const { rows } = await c.query(`SELECT id FROM pasien WHERE fk_user_id = $1 FOR UPDATE`, [userId]);
    if (rows.length === 0) throw new ErrorAplikasi('Profil pasien tidak ditemukan.', 404);
    const lama = rows[0];
    await cekNikKembar(c, p.nik, lama.id);
    await c.query(
      `UPDATE pasien SET nama_pasien = $2, nik = $3, tgl_lahir = $4, jenis_kelamin = $5, no_telepon = $6, alamat = $7, riwayat_alergi = $8
        WHERE id = $1`,
      [lama.id, p.nama, p.nik, p.tglLahir, p.jk, p.telp, p.alamat, p.alergi],
    );
    await c.query(`UPDATE users SET nama_lengkap = $2 WHERE id = $1`, [userId, p.nama]);
  });
  return { message: 'Data pribadi berhasil disimpan.' };
}

/** nik tidak boleh sama dengan pasien lain (pesan menyebut pemilik nik agar mudah ditelusuri) */
async function cekNikKembar(c, nik, idPasien) {
  const { rows } = await c.query(`SELECT nama_pasien, no_rekam_medis FROM pasien WHERE nik = $1 AND id <> $2`, [nik, idPasien]);
  if (rows.length) throw new ErrorAplikasi(`NIK ${nik} sudah dipakai pasien lain (${rows[0].nama_pasien}, ${rows[0].no_rekam_medis}).`);
}

/**
 * simpan biodata satu baris pasien (dipakai resepsionis & admin).
 * pemilik akun minimal 17 tahun, pasien tanpa akun minimal 1 tahun.
 * yang berubah hanya tabel pasien; nama akun ikut disamakan supaya nama yang tampil konsisten
 */
async function simpanBiodata(c, pasien, b) {
  let usiaMin = USIA_MIN_PASIEN;
  let pesanUsia = PESAN_USIA_PASIEN;
  if (pasien.fk_user_id) {
    usiaMin = USIA_MIN_AKUN;
    pesanUsia = 'Pasien pemilik akun minimal berusia 17 tahun.';
  }
  const p = wajibDataPasien(b, { fieldNama: 'nama_pasien', usiaMin, pesanUsia });
  await cekNikKembar(c, p.nik, pasien.id);
  await c.query(
    `UPDATE pasien SET nama_pasien = $2, nik = $3, tgl_lahir = $4, jenis_kelamin = $5, no_telepon = $6, alamat = $7, riwayat_alergi = $8
      WHERE id = $1`,
    [pasien.id, p.nama, p.nik, p.tglLahir, p.jk, p.telp, p.alamat, p.alergi],
  );
  if (pasien.fk_user_id) await c.query(`UPDATE users SET nama_lengkap = $2 WHERE id = $1`, [pasien.fk_user_id, p.nama]);
  return p;
}

/**
 * resepsionis memperbaiki biodata pasien setelah mencocokkan ktp/kk di meja depan.
 * email & password akun tidak bisa diubah dari sini (itu wewenang admin), rekam medis tidak disentuh
 */
export async function ubahBiodataPasien(id, b) {
  const p = await transaksiDb(async (c) => {
    const { rows } = await c.query(`SELECT id, fk_user_id FROM pasien WHERE id = $1 FOR UPDATE`, [id]);
    if (rows.length === 0) throw new ErrorAplikasi('Pasien tidak ditemukan.', 404);
    return simpanBiodata(c, rows[0], b);
  });
  return { message: `Biodata ${p.nama} diperbarui.` };
}

/** jumlah kunjungan / pesanan obat yang belum selesai milik akun (pasien atau dokter) */
async function hitungProsesAktif(c, userId) {
  const { rows } = await c.query(
    `SELECT (COALESCE((SELECT COUNT(*) FROM kunjungan k JOIN pasien p ON p.id = k.fk_pasien_id
                        WHERE p.fk_user_id = $1 AND k.status_kunjungan = ANY($2::TEXT[])), 0)
           + COALESCE((SELECT COUNT(*) FROM transaksi_obat t JOIN pasien p ON p.id = t.fk_pasien_id
                        WHERE p.fk_user_id = $1 AND t.status_transaksi = ANY($3::TEXT[])), 0)
           + COALESCE((SELECT COUNT(*) FROM kunjungan k JOIN dokter d ON d.id = k.fk_dokter_id
                        WHERE d.fk_user_id = $1 AND k.status_kunjungan = ANY($2::TEXT[])), 0))::INT AS jumlah`,
    [userId, KUNJUNGAN_AKTIF, TRANSAKSI_AKTIF],
  );
  return rows[0].jumlah;
}

function tolakBilaAdaProses(jumlah, aksi) {
  if (jumlah > 0) {
    throw new ErrorAplikasi(`Tidak dapat ${aksi}: masih ada ${jumlah} kunjungan/pesanan yang belum selesai. Selesaikan atau batalkan terlebih dahulu.`);
  }
}

/** profil publik dokter: lama pengalaman, tentang, keahlian & prestasi (satu poin per baris) */
function profilDokter(b) {
  let tahun = 0;
  if (b.tahun_pengalaman !== undefined && b.tahun_pengalaman !== '') tahun = wajibBulat(b.tahun_pengalaman, 'Lama pengalaman', { min: 0, maks: 60 });
  return {
    tahun,
    tentang: opsiTeks(b.tentang, 1000),
    keahlian: opsiTeks(b.keahlian, 2000),
    prestasi: opsiTeks(b.prestasi, 2000),
  };
}

/**
 * admin mendaftarkan dokter (users + dokter dalam satu transaksi, langsung aktif).
 * foto opsional: file disimpan dulu, lalu dihapus lagi bila penyimpanan data gagal supaya tidak ada file yatim
 */
export async function buatDokter(b) {
  const email = wajibEmail(b.email);
  if (!email.endsWith(DOMAIN_RESMI)) throw new ErrorAplikasi(`Email dokter wajib menggunakan domain ${DOMAIN_RESMI}.`);
  const nama = wajibTeks(b.nama_lengkap, 'Nama lengkap', { min: 3, maks: 120 });
  const hash = await bcrypt.hash(wajibPassword(b.password), PUTARAN_HASH);
  const kode = wajibTeks(b.kode_dokter, 'Kode dokter', { maks: 20 }).toUpperCase();
  const telp = wajibTelepon(b.no_telepon);
  const profil = profilDokter(b);

  let foto = null;
  if (adaFile(b.foto)) foto = await simpanFotoDokter(b.foto);
  try {
    const dokter = await transaksiDb(async (c) => {
      const poliId = await wajibPoliAktif(c, b.fk_poli_id, null);
      const { rows: ur } = await c.query(
        `INSERT INTO users (nama_lengkap, email, password_hash, role, status_akun) VALUES ($1, $2, $3, 'dokter', 'active') RETURNING id`,
        [nama, email, hash],
      );
      const { rows } = await c.query(
        `INSERT INTO dokter (fk_user_id, kode_dokter, nama_dokter, fk_poli_id, no_telepon, foto, tahun_pengalaman, tentang, keahlian, prestasi)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         RETURNING id, nama_dokter`,
        [ur[0].id, kode, nama, poliId, telp, foto, profil.tahun, profil.tentang, profil.keahlian, profil.prestasi],
      );
      return rows[0];
    });
    return { message: `Akun ${dokter.nama_dokter} berhasil dibuat dan siap login.` };
  } catch (err) {
    await hapusFotoDokter(foto);
    throw err;
  }
}

/**
 * ubah profil dokter, sekaligus reset password bila diisi.
 * foto baru disimpan lebih dulu; foto lama baru dihapus setelah data baru berhasil tersimpan.
 * bila penyimpanan gagal, yang dihapus justru foto baru sehingga foto lama tetap utuh
 */
export async function ubahDokter(dokterId, b) {
  const nama = wajibTeks(b.nama_lengkap, 'Nama lengkap', { min: 3, maks: 120 });
  let email = null;
  if (b.email !== undefined) email = wajibEmail(b.email);
  const telp = wajibTelepon(b.no_telepon);
  const terimaPasien = booleanBawaan(b.status_aktif);
  const hapusFoto = booleanBawaan(b.hapus_foto, false);
  const profil = profilDokter(b);
  let hash = null;
  if (b.password) hash = await bcrypt.hash(wajibPassword(b.password), PUTARAN_HASH);

  let fotoBaru = null;
  if (adaFile(b.foto)) fotoBaru = await simpanFotoDokter(b.foto);
  let fotoLama = null;
  try {
    await transaksiDb(async (c) => {
      const { rows } = await c.query(`SELECT fk_user_id, fk_poli_id, status_aktif, foto FROM dokter WHERE id = $1 FOR UPDATE`, [dokterId]);
      if (rows.length === 0) throw new ErrorAplikasi('Dokter tidak ditemukan.', 404);
      const userId = rows[0].fk_user_id;
      fotoLama = rows[0].foto;
      const poliId = await wajibPoliAktif(c, b.fk_poli_id, rows[0].fk_poli_id);
      if (rows[0].status_aktif && !terimaPasien) tolakBilaAdaProses(await hitungProsesAktif(c, userId), 'menghentikan penerimaan pasien');
      let foto = fotoLama;
      if (hapusFoto) foto = null;
      if (fotoBaru) foto = fotoBaru;
      await c.query(
        `UPDATE dokter SET nama_dokter = $2, fk_poli_id = $3, no_telepon = $4, status_aktif = $5,
                tahun_pengalaman = $6, tentang = $7, keahlian = $8, prestasi = $9, foto = $10
          WHERE id = $1`,
        [dokterId, nama, poliId, telp, terimaPasien, profil.tahun, profil.tentang, profil.keahlian, profil.prestasi, foto],
      );
      await c.query(`UPDATE users SET nama_lengkap = $2 WHERE id = $1`, [userId, nama]);
      if (email) {
        cekDomainEmail(email, 'dokter');
        await cekEmailKembar(c, email, userId);
        await c.query(`UPDATE users SET email = $2 WHERE id = $1`, [userId, email]);
      }
      if (hash) await c.query(`UPDATE users SET password_hash = $2 WHERE id = $1`, [userId, hash]);
    });
  } catch (err) {
    await hapusFotoDokter(fotoBaru);
    throw err;
  }
  // data baru sudah tersimpan, baru foto lama boleh dibuang
  if ((fotoBaru || hapusFoto) && fotoLama) await hapusFotoDokter(fotoLama);
  if (hash) return { message: 'Profil dokter & password diperbarui.' };
  return { message: 'Profil dokter diperbarui.' };
}

/** akun resepsionis / admin (wajib @dentalsintara.id) */
export async function buatAkunInternal(b) {
  const role = wajibPilihan(b.role, 'Role', ['resepsionis', 'admin']);
  const email = wajibEmail(b.email);
  if (!email.endsWith(DOMAIN_RESMI)) throw new ErrorAplikasi(`Akun internal wajib menggunakan domain ${DOMAIN_RESMI}.`);
  const nama = wajibTeks(b.nama_lengkap, 'Nama lengkap', { min: 3, maks: 120 });
  const hash = await bcrypt.hash(wajibPassword(b.password), PUTARAN_HASH);
  await satu(`INSERT INTO users (nama_lengkap, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id`, [nama, email, hash, role]);
  return { message: `Akun ${role} ${nama} berhasil dibuat.` };
}

const ROLE_INTERNAL = ['admin', 'resepsionis'];

/** akun klinik wajib email resmi, akun pasien wajib email pribadi */
function cekDomainEmail(email, role) {
  if (role === 'pasien' && email.endsWith(DOMAIN_RESMI)) throw new ErrorAplikasi(`Email ${DOMAIN_RESMI} khusus akun internal klinik. Gunakan email pribadi pasien.`);
  if (role !== 'pasien' && !email.endsWith(DOMAIN_RESMI)) throw new ErrorAplikasi(`Email akun klinik wajib menggunakan domain ${DOMAIN_RESMI}.`);
}

async function cekEmailKembar(c, email, userId) {
  const { rows } = await c.query(`SELECT nama_lengkap FROM users WHERE email = $1 AND id <> $2`, [email, userId]);
  if (rows.length) throw new ErrorAplikasi(`Email ${email} sudah dipakai akun lain (${rows[0].nama_lengkap}).`);
}

/**
 * admin mengubah akun mana pun: nama, email, password (opsional), role (khusus admin <-> resepsionis),
 * dan biodata lengkap bila akun pasien. jalur ini juga dipakai saat pasien lupa password / ganti email,
 * yang diteruskan resepsionis ke admin. field yang tidak dikirim dibiarkan tetap
 */
export async function ubahAkun(adminId, id, b) {
  const nama = wajibTeks(b.nama_lengkap, 'Nama lengkap', { min: 3, maks: 120 });
  let email = null;
  if (b.email !== undefined) email = wajibEmail(b.email);
  let hash = null;
  if (b.password) hash = await bcrypt.hash(wajibPassword(b.password), PUTARAN_HASH);
  await transaksiDb(async (c) => {
    const { rows } = await c.query(`SELECT id, role FROM users WHERE id = $1 FOR UPDATE`, [id]);
    if (rows.length === 0) throw new ErrorAplikasi('Pengguna tidak ditemukan.', 404);
    const lama = rows[0];
    let role = lama.role;
    if (b.role !== undefined && b.role !== '' && b.role !== lama.role) {
      if (!ROLE_INTERNAL.includes(lama.role)) throw new ErrorAplikasi('Role akun pasien dan dokter tidak dapat diubah.');
      role = wajibPilihan(b.role, 'Role', ROLE_INTERNAL);
      if (id === adminId) throw new ErrorAplikasi('Anda tidak dapat mengubah role akun Anda sendiri.');
    }
    if (email) {
      cekDomainEmail(email, role);
      await cekEmailKembar(c, email, id);
      await c.query(`UPDATE users SET email = $2 WHERE id = $1`, [id, email]);
    }
    await c.query(`UPDATE users SET nama_lengkap = $2, role = $3 WHERE id = $1`, [id, nama, role]);
    if (role === 'dokter') await c.query(`UPDATE dokter SET nama_dokter = $2 WHERE fk_user_id = $1`, [id, nama]);
    if (role === 'pasien') {
      const { rows: pr } = await c.query(`SELECT id, fk_user_id FROM pasien WHERE fk_user_id = $1 FOR UPDATE`, [id]);
      // biodata lengkap hanya disimpan bila form mengirimnya (nik ikut terisi), selain itu cukup nama
      if (pr.length && b.nik !== undefined) await simpanBiodata(c, pr[0], { ...b, nama_pasien: nama });
      if (pr.length && b.nik === undefined) await c.query(`UPDATE pasien SET nama_pasien = $2 WHERE id = $1`, [pr[0].id, nama]);
    }
    if (hash) await c.query(`UPDATE users SET password_hash = $2 WHERE id = $1`, [id, hash]);
  });
  if (hash) return { message: 'Data pengguna & password diperbarui.' };
  return { message: 'Data pengguna diperbarui.' };
}

/**
 * hapus akun (pasien, resepsionis, admin).
 * - tidak boleh menghapus akun sendiri, admin terakhir, atau akun yang masih punya kunjungan / pesanan berjalan
 * - akun dokter tidak dihapus (melekat pada rekam medis), cukup dinonaktifkan
 * - data pasien (biodata, kunjungan, rekam medis, transaksi) tetap ada: hanya akun loginnya yang hilang,
 *   sehingga riwayat di dokter & resepsionis tetap lengkap
 */
export async function hapusAkun(adminId, id) {
  if (id === adminId) throw new ErrorAplikasi('Anda tidak dapat menghapus akun Anda sendiri.');
  await transaksiDb(async (c) => {
    const { rows } = await c.query(`SELECT id, role FROM users WHERE id = $1 FOR UPDATE`, [id]);
    if (rows.length === 0) throw new ErrorAplikasi('Pengguna tidak ditemukan.', 404);
    const role = rows[0].role;
    if (role === 'dokter') throw new ErrorAplikasi('Akun dokter tidak dapat dihapus karena melekat pada rekam medis. Nonaktifkan saja.');
    if (role === 'admin') {
      const { rows: sisa } = await c.query(`SELECT COUNT(*)::INT AS jumlah FROM users WHERE role = 'admin' AND id <> $1`, [id]);
      if (sisa[0].jumlah === 0) throw new ErrorAplikasi('Admin terakhir tidak dapat dihapus.');
    }
    tolakBilaAdaProses(await hitungProsesAktif(c, id), 'menghapus akun');
    await c.query(`DELETE FROM users WHERE id = $1`, [id]);
  });
  return { message: 'Akun dihapus. Riwayat kunjungan dan rekam medis tetap tersimpan.' };
}

/**
 * aktif / nonaktifkan akun.
 * - admin tidak boleh menonaktifkan akunnya sendiri
 * - akun yang masih punya kunjungan / pesanan berjalan tidak boleh dinonaktifkan
 */
export async function ubahStatusAkun(adminId, id, status) {
  const target = wajibPilihan(status, 'Status akun', ['active', 'inactive']);
  if (target === 'inactive' && id === adminId) throw new ErrorAplikasi('Anda tidak dapat menonaktifkan akun Anda sendiri.');
  await transaksiDb(async (c) => {
    const { rows } = await c.query(`SELECT id FROM users WHERE id = $1 FOR UPDATE`, [id]);
    if (rows.length === 0) throw new ErrorAplikasi('Pengguna tidak ditemukan.', 404);
    if (target === 'inactive') tolakBilaAdaProses(await hitungProsesAktif(c, id), 'menonaktifkan akun');
    await c.query(`UPDATE users SET status_akun = $2 WHERE id = $1`, [id, target]);
  });
  if (target === 'active') return { message: 'Akun diaktifkan.' };
  return { message: 'Akun dinonaktifkan.' };
}