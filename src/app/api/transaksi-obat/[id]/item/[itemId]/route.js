// patch /api/transaksi-obat/:id/item/:itemid: resepsionis memutuskan obat keras pilihan pasien (disetujui / ditolak + alasan)
import { apiRoute, bacaBody, idDariUrl, jsonOk } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { ErrorAplikasi } from '@/lib/validasi';
import { putuskanItem } from '@/lib/proses/transaksi';

export const PATCH = apiRoute(async (req, { params }) => {
  const sesi = await wajibRole('resepsionis');
  const body = await bacaBody(req);
  const { itemId } = await params;
  const detailId = Number(itemId);
  if (!Number.isInteger(detailId) || detailId <= 0) throw new ErrorAplikasi('ID item tidak valid.', 404);
  return jsonOk(await putuskanItem(sesi, await idDariUrl(params), detailId, body.keputusan, body.alasan));
});