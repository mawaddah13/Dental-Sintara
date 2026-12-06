
'use server';

// server action autentikasi: login, daftar pasien, keluar
import { jalankanAksi } from '@/lib/respon';
import { hapusSesi, simpanSesi } from '@/lib/sesi';
import { daftarPasien, masuk } from '@/lib/proses/akun';
import { satu } from '@/lib/db';
import { ErrorAplikasi, wajibNik } from '@/lib/validasi';

// memeriksa apakah NIK sudah digunakan pasien lain
async function periksaNikTerdaftar(nik) {
  const nikValid = wajibNik(nik);
  const pasien = await satu(
    'SELECT id FROM pasien WHERE nik = $1 LIMIT 1',
    [nikValid],
  );

  if (pasien) {
    throw new ErrorAplikasi('NIK sudah terdaftar. Periksa kembali nomor NIK Anda.');
  }
}

export async function checkNikAction(nik) {
  return jalankanAksi(async () => {
    await periksaNikTerdaftar(nik);
    return { message: 'NIK tersedia.' };
  });
}

export async function loginAction(data) {
  return jalankanAksi(async () => {
    const { user, redirect } = await masuk(data);
    await simpanSesi(user);
    return { message: `Selamat datang, ${user.nama_lengkap}!`, redirect };
  });
}

export async function registerAction(data) {
  return jalankanAksi(async () => {
    await periksaNikTerdaftar(data.nik);

    const user = await daftarPasien(data);
    await simpanSesi(user);
    return { message: 'Registrasi berhasil. Selamat datang di Dental Sintara!', redirect: '/' };
  });
}

export async function logoutAction() {
  return jalankanAksi(async () => {
    await hapusSesi();
    return { message: 'Anda telah keluar.', redirect: '/login' };
  });
}
