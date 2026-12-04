// get /api/laporan/ringkasan?dari=&sampai= (admin & resepsionis)
import { apiRoute, jsonOk } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { ambilLaporan, ambilPeriodeLaporan } from '@/lib/query';

export const GET = apiRoute(async (req) => {
  await wajibRole('admin', 'resepsionis');
  const sp = req.nextUrl.searchParams;
  const periode = await ambilPeriodeLaporan({ dari: sp.get('dari'), sampai: sp.get('sampai') });
  return jsonOk({ periode, ...(await ambilLaporan(periode)) });
});
