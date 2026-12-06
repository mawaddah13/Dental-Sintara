'use server';

// server action admin: akun & dokter, poli, jadwal, layanan, obat
import { formKeObjek, jalankanAksi } from '@/lib/respon';
import { wajibRole } from '@/lib/sesi';
import { buatAkunInternal, buatDokter, hapusAkun, ubahAkun, ubahDokter, ubahStatusAkun } from '@/lib/proses/akun';
import {
  hapusJadwal,
  hapusLayanan,
  hapusObat,
  hapusPoli,
  simpanJadwal,
  simpanLayanan,
  simpanObat,
  tambahPoli,
  ubahPoli,
  ubahStatusPoli,
} from '@/lib/proses/master';

function idDariForm(formData) {
  const id = formData.get('id');
  if (id) return Number(id);
  return null;
}

/** tambah dokter (tanpa id) atau ubah profil dokter + reset password & ganti foto opsional (dengan id) */
export async function simpanDokterAction(formData) {
  return jalankanAksi(async () => {
    await wajibRole('admin');
    // field foto tetap berupa file, diperiksa & disimpan oleh lib/proses/foto.js
    const data = formKeObjek(formData, ['status_aktif', 'hapus_foto']);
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

/** ubah akun penuh: nama, email, role staf, password opsional, dan biodata bila akun pasien */
export async function ubahAkunAction(formData) {
  return jalankanAksi(async () => {
    const sesi = await wajibRole('admin');
    return ubahAkun(sesi.uid, idDariForm(formData), formKeObjek(formData));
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

/** tambah poli (wajib beserta layanan pertama) atau ubah poli (dengan id) */
export async function simpanPoliAction(formData) {
  return jalankanAksi(async () => {
    await wajibRole('admin');
    const data = formKeObjek(formData, ['is_active']);
    const id = idDariForm(formData);
    if (id) return ubahPoli(id, data);
    return tambahPoli(data);
  });
}

export async function ubahStatusPoliAction(id, aktif) {
  return jalankanAksi(async () => {
    await wajibRole('admin');
    return ubahStatusPoli(Number(id), Boolean(aktif));
  });
}

export async function hapusPoliAction(id) {
  return jalankanAksi(async () => {
    await wajibRole('admin');
    return hapusPoli(Number(id));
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