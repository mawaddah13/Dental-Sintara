// pendaftaran pasien walk-in (hanya sesi hari ini yang belum berakhir)
import WalkInView from './WalkInView';
import { ambilHariIni, ambilSesiHariIni } from '@/lib/query';

export const metadata = { title: 'Daftar Pasien Walk-In' };

export default async function WalkInPage() {
  const [hariIni, sesi] = await Promise.all([ambilHariIni(), ambilSesiHariIni()]);
  return <WalkInView hariIni={hariIni} sesi={sesi.filter((s) => !s.sudah_lewat)} />;
}
