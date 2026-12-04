// direktori dokter & jadwal praktik dengan filter
import JadwalDokterView from './JadwalDokterView';
import PublicShell from '@/components/PublicShell';
import { ambilSesi } from '@/lib/sesi';
import { HARI, SPESIALISASI } from '@/lib/konstanta';
import { URUTAN, tautanBooking } from '@/data/navigasi';
import { nilaiOpsi, pilihanUrl, teksUrl } from '@/lib/filter';
import { ambilDokterDenganJadwal } from '@/lib/query';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Dokter & Jadwal Praktik' };

export default async function JadwalDokterPage({ searchParams }) {
  const sp = await searchParams;
  const filter = {
    q: teksUrl(sp.q),
    spesialisasi: pilihanUrl(sp.spesialisasi, SPESIALISASI),
    hari: pilihanUrl(sp.hari, HARI),
    urut: pilihanUrl(sp.urut, nilaiOpsi(URUTAN.dokter), 'kode'),
  };
  const [sesi, dokter] = await Promise.all([ambilSesi(), ambilDokterDenganJadwal(filter)]);
  const isPasien = Boolean(sesi) && sesi.role === 'pasien';
  return (
    <PublicShell>
      <JadwalDokterView filter={filter} dokter={dokter.map((d) => ({ ...d, bookingHref: tautanBooking(isPasien, d.id) }))} />
    </PublicShell>
  );
}
