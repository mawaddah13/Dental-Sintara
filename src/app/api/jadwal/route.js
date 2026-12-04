// get /api/jadwal (publik) & post /api/jadwal (admin)
//   ?fk_dokter_id=1&tanggal=2026-12-07 -> sesi jadwal pada tanggal tsb + sisa kuota
//   ?spesialisasi=&hari=&q=&urut=   -> direktori dokter + jadwal
import { apiRoute, bacaBody, jsonOk } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { wajibBulat, wajibTanggal } from '@/lib/validasi';
import { simpanJadwal } from '@/lib/proses/master';
import { ambilDokterDenganJadwal, ambilSesiPadaTanggal } from '@/lib/query';

export const GET = apiRoute(async (req) => {
  const sp = req.nextUrl.searchParams;
  if (sp.get('fk_dokter_id') && sp.get('tanggal')) {
    const dokterId = wajibBulat(sp.get('fk_dokter_id'), 'Dokter', { min: 1 });
    const tanggal = wajibTanggal(sp.get('tanggal'), 'Tanggal');
    return jsonOk({ jadwal: await ambilSesiPadaTanggal(dokterId, tanggal) });
  }
  const dokter = await ambilDokterDenganJadwal({
    spesialisasi: sp.get('spesialisasi') || '',
    hari: sp.get('hari') || '',
    q: sp.get('q') || '',
    urut: sp.get('urut') || 'kode',
  });
  return jsonOk({ dokter });
});

export const POST = apiRoute(async (req) => {
  await wajibRole('admin');
  return jsonOk(await simpanJadwal(null, await bacaBody(req)), 201);
});
