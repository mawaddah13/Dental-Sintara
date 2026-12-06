// get /api/keranjang (isi keranjang pasien) & post /api/keranjang (tambah, ubah, hapus, kosongkan, tebus resep)
import { apiRoute, bacaBody, jsonOk } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { ErrorAplikasi, wajibPilihan } from '@/lib/validasi';
import { ambilKeranjang, hapusItem, kosongkanKeranjang, tambahItem, tebusResep, ubahItem } from '@/lib/proses/keranjang';

export const GET = apiRoute(async () => {
  const sesi = await wajibRole('pasien');
  return jsonOk({ keranjang: await ambilKeranjang(sesi.uid) });
});

export const POST = apiRoute(async (req) => {
  const sesi = await wajibRole('pasien');
  const b = await bacaBody(req);
  const aksi = wajibPilihan(b.aksi, 'Aksi keranjang', ['tambah', 'ubah', 'hapus', 'kosongkan', 'tebus']);

  let hasil = null;
  if (aksi === 'tambah') hasil = await tambahItem(sesi.uid, b.fk_obat_id);
  if (aksi === 'ubah') hasil = await ubahItem(sesi.uid, b.fk_obat_id, b.delta);
  if (aksi === 'hapus') hasil = await hapusItem(sesi.uid, b.fk_obat_id);
  if (aksi === 'kosongkan') hasil = await kosongkanKeranjang(sesi.uid);
  if (aksi === 'tebus') hasil = await tebusResep(sesi.uid, b.fk_kunjungan_id);
  if (!hasil) throw new ErrorAplikasi('Aksi keranjang tidak dikenal.');

  // isi keranjang terbaru selalu dikirim balik supaya tampilan browser tidak perlu memanggil ulang
  return jsonOk({ ...hasil, keranjang: await ambilKeranjang(sesi.uid) });
});