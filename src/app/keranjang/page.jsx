// keranjang obat. isinya tersimpan di tabel keranjang_obat, jadi halaman ini hanya untuk pasien yang sudah masuk
import { redirect } from 'next/navigation';
import KeranjangView from './KeranjangView';
import PublicShell from '@/components/PublicShell';
import { ambilSesi } from '@/lib/sesi';

export const metadata = { title: 'Keranjang Obat' };
export const dynamic = 'force-dynamic';

export default async function KeranjangPage() {
  const sesi = await ambilSesi();
  if (!sesi || sesi.role !== 'pasien') redirect('/login?next=/keranjang');
  return (
    <PublicShell>
      <KeranjangView />
    </PublicShell>
  );
}