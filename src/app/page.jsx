// landing page: ambil layanan, dokter & statistik lalu kirim ke tampilan
import HomeView from './HomeView';
import PublicShell from '@/components/PublicShell';
import { ambilSesi } from '@/lib/sesi';
import { tautanBooking } from '@/data/navigasi';
import { ambilDokterDenganJadwal, ambilLayanan, ambilStatistikPublik } from '@/lib/query';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [sesi, layanan, dokter, statistik] = await Promise.all([ambilSesi(), ambilLayanan(), ambilDokterDenganJadwal(), ambilStatistikPublik()]);
  const isPasien = Boolean(sesi) && sesi.role === 'pasien';
  return (
    <PublicShell>
      <HomeView
        isPasien={isPasien}
        bookingHref={tautanBooking(isPasien)}
        layanan={layanan}
        statistik={statistik}
        dokter={dokter.slice(0, 6).map((d) => ({ ...d, bookingHref: tautanBooking(isPasien, d.id) }))}
      />
    </PublicShell>
  );
}
