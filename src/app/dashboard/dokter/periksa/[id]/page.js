// halaman pemeriksaan satu kunjungan (hanya untuk dokter pemilik kunjungan)
import { notFound } from 'next/navigation';
import PeriksaView from './PeriksaView';
import { ambilSesi, idDokter } from '@/lib/sesi';
import { ambilDetailPemeriksaan, ambilLayanan, ambilObat } from '@/lib/query';
import { layananDiizinkan } from '@/lib/konstanta';

export const metadata = { title: 'Pemeriksaan Pasien' };

export default async function PeriksaPage({ params }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const sesi = await ambilSesi();
  const dokterId = await idDokter(sesi.uid);
  const detail = await ambilDetailPemeriksaan(id);
  if (!detail || detail.kunjungan.fk_dokter_id !== dokterId) notFound();
  const [layanan, obat] = await Promise.all([ambilLayanan(), ambilObat()]);
  return (
    <PeriksaView
      kunjungan={detail.kunjungan}
      riwayat={detail.riwayat}
      hasil={detail.hasil}
      // dokter hanya bisa memilih layanan umum + layanan spesialisasinya
      layanan={layanan
        .filter((l) => layananDiizinkan(detail.kunjungan.spesialisasi, l.kategori_poli))
        .map((l) => ({ id: l.id, nama_layanan: l.nama_layanan, kategori_poli: l.kategori_poli }))}
      obat={obat.map((o) => ({ id: o.id, nama_obat: o.nama_obat, stok: o.stok }))}
    />
  );
}