'use client';

// tampilan manajemen katalog layanan gigi
import { useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import { hapusLayananAction, simpanLayananAction } from '@/app/action/admin';
import { FormModal, TombolHapus, TombolUbah } from '@/components/Actions';
import DataTable from '@/components/DataTable';
import FilterBar from '@/components/FilterBar';
import { Button, Card, PageHeader, StatusAktif } from '@/components/ui';
import { SPESIALISASI } from '@/lib/konstanta';
import { URUTAN } from '@/data/navigasi';
import { rupiah, strip } from '@/lib/format';

const OPSI_POLI = SPESIALISASI.map((s) => ({ value: s, label: s }));
const FIELDS = [
  { name: 'kode_layanan', label: 'Kode layanan', placeholder: 'LYN-12', cek: { wajib: true, maks: 20 } },
  { name: 'kategori_poli', label: 'Kategori poli', type: 'select', options: OPSI_POLI, cek: { wajib: true } },
  { name: 'nama_layanan', label: 'Nama layanan', span: true, cek: { wajib: true, min: 3, maks: 120 } },
  { name: 'estimasi_biaya', label: 'Estimasi biaya (Rp)', type: 'number', step: 1000, cek: { wajib: true, jenis: 'angka', nilaiMin: 0 } },
  { name: 'is_active', label: 'Aktif / ditampilkan', type: 'checkbox', default: true },
  { name: 'deskripsi', label: 'Deskripsi', type: 'textarea', span: true, cek: { maks: 1000 } },
];

// layanan hanya tercatat pada pemeriksaan yang sudah selesai, jadi selalu boleh dihapus (rekam medis menyimpan namanya)
function alasanTidakBisaHapus() {
  return null;
}

function ModalLayanan({ modal, poliFilter, onClose }) {
  if (!modal) return null;
  let judul = 'Tambah layanan';
  let hidden = {};
  let initial = {};
  if (poliFilter) initial = { kategori_poli: poliFilter };
  if (modal.data) {
    judul = 'Ubah layanan';
    hidden = { id: modal.data.id };
    initial = modal.data;
  }
  return <FormModal open onClose={onClose} title={judul} action={simpanLayananAction} hidden={hidden} initial={initial} fields={FIELDS} />;
}

export default function LayananAdminView({ filter, layanan }) {
  const [modal, setModal] = useState(null);
  return (
    <>
      <PageHeader title="Katalog layanan gigi" subtitle="Layanan nonaktif tidak tampil di landing page dan form pemeriksaan.">
        <Button onClick={() => setModal({})}>
          <FiPlus /> Tambah layanan
        </Button>
      </PageHeader>
      <Card>
        <FilterBar
          action="/dashboard/admin/layanan"
          values={filter}
          className="mb-5"
          fields={[
            { name: 'q', label: 'Cari', type: 'search', placeholder: 'Nama atau kode layanan' },
            { name: 'poli', label: 'Kategori poli', type: 'select', all: 'Semua poli', options: OPSI_POLI },
            { name: 'urut', label: 'Urutkan', type: 'select', all: false, options: URUTAN.layanan },
          ]}
        />
        <DataTable
          empty="Belum ada layanan pada filter ini."
          columns={[
            { key: 'nama', label: 'Layanan', role: 'title' },
            { key: 'kode', label: 'Kode', role: 'subtitle' },
            { key: 'poli', label: 'Poli' },
            { key: 'desk', label: 'Deskripsi' },
            { key: 'biaya', label: 'Estimasi biaya', role: 'value', align: 'right' },
            { key: 'status', label: 'Status', role: 'badge' },
            { key: 'aksi', label: 'Aksi', role: 'actions' },
          ]}
          rows={layanan.map((l) => ({
            id: l.id,
            cells: {
              nama: l.nama_layanan,
              kode: `${l.kode_layanan}, ${l.kategori_poli}`,
              poli: l.kategori_poli,
              desk: <span className="text-[13px] text-teks-pudar">{strip(l.deskripsi)}</span>,
              biaya: rupiah(l.estimasi_biaya),
              status: <StatusAktif aktif={l.is_active} />,
              aksi: (
                <>
                  <TombolUbah onClick={() => setModal({ data: l })} />
                  <TombolHapus konfirmasi={`Hapus layanan ${l.nama_layanan}?`} alasanTidakBisa={alasanTidakBisaHapus(l)} onHapus={() => hapusLayananAction(l.id)} />
                </>
              ),
            },
          }))}
        />
      </Card>
      <ModalLayanan modal={modal} poliFilter={filter.poli} onClose={() => setModal(null)} />
    </>
  );
}