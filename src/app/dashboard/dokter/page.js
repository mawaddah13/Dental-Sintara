// antrean pasien dokter hari ini. kartu angka bisa diklik untuk menyaring status
import AntreanDokterView from './AntreanDokterView';
import { ambilSesi, idDokter } from '@/lib/sesi';
import { pilihanUrl } from '@/lib/filter';
import { ambilHariIni, ambilSesiHariIni, daftarKunjungan } from '@/lib/query';

export const metadata = { title: 'Antrean Pasien' };

const URUTAN_STATUS = { diperiksa: 0, menunggu: 1, terjadwal: 2, selesai: 3 };
const STATUS_ANTREAN = Object.keys(URUTAN_STATUS);

export default async function AntreanDokterPage({ searchParams }) {
  const sp = await searchParams;
  const statusDipilih = pilihanUrl(sp.status, STATUS_ANTREAN);
  const sesi = await ambilSesi();
  const dokterId = await idDokter(sesi.uid);
  const hariIni = await ambilHariIni();
  const [kunjungan, jadwal] = await Promise.all([daftarKunjungan({ dokterId, tanggal: hariIni }), ambilSesiHariIni({ dokterId })]);

  const semua = kunjungan
    .filter((k) => STATUS_ANTREAN.includes(k.status_kunjungan))
    .sort((a, b) => URUTAN_STATUS[a.status_kunjungan] - URUTAN_STATUS[b.status_kunjungan] || a.nomor_antrean - b.nomor_antrean);
  const jumlah = {};
  for (const s of STATUS_ANTREAN) jumlah[s] = semua.filter((k) => k.status_kunjungan === s).length;
  let antrean = semua;
  if (statusDipilih) antrean = semua.filter((k) => k.status_kunjungan === statusDipilih);

  return <AntreanDokterView hariIni={hariIni} jadwal={jadwal} antrean={antrean} jumlah={jumlah} statusDipilih={statusDipilih} />;
}
