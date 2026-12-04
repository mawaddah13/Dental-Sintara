// keranjang obat. isinya tersimpan di browser (localstorage), jadi tidak ada query di sini
import KeranjangView from './KeranjangView';
import PublicShell from '@/components/PublicShell';

export const metadata = { title: 'Keranjang Obat' };

export default function KeranjangPage() {
  return (
    <PublicShell>
      <KeranjangView />
    </PublicShell>
  );
}
