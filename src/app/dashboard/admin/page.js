// laporan ringkasan klinik untuk admin. setiap kartu angka menuju data terkait
import LaporanView from '@/components/LaporanView';
import { PageHeader } from '@/components/ui';
import { ambilLaporan, ambilPeriodeLaporan } from '@/lib/query';

export const metadata = { title: 'Laporan Ringkasan Klinik' };

const TAUTAN = {
  pasien: '/dashboard/admin/pengguna?role=pasien',
  kunjungan: '#grafik-kunjungan',
  selesai: '#per-dokter',
  penjualan: '#penjualan-obat',
};

export default async function AdminHome({ searchParams }) {
  const periode = await ambilPeriodeLaporan(await searchParams);
  return (
    <>
      <PageHeader title="Laporan ringkasan klinik" subtitle="Pasien, kunjungan per dokter & layanan, serta penjualan obat." />
      <LaporanView basePath="/dashboard/admin" periode={periode} data={await ambilLaporan(periode)} tautan={TAUTAN} />
    </>
  );
}
