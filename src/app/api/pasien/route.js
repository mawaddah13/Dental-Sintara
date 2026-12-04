// get /api/pasien?q=: resepsionis/admin mencari pasien (nama, nik, no. rekam medis)
import { apiRoute, jsonOk } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { cariPasien } from '@/lib/query';

export const GET = apiRoute(async (req) => {
  await wajibRole('resepsionis', 'admin');
  return jsonOk({ pasien: await cariPasien(req.nextUrl.searchParams.get('q') || '') });
});
