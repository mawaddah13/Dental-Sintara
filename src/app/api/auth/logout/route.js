// post /api/auth/logout
import { apiRoute, jsonOk } from '@/lib/respon';
import { hapusSesi } from '@/lib/sesi';

export const POST = apiRoute(async () => {
  await hapusSesi();
  return jsonOk({ message: 'Anda telah keluar.' });
});
