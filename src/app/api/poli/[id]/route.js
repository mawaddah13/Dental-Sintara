// put    /api/poli/:id -> ubah nama, deskripsi, ikon, status aktif poli
// delete /api/poli/:id -> hapus poli yang belum dipakai dokter / layanan
import { apiRoute, bacaBody, idDariUrl, jsonOk } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { hapusPoli, ubahPoli } from '@/lib/proses/master';

export const PUT = apiRoute(async (req, { params }) => {
  await wajibRole('admin');
  return jsonOk(await ubahPoli(await idDariUrl(params), await bacaBody(req)));
});

export const DELETE = apiRoute(async (req, { params }) => {
  await wajibRole('admin');
  return jsonOk(await hapusPoli(await idDariUrl(params)));
});