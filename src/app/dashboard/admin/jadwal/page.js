// manajemen jadwal praktik dokter
import JadwalAdminView from './JadwalAdminView';
import { HARI } from '@/lib/konstanta';
import { URUTAN } from '@/data/navigasi';
import { nilaiOpsi, pilihanUrl } from '@/lib/filter';
import { daftarDokterRingkas, daftarJadwalAdmin } from '@/lib/query';

export const metadata = { title: 'Jadwal Layanan' };

export default async function AdminJadwalPage({ searchParams }) {
  const sp = await searchParams;
  const dokter = await daftarDokterRingkas();
  const filter = {
    dokter: pilihanUrl(sp.dokter, dokter.map((d) => String(d.id))),
    hari: pilihanUrl(sp.hari, HARI),
    urut: pilihanUrl(sp.urut, nilaiOpsi(URUTAN.jadwal), 'dokter'),
  };
  let dokterId = null;
  if (filter.dokter) dokterId = Number(filter.dokter);
  const jadwal = await daftarJadwalAdmin({ dokterId, hari: filter.hari, urut: filter.urut });
  return <JadwalAdminView filter={filter} jadwal={jadwal} dokter={dokter} />;
}
