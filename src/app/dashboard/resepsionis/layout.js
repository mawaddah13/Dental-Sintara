// kerangka dashboard resepsionis (sidebar)
import DashboardShell from '@/components/DashboardShell';
import { satu } from '@/lib/db';
import { wajibLoginHalaman } from '@/lib/sesi';

export const dynamic = 'force-dynamic';

export default async function Layout({ children }) {
  const sesi = await wajibLoginHalaman('resepsionis');

  const [bookingPending, obatAktif] = await Promise.all([
    satu(`SELECT COUNT(*)::int AS jumlah FROM kunjungan WHERE status_kunjungan = 'pending' AND tanggal_kunjungan >= CURRENT_DATE`),
    satu(`SELECT COUNT(*)::int AS jumlah FROM transaksi_obat WHERE status_transaksi NOT IN ('selesai', 'batal')`),
  ]);

  let jumlahBooking = 0;
  if (bookingPending) jumlahBooking = bookingPending.jumlah;
  let jumlahObat = 0;
  if (obatAktif) jumlahObat = obatAktif.jumlah;

  const badges = {
    '/dashboard/resepsionis': jumlahBooking,
    '/dashboard/resepsionis/pesanan-obat': jumlahObat,
  };

  return (
    <DashboardShell role="resepsionis" nama={sesi.nama} badges={badges}>
      {children}
    </DashboardShell>
  );
}