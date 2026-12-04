// patch /api/kunjungan/:id/batal: pasien (pending / minimal 24 jam sebelum jadwal) atau resepsionis
import { apiRoute, bacaBody, idDariUrl, jsonOk } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { batalkanKunjungan } from '@/lib/proses/kunjungan';

export const PATCH = apiRoute(async (req, { params }) => {
  const sesi = await wajibRole('pasien', 'resepsionis');
  const body = await bacaBody(req);
  return jsonOk(await batalkanKunjungan(sesi, await idDariUrl(params), body.alasan_batal));
});
