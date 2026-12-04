'use client';

// tampilan manajemen jadwal praktik
import { useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import { hapusJadwalAction, simpanJadwalAction } from '@/app/action/admin';
import { FormModal, TombolHapus, TombolUbah } from '@/components/Actions';
import DataTable from '@/components/DataTable';
import FilterBar from '@/components/FilterBar';
import { Button, Card, PageHeader, StatusAktif } from '@/components/ui';
import { HARI } from '@/lib/konstanta';
import { URUTAN } from '@/data/navigasi';
import { jam } from '@/lib/format';

const OPSI_HARI = HARI.map((h) => ({ value: h, label: h }));

function susunField(opsiDokter) {
  return [
    { name: 'dokter_id', label: 'Dokter', type: 'select', span: true, options: opsiDokter, cek: { wajib: true } },
    { name: 'hari_praktik', label: 'Hari praktik', type: 'select', options: OPSI_HARI, cek: { wajib: true } },
    { name: 'kuota_harian', label: 'Kuota pasien harian', type: 'number', default: 10, cek: { wajib: true, jenis: 'angka', bulat: true, nilaiMin: 1, nilaiMaks: 100 } },
    { name: 'jam_mulai', label: 'Jam mulai', type: 'time', cek: { wajib: true } },
    { name: 'jam_selesai', label: 'Jam selesai', type: 'time', cek: { wajib: true, setelah: 'jam_mulai', labelSetelah: 'jam mulai' } },
    {
      name: 'status_jadwal',
      label: 'Status',
      type: 'select',
      default: 'aktif',
      options: [
        { value: 'aktif', label: 'Aktif' },
        { value: 'nonaktif', label: 'Nonaktif' },
      ],
      cek: { wajib: true },
    },
  ];
}

function alasanTidakBisaHapus(j) {
  if (j.aktif > 0) return `Masih ada ${j.aktif} kunjungan yang belum selesai atau dibatalkan. Selesaikan/batalkan dulu, atau ubah status menjadi nonaktif.`;
  return null;
}

function ModalJadwal({ modal, fields, filterDokter, onClose }) {
  if (!modal) return null;
  let judul = 'Tambah jadwal praktik';
  let hidden = {};
  let initial = {};
  if (filterDokter) initial = { dokter_id: filterDokter };
  if (modal.data) {
    judul = 'Ubah jadwal praktik';
    hidden = { id: modal.data.id };
    initial = { ...modal.data, dokter_id: String(modal.data.dokter_id) };
  }
  return <FormModal open onClose={onClose} title={judul} action={simpanJadwalAction} hidden={hidden} initial={initial} fields={fields} />;
}

export default function JadwalAdminView({ filter, jadwal, dokter }) {
  const [modal, setModal] = useState(null);
  const opsiDokter = dokter.map((d) => ({ value: String(d.id), label: `${d.nama_dokter} (${d.spesialisasi})` }));

  return (
    <>
      <PageHeader title="Jadwal layanan dokter" subtitle="Jam selesai harus setelah jam mulai, kuota minimal 1, dan jadwal aktif satu dokter tidak boleh bertumpuk.">
        <Button onClick={() => setModal({})}>
          <FiPlus /> Tambah jadwal
        </Button>
      </PageHeader>
      <Card>
        <FilterBar
          action="/dashboard/admin/jadwal"
          values={filter}
          className="mb-5"
          fields={[
            { name: 'dokter', label: 'Dokter', type: 'select', all: 'Semua dokter', options: opsiDokter },
            { name: 'hari', label: 'Hari praktik', type: 'select', all: 'Semua hari', options: OPSI_HARI },
            { name: 'urut', label: 'Urutkan', type: 'select', all: false, options: URUTAN.jadwal },
          ]}
        />
        <DataTable
          empty="Belum ada jadwal pada filter ini."
          columns={[
            { key: 'dokter', label: 'Dokter', role: 'title' },
            { key: 'spes', label: 'Spesialisasi', role: 'subtitle' },
            { key: 'hari', label: 'Hari' },
            { key: 'jam', label: 'Jam' },
            { key: 'kuota', label: 'Kuota' },
            { key: 'dipakai', label: 'Dipakai' },
            { key: 'status', label: 'Status', role: 'badge' },
            { key: 'aksi', label: 'Aksi', role: 'actions' },
          ]}
          rows={jadwal.map((j) => ({
            id: j.id,
            avatar: j.nama_dokter,
            cells: {
              dokter: j.nama_dokter,
              spes: `${j.spesialisasi}, ${j.hari_praktik}`,
              hari: j.hari_praktik,
              jam: `${jam(j.jam_mulai)}–${jam(j.jam_selesai)}`,
              kuota: `${j.kuota_harian} pasien/hari`,
              dipakai: `${j.dipakai} kunjungan`,
              status: <StatusAktif aktif={j.status_jadwal === 'aktif'} />,
              aksi: (
                <>
                  <TombolUbah onClick={() => setModal({ data: j })} />
                  <TombolHapus konfirmasi="Hapus jadwal ini?" alasanTidakBisa={alasanTidakBisaHapus(j)} onHapus={() => hapusJadwalAction(j.id)} />
                </>
              ),
            },
          }))}
        />
      </Card>
      <ModalJadwal modal={modal} fields={susunField(opsiDokter)} filterDokter={filter.dokter} onClose={() => setModal(null)} />
    </>
  );
}