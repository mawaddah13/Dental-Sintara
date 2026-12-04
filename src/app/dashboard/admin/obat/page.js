// manajemen master obat & produk perawatan
import ObatAdminView from './ObatAdminView';
import { KATEGORI_OBAT, STOK_MENIPIS } from '@/lib/konstanta';
import { URUTAN } from '@/data/navigasi';
import { nilaiOpsi, pilihanUrl, teksUrl } from '@/lib/filter';
import { ambilObat } from '@/lib/query';

export const metadata = { title: 'Master Obat' };

export default async function AdminObatPage({ searchParams }) {
  const sp = await searchParams;
  const filter = {
    q: teksUrl(sp.q),
    kategori: pilihanUrl(sp.kategori, KATEGORI_OBAT),
    stok: pilihanUrl(sp.stok, ['menipis', 'habis']),
    urut: pilihanUrl(sp.urut, nilaiOpsi(URUTAN.obat), 'kode'),
  };
  const [obat, aktif] = await Promise.all([ambilObat({ ...filter, hanyaAktif: false }), ambilObat()]);
  const jumlahMenipis = aktif.filter((o) => o.stok <= STOK_MENIPIS).length;
  return <ObatAdminView filter={filter} obat={obat} jumlahMenipis={jumlahMenipis} />;
}
