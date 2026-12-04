'use server';

// server action resepsionis: daftarkan pasien walk-in
import { jalankanAksi } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { daftarWalkIn } from '@/lib/proses/kunjungan';

export async function daftarWalkInAction(data) {
  return jalankanAksi(async () => {
    const sesi = await wajibRole('resepsionis');
    const { message } = await daftarWalkIn(sesi.uid, data);
    return { message, redirect: '/dashboard/resepsionis' };
  });
}
