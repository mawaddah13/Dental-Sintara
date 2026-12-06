// manajemen katalog layanan gigi. pilihan poli diambil dari master poli di database
import LayananAdminView from './LayananAdminView';
import { URUTAN } from '@/data/navigasi';
import { nilaiOpsi, pilihanUrl, teksUrl } from '@/lib/filter';
import { daftarLayananAdmin, daftarPoli } from '@/lib/query';

export const metadata = { title: 'Katalog Layanan Gigi' };

export default async function AdminLayananPage({ searchParams }) {
  const sp = await searchParams;
  const poli = await daftarPoli();
  const filter = {
    q: teksUrl(sp.q),
    poli: pilihanUrl(sp.poli, poli.map((p) => p.nama_poli)),
    urut: pilihanUrl(sp.urut, nilaiOpsi(URUTAN.layanan), 'kode'),
  };
  return <LayananAdminView filter={filter} layanan={await daftarLayananAdmin(filter)} poli={poli} />;
}