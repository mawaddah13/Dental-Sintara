// post /api/admin/dokter: admin mendaftarkan dokter baru (wajib @dentalsintara.id)
import { apiRoute, bacaBody, jsonOk } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { buatDokter } from '@/lib/proses/akun';

export const POST = apiRoute(async (req) => {
  await wajibRole('admin');
  return jsonOk(await buatDokter(await bacaBody(req)), 201);
});
