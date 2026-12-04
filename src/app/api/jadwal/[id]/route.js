// put & delete /api/jadwal/:id (admin)
import { apiRoute, bacaBody, idDariUrl, jsonOk } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { hapusJadwal, simpanJadwal } from '@/lib/proses/master';

export const PUT = apiRoute(async (req, { params }) => {
  await wajibRole('admin');
  return jsonOk(await simpanJadwal(await idDariUrl(params), await bacaBody(req)));
});

export const DELETE = apiRoute(async (req, { params }) => {
  await wajibRole('admin');
  return jsonOk(await hapusJadwal(await idDariUrl(params)));
});
