// put /api/admin/dokter/:id: ubah profil dokter (password & foto opsional)
// body json, atau multipart/form-data bila mengganti foto (field foto, centang hapus_foto untuk kembali ke inisial)
import { apiRoute, bacaIsian, idDariUrl, jsonOk } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { ubahDokter } from '@/lib/proses/akun';

export const PUT = apiRoute(async (req, { params }) => {
  await wajibRole('admin');
  return jsonOk(await ubahDokter(await idDariUrl(params), await bacaIsian(req, ['status_aktif', 'hapus_foto'])));
});