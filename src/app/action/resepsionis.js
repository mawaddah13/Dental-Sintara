'use server';

// server action resepsionis: daftarkan pasien walk-in & perbaiki biodata pasien di meja depan
import { formKeObjek, jalankanAksi } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { ubahBiodataPasien } from '@/lib/proses/akun';
import { daftarWalkIn } from '@/lib/proses/kunjungan';

export async function daftarWalkInAction(data) {
  return jalankanAksi(async () => {
    const sesi = await wajibRole('resepsionis');
    const { message } = await daftarWalkIn(sesi.uid, data);
    return { message, redirect: '/dashboard/resepsionis' };
  });
}

/** biodata pasien (tabel pasien saja). admin juga boleh, untuk pasien tanpa akun di halaman pengguna */
export async function ubahBiodataPasienAction(formData) {
  return jalankanAksi(async () => {
    await wajibRole('resepsionis', 'admin');
    return ubahBiodataPasien(Number(formData.get('id')), formKeObjek(formData));
  });
}