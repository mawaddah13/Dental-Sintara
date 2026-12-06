// direktori dokter & jadwal praktik dengan filter
import JadwalDokterView from './JadwalDokterView';
import PublicShell from '@/components/PublicShell';
import { ambilSesi } from '@/lib/sesi';
import { HARI } from '@/lib/konstanta';
import { URUTAN, tautanBooking } from '@/data/navigasi';
import { nilaiOpsi, pilihanUrl, teksUrl } from '@/lib/filter';
import { ambilDokterDenganJadwal, daftarPoli } from '@/lib/query';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Dokter & Jadwal Praktik' };

export default async function JadwalDokterPage({ searchParams }) {
  const sp = await searchParams;
  // pilihan spesialisasi = nama poli aktif dari master poli
  const poli = (await daftarPoli({ hanyaAktif: true })).map((p) => p.nama_poli);
  const filter = {
    q: teksUrl(sp.q),
    spesialisasi: pilihanUrl(sp.spesialisasi, poli),
    hari: pilihanUrl(sp.hari, HARI),
    urut: pilihanUrl(sp.urut, nilaiOpsi(URUTAN.dokter), 'kode'),
  };
  const [sesi, dokter] = await Promise.all([ambilSesi(), ambilDokterDenganJadwal(filter)]);
  const isPasien = Boolean(sesi) && sesi.role === 'pasien';
  return (
    <PublicShell>
      <JadwalDokterView filter={filter} poli={poli} dokter={dokter.map((d) => ({ ...d, bookingHref: tautanBooking(isPasien, d.id) }))} />
    </PublicShell>
  );
}