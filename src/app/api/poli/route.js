// get  /api/poli            -> daftar poli aktif (publik). ?semua=1 untuk admin (termasuk nonaktif)
// post /api/poli            -> admin menambah poli + layanan pertama
//      body: { nama_poli, deskripsi, ikon, layanan_kode, layanan_nama, layanan_deskripsi, layanan_biaya }
import { apiRoute, bacaBody, jsonOk } from '@/lib/respon';
import { ambilSesi, wajibRole } from '@/lib/sesi';
import { tambahPoli } from '@/lib/proses/master';
import { daftarPoli } from '@/lib/query';

export const GET = apiRoute(async (req) => {
  let hanyaAktif = true;
  if (req.nextUrl.searchParams.get('semua') === '1') {
    const sesi = await ambilSesi();
    if (sesi && sesi.role === 'admin') hanyaAktif = false;
  }
  return jsonOk({ poli: await daftarPoli({ hanyaAktif }) });
});

export const POST = apiRoute(async (req) => {
  await wajibRole('admin');
  return jsonOk(await tambahPoli(await bacaBody(req)), 201);
});