// get /api/obat (publik) & post /api/obat (admin)
import { apiRoute, bacaBody, jsonOk } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { simpanObat } from '@/lib/proses/master';
import { ambilObat } from '@/lib/query';

export const GET = apiRoute(async (req) => {
  const sp = req.nextUrl.searchParams;
  const obat = await ambilObat({ kategori: sp.get('kategori') || '', q: sp.get('q') || '', urut: sp.get('urut') || 'nama' });
  return jsonOk({ obat });
});

export const POST = apiRoute(async (req) => {
  await wajibRole('admin');
  return jsonOk(await simpanObat(null, await bacaBody(req)), 201);
});
