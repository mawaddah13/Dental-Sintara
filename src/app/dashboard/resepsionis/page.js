// antrean hari ini: verifikasi booking & papan status antrean
import AntreanView from './AntreanView';
import { ambilHariIni, ambilStatAntrean, daftarKunjungan } from '@/lib/query';

export const metadata = { title: 'Antrean Hari Ini' };

export default async function AntreanHariIniPage() {
  const hariIni = await ambilHariIni();
  const [pending, antrean, stat] = await Promise.all([
    daftarKunjungan({ status: 'pending', dari: hariIni, urut: 'terlama' }),
    daftarKunjungan({ tanggal: hariIni, urut: 'antrean' }),
    ambilStatAntrean(),
  ]);
  return <AntreanView hariIni={hariIni} pending={pending} antrean={antrean} stat={stat} />;
}
