'use client';

// daftar pasien (punya akun maupun tidak). resepsionis hanya mengubah biodata pasien, bukan email/password akun
import { useState } from 'react';
import { FiEdit2, FiInfo } from 'react-icons/fi';
import DataTable from '@/components/DataTable';
import FilterBar from '@/components/FilterBar';
import ModalBiodataPasien from '@/components/ModalBiodataPasien';
import { Button, Card, PageHeader } from '@/components/ui';
import { URUTAN } from '@/data/navigasi';
import { tanggal, umur } from '@/lib/format';

const OPSI_AKUN = [
  { value: 'punya', label: 'Punya akun' },
  { value: 'tanpa', label: 'Tanpa akun' },
];

function KolomAkun({ email }) {
  if (!email) return <span className="text-teks-pudar">Tanpa akun</span>;
  // email panjang dipatahkan tepat sebelum tanda @ supaya tetap mudah dibaca
  const [nama, domain] = email.split('@');
  return (
    <span className="break-words">
      {nama}
      <wbr />@{domain}
    </span>
  );
}

export default function DataPasienView({ filter, pasien }) {
  const [diedit, setDiedit] = useState(null);
  return (
    <>
      <PageHeader title="Data pasien" subtitle="Cocokkan biodata dengan KTP/KK/KIA yang dibawa pasien, lalu perbaiki bila ada salah ketik." />

      <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-biru/25 bg-biru/6 p-4 text-[13px] leading-relaxed text-navy">
        <FiInfo className="mt-0.5 shrink-0" />
        <p>
          Resepsionis hanya bisa mengubah biodata pasien. Bila pasien lupa password atau ingin mengganti email akun, teruskan ke admin klinik untuk
          diperbarui lewat halaman Pengguna & Dokter.
        </p>
      </div>

      <Card>
        <FilterBar
          action="/dashboard/resepsionis/pasien"
          values={filter}
          className="mb-5"
          fields={[
            { name: 'q', label: 'Cari', type: 'search', placeholder: 'Nama, NIK, No. RM, atau telepon' },
            { name: 'akun', label: 'Akun', type: 'select', all: 'Semua pasien', options: OPSI_AKUN },
            { name: 'urut', label: 'Urutkan', type: 'select', all: false, options: URUTAN.pasien },
          ]}
        />
        <DataTable
          empty="Tidak ada pasien yang cocok."
          columns={[
            { key: 'pasien', label: 'Pasien', role: 'title' },
            { key: 'rm', label: 'No. RM', role: 'subtitle' },
            { key: 'nik', label: 'NIK', nowrap: true },
            { key: 'lahir', label: 'Tanggal lahir', nowrap: true },
            { key: 'telp', label: 'Telepon', nowrap: true },
            { key: 'akun', label: 'Akun' },
            { key: 'kunjungan', label: 'Kunjungan', nowrap: true },
            { key: 'aksi', label: 'Aksi', role: 'actions' },
          ]}
          rows={pasien.map((p) => ({
            id: p.id,
            avatar: p.nama_pasien,
            cells: {
              pasien: p.nama_pasien,
              rm: p.no_rekam_medis,
              nik: p.nik,
              lahir: (
                <>
                  {tanggal(p.tgl_lahir)}
                  <div className="text-xs text-teks-pudar">{umur(p.tgl_lahir)}</div>
                </>
              ),
              telp: p.no_telepon,
              akun: <KolomAkun email={p.email} />,
              kunjungan: `${p.jumlah_kunjungan} kunjungan`,
              aksi: (
                <Button size="xs" variant="kaca" onClick={() => setDiedit(p)}>
                  <FiEdit2 /> Edit data pasien
                </Button>
              ),
            },
          }))}
        />
      </Card>

      <ModalBiodataPasien pasien={diedit} onClose={() => setDiedit(null)} />
    </>
  );
}