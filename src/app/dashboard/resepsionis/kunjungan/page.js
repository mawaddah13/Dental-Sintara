// semua kunjungan dengan filter tanggal, status, pencarian & urutan
import SemuaKunjunganView from './SemuaKunjunganView';
import { STATUS_KUNJUNGAN } from '@/lib/konstanta';
import { URUTAN } from '@/data/navigasi';
import { nilaiOpsi, pilihanUrl, tanggalUrl, teksUrl } from '@/lib/filter';
import { daftarKunjungan } from '@/lib/query';

export const metadata = { title: 'Semua Kunjungan' };

export default async function SemuaKunjunganPage({ searchParams }) {
  const sp = await searchParams;
  const filter = {
    q: teksUrl(sp.q),
    dari: tanggalUrl(sp.dari),
    sampai: tanggalUrl(sp.sampai),
    status: pilihanUrl(sp.status, Object.keys(STATUS_KUNJUNGAN), null),
    urut: pilihanUrl(sp.urut, nilaiOpsi(URUTAN.kunjungan), 'terbaru'),
  };
  return <SemuaKunjunganView filter={filter} kunjungan={await daftarKunjungan(filter)} />;
}
