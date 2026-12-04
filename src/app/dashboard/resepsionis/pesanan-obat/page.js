// verifikasi pesanan obat oleh resepsionis
import PesananObatView from './PesananObatView';
import { STATUS_TRANSAKSI } from '@/lib/konstanta';
import { URUTAN } from '@/data/navigasi';
import { nilaiOpsi, pilihanUrl, teksUrl } from '@/lib/filter';
import { daftarTransaksi } from '@/lib/query';

export const metadata = { title: 'Pesanan Obat' };

export default async function PesananObatPage({ searchParams }) {
  const sp = await searchParams;
  const filter = {
    q: teksUrl(sp.q),
    status: pilihanUrl(sp.status, Object.keys(STATUS_TRANSAKSI), null),
    urut: pilihanUrl(sp.urut, nilaiOpsi(URUTAN.transaksi), 'terbaru'),
  };
  return <PesananObatView filter={filter} transaksi={await daftarTransaksi(filter)} />;
}
