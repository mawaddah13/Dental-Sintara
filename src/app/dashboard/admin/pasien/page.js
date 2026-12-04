// verifikasi identitas pasien (ktp/kk) oleh admin
import PasienView from './PasienView';
import { URUTAN } from '@/data/navigasi';
import { nilaiOpsi, pilihanUrl, teksUrl } from '@/lib/filter';
import { daftarPasienAdmin } from '@/lib/query';

export const metadata = { title: 'Verifikasi Pasien' };

export default async function PasienAdminPage({ searchParams }) {
  const sp = await searchParams;
  const filter = {
    q: teksUrl(sp.q),
    status: pilihanUrl(sp.status, ['BELUM_VERIFIKASI', 'TERVERIFIKASI']),
    urut: pilihanUrl(sp.urut, nilaiOpsi(URUTAN.pasien), 'belum'),
  };
  const pasien = await daftarPasienAdmin(filter);
  let belum = 0;
  for (const p of pasien) {
    if (p.status_verifikasi === 'BELUM_VERIFIKASI') belum += 1;
  }
  return <PasienView filter={filter} pasien={pasien} jumlahBelum={belum} />;
}