// jadwal praktik milik dokter yang login
import JadwalPraktikView from './JadwalPraktikView';
import { ambilSesi, idDokter } from '@/lib/sesi';
import { ambilJadwalDokter } from '@/lib/query';

export const metadata = { title: 'Jadwal Praktik Saya' };

export default async function JadwalPraktikPage() {
  const sesi = await ambilSesi();
  return <JadwalPraktikView jadwal={await ambilJadwalDokter(await idDokter(sesi.uid))} />;
}
