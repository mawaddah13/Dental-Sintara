'use client';

// tampilan manajemen pengguna & dokter
import { useState } from 'react';
import { FaUserMd } from 'react-icons/fa';
import { FiInfo, FiUserPlus } from 'react-icons/fi';
import { buatAkunInternalAction, hapusAkunAction, simpanDokterAction, ubahAkunAction, ubahStatusAkunAction } from '@/app/action/admin';
import { FormModal, TombolAksi, TombolHapus, TombolUbah } from '@/components/Actions';
import DataTable from '@/components/DataTable';
import FilterBar from '@/components/FilterBar';
import ModalBiodataPasien from '@/components/ModalBiodataPasien';
import { Badge, Button, Card, CardHead, PageHeader, StatusAktif, Tooltip } from '@/components/ui';
import { DOMAIN_RESMI, OPSI_JK } from '@/lib/konstanta';
import { PESAN_USIA_AKUN, USIA_MIN_AKUN } from '@/lib/validasi';
import { ROLE_LABEL, URUTAN } from '@/data/navigasi';
import { tanggal } from '@/lib/format';

const CEK_NAMA = { wajib: true, min: 3, maks: 120 };
const CEK_EMAIL_RESMI = { wajib: true, jenis: 'email', domain: 'resmi' };
const CEK_EMAIL_UMUM = { wajib: true, jenis: 'email', domain: 'umum', maks: 150 };
const CEK_PASSWORD_BARU = { wajib: true, min: 8, maks: 72 };
const CEK_PASSWORD_OPSIONAL = { min: 8, maks: 72 };

// profil publik yang tampil di halaman profil dokter
const FIELD_PROFIL_DOKTER = [
  { name: 'tahun_pengalaman', label: 'Lama pengalaman (tahun)', type: 'number', cek: { jenis: 'angka', bulat: true, nilaiMin: 0, nilaiMaks: 60 } },
  { name: 'tentang', label: 'Tentang dokter', type: 'textarea', span: true, placeholder: 'Ringkasan singkat untuk pasien', cek: { maks: 1000 } },
  { name: 'keahlian', label: 'Keahlian (satu per baris)', type: 'textarea', span: true, cek: { maks: 2000 } },
  { name: 'prestasi', label: 'Prestasi & sertifikasi (satu per baris)', type: 'textarea', span: true, cek: { maks: 2000 } },
];

/** pilihan poli untuk dokter: poli aktif, ditambah poli lama dokter bila poli itu sudah dinonaktifkan */
function opsiPoli(poli = [], poliLamaId) {
  return poli.filter((p) => p.is_active || p.id === poliLamaId).map((p) => ({ value: String(p.id), label: p.nama_poli }));
}

function fieldDokterBaru(poli) {
  return [
    { name: 'foto', label: 'Foto dokter (opsional)', type: 'foto', span: true },
    { name: 'nama_lengkap', label: 'Nama lengkap & gelar', span: true, placeholder: 'drg. Nama Lengkap, Sp.KG', cek: CEK_NAMA },
    { name: 'email', label: 'Email resmi', type: 'email', placeholder: `drg.nama${DOMAIN_RESMI}`, hint: `Harus berakhiran ${DOMAIN_RESMI}`, cek: CEK_EMAIL_RESMI },
    { name: 'password', label: 'Password awal', type: 'password', cek: CEK_PASSWORD_BARU },
    { name: 'kode_dokter', label: 'Kode dokter', cek: { wajib: true, maks: 20 } },
    { name: 'fk_poli_id', label: 'Poli / spesialisasi', type: 'select', options: opsiPoli(poli, null), placeholder: 'Pilih poli', cek: { wajib: true } },
    { name: 'no_telepon', label: 'Nomor telepon', type: 'tel', cek: { wajib: true, jenis: 'telepon' } },
    ...FIELD_PROFIL_DOKTER,
  ];
}

const FIELD_AKUN_INTERNAL = [
  { name: 'nama_lengkap', label: 'Nama lengkap', span: true, cek: CEK_NAMA },
  { name: 'email', label: 'Email resmi', type: 'email', placeholder: `nama${DOMAIN_RESMI}`, cek: CEK_EMAIL_RESMI },
  {
    name: 'role',
    label: 'Role',
    type: 'select',
    default: 'resepsionis',
    options: [
      { value: 'resepsionis', label: 'Resepsionis' },
      { value: 'admin', label: 'Admin' },
    ],
    cek: { wajib: true },
  },
  { name: 'password', label: 'Password awal', type: 'password', span: true, cek: CEK_PASSWORD_BARU },
];

function fieldUbahDokter(poli, poliLamaId) {
  return [
    { name: 'foto', label: 'Foto dokter', type: 'foto', span: true },
    { name: 'nama_lengkap', label: 'Nama lengkap & gelar', span: true, cek: CEK_NAMA },
    { name: 'email', label: 'Email resmi (untuk login)', type: 'email', hint: `Harus berakhiran ${DOMAIN_RESMI}`, cek: CEK_EMAIL_RESMI },
    { name: 'no_telepon', label: 'Nomor telepon', cek: { wajib: true, jenis: 'telepon' } },
    { name: 'fk_poli_id', label: 'Poli / spesialisasi', type: 'select', options: opsiPoli(poli, poliLamaId), placeholder: 'Pilih poli', cek: { wajib: true } },
    ...FIELD_PROFIL_DOKTER,
    FIELD_PASSWORD_OPSIONAL,
    { name: 'status_aktif', label: 'Menerima pasien (tampil di jadwal publik)', type: 'checkbox', span: true },
  ];
}

const OPSI_ROLE_INTERNAL = [
  { value: 'resepsionis', label: 'Resepsionis' },
  { value: 'admin', label: 'Admin' },
];

const FIELD_PASSWORD_OPSIONAL = {
  name: 'password',
  label: 'Password baru (opsional)',
  type: 'password',
  span: true,
  hint: 'Kosongkan bila tidak diganti. Isi untuk mereset password yang lupa.',
  cek: CEK_PASSWORD_OPSIONAL,
};

/** akun resepsionis / admin. role akun sendiri tidak ditampilkan supaya admin tidak mencabut aksesnya sendiri */
function fieldUbahInternal(diriSendiri) {
  const field = [
    { name: 'nama_lengkap', label: 'Nama lengkap', span: true, cek: CEK_NAMA },
    { name: 'email', label: 'Email resmi (untuk login)', type: 'email', span: diriSendiri, hint: `Harus berakhiran ${DOMAIN_RESMI}`, cek: CEK_EMAIL_RESMI },
  ];
  if (!diriSendiri) field.push({ name: 'role', label: 'Role', type: 'select', options: OPSI_ROLE_INTERNAL, cek: { wajib: true } });
  field.push(FIELD_PASSWORD_OPSIONAL);
  return field;
}

// akun pasien: data akun (email & password) sekaligus biodata pasien
const FIELD_UBAH_PASIEN = [
  { name: 'judul_akun', label: 'Akun login', type: 'judul' },
  { name: 'nama_lengkap', label: 'Nama lengkap (sesuai KTP)', span: true, cek: CEK_NAMA },
  { name: 'email', label: 'Email (untuk login)', type: 'email', span: true, hint: `Email pribadi, bukan ${DOMAIN_RESMI}.`, cek: CEK_EMAIL_UMUM },
  FIELD_PASSWORD_OPSIONAL,
  { name: 'judul_biodata', label: 'Biodata pasien', hint: 'Sama dengan yang bisa diperbaiki resepsionis di meja depan.', type: 'judul' },
  { name: 'nik', label: 'NIK', hint: '16 digit, tidak boleh sama dengan pasien lain.', cek: { wajib: true, jenis: 'nik' } },
  { name: 'tgl_lahir', label: 'Tanggal lahir', type: 'date', cek: { wajib: true, jenis: 'tanggal-lahir', usiaMin: USIA_MIN_AKUN, pesanUsia: PESAN_USIA_AKUN } },
  { name: 'jenis_kelamin', label: 'Jenis kelamin', type: 'select', options: OPSI_JK, placeholder: 'Pilih jenis kelamin', cek: { wajib: true } },
  { name: 'no_telepon', label: 'Nomor telepon', type: 'tel', cek: { wajib: true, jenis: 'telepon' } },
  { name: 'alamat', label: 'Alamat', type: 'textarea', span: true, cek: { wajib: true, min: 5, maks: 500 } },
  { name: 'riwayat_alergi', label: 'Riwayat alergi obat', type: 'textarea', span: true, hint: 'Tulis "Tidak ada" bila tidak punya alergi obat.', cek: { maks: 500, jenis: 'alergi' } },
];

/** alasan tombol nonaktifkan tidak bisa dipakai (null bila bisa) */
function alasanTidakBisaNonaktif(u, adminId) {
  if (u.status_akun !== 'active') return null;
  if (u.id === adminId) return 'Anda tidak dapat menonaktifkan akun Anda sendiri.';
  if (u.proses_aktif > 0) return `Masih ada ${u.proses_aktif} kunjungan/pesanan yang belum selesai.`;
  return null;
}

function TombolStatus({ u, adminId, onSelesai }) {
  const alasan = alasanTidakBisaNonaktif(u, adminId);
  const ubahStatus = async (statusBaru) => {
    const res = await ubahStatusAkunAction(u.id, statusBaru);
    if (res && res.ok && onSelesai) onSelesai();
    return res;
  };

  if (u.status_akun === 'active') {
    return (
      <Tooltip teks={alasan}>
        <TombolAksi
          size="sm"
          variant="bahaya"
          disabled={Boolean(alasan)}
          konfirmasi={`Nonaktifkan akun ${u.nama_lengkap}? Akun tidak bisa login.`}
          onRun={() => ubahStatus('inactive')}
        >
          Nonaktifkan akun
        </TombolAksi>
      </Tooltip>
    );
  }
  return (
    <TombolAksi size="sm" variant="sukses" onRun={() => ubahStatus('active')}>
      Aktifkan akun
    </TombolAksi>
  );
}

/** alasan tombol hapus akun tidak bisa dipakai (null bila bisa) */
function alasanTidakBisaHapus(u, adminId) {
  if (u.role === 'dokter') return 'Akun dokter tidak dapat dihapus, gunakan fitur nonaktifkan akun.';
  if (u.id === adminId) return 'Anda tidak dapat menghapus akun Anda sendiri.';
  if (u.proses_aktif > 0) return `Masih ada ${u.proses_aktif} kunjungan/pesanan yang belum selesai atau dibatalkan.`;
  return null;
}

function TombolHapusAkun({ u, adminId }) {
  return (
    <TombolHapus
      konfirmasi={`Hapus akun ${u.nama_lengkap}? Akun tidak bisa login lagi, riwayat kunjungan dan rekam medis tetap tersimpan.`}
      alasanTidakBisa={alasanTidakBisaHapus(u, adminId)}
      onHapus={() => hapusAkunAction(u.id)}
    />
  );
}

function teksProses(jumlah) {
  if (jumlah > 0) return `${jumlah} belum selesai`;
  return '–';
}

function DetailAkun({ u }) {
  if (u.role === 'dokter') {
    return (
      <>
        {u.kode_dokter}, {u.spesialisasi}
        {!u.status_aktif && <div className="text-xs text-kuning">Tidak menerima pasien</div>}
      </>
    );
  }
  if (u.role === 'pasien') return u.no_rekam_medis;
  return '–';
}

function ModalUbah({ data, adminId, poli = [], onClose }) {
  if (!data) return null;
  const tombolStatus = <TombolStatus u={data} adminId={adminId} onSelesai={onClose} />;

  if (data.role === 'dokter') {
    return (
      <FormModal
        open
        onClose={onClose}
        title="Ubah profil dokter"
        subtitle={data.email}
        action={simpanDokterAction}
        hidden={{ id: data.fk_dokter_id }}
        initial={{
          foto: data.foto,
          nama_lengkap: data.nama_lengkap,
          email: data.email,
          fk_poli_id: String(data.fk_poli_id),
          no_telepon: data.telp_dokter,
          status_aktif: data.status_aktif,
          tahun_pengalaman: data.tahun_pengalaman,
          tentang: data.tentang,
          keahlian: data.keahlian,
          prestasi: data.prestasi,
        }}
        fields={fieldUbahDokter(poli, data.fk_poli_id)}
        footerKiri={tombolStatus}
      />
    );
  }
  if (data.role === 'pasien') {
    let alergi = 'Tidak ada';
    if (data.riwayat_alergi) alergi = data.riwayat_alergi;
    return (
      <FormModal
        open
        onClose={onClose}
        title="Ubah akun pasien"
        subtitle={`${data.no_rekam_medis}. Termasuk ganti email dan reset password yang diteruskan resepsionis.`}
        action={ubahAkunAction}
        hidden={{ id: data.id }}
        initial={{
          nama_lengkap: data.nama_lengkap,
          email: data.email,
          nik: data.nik,
          tgl_lahir: data.tgl_lahir,
          jenis_kelamin: data.jenis_kelamin,
          no_telepon: data.telp_pasien,
          alamat: data.alamat,
          riwayat_alergi: alergi,
        }}
        fields={FIELD_UBAH_PASIEN}
        footerKiri={tombolStatus}
      />
    );
  }
  return (
    <FormModal
      open
      onClose={onClose}
      title="Ubah akun klinik"
      subtitle={data.email}
      action={ubahAkunAction}
      hidden={{ id: data.id }}
      initial={{ nama_lengkap: data.nama_lengkap, email: data.email, role: data.role }}
      fields={fieldUbahInternal(data.id === adminId)}
      footerKiri={tombolStatus}
    />
  );
}

/** keterangan alur: perubahan akun pasien (lupa password / ganti email) masuk lewat resepsionis ke admin */
function CatatanAkses() {
  return (
    <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-biru/25 bg-biru/6 p-4 text-[13px] leading-relaxed text-navy">
      <FiInfo className="mt-0.5 shrink-0" />
      <p>
        Admin bisa mengubah seluruh data akun: nama, email, password, role staf, dan biodata pasien. Resepsionis hanya memperbaiki biodata pasien di meja
        depan, jadi permintaan lupa password atau ganti email diteruskan resepsionis ke sini. Buka akunnya dengan tombol Ubah, lalu isi email atau password
        baru.
      </p>
    </div>
  );
}

export default function PenggunaView({ filter, users, walkIn = [], kodeBerikut, adminId, poli = [] }) {
  const [modal, setModal] = useState(null);
  const [biodata, setBiodata] = useState(null);
  const tutup = () => setModal(null);
  let dataUbah = null;
  if (modal && modal.tipe === 'ubah') dataUbah = modal.data;

  return (
    <>
      <PageHeader title="Pengguna & dokter" subtitle={`Akun dokter dan resepsionis wajib memakai email resmi ${DOMAIN_RESMI} dan langsung aktif.`}>
        <Button variant="kaca" onClick={() => setModal({ tipe: 'internal' })}>
          <FiUserPlus /> Akun resepsionis/admin
        </Button>
        <Button onClick={() => setModal({ tipe: 'dokter' })}>
          <FaUserMd /> Daftarkan dokter
        </Button>
      </PageHeader>

      <CatatanAkses />

      <Card>
        <FilterBar
          action="/dashboard/admin/pengguna"
          values={filter}
          className="mb-5"
          fields={[
            { name: 'q', label: 'Cari', type: 'search', placeholder: 'Nama atau email' },
            { name: 'role', label: 'Role', type: 'select', all: 'Semua role', options: Object.entries(ROLE_LABEL).map(([value, label]) => ({ value, label })) },
            {
              name: 'status',
              label: 'Status akun',
              type: 'select',
              all: 'Semua status',
              options: [
                { value: 'active', label: 'Aktif' },
                { value: 'inactive', label: 'Nonaktif' },
              ],
            },
            { name: 'urut', label: 'Urutkan', type: 'select', all: false, options: URUTAN.pengguna },
          ]}
        />
        <DataTable
          empty="Tidak ada akun yang cocok."
          columns={[
            { key: 'nama', label: 'Nama', role: 'title' },
            { key: 'email', label: 'Email', role: 'subtitle' },
            { key: 'role', label: 'Role' },
            { key: 'detail', label: 'Detail' },
            { key: 'proses', label: 'Proses berjalan', nowrap: true },
            { key: 'dibuat', label: 'Dibuat', nowrap: true },
            { key: 'status', label: 'Status', role: 'badge' },
            { key: 'aksi', label: 'Aksi', role: 'actions' },
          ]}
          rows={users.map((u) => ({
            id: u.id,
            avatar: u.nama_lengkap,
            cells: {
              nama: u.nama_lengkap,
              email: u.email,
              role: <Badge titik={false}>{ROLE_LABEL[u.role]}</Badge>,
              detail: <DetailAkun u={u} />,
              proses: teksProses(u.proses_aktif),
              dibuat: tanggal(u.created_at),
              status: <StatusAktif aktif={u.status_akun === 'active'} />,
              aksi: (
                <>
                  <TombolUbah onClick={() => setModal({ tipe: 'ubah', data: u })} />
                  <TombolHapusAkun u={u} adminId={adminId} />
                </>
              ),
            },
          }))}
        />
      </Card>

      <Card className="mt-5">
        <CardHead title="Pasien tanpa akun" subtitle="Didaftarkan resepsionis saat datang langsung, atau pasien yang akunnya sudah dihapus. Riwayatnya tetap tersimpan." />
        <DataTable
          empty="Belum ada pasien walk-in."
          columns={[
            { key: 'nama', label: 'Nama', role: 'title' },
            { key: 'rm', label: 'No. RM', role: 'subtitle' },
            { key: 'telp', label: 'Telepon' },
            { key: 'dibuat', label: 'Terdaftar', nowrap: true },
            { key: 'aksi', label: 'Aksi', role: 'actions' },
          ]}
          rows={walkIn.map((p) => ({
            id: p.id,
            avatar: p.nama_pasien,
            cells: {
              nama: p.nama_pasien,
              rm: p.no_rekam_medis,
              telp: p.no_telepon,
              dibuat: tanggal(p.created_at),
              aksi: <TombolUbah onClick={() => setBiodata(p)} />,
            },
          }))}
        />
      </Card>

      <FormModal
        open={Boolean(modal) && modal.tipe === 'dokter'}
        onClose={tutup}
        title="Daftarkan dokter baru"
        subtitle={`Akun login dibuat otomatis dan langsung aktif. Email wajib ${DOMAIN_RESMI}.`}
        action={simpanDokterAction}
        submitLabel="Daftarkan dokter"
        initial={{ kode_dokter: kodeBerikut }}
        fields={fieldDokterBaru(poli)}
      />
      <FormModal
        open={Boolean(modal) && modal.tipe === 'internal'}
        onClose={tutup}
        title="Tambah akun internal"
        subtitle={`Untuk resepsionis atau admin klinik. Email wajib ${DOMAIN_RESMI}.`}
        action={buatAkunInternalAction}
        submitLabel="Buat akun"
        fields={FIELD_AKUN_INTERNAL}
      />
      <ModalUbah data={dataUbah} adminId={adminId} poli={poli} onClose={tutup} />
      <ModalBiodataPasien pasien={biodata} onClose={() => setBiodata(null)} />
    </>
  );
}