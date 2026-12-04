// data pribadi pasien
import ProfilView from './ProfilView';
import { ambilSesi } from '@/lib/sesi';
import { ambilProfilPasien } from '@/lib/query';

export const metadata = { title: 'Data Pribadi' };

export default async function DataPribadiPage() {
  const sesi = await ambilSesi();
  return <ProfilView pasien={await ambilProfilPasien(sesi.uid)} />;
}
