'use server';

// server action autentikasi: login, daftar pasien, keluar
import { jalankanAksi } from '@/lib/respon';
import { hapusSesi, simpanSesi } from '@/lib/sesi';
import { daftarPasien, masuk } from '@/lib/proses/akun';

export async function loginAction(data) {
  return jalankanAksi(async () => {
    const { user, redirect } = await masuk(data);
    await simpanSesi(user);
    return { message: `Selamat datang, ${user.nama_lengkap}!`, redirect };
  });
}

export async function registerAction(data) {
  return jalankanAksi(async () => {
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
