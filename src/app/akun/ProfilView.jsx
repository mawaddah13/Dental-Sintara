'use client';

// tampilan data pribadi pasien + form ubah biodata
import { useState } from 'react';
import { FiAlertTriangle, FiCalendar, FiCheckCircle, FiFileText, FiHash } from 'react-icons/fi';
import { simpanProfilAction } from '@/app/action/pasien';
import Pilihan from '@/components/Pilihan';
import { AlergiAlert, Button, Card, CardHead, Field, Kpi, PageHeader } from '@/components/ui';
import { useForm } from '@/lib/browser/aksi';
import { ATURAN } from '@/lib/validasi';
import { CATATAN_NIK, OPSI_JK } from '@/lib/konstanta';
import { umur } from '@/lib/format';

const ATURAN_PROFIL = { nama_pasien: { label: 'Nama lengkap', wajib: true, min: 3, maks: 120 }, ...ATURAN.pasien, ...ATURAN.pemilikAkun };

export default function ProfilView({ pasien: p }) {
  const [tglLahir, setTglLahir] = useState(p.tgl_lahir || '');
  const { errors, kirimForm, saatDiubah, sedangProses } = useForm({
    aturan: ATURAN_PROFIL,
    kirim: (data, formData) => simpanProfilAction(formData),
  });
  let teksSimpan = 'Simpan data pribadi';
  if (sedangProses) teksSimpan = 'Menyimpan…';

  let teksUsia = '–';
  if (tglLahir) teksUsia = umur(tglLahir);

  return (
    <>
      <PageHeader title="Data pribadi" subtitle="Biodata ini dipakai resepsionis dan dokter saat Anda berkunjung." />
      <div className="mb-5 grid gap-3 sm:grid-cols-3 md:gap-4">
        <Kpi gelap href="/akun/riwayat" icon={<FiHash size={20} />} value={p.no_rekam_medis} label="No. rekam medis" />
        <Kpi href="/akun/riwayat" icon={<FiFileText size={20} />} value={p.total_selesai} label="Kunjungan selesai" />
        <Kpi href="/akun/jadwal" icon={<FiCalendar size={20} />} value={p.total_aktif} label="Kunjungan berjalan" />
      </div>

      <AlergiAlert
        alergi={p.riwayat_alergi}
        iconBahaya={<FiAlertTriangle size={20} />}
        iconAman={<FiCheckCircle size={20} />}
        pesanBahaya="Catatan ini tampil di layar dokter sebelum peresepan."
        pesanAman="Perbarui kolom alergi di bawah bila Anda punya alergi obat."
      />

      <Card as="form" id="biodata" onSubmit={kirimForm} onChange={saatDiubah} noValidate className="scroll-mt-6">
        <CardHead title="Biodata pasien" subtitle={`Email login: ${p.email}. Lupa password atau ingin ganti email? Sampaikan ke resepsionis, nanti diteruskan ke admin klinik.`} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama lengkap" error={errors.nama_pasien} className="sm:col-span-2">
            <input name="nama_pasien" className="input" defaultValue={p.nama_pasien} />
          </Field>
          <Field label="NIK" error={errors.nik} hint={CATATAN_NIK}>
            <input name="nik" className="input" inputMode="numeric" defaultValue={p.nik} maxLength={16} />
          </Field>
          <Field label="Jenis kelamin" error={errors.jenis_kelamin}>
            <Pilihan name="jenis_kelamin" defaultValue={p.jenis_kelamin} options={OPSI_JK} aria-label="Jenis kelamin" />
          </Field>
          <Field label="Tanggal lahir" error={errors.tgl_lahir}>
            <input
              name="tgl_lahir"
              type="date"
              className="input"
              value={tglLahir}
              onChange={(e) => setTglLahir(e.target.value)}
            />
          </Field>
          <Field label="Usia" hint="Otomatis dari tanggal lahir.">
            <input className="input bg-navy/4 text-teks-sedang" value={teksUsia} disabled readOnly />
          </Field>
          <Field label="Nomor telepon" error={errors.no_telepon} className="sm:col-span-2">
            <input name="no_telepon" type="tel" className="input" defaultValue={p.no_telepon} />
          </Field>
          <Field label="Alamat" error={errors.alamat} className="sm:col-span-2">
            <input name="alamat" className="input" defaultValue={p.alamat} />
          </Field>
          <Field
            label="Riwayat alergi obat"
            error={errors.riwayat_alergi}
            className="sm:col-span-2"
            hint="Contoh: Amoxicillin (ruam kulit). Tulis Tidak ada bila tidak punya alergi."
          >
            <textarea name="riwayat_alergi" className="input" defaultValue={p.riwayat_alergi} />
          </Field>
        </div>
        <div className="mt-6 flex justify-end">
          <Button type="submit" disabled={sedangProses}>
            {teksSimpan}
          </Button>
        </div>
      </Card>
    </>
  );
}