// manajemen katalog layanan gigi
import LayananAdminView from './LayananAdminView';
import { SPESIALISASI } from '@/lib/konstanta';
import { URUTAN } from '@/data/navigasi';
import { nilaiOpsi, pilihanUrl, teksUrl } from '@/lib/filter';
import { daftarLayananAdmin } from '@/lib/query';

export const metadata = { title: 'Katalog Layanan Gigi' };

export default async function AdminLayananPage({ searchParams }) {
  const sp = await searchParams;
  const filter = { q: teksUrl(sp.q), poli: pilihanUrl(sp.poli, SPESIALISASI), urut: pilihanUrl(sp.urut, nilaiOpsi(URUTAN.layanan), 'kode') };
  return <LayananAdminView filter={filter} layanan={await daftarLayananAdmin(filter)} />;
}
