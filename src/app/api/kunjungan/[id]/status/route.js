// patch /api/kunjungan/:id/status: resepsionis, pending -> terjadwal -> menunggu -> diperiksa
import { apiRoute, bacaBody, idDariUrl, jsonOk } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { ubahStatusKunjungan } from '@/lib/proses/kunjungan';

export const PATCH = apiRoute(async (req, { params }) => {
  const sesi = await wajibRole('resepsionis');
  const body = await bacaBody(req);
  return jsonOk(await ubahStatusKunjungan(sesi.uid, await idDariUrl(params), body.status));
});
