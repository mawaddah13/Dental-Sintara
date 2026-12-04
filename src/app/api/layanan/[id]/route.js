// put & delete /api/layanan/:id (admin)
import { apiRoute, bacaBody, idDariUrl, jsonOk } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { hapusLayanan, simpanLayanan } from '@/lib/proses/master';

export const PUT = apiRoute(async (req, { params }) => {
  await wajibRole('admin');
  return jsonOk(await simpanLayanan(await idDariUrl(params), await bacaBody(req)));
});

export const DELETE = apiRoute(async (req, { params }) => {
  await wajibRole('admin');
  return jsonOk(await hapusLayanan(await idDariUrl(params)));
});
