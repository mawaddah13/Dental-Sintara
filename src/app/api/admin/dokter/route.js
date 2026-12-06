// post /api/admin/dokter: admin mendaftarkan dokter baru (wajib @dentalsintara.id)
// body json, atau multipart/form-data bila sekaligus mengunggah foto (field foto)
import { apiRoute, bacaIsian, jsonOk } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { buatDokter } from '@/lib/proses/akun';

export const POST = apiRoute(async (req) => {
  await wajibRole('admin');
  return jsonOk(await buatDokter(await bacaIsian(req, ['status_aktif'])), 201);
});