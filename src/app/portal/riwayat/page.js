// riwayat konsultasi pasien (hasil pemeriksaan & resep)
import RiwayatKonsulView from './RiwayatKonsulView';
import { ambilSesi, idPasien } from '@/lib/sesi';
import { URUTAN } from '@/data/navigasi';
import { nilaiOpsi, pilihanUrl, tanggalUrl } from '@/lib/filter';
import { ambilRiwayatKonsul } from '@/lib/query';

export const metadata = { title: 'Riwayat Konsul' };

export default async function RiwayatKonsulPage({ searchParams }) {
  const sp = await searchParams;
  const filter = { dari: tanggalUrl(sp.dari), sampai: tanggalUrl(sp.sampai), urut: pilihanUrl(sp.urut, nilaiOpsi(URUTAN.riwayat), 'terbaru') };
  const sesi = await ambilSesi();
  const riwayat = await ambilRiwayatKonsul({ pasienId: await idPasien(sesi.uid), ...filter });
  return <RiwayatKonsulView filter={filter} riwayat={riwayat} />;
}
