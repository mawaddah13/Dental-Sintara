'use client';

// tampilan manajemen katalog layanan gigi
import { useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import { hapusLayananAction, simpanLayananAction } from '@/app/action/admin';
import { FormModal, TombolHapus, TombolUbah } from '@/components/Actions';
import DataTable from '@/components/DataTable';
import FilterBar from '@/components/FilterBar';
import { Badge, Button, Card, PageHeader, StatusAktif } from '@/components/ui';
import { URUTAN } from '@/data/navigasi';
import { rupiah, strip } from '@/lib/format';

/** isian form layanan. pilihan poli = poli aktif, ditambah poli lama layanan ini bila poli tersebut sudah nonaktif */
function fieldLayanan(poli, poliLamaId) {
  const opsiPoli = poli.filter((p) => p.is_active || p.id === poliLamaId).map((p) => ({ value: String(p.id), label: p.nama_poli }));
  return [
    { name: 'kode_layanan', label: 'Kode layanan', placeholder: 'LYN-24', cek: { wajib: true, maks: 20 } },
    { name: 'fk_poli_id', label: 'Poli', type: 'select', options: opsiPoli, placeholder: 'Pilih poli', cek: { wajib: true } },
    { name: 'nama_layanan', label: 'Nama layanan', span: true, cek: { wajib: true, min: 3, maks: 120 } },
    { name: 'estimasi_biaya', label: 'Estimasi biaya (Rp)', type: 'number', step: 1000, cek: { wajib: true, jenis: 'angka', nilaiMin: 0 } },
    { name: 'is_active', label: 'Aktif / ditampilkan', type: 'checkbox', default: true },
    { name: 'deskripsi', label: 'Deskripsi', type: 'textarea', span: true, cek: { maks: 1000 } },
  ];
}

// setiap poli minimal punya satu layanan, jadi layanan terakhir sebuah poli tidak bisa dihapus
function alasanTidakBisaHapus(l) {
  if (l.layanan_satu_poli <= 1) return `Satu-satunya layanan di poli ${l.kategori_poli}. Tambahkan layanan lain untuk poli ini dulu, atau nonaktifkan saja.`;
  return null;
}

function ModalLayanan({ modal, poli, poliFilter, onClose }) {
  if (!modal) return null;
  let judul = 'Tambah layanan';
  let hidden = {};
  let initial = {};
  let poliLamaId = null;
  const poliTerfilter = poli.find((p) => p.nama_poli === poliFilter && p.is_active);
  if (poliTerfilter) initial = { fk_poli_id: String(poliTerfilter.id) };
  if (modal.data) {
    judul = 'Ubah layanan';
    hidden = { id: modal.data.id };
    initial = { ...modal.data, fk_poli_id: String(modal.data.fk_poli_id) };
    poliLamaId = modal.data.fk_poli_id;
  }
  return (
    <FormModal
      open
      onClose={onClose}
      title={judul}
      subtitle="Pilihan poli diambil dari Master Poli. Poli nonaktif tidak dapat dipilih."
      action={simpanLayananAction}
      hidden={hidden}
      initial={initial}
      fields={fieldLayanan(poli, poliLamaId)}
    />
  );
}

export default function LayananAdminView({ filter, layanan = [], poli = [] }) {
  const [modal, setModal] = useState(null);
  const opsiFilterPoli = poli.map((p) => ({ value: p.nama_poli, label: p.nama_poli }));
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
            { name: 'poli', label: 'Poli', type: 'select', all: 'Semua poli', options: opsiFilterPoli },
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
              poli: (
                <span className="inline-flex flex-wrap items-center gap-1.5">
                  {l.kategori_poli}
                  {!l.poli_aktif && (
                    <Badge warna="abu" titik={false}>
                      Poli nonaktif
                    </Badge>
                  )}
                </span>
              ),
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
      <ModalLayanan modal={modal} poli={poli} poliFilter={filter.poli} onClose={() => setModal(null)} />
    </>
  );
}