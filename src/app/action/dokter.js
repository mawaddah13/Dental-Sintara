'use server';

// server action dokter: simpan hasil pemeriksaan (diagnosa, tindakan, resep)
import { jalankanAksi } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { simpanPemeriksaan } from '@/lib/proses/kunjungan';

export async function simpanPemeriksaanAction(data) {
  return jalankanAksi(async () => {
    const sesi = await wajibRole('dokter');
    const hasil = await simpanPemeriksaan(sesi.uid, data);
    return { ...hasil, redirect: '/dashboard/dokter' };
  });
}
