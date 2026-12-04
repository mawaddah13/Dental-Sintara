'use client';

// tampilan manajemen pengguna & dokter
import { useState } from 'react';
import { FaUserMd } from 'react-icons/fa';
import { FiUserPlus } from 'react-icons/fi';
import { buatAkunInternalAction, hapusAkunAction, simpanDokterAction, ubahAkunAction, ubahStatusAkunAction } from '@/app/action/admin';
import { FormModal, TombolAksi, TombolHapus, TombolUbah } from '@/components/Actions';
import DataTable from '@/components/DataTable';
import FilterBar from '@/components/FilterBar';
import { Badge, Button, Card, CardHead, PageHeader, StatusAktif, Tooltip } from '@/components/ui';
import { DOMAIN_RESMI, SPESIALISASI } from '@/lib/konstanta';
import { ROLE_LABEL, URUTAN } from '@/data/navigasi';
import { tanggal } from '@/lib/format';

const OPSI_SPESIALISASI = SPESIALISASI.map((s) => ({ value: s, label: s }));
const CEK_NAMA = { wajib: true, min: 3, maks: 120 };
const CEK_EMAIL_RESMI = { wajib: true, jenis: 'email', domain: 'resmi' };
const CEK_PASSWORD_BARU = { wajib: true, min: 8, maks: 72 };
const CEK_PASSWORD_OPSIONAL = { min: 8, maks: 72 };

// profil publik yang tampil di halaman profil dokter
const FIELD_PROFIL_DOKTER = [
  { name: 'tahun_pengalaman', label: 'Lama pengalaman (tahun)', type: 'number', cek: { jenis: 'angka', bulat: true, nilaiMin: 0, nilaiMaks: 60 } },
  { name: 'tentang', label: 'Tentang dokter', type: 'textarea', span: true, placeholder: 'Ringkasan singkat untuk pasien', cek: { maks: 1000 } },
  { name: 'keahlian', label: 'Keahlian (satu per baris)', type: 'textarea', span: true, cek: { maks: 2000 } },
  { name: 'prestasi', label: 'Prestasi & sertifikasi (satu per baris)', type: 'textarea', span: true, cek: { maks: 2000 } },
];

const FIELD_DOKTER_BARU = [
  { name: 'nama_lengkap', label: 'Nama lengkap & gelar', span: true, placeholder: 'drg. Nama Lengkap, Sp.KG', cek: CEK_NAMA },
  { name: 'email', label: 'Email resmi', type: 'email', placeholder: `drg.nama${DOMAIN_RESMI}`, hint: `Harus berakhiran ${DOMAIN_RESMI}`, cek: CEK_EMAIL_RESMI },
  { name: 'password', label: 'Password awal', type: 'password', cek: CEK_PASSWORD_BARU },
  { name: 'kode_dokter', label: 'Kode dokter', cek: { wajib: true, maks: 20 } },
  { name: 'spesialisasi', label: 'Spesialisasi', type: 'select', options: OPSI_SPESIALISASI, cek: { wajib: true } },
  { name: 'no_telepon', label: 'Nomor telepon', type: 'tel', cek: { wajib: true, jenis: 'telepon' } },
  ...FIELD_PROFIL_DOKTER,
];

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

const FIELD_UBAH_DOKTER = [
  { name: 'nama_lengkap', label: 'Nama lengkap & gelar', span: true, cek: CEK_NAMA },
  { name: 'spesialisasi', label: 'Spesialisasi', type: 'select', options: OPSI_SPESIALISASI, cek: { wajib: true } },
  { name: 'no_telepon', label: 'Nomor telepon', cek: { wajib: true, jenis: 'telepon' } },
  ...FIELD_PROFIL_DOKTER,
  { name: 'password', label: 'Password baru (opsional)', type: 'password', span: true, cek: CEK_PASSWORD_OPSIONAL },
  { name: 'status_aktif', label: 'Menerima pasien (tampil di jadwal publik)', type: 'checkbox', span: true },
];

const FIELD_UBAH_AKUN = [
  { name: 'nama_lengkap', label: 'Nama lengkap', span: true, cek: CEK_NAMA },
  { name: 'password', label: 'Password baru (opsional)', type: 'password', span: true, cek: CEK_PASSWORD_OPSIONAL },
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

function ModalUbah({ data, adminId, onClose }) {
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
          nama_lengkap: data.nama_lengkap,
          spesialisasi: data.spesialisasi,
          no_telepon: data.telp_dokter,
          status_aktif: data.status_aktif,
          tahun_pengalaman: data.tahun_pengalaman,
          tentang: data.tentang,
          keahlian: data.keahlian,
          prestasi: data.prestasi,
        }}
        fields={FIELD_UBAH_DOKTER}
        footerKiri={tombolStatus}
      />
    );
  }
  return (
    <FormModal
      open
      onClose={onClose}
      title="Ubah pengguna"
      subtitle={data.email}
      action={ubahAkunAction}
      hidden={{ id: data.id }}
      initial={{ nama_lengkap: data.nama_lengkap }}
      fields={FIELD_UBAH_AKUN}
      footerKiri={tombolStatus}
    />
  );
}

export default function PenggunaView({ filter, users, walkIn, kodeBerikut, adminId }) {
  const [modal, setModal] = useState(null);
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
          ]}
          rows={walkIn.map((p) => ({
            id: p.id,
            avatar: p.nama_pasien,
            cells: { nama: p.nama_pasien, rm: p.no_rekam_medis, telp: p.no_telepon, dibuat: tanggal(p.created_at) },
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
        fields={FIELD_DOKTER_BARU}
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
      <ModalUbah data={dataUbah} adminId={adminId} onClose={tutup} />
    </>
  );
}