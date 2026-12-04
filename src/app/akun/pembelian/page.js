// riwayat pembelian obat pasien
import PembelianView from './PembelianView';
import { ambilSesi, idPasien } from '@/lib/sesi';
import { STATUS_TRANSAKSI } from '@/lib/konstanta';
import { URUTAN } from '@/data/navigasi';
import { nilaiOpsi, pilihanUrl } from '@/lib/filter';
import { daftarTransaksi } from '@/lib/query';

export const metadata = { title: 'Riwayat Pembelian Obat' };

export default async function PembelianPage({ searchParams }) {
  const sp = await searchParams;
  const filter = {
    status: pilihanUrl(sp.status, Object.keys(STATUS_TRANSAKSI), null),
    urut: pilihanUrl(sp.urut, nilaiOpsi(URUTAN.transaksi), 'terbaru'),
  };
  const sesi = await ambilSesi();
  const transaksi = await daftarTransaksi({ pasienId: await idPasien(sesi.uid), ...filter });
  return <PembelianView filter={filter} transaksi={transaksi} />;
}
