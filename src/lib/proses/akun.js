// aturan bisnis akun: daftar pasien, login, profil, akun dokter & akun internal
import bcrypt from 'bcryptjs';
import { satu, transaksiDb } from '../db';
import { DOMAIN_RESMI, KUNJUNGAN_AKTIF, SPESIALISASI, TRANSAKSI_AKTIF } from '../konstanta';
import { halamanAwal } from '../token';
import {
  ErrorAplikasi,
  booleanBawaan,
  opsiTeks,
  wajibEmail,
  wajibNik,
  wajibPassword,
  wajibPilihan,
  wajibTanggal,
  wajibTelepon,
  wajibTeks,
} from '../validasi';

const PUTARAN_HASH = 10;

function dataPasien(b, fieldNama) {
  const tglLahir = wajibTanggal(b.tgl_lahir, 'Tanggal lahir');
  if (tglLahir > new Date().toISOString().slice(0, 10)) throw new ErrorAplikasi('Tanggal lahir tidak boleh melebihi hari ini.');
  const batasMin = new Date();
  batasMin.setMonth(batasMin.getMonth() - 6);
  if (tglLahir > batasMin.toISOString().slice(0, 10)) throw new ErrorAplikasi('Pasien minimal berusia 6 bulan.');
  return {
    nama: wajibTeks(b[fieldNama], 'Nama lengkap', { min: 3, maks: 120 }),
    nik: wajibNik(b.nik),
    tglLahir,
    jk: wajibPilihan(b.jenis_kelamin, 'Jenis kelamin', ['L', 'P']),
    telp: wajibTelepon(b.no_telepon),
    alamat: wajibTeks(b.alamat, 'Alamat', { min: 5, maks: 500 }),
    alergi: opsiTeks(b.riwayat_alergi, 500) || 'Tidak ada',
  };
}

/** br-01: registrasi mandiri hanya untuk pasien dengan email umum */
export async function daftarPasien(b) {
  const email = wajibEmail(b.email);
  if (email.endsWith(DOMAIN_RESMI)) throw new ErrorAplikasi(`Email ${DOMAIN_RESMI} khusus akun internal klinik. Gunakan email pribadi Anda.`);
  const password = wajibPassword(b.password);
  if (b.password2 !== undefined && b.password2 !== password) throw new ErrorAplikasi('Konfirmasi password belum sama.');
  const p = dataPasien(b, 'nama_lengkap');
  const hash = await bcrypt.hash(password, PUTARAN_HASH);

  return transaksiDb(async (c) => {
    const { rowCount } = await c.query(`SELECT 1 FROM users WHERE email = $1`, [email]);
    if (rowCount > 0) throw new ErrorAplikasi('Email sudah terdaftar. Silakan masuk atau gunakan email lain.', 409);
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
  const p = dataPasien(b, 'nama_pasien');
  await transaksiDb(async (c) => {
    const { rowCount } = await c.query(
      `UPDATE pasien SET nama_pasien = $2, nik = $3, tgl_lahir = $4, jenis_kelamin = $5, no_telepon = $6, alamat = $7, riwayat_alergi = $8
        WHERE fk_user_id = $1`,
      [userId, p.nama, p.nik, p.tglLahir, p.jk, p.telp, p.alamat, p.alergi],
    );
    if (rowCount === 0) throw new ErrorAplikasi('Profil pasien tidak ditemukan.', 404);
    await c.query(`UPDATE users SET nama_lengkap = $2 WHERE id = $1`, [userId, p.nama]);
  });
  return { message: 'Data pribadi berhasil disimpan.' };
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

/** admin mendaftarkan dokter (users + dokter dalam satu transaksi, langsung aktif) */
export async function buatDokter(b) {
  const email = wajibEmail(b.email);
  if (!email.endsWith(DOMAIN_RESMI)) throw new ErrorAplikasi(`Email dokter wajib menggunakan domain ${DOMAIN_RESMI}.`);
  const nama = wajibTeks(b.nama_lengkap, 'Nama lengkap', { min: 3, maks: 120 });
  const hash = await bcrypt.hash(wajibPassword(b.password), PUTARAN_HASH);
  const kode = wajibTeks(b.kode_dokter, 'Kode dokter', { maks: 20 }).toUpperCase();
  const spesialisasi = wajibPilihan(b.spesialisasi, 'Spesialisasi', SPESIALISASI);
  const telp = wajibTelepon(b.no_telepon);

  const dokter = await transaksiDb(async (c) => {
    const { rows: ur } = await c.query(
      `INSERT INTO users (nama_lengkap, email, password_hash, role, status_akun) VALUES ($1, $2, $3, 'dokter', 'active') RETURNING id`,
      [nama, email, hash],
    );
    const { rows } = await c.query(
      `INSERT INTO dokter (fk_user_id, kode_dokter, nama_dokter, spesialisasi, no_telepon) VALUES ($1, $2, $3, $4, $5)
       RETURNING id, nama_dokter`,
      [ur[0].id, kode, nama, spesialisasi, telp],
    );
    return rows[0];
  });
  return { message: `Akun ${dokter.nama_dokter} berhasil dibuat dan siap login.` };
}

/** ubah profil dokter, sekaligus reset password bila diisi */
export async function ubahDokter(dokterId, b) {
  const nama = wajibTeks(b.nama_lengkap, 'Nama lengkap', { min: 3, maks: 120 });
  const spesialisasi = wajibPilihan(b.spesialisasi, 'Spesialisasi', SPESIALISASI);
  const telp = wajibTelepon(b.no_telepon);
  const terimaPasien = booleanBawaan(b.status_aktif);
  let hash = null;
  if (b.password) hash = await bcrypt.hash(wajibPassword(b.password), PUTARAN_HASH);

  await transaksiDb(async (c) => {
    const { rows } = await c.query(`SELECT fk_user_id, status_aktif FROM dokter WHERE id = $1 FOR UPDATE`, [dokterId]);
    if (rows.length === 0) throw new ErrorAplikasi('Dokter tidak ditemukan.', 404);
    const userId = rows[0].fk_user_id;
    if (rows[0].status_aktif && !terimaPasien) tolakBilaAdaProses(await hitungProsesAktif(c, userId), 'menghentikan penerimaan pasien');
    await c.query(`UPDATE dokter SET nama_dokter = $2, spesialisasi = $3, no_telepon = $4, status_aktif = $5 WHERE id = $1`, [
      dokterId,
      nama,
      spesialisasi,
      telp,
      terimaPasien,
    ]);
    await c.query(`UPDATE users SET nama_lengkap = $2 WHERE id = $1`, [userId, nama]);
    if (hash) await c.query(`UPDATE users SET password_hash = $2 WHERE id = $1`, [userId, hash]);
  });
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

/** ubah nama & reset password (opsional) akun mana pun oleh admin */
export async function ubahAkun(id, b) {
  const nama = wajibTeks(b.nama_lengkap, 'Nama lengkap', { min: 3, maks: 120 });
  let hash = null;
  if (b.password) hash = await bcrypt.hash(wajibPassword(b.password), PUTARAN_HASH);
  await transaksiDb(async (c) => {
    const { rows } = await c.query(`SELECT role FROM users WHERE id = $1 FOR UPDATE`, [id]);
    if (rows.length === 0) throw new ErrorAplikasi('Pengguna tidak ditemukan.', 404);
    await c.query(`UPDATE users SET nama_lengkap = $2 WHERE id = $1`, [id, nama]);
    if (rows[0].role === 'dokter') await c.query(`UPDATE dokter SET nama_dokter = $2 WHERE fk_user_id = $1`, [id, nama]);
    if (rows[0].role === 'pasien') await c.query(`UPDATE pasien SET nama_pasien = $2 WHERE fk_user_id = $1`, [id, nama]);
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