// kerangka dashboard dokter (sidebar)
import DashboardShell from '@/components/DashboardShell';
import { wajibLoginHalaman } from '@/lib/sesi';
import { satu } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function DokterLayout({ children }) {
  const sesi = await wajibLoginHalaman('dokter');
  const dokter = await satu('SELECT nama_dokter, spesialisasi FROM dokter WHERE fk_user_id = $1', [sesi.uid]);
  let nama = sesi.nama;
  let sub = '';
  if (dokter) {
    nama = dokter.nama_dokter;
    sub = dokter.spesialisasi;
  }
  return (
    <DashboardShell role="dokter" nama={nama} sub={sub}>
      {children}
    </DashboardShell>
  );
}
