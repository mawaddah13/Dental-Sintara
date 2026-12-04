// post /api/auth/register: registrasi mandiri pasien (email @dentalsintara.id ditolak)
import { apiRoute, bacaBody, jsonOk } from '@/lib/respon';
import { simpanSesi } from '@/lib/sesi';
import { daftarPasien } from '@/lib/proses/akun';

export const POST = apiRoute(async (req) => {
  const user = await daftarPasien(await bacaBody(req));
  await simpanSesi(user);
  return jsonOk({ message: 'Registrasi berhasil. Selamat datang di Dental Sintara!', redirect: '/' }, 201);
});
