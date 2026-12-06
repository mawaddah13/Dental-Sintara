// data pasien untuk resepsionis: cari pasien & perbaiki biodata setelah dicocokkan dengan ktp/kk
import DataPasienView from './DataPasienView';
import { URUTAN } from '@/data/navigasi';
import { nilaiOpsi, pilihanUrl, teksUrl } from '@/lib/filter';
import { daftarPasien } from '@/lib/query';

export const metadata = { title: 'Data Pasien' };

export default async function DataPasienPage({ searchParams }) {
  const sp = await searchParams;
  const filter = {
    q: teksUrl(sp.q),
    akun: pilihanUrl(sp.akun, ['punya', 'tanpa']),
    urut: pilihanUrl(sp.urut, nilaiOpsi(URUTAN.pasien), 'terbaru'),
  };
  return <DataPasienView filter={filter} pasien={await daftarPasien(filter)} />;
}