'use server';

// server action admin: akun & dokter, verifikasi pasien, jadwal, layanan, obat
import { formKeObjek, jalankanAksi } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { buatAkunInternal, buatDokter, hapusAkun, ubahAkun, ubahDokter, ubahIdentitasPasien, ubahStatusAkun, verifikasiPasien } from '@/lib/proses/akun';
import { hapusJadwal, hapusLayanan, hapusObat, simpanJadwal, simpanLayanan, simpanObat } from '@/lib/proses/master';

function idDariForm(formData) {
  const id = formData.get('id');
  if (id) return Number(id);
  return null;
}

/** tambah dokter (tanpa id) atau ubah profil dokter + reset password opsional (dengan id) */
export async function simpanDokterAction(formData) {
  return jalankanAksi(async () => {
    await wajibRole('admin');
    const data = formKeObjek(formData, ['status_aktif']);
    const id = idDariForm(formData);
    if (id) return ubahDokter(id, data);
    return buatDokter(data);
  });
}

export async function buatAkunInternalAction(formData) {
  return jalankanAksi(async () => {
    await wajibRole('admin');
    return buatAkunInternal(formKeObjek(formData));
  });
}

/** ubah nama + reset password opsional */
export async function ubahAkunAction(formData) {
  return jalankanAksi(async () => {
    await wajibRole('admin');
    return ubahAkun(idDariForm(formData), formKeObjek(formData));
  });
}

export async function ubahStatusAkunAction(id, status) {
  return jalankanAksi(async () => {
    const sesi = await wajibRole('admin');
    return ubahStatusAkun(sesi.uid, Number(id), status);
  });
}

export async function hapusAkunAction(id) {
  return jalankanAksi(async () => {
    const sesi = await wajibRole('admin');
    return hapusAkun(sesi.uid, Number(id));
  });
}

export async function simpanJadwalAction(formData) {
  return jalankanAksi(async () => {
    await wajibRole('admin');
    return simpanJadwal(idDariForm(formData), formKeObjek(formData));
  });
}

export async function hapusJadwalAction(id) {
  return jalankanAksi(async () => {
    await wajibRole('admin');
    return hapusJadwal(Number(id));
  });
}

export async function simpanLayananAction(formData) {
  return jalankanAksi(async () => {
    await wajibRole('admin');
    return simpanLayanan(idDariForm(formData), formKeObjek(formData, ['is_active']));
  });
}

export async function hapusLayananAction(id) {
  return jalankanAksi(async () => {
    await wajibRole('admin');
    return hapusLayanan(Number(id));
  });
}

export async function simpanObatAction(formData) {
  return jalankanAksi(async () => {
    await wajibRole('admin');
    return simpanObat(idDariForm(formData), formKeObjek(formData, ['butuh_resep', 'is_active']));
  });
}

export async function hapusObatAction(id) {
  return jalankanAksi(async () => {
    await wajibRole('admin');
    return hapusObat(Number(id));
  });
}
/* verifikasi identitas pasien */

export async function verifikasiPasienAction(id) {
  return jalankanAksi(async () => {
    const sesi = await wajibRole('admin');
    return verifikasiPasien(sesi.uid, Number(id));
  });
}

export async function ubahIdentitasPasienAction(formData) {
  return jalankanAksi(async () => {
    await wajibRole('admin');
    return ubahIdentitasPasien(idDariForm(formData), formKeObjek(formData, ['konfirmasi']));
  });
}