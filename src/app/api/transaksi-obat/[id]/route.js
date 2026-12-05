// patch /api/transaksi-obat/:id: resepsionis memverifikasi, pasien membatalkan
import { apiRoute, bacaBody, idDariUrl, jsonOk } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { ubahStatusTransaksi } from '@/lib/proses/transaksi';

export const PATCH = apiRoute(async (req, { params }) => {
  const sesi = await wajibRole('pasien', 'resepsionis');
  const body = await bacaBody(req);
  return jsonOk(await ubahStatusTransaksi(sesi, await idDariUrl(params), body.status, body.alasan));
});