// katalog apotek klinik dengan pencarian, kategori & urutan
import ObatView from './ObatView';
import PublicShell from '@/components/PublicShell';
import { ambilSesi } from '@/lib/sesi';
import { KATEGORI_OBAT } from '@/lib/konstanta';
import { URUTAN } from '@/data/navigasi';
import { nilaiOpsi, pilihanUrl, teksUrl } from '@/lib/filter';
import { ambilObat } from '@/lib/query';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Apotek Klinik' };

export default async function ObatPage({ searchParams }) {
  const sp = await searchParams;
  const filter = {
    q: teksUrl(sp.q),
    kategori: pilihanUrl(sp.kategori, KATEGORI_OBAT),
    urut: pilihanUrl(sp.urut, nilaiOpsi(URUTAN.obat), 'nama'),
  };
  const [sesi, obat] = await Promise.all([ambilSesi(), ambilObat(filter)]);
  return (
    <PublicShell>
      <ObatView filter={filter} obat={obat} isPasien={Boolean(sesi) && sesi.role === 'pasien'} />
    </PublicShell>
  );
}
