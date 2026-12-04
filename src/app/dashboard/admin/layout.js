// kerangka dashboard admin (sidebar)
import DashboardShell from '@/components/DashboardShell';
import { wajibLoginHalaman } from '@/lib/sesi';

export const dynamic = 'force-dynamic';

export default async function Layout({ children }) {
  const sesi = await wajibLoginHalaman('admin');
  return (
    <DashboardShell role="admin" nama={sesi.nama}>
      {children}
    </DashboardShell>
  );
}
