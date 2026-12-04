// get /api/kunjungan (hasil disesuaikan role) & post /api/kunjungan (booking pasien / walk-in resepsionis)
import { apiRoute, bacaBody, jsonOk } from '@/lib/respon';
import { idDokter, idPasien, wajibRole } from '@/lib/sesi';
import { STATUS_KUNJUNGAN } from '@/lib/konstanta';
import { wajibPilihan, wajibTanggal } from '@/lib/validasi';
import { buatBooking, daftarWalkIn } from '@/lib/proses/kunjungan';
import { daftarKunjungan } from '@/lib/query';

export const GET = apiRoute(async (req) => {
  const sesi = await wajibRole('pasien', 'dokter', 'resepsionis', 'admin');
  const sp = req.nextUrl.searchParams;
  const filter = { urut: sp.get('urut') || 'terbaru' };
  if (sp.get('dari')) filter.dari = wajibTanggal(sp.get('dari'), 'Tanggal awal');
  if (sp.get('sampai')) filter.sampai = wajibTanggal(sp.get('sampai'), 'Tanggal akhir');
  if (sp.get('status')) filter.status = wajibPilihan(sp.get('status'), 'Status', Object.keys(STATUS_KUNJUNGAN));
  if (sesi.role === 'pasien') filter.pasienId = await idPasien(sesi.uid, { dariHalaman: false });
  if (sesi.role === 'dokter') filter.dokterId = await idDokter(sesi.uid, { dariHalaman: false });
  return jsonOk({ kunjungan: await daftarKunjungan(filter) });
});

export const POST = apiRoute(async (req) => {
  const sesi = await wajibRole('pasien', 'resepsionis');
  const body = await bacaBody(req);
  if (sesi.role === 'pasien') return jsonOk(await buatBooking(sesi.uid, body), 201);
  return jsonOk(await daftarWalkIn(sesi.uid, body), 201);
});