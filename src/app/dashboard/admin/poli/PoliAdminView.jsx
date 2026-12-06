'use client';

// tampilan master poli: tambah poli (wajib beserta layanan pertama), ubah, aktif/nonaktifkan, hapus
import { useState } from 'react';
import Link from 'next/link';
import { FiPlus } from 'react-icons/fi';
import { hapusPoliAction, simpanPoliAction, ubahStatusPoliAction } from '@/app/action/admin';
import { FormModal, TombolAksi, TombolHapus, TombolUbah } from '@/components/Actions';
import DataTable from '@/components/DataTable';
import IkonPoli from '@/components/IkonPoli';
import { Button, Card, Kpi, KpiRow, PageHeader, StatusAktif, Tooltip } from '@/components/ui';
import { IKON_POLI, POLI_UMUM } from '@/lib/konstanta';
import { strip } from '@/lib/format';

const CEK_NAMA_POLI = { wajib: true, min: 3, maks: 60 };

const FIELD_DATA_POLI = [
  { name: 'nama_poli', label: 'Nama poli', placeholder: 'Contoh: Periodonsia', cek: CEK_NAMA_POLI },
  { name: 'ikon', label: 'Ikon kartu landing', type: 'select', options: IKON_POLI, default: 'tooth', cek: { wajib: true } },
  { name: 'deskripsi', label: 'Deskripsi', type: 'textarea', span: true, placeholder: 'Satu kalimat singkat yang tampil di kartu poli landing page', cek: { maks: 500 } },
  { name: 'is_active', label: 'Aktif (tampil di landing & bisa dipilih)', type: 'checkbox', span: true, default: true },
];

function fieldTambahPoli(kodeLayanan) {
  return [
    ...FIELD_DATA_POLI,
    {
      name: 'judul_layanan',
      label: 'Layanan pertama',
      type: 'judul',
      hint: 'Setiap poli wajib punya minimal satu layanan. Poli dan layanan ini disimpan bersamaan.',
    },
    { name: 'layanan_kode', label: 'Kode layanan', placeholder: kodeLayanan, cek: { wajib: true, maks: 20 } },
    {
      name: 'layanan_biaya',
      label: 'Estimasi biaya (Rp)',
      type: 'number',
      step: 1000,
      cek: { wajib: true, jenis: 'angka', nilaiMin: 0 },
    },
    { name: 'layanan_nama', label: 'Nama layanan', span: true, placeholder: 'Contoh: Kuretase Gusi', cek: { wajib: true, min: 3, maks: 120 } },
    { name: 'layanan_deskripsi', label: 'Deskripsi layanan', type: 'textarea', span: true, cek: { maks: 1000 } },
  ];
}

function fieldUbahPoli(poli) {
  if (poli.nama_poli !== POLI_UMUM) return FIELD_DATA_POLI;
  // poli gigi umum dikunci namanya & selalu aktif karena layanannya boleh dikerjakan semua dokter
  return FIELD_DATA_POLI.filter((f) => f.name !== 'is_active').map((f) => {
    if (f.name !== 'nama_poli') return f;
    return { ...f, hint: 'Nama poli dasar ini dikunci karena layanannya boleh dikerjakan semua dokter.' };
  });
}

/** poli boleh dihapus hanya bila belum punya dokter dan belum pernah dipakai pemeriksaan pasien. selain itu cukup dinonaktifkan */
function bisaDihapus(p) {
  if (p.nama_poli === POLI_UMUM) return false;
  return p.jumlah_dokter === 0 && p.jumlah_kunjungan === 0 && p.jumlah_pemeriksaan === 0;
}

function TombolStatusPoli({ p }) {
  if (p.nama_poli === POLI_UMUM) {
    return (
      <Tooltip teks="Poli dasar, selalu aktif.">
        <Button size="xs" variant="kaca" disabled>
          Nonaktifkan
        </Button>
      </Tooltip>
    );
  }
  if (p.is_active) {
    return (
      <TombolAksi
        size="xs"
        variant="bahaya"
        konfirmasi={`Nonaktifkan poli ${p.nama_poli}? Poli hilang dari landing page dan tidak menerima booking baru. Pasien yang sudah terjadwal tetap dilayani.`}
        onRun={() => ubahStatusPoliAction(p.id, false)}
      >
        Nonaktifkan
      </TombolAksi>
    );
  }
  return (
    <TombolAksi size="xs" variant="sukses" onRun={() => ubahStatusPoliAction(p.id, true)}>
      Aktifkan
    </TombolAksi>
  );
}

function ModalPoli({ modal, kodeLayanan, onClose }) {
  if (!modal) return null;
  if (modal.data) {
    const p = modal.data;
    // poli gigi umum tidak punya centang status, jadi status aktifnya dikirim tetap
    let hidden = { id: p.id };
    if (p.nama_poli === POLI_UMUM) hidden = { id: p.id, is_active: 'on' };
    return (
      <FormModal
        open
        onClose={onClose}
        title="Ubah poli"
        subtitle="Perubahan nama & deskripsi langsung tampil di landing page, form dokter, dan form layanan."
        action={simpanPoliAction}
        hidden={hidden}
        initial={{ nama_poli: p.nama_poli, ikon: p.ikon, deskripsi: p.deskripsi, is_active: p.is_active }}
        fields={fieldUbahPoli(p)}
      />
    );
  }
  return (
    <FormModal
      open
      onClose={onClose}
      title="Tambah poli"
      subtitle="Poli baru langsung tersedia untuk dokter & layanan, dan tampil di landing page bila aktif."
      action={simpanPoliAction}
      submitLabel="Simpan poli & layanan"
      initial={{ layanan_kode: kodeLayanan }}
      fields={fieldTambahPoli(kodeLayanan)}
    />
  );
}

export default function PoliAdminView({ poli, kodeLayanan }) {
  const [modal, setModal] = useState(null);
  const aktif = poli.filter((p) => p.is_active).length;
  const totalDokter = poli.reduce((n, p) => n + p.jumlah_dokter, 0);
  const totalLayanan = poli.reduce((n, p) => n + p.jumlah_layanan, 0);

  return (
    <>
      <PageHeader title="Master poli" subtitle="Daftar poli dipakai bersama oleh landing page, form dokter, dan katalog layanan.">
        <Button onClick={() => setModal({})}>
          <FiPlus /> Tambah poli
        </Button>
      </PageHeader>

      <KpiRow>
        <Kpi gelap href="#daftar-poli" value={poli.length} label="Total poli" />
        <Kpi href="#daftar-poli" value={aktif} label="Poli aktif di landing" />
        <Kpi href="/dashboard/admin/pengguna?role=dokter" value={totalDokter} label="Dokter terdaftar" />
        <Kpi href="/dashboard/admin/layanan" value={totalLayanan} label="Layanan terdaftar" />
      </KpiRow>

      <Card id="daftar-poli" className="scroll-mt-6">
        <DataTable
          empty="Belum ada poli."
          columns={[
            { key: 'nama', label: 'Poli', role: 'title' },
            { key: 'desk', label: 'Deskripsi', penuh: true },
            { key: 'dokter', label: 'Dokter', nowrap: true },
            { key: 'layanan', label: 'Layanan', nowrap: true },
            { key: 'status', label: 'Status', role: 'badge' },
            { key: 'aksi', label: 'Aksi', role: 'actions' },
          ]}
          rows={poli.map((p) => ({
            id: p.id,
            cells: {
              nama: (
                <span className="inline-flex items-center gap-2.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-white to-biru-muda text-biru">
                    <IkonPoli ikon={p.ikon} size={16} />
                  </span>
                  {p.nama_poli}
                </span>
              ),
              desk: <span className="text-[13px] text-teks-pudar">{strip(p.deskripsi)}</span>,
              dokter: `${p.jumlah_dokter} dokter`,
              layanan: (
                <Link href={`/dashboard/admin/layanan?poli=${encodeURIComponent(p.nama_poli)}`} className="font-semibold text-biru hover:underline">
                  {p.layanan_aktif}/{p.jumlah_layanan} aktif
                </Link>
              ),
              status: <StatusAktif aktif={p.is_active} />,
              aksi: (
                <>
                  <TombolUbah onClick={() => setModal({ data: p })} />
                  <TombolStatusPoli p={p} />
                  {bisaDihapus(p) && (
                    <TombolHapus
                      konfirmasi={`Hapus poli ${p.nama_poli} beserta ${p.jumlah_layanan} layanannya? Tindakan ini tidak bisa dibatalkan.`}
                      onHapus={() => hapusPoliAction(p.id)}
                    />
                  )}
                </>
              ),
            },
          }))}
        />
      </Card>

      <ModalPoli modal={modal} kodeLayanan={kodeLayanan} onClose={() => setModal(null)} />
    </>
  );
}