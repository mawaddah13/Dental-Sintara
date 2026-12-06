// landing page: ambil poli, layanan, dokter & statistik lalu kirim ke tampilan
import HomeView from './HomeView';
import PublicShell from '@/components/PublicShell';
import { ambilSesi } from '@/lib/sesi';
import { tautanBooking } from '@/data/navigasi';
import { ambilDokterDenganJadwal, ambilLayanan, ambilStatistikPublik, daftarPoli } from '@/lib/query';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [sesi, poli, layanan, dokter, statistik] = await Promise.all([
    ambilSesi(),
    daftarPoli({ hanyaAktif: true }),
    ambilLayanan(),
    ambilDokterDenganJadwal(),
    ambilStatistikPublik(),
  ]);
  const isPasien = Boolean(sesi) && sesi.role === 'pasien';
  return (
    <PublicShell>
      <HomeView
        isPasien={isPasien}
        bookingHref={tautanBooking(isPasien)}
        poli={poli.map((p) => ({ id: p.id, nama_poli: p.nama_poli, deskripsi: p.deskripsi, ikon: p.ikon }))}
        layanan={layanan}
        statistik={statistik}
        dokter={dokter.map((d) => ({ ...d, bookingHref: tautanBooking(isPasien, d.id) }))}
      />
    </PublicShell>
  );
}