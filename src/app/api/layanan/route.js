// get /api/layanan (publik) & post /api/layanan (admin)
import { apiRoute, bacaBody, jsonOk } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { simpanLayanan } from '@/lib/proses/master';
import { ambilLayanan } from '@/lib/query';

export const GET = apiRoute(async () => jsonOk({ layanan: await ambilLayanan() }));

export const POST = apiRoute(async (req) => {
  await wajibRole('admin');
  return jsonOk(await simpanLayanan(null, await bacaBody(req)), 201);
});
