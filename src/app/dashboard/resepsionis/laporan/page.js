// laporan ringkasan versi resepsionis. setiap kartu angka menuju data terkait
import LaporanView from '@/components/LaporanView';
import { PageHeader } from '@/components/ui';
import { ambilLaporan, ambilPeriodeLaporan } from '@/lib/query';

export const metadata = { title: 'Laporan' };

export default async function LaporanResepsionisPage({ searchParams }) {
  const periode = await ambilPeriodeLaporan(await searchParams);
  const tautan = {
    pasien: '#per-dokter',
    kunjungan: '/dashboard/resepsionis/kunjungan',
    selesai: `/dashboard/resepsionis/kunjungan?status=selesai&dari=${periode.dari}&sampai=${periode.sampai}`,
    penjualan: '/dashboard/resepsionis/pesanan-obat?status=selesai',
  };
  return (
    <>
      <PageHeader title="Laporan ringkasan" subtitle="Rekap kunjungan dan penjualan obat klinik." />
      <LaporanView basePath="/dashboard/resepsionis/laporan" periode={periode} data={await ambilLaporan(periode)} tautan={tautan} />
    </>
  );
}
