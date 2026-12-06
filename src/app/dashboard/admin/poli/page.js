// master poli: daftar poli dari database + jumlah dokter & layanan yang memakainya
import PoliAdminView from './PoliAdminView';
import { ambilKodeLayananBerikut, daftarPoli } from '@/lib/query';

export const metadata = { title: 'Master Poli' };

export default async function AdminPoliPage() {
  const [poli, kodeLayanan] = await Promise.all([daftarPoli(), ambilKodeLayananBerikut()]);
  return <PoliAdminView poli={poli} kodeLayanan={kodeLayanan} />;
}