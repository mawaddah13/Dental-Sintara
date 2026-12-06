// manajemen pengguna & dokter
import PenggunaView from './PenggunaView';
import { ambilSesi } from '@/lib/sesi';
import { URUTAN } from '@/data/navigasi';
import { nilaiOpsi, pilihanUrl, teksUrl } from '@/lib/filter';
import { ambilKodeDokterBerikut, daftarPasienWalkIn, daftarPengguna, daftarPoli } from '@/lib/query';

export const metadata = { title: 'Pengguna & Dokter' };

export default async function PenggunaPage({ searchParams }) {
  const sp = await searchParams;
  const filter = {
    q: teksUrl(sp.q),
    role: pilihanUrl(sp.role, ['admin', 'resepsionis', 'dokter', 'pasien']),
    status: pilihanUrl(sp.status, ['active', 'inactive']),
    urut: pilihanUrl(sp.urut, nilaiOpsi(URUTAN.pengguna), 'role'),
  };
  const [sesi, users, walkIn, kodeBerikut, poli] = await Promise.all([
    ambilSesi(),
    daftarPengguna(filter),
    daftarPasienWalkIn(),
    ambilKodeDokterBerikut(),
    daftarPoli(),
  ]);
  // pilihan poli pada form dokter diambil dari master poli
  const opsiPoli = poli.map((p) => ({ id: p.id, nama_poli: p.nama_poli, is_active: p.is_active }));
  return <PenggunaView filter={filter} users={users} walkIn={walkIn} kodeBerikut={kodeBerikut} adminId={sesi.uid} poli={opsiPoli} />;
}