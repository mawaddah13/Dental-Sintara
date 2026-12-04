// kerangka dashboard resepsionis (sidebar)
import DashboardShell from '@/components/DashboardShell';
import { wajibLoginHalaman } from '@/lib/sesi';

export const dynamic = 'force-dynamic';

export default async function Layout({ children }) {
  const sesi = await wajibLoginHalaman('resepsionis');
  return (
    <DashboardShell role="resepsionis" nama={sesi.nama}>
      {children}
    </DashboardShell>
  );
}
