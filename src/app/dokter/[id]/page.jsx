// halaman profil dokter (layar penuh): pengalaman, keahlian, prestasi, lalu tombol booking
import { notFound } from 'next/navigation';
import ProfilDokterView from './ProfilDokterView';
import PublicShell from '@/components/PublicShell';
import { ambilSesi } from '@/lib/sesi';
import { tautanBooking } from '@/data/navigasi';
import { POLI } from '@/data/klinik';
import { ambilLayanan, ambilProfilDokter } from '@/lib/query';
import { layananDiizinkan } from '@/lib/konstanta';

export const dynamic = 'force-dynamic';

/** teks satu poin per baris menjadi daftar, baris kosong dibuang */
function jadiDaftar(teks) {
  if (!teks) return [];
  return teks
    .split('\n')
    .map((baris) => baris.trim())
    .filter((baris) => baris.length > 0);
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const dokter = await ambilProfilDokter(Number(id));
  if (!dokter) return { title: 'Dokter tidak ditemukan' };
  return { title: dokter.nama_dokter };
}

export default async function ProfilDokterPage({ params }) {
  const { id } = await params;
  if (!(Number(id) > 0)) notFound();
  const [sesi, dokter, semuaLayanan] = await Promise.all([ambilSesi(), ambilProfilDokter(Number(id)), ambilLayanan()]);
  if (!dokter) notFound();

  const isPasien = Boolean(sesi) && sesi.role === 'pasien';
  const poli = POLI.find((p) => p.nama === dokter.spesialisasi);
  let bidang = '';
  if (poli) bidang = poli.desc;

  // layanan umum dikerjakan semua dokter, layanan spesialis hanya oleh dokter spesialisnya
  const bolehDitangani = semuaLayanan.filter((l) => layananDiizinkan(dokter.spesialisasi, l.kategori_poli));
  const ringkas = (l) => ({ id: l.id, nama: l.nama_layanan, biaya: l.estimasi_biaya });
  const layananUmum = bolehDitangani.filter((l) => l.kategori_poli === 'Gigi Umum').map(ringkas);
  const layananKhusus = bolehDitangani.filter((l) => l.kategori_poli !== 'Gigi Umum').map(ringkas);

  return (
    <PublicShell>
      <ProfilDokterView
        dokter={{
          nama: dokter.nama_dokter,
          spesialisasi: dokter.spesialisasi,
          bidang,
          foto: dokter.foto,
          tahunPengalaman: dokter.tahun_pengalaman,
          tentang: dokter.tentang,
          keahlian: jadiDaftar(dokter.keahlian),
          prestasi: jadiDaftar(dokter.prestasi),
          layananUmum,
          layananKhusus,
        }}
        bookingHref={tautanBooking(isPasien, dokter.id)}
      />
    </PublicShell>
  );
}