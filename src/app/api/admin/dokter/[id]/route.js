// put /api/admin/dokter/:id: ubah profil dokter (password opsional)
import { apiRoute, bacaBody, idDariUrl, jsonOk } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { ubahDokter } from '@/lib/proses/akun';

export const PUT = apiRoute(async (req, { params }) => {
  await wajibRole('admin');
  return jsonOk(await ubahDokter(await idDariUrl(params), await bacaBody(req)));
});
