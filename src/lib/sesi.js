// sesi login di server: baca/simpan cookie, cek role, ambil id pasien/dokter
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { NAMA_COOKIE, UMUR_SESI, buatToken, cekToken } from './token';
import { satu } from './db';
import { ErrorAplikasi } from './validasi';

/** isi sesi dari cookie, atau null bila belum login */
export async function ambilSesi() {
  const store = await cookies();
  const cookie = store.get(NAMA_COOKIE);
  if (!cookie) return null;
  return cekToken(cookie.value);
}

export async function simpanSesi(user) {
  const token = await buatToken({ uid: user.id, role: user.role, nama: user.nama_lengkap, email: user.email });
  const store = await cookies();
  store.set(NAMA_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: UMUR_SESI,
  });
}

export async function hapusSesi() {
  const store = await cookies();
  store.set(NAMA_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
}

/**
 * dipakai api route & server action: harus login, akun aktif, dan role diizinkan.
 * mengembalikan isi sesi.
 */
export async function wajibRole(...roles) {
  const sesi = await ambilSesi();
  if (!sesi) throw new ErrorAplikasi('Sesi berakhir. Silakan login kembali.', 401);
  if (roles.length > 0 && !roles.includes(sesi.role)) {
    throw new ErrorAplikasi('Anda tidak memiliki akses untuk aksi ini.', 403);
  }
  const user = await satu('SELECT status_akun FROM users WHERE id = $1', [sesi.uid]);
  if (!user || user.status_akun !== 'active') throw new ErrorAplikasi('Akun Anda tidak aktif. Hubungi admin klinik.', 403);
  return sesi;
}

/** dipakai layout dashboard: arahkan ke login bila role tidak sesuai */
export async function wajibLoginHalaman(role) {
  const sesi = await ambilSesi();
  if (!sesi || sesi.role !== role) redirect('/login');
  return sesi;
}

/**
 * id pasien dari fk_user_id.
 * dipanggil dari halaman (default): profil tidak ada -> diarahkan ke /login
 * dipanggil dari api route (dari_halaman = false): tetap melempar error 404
 */
export async function idPasien(userId, { dariHalaman = true } = {}) {
  const row = await satu('SELECT id FROM pasien WHERE fk_user_id = $1', [userId]);
  if (!row) {
    if (dariHalaman) redirect('/login');
    throw new ErrorAplikasi('Profil pasien tidak ditemukan.', 404);
  }
  return row.id;
}

export async function idDokter(userId, { dariHalaman = true } = {}) {
  const row = await satu('SELECT id FROM dokter WHERE fk_user_id = $1', [userId]);
  if (!row) {
    if (dariHalaman) redirect('/login');
    throw new ErrorAplikasi('Profil dokter tidak ditemukan.', 404);
  }
  return row.id;
}