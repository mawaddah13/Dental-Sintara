// kerangka halaman akun saya milik pasien (sidebar)
import DashboardShell from '@/components/DashboardShell';
import { wajibLoginHalaman } from '@/lib/sesi';
import { ambilProfilPasien } from '@/lib/query';

export const dynamic = 'force-dynamic';

export default async function AkunLayout({ children }) {
  const sesi = await wajibLoginHalaman('pasien');
  const profil = await ambilProfilPasien(sesi.uid);
  let nama = sesi.nama;
  let sub = '';
  if (profil) {
    nama = profil.nama_pasien;
    sub = profil.no_rekam_medis;
  }
  return (
    <DashboardShell role="pasien" nama={nama} sub={sub}>
      {children}
    </DashboardShell>
  );
}
