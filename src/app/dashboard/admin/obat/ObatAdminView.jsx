'use client';

// tampilan manajemen master obat
import { useState } from 'react';
import Link from 'next/link';
import { FiAlertTriangle, FiPlus } from 'react-icons/fi';
import { hapusObatAction, simpanObatAction } from '@/app/action/admin';
import { FormModal, TombolHapus, TombolUbah } from '@/components/Actions';
import DataTable from '@/components/DataTable';
import FilterBar from '@/components/FilterBar';
import { Button, Card, PageHeader, StatusAktif, StokBadge } from '@/components/ui';
import { KATEGORI_OBAT } from '@/lib/konstanta';
import { URUTAN } from '@/data/navigasi';
import { rupiah } from '@/lib/format';

const OPSI_KATEGORI = KATEGORI_OBAT.map((k) => ({ value: k, label: k }));
const FIELDS = [
  { name: 'kode_obat', label: 'Kode obat', placeholder: 'OBT-013', cek: { wajib: true, maks: 25 } },
  { name: 'kategori_obat', label: 'Kategori', type: 'select', options: OPSI_KATEGORI, cek: { wajib: true } },
  { name: 'nama_obat', label: 'Nama obat / produk', span: true, cek: { wajib: true, min: 2, maks: 120 } },
  { name: 'satuan', label: 'Satuan', placeholder: 'Strip (10 tablet)', cek: { wajib: true, maks: 25 } },
  { name: 'harga', label: 'Harga (Rp)', type: 'number', step: 500, cek: { wajib: true, jenis: 'angka', nilaiMin: 0 } },
  { name: 'stok', label: 'Stok', type: 'number', default: 0, cek: { wajib: true, jenis: 'angka', bulat: true, nilaiMin: 0 } },
  { name: 'butuh_resep', label: 'Butuh resep dokter', type: 'checkbox' },
  { name: 'is_active', label: 'Aktif di katalog', type: 'checkbox', default: true, span: true },
];

function alasanTidakBisaHapus(o) {
  if (o.aktif > 0) return `Masih ada ${o.aktif} pesanan yang belum selesai atau dibatalkan. Selesaikan/batalkan dulu, atau nonaktifkan obat.`;
  return null;
}

function ModalObat({ modal, onClose }) {
  if (!modal) return null;
  let judul = 'Tambah obat';
  let hidden = {};
  let initial = {};
  if (modal.data) {
    judul = 'Ubah data obat';
    hidden = { id: modal.data.id };
    initial = modal.data;
  }
  return <FormModal open onClose={onClose} title={judul} action={simpanObatAction} hidden={hidden} initial={initial} fields={FIELDS} />;
}

export default function ObatAdminView({ filter, obat, jumlahMenipis }) {
  const [modal, setModal] = useState(null);
  return (
    <>
      <PageHeader title="Master obat & produk perawatan" subtitle="Stok tidak boleh negatif dan berkurang otomatis saat pesanan obat selesai.">
        <Button onClick={() => setModal({})}>
          <FiPlus /> Tambah obat
        </Button>
      </PageHeader>

      {jumlahMenipis > 0 && (
        <Link
          href="/dashboard/admin/obat?stok=menipis"
          className="hover-lift animate-fade-up mb-5 flex gap-3 rounded-3xl border border-kuning/30 bg-kuning/8 p-4 text-sm text-[#8a5800]"
        >
          <FiAlertTriangle className="mt-0.5 shrink-0" />
          {jumlahMenipis} obat aktif berstok 10 atau kurang. Klik untuk melihat obat dengan stok menipis.
        </Link>
      )}

      <Card>
        <FilterBar
          action="/dashboard/admin/obat"
          values={filter}
          className="mb-5"
          fields={[
            { name: 'q', label: 'Cari', type: 'search', placeholder: 'Nama atau kode obat' },
            { name: 'kategori', label: 'Kategori', type: 'select', all: 'Semua kategori', options: OPSI_KATEGORI },
            {
              name: 'stok',
              label: 'Kondisi stok',
              type: 'select',
              all: 'Semua stok',
              options: [
                { value: 'menipis', label: 'Stok menipis' },
                { value: 'habis', label: 'Stok habis' },
              ],
            },
            { name: 'urut', label: 'Urutkan', type: 'select', all: false, options: URUTAN.obat },
          ]}
        />
        <DataTable
          empty="Tidak ada obat pada filter ini."
          columns={[
            { key: 'nama', label: 'Obat', role: 'title' },
            { key: 'kode', label: 'Kode', role: 'subtitle' },
            { key: 'kategori', label: 'Kategori' },
            { key: 'satuan', label: 'Satuan' },
            { key: 'stok', label: 'Stok' },
            { key: 'harga', label: 'Harga', role: 'value', align: 'right' },
            { key: 'status', label: 'Status', role: 'badge' },
            { key: 'aksi', label: 'Aksi', role: 'actions' },
          ]}
          rows={obat.map((o) => {
            let kode = o.kode_obat;
            if (o.butuh_resep) kode = `${o.kode_obat}, perlu resep`;
            return {
              id: o.id,
              cells: {
                nama: o.nama_obat,
                kode,
                kategori: o.kategori_obat,
                satuan: o.satuan,
                stok: <StokBadge stok={o.stok} />,
                harga: rupiah(o.harga),
                status: <StatusAktif aktif={o.is_active} />,
                aksi: (
                  <>
                    <TombolUbah onClick={() => setModal({ data: o })} />
                    <TombolHapus konfirmasi={`Hapus ${o.nama_obat}?`} alasanTidakBisa={alasanTidakBisaHapus(o)} onHapus={() => hapusObatAction(o.id)} />
                  </>
                ),
              },
            };
          })}
        />
      </Card>
      <ModalObat modal={modal} onClose={() => setModal(null)} />
    </>
  );
}