// post /api/auth/login: login terpusat seluruh role
import { apiRoute, bacaBody, jsonOk } from '@/lib/respon';
import { simpanSesi } from '@/lib/sesi';
import { masuk } from '@/lib/proses/akun';

export const POST = apiRoute(async (req) => {
  const { user, redirect } = await masuk(await bacaBody(req));
  await simpanSesi(user);
  return jsonOk({ message: `Selamat datang, ${user.nama_lengkap}!`, role: user.role, redirect });
});
