// get /api/transaksi-obat (pasien: miliknya, resepsionis/admin: semua) & post (checkout pasien)
import { apiRoute, bacaBody, jsonOk } from '@/lib/respon';
import { idPasien, wajibRole } from '@/lib/sesi';
import { STATUS_TRANSAKSI } from '@/lib/konstanta';
import { wajibPilihan } from '@/lib/validasi';
import { checkout } from '@/lib/proses/transaksi';
import { daftarTransaksi } from '@/lib/query';

export const GET = apiRoute(async (req) => {
  const sesi = await wajibRole('pasien', 'resepsionis', 'admin');
  const sp = req.nextUrl.searchParams;
  const filter = { urut: sp.get('urut') || 'terbaru' };
  if (sp.get('status')) filter.status = wajibPilihan(sp.get('status'), 'Status', Object.keys(STATUS_TRANSAKSI));
  if (sesi.role === 'pasien') filter.pasienId = await idPasien(sesi.uid, { dariHalaman: false });
  return jsonOk({ transaksi: await daftarTransaksi(filter) });
});

export const POST = apiRoute(async (req) => {
  const sesi = await wajibRole('pasien');
  return jsonOk(await checkout(sesi.uid, await bacaBody(req)), 201);
});