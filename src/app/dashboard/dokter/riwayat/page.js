// riwayat pemeriksaan dokter dengan pencarian & filter tanggal
import RiwayatPeriksaView from './RiwayatPeriksaView';
import { ambilSesi, idDokter } from '@/lib/sesi';
import { URUTAN } from '@/data/navigasi';
import { nilaiOpsi, pilihanUrl, tanggalUrl, teksUrl } from '@/lib/filter';
import { ambilRiwayatPemeriksaanDokter } from '@/lib/query';

export const metadata = { title: 'Riwayat Pemeriksaan' };

export default async function RiwayatPeriksaPage({ searchParams }) {
  const sp = await searchParams;
  const filter = { q: teksUrl(sp.q), dari: tanggalUrl(sp.dari), sampai: tanggalUrl(sp.sampai), urut: pilihanUrl(sp.urut, nilaiOpsi(URUTAN.riwayat), 'terbaru') };
  const sesi = await ambilSesi();
  const rows = await ambilRiwayatPemeriksaanDokter({ dokterId: await idDokter(sesi.uid), ...filter });
  return <RiwayatPeriksaView filter={filter} rows={rows} />;
}
