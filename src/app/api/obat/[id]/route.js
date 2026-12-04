// put & delete /api/obat/:id (admin)
import { apiRoute, bacaBody, idDariUrl, jsonOk } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { hapusObat, simpanObat } from '@/lib/proses/master';

export const PUT = apiRoute(async (req, { params }) => {
  await wajibRole('admin');
  return jsonOk(await simpanObat(await idDariUrl(params), await bacaBody(req)));
});

export const DELETE = apiRoute(async (req, { params }) => {
  await wajibRole('admin');
  return jsonOk(await hapusObat(await idDariUrl(params)));
});
