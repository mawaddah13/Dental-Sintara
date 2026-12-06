'use client';

// form edit biodata pasien (tabel pasien) saat resepsionis mencocokkan ktp/kk di meja depan.
// email & password akun sengaja tidak ada di sini: perubahan akun hanya lewat admin
import { ubahBiodataPasienAction } from '@/app/action/resepsionis';
import { FormModal } from './Actions';
import { OPSI_JK } from '@/lib/konstanta';
import { PESAN_USIA_PASIEN, USIA_MIN_AKUN, USIA_MIN_PASIEN } from '@/lib/validasi';

const PESAN_USIA_PEMILIK_AKUN = 'Pasien pemilik akun minimal berusia 17 tahun.';

/** pemilik akun minimal 17 tahun, pasien tanpa akun (anak / walk-in) minimal 1 tahun */
function fieldBiodata(punyaAkun) {
  let cekTanggal = { wajib: true, jenis: 'tanggal-lahir', usiaMin: USIA_MIN_PASIEN, pesanUsia: PESAN_USIA_PASIEN };
  if (punyaAkun) cekTanggal = { wajib: true, jenis: 'tanggal-lahir', usiaMin: USIA_MIN_AKUN, pesanUsia: PESAN_USIA_PEMILIK_AKUN };
  return [
    { name: 'nama_pasien', label: 'Nama lengkap (sesuai KTP/KK)', span: true, cek: { wajib: true, min: 3, maks: 120 } },
    { name: 'nik', label: 'NIK', hint: '16 digit, tidak boleh sama dengan pasien lain.', cek: { wajib: true, jenis: 'nik' } },
    { name: 'tgl_lahir', label: 'Tanggal lahir', type: 'date', cek: cekTanggal },
    { name: 'jenis_kelamin', label: 'Jenis kelamin', type: 'select', options: OPSI_JK, placeholder: 'Pilih jenis kelamin', cek: { wajib: true } },
    { name: 'no_telepon', label: 'Nomor telepon', type: 'tel', cek: { wajib: true, jenis: 'telepon' } },
    { name: 'alamat', label: 'Alamat', type: 'textarea', span: true, cek: { wajib: true, min: 5, maks: 500 } },
    {
      name: 'riwayat_alergi',
      label: 'Riwayat alergi obat',
      type: 'textarea',
      span: true,
      hint: 'Tulis "Tidak ada" bila pasien tidak punya alergi obat.',
      cek: { maks: 500, jenis: 'alergi' },
    },
  ];
}

/**
 * pasien: { id, no_rekam_medis, nama_pasien, nik, tgl_lahir, jenis_kelamin, no_telepon, alamat, riwayat_alergi, punya_akun }
 * tidak tampil bila pasien kosong
 */
export default function ModalBiodataPasien({ pasien, onClose }) {
  if (!pasien) return null;
  let subtitle = `${pasien.no_rekam_medis}, pasien tanpa akun. Cocokkan dengan KTP/KK/KIA yang dibawa.`;
  if (pasien.punya_akun) {
    subtitle = `${pasien.no_rekam_medis}. Cocokkan dengan KTP yang dibawa. Email & password akun hanya bisa diubah admin.`;
  }
  let alergi = 'Tidak ada';
  if (pasien.riwayat_alergi) alergi = pasien.riwayat_alergi;
  return (
    <FormModal
      open
      onClose={onClose}
      title={`Edit data pasien ${pasien.nama_pasien}`}
      subtitle={subtitle}
      action={ubahBiodataPasienAction}
      submitLabel="Simpan biodata"
      hidden={{ id: pasien.id }}
      initial={{
        nama_pasien: pasien.nama_pasien,
        nik: pasien.nik,
        tgl_lahir: pasien.tgl_lahir,
        jenis_kelamin: pasien.jenis_kelamin,
        no_telepon: pasien.no_telepon,
        alamat: pasien.alamat,
        riwayat_alergi: alergi,
      }}
      fields={fieldBiodata(pasien.punya_akun)}
    />
  );
}