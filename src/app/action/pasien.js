'use server';

// server action pasien: simpan biodata & riwayat alergi
import { formKeObjek, jalankanAksi } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { simpanProfilPasien } from '@/lib/proses/akun';

export async function simpanProfilAction(formData) {
  return jalankanAksi(async () => {
    const sesi = await wajibRole('pasien');
    return simpanProfilPasien(sesi.uid, formKeObjek(formData));
  });
}
