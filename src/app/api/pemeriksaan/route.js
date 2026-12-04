// post /api/pemeriksaan: dokter menyimpan diagnosa, tindakan & resep
import { apiRoute, bacaBody, jsonOk } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { simpanPemeriksaan } from '@/lib/proses/kunjungan';

export const POST = apiRoute(async (req) => {
  const sesi = await wajibRole('dokter');
  return jsonOk(await simpanPemeriksaan(sesi.uid, await bacaBody(req)), 201);
});
